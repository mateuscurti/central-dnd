// Refaz todos os prints do guia do jogador: anda pelo site como a Marina, no emulador, e fotografa cada passo.
// Uso, com o emulador ligado (npm run emulador, em testes/):  node guia/prints.js
const C = require('./cenario'), { foto: tira } = require('./camera');
const { chromium } = require('../testes/node_modules/@playwright/test');
const SITE = 'http://localhost:5000/', PC = { width: 1440, height: 900 }, CEL = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };

// e é o que passa de uma etapa para a outra: { b, p (Marina), h (Helena), m (contas), fid }
async function contexto(e, o = {}) {
  const c = await C.aparelho(C.comNovo(e.b, { viewport: PC, deviceScaleFactor: 2, locale: 'pt-BR', ...o }));
  await c.addInitScript(() => {
    // o ajudante dos testes mostra o menu de cima na tela inicial; no site de verdade ele some
    addEventListener('DOMContentLoaded', () => setTimeout(() => { const s = document.createElement('style'); s.textContent = 'body[data-tela=inicio] #nav{visibility:hidden!important}'; document.head.append(s); }, 30));
    // dados que caem sempre iguais, para o texto do guia bater com a imagem
    const g = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = a => { g(a); if (window.FIXO && a.length < 9) for (let i = 0; i < a.length; i++) a[i] = Math.floor(window.FIXO * (a instanceof Uint32Array ? 4294967296 : 256)); return a; };
  });
  const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('dialog', d => d.accept());
  await p.goto(SITE);
  await p.waitForFunction(() => document.documentElement.classList.contains('pronto') && document.body.dataset.tela);
  await p.locator('#graf').evaluate(s => { s.value = 'alto'; s.dispatchEvent(new Event('change', { bubbles: true })); }).catch(() => {});
  return p;
}
async function entra(e, nome, o) {
  const p = await contexto(e, o);
  await p.fill('#u-nome', nome); await p.fill('#u-csn', C.SENHA); await p.click('form[data-form=conta] .btn.hot');
  await p.waitForFunction(() => document.body.dataset.tela != 'entrar'); await p.waitForTimeout(1200);
  return p;
}
const clica = (p, s) => p.locator(s).first().click();
const aciona = (p, s) => p.locator(s).first().dispatchEvent('click');
// a ficha se redesenha ao salvar: espera assentar e rola de uma vez
const rola = async (p, s) => { await p.waitForTimeout(900); await p.locator(s).first().evaluate(x => x.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(400); };
const vaiPara = async (p, tela) => { await clica(p, `.pal[data-ir=${tela}]:visible, #t-${tela}:visible`); await p.waitForTimeout(900); };
const opcao = (p, t) => p.locator(`#dlg label:has(b:text-is("${t}"))`).first();
const aoLado = (p, t) => p.locator(`#dlg label:has(b:text-is("${t}")) :is(small, b)`).last();   // o fim do texto da opção
const avanca = async p => { await clica(p, '#dlg [data-wa=vai]'); await p.waitForTimeout(350); };
async function foto(p, nome, o) {
  await p.evaluate(() => { const a = document.activeElement; if (a && !/INPUT|SELECT/.test(a.tagName)) a.blur(); });
  if (p.viewportSize().width > 600) await p.mouse.move(2, 898);
  await tira(p, nome, o);
}
const DADO = '.fab';
const naFicha = async p => { if (await p.evaluate(() => document.body.dataset.tela) != 'ficha') { if (!await p.locator('#t-ficha:visible').count()) { await clica(p, '.marca'); await p.waitForTimeout(700); } await vaiPara(p, 'ficha'); if (await p.locator('.fs2 [data-abre]').count()) await clica(p, '.fs2 [data-abre]'); await p.waitForTimeout(700); } await clica(p, '#fa-comb'); await p.waitForTimeout(300); };
const AVANCAR = { em: '#dlg [data-wa=vai]', lado: 'e' };
const PAINEL = [745, 0, 695, 900];   // a janela que abre à direita no PC

const ETAPAS = {
  async conta(e) {
    await C.limpa(); e.m = await C.mesa();
    const p = e.p = await contexto(e);
    await p.waitForTimeout(800);
    await foto(p, 'entrar', { marcas: [{ em: 'button:text-is("Criar conta")', lado: 'd' }] });
    await clica(p, 'button:text-is("Criar conta")'); await p.waitForTimeout(500);
    await p.fill('#u-nome', 'Marina'); await p.locator('input[type=password]:visible').first().fill(C.SENHA);
    await foto(p, 'criar-conta', { area: [0, 170, 690, 640], marcas: [{ em: '#u-nome', lado: 'd' }, { em: 'input[type=password]:visible', lado: 'd' }, { em: 'form[data-form=conta] .btn.hot', lado: 'd' }] });
    await clica(p, 'form[data-form=conta] .btn.hot');
    await p.waitForFunction(() => document.body.dataset.tela == 'inicio', null, { timeout: 15000 }); await p.waitForTimeout(1500);
    await foto(p, 'inicio-vazio', { marcas: [{ em: '.pal[data-ir=ficha]', lado: 'b', sem: true, caixa: true }] });
    await vaiPara(p, 'ficha');
    await foto(p, 'suas-fichas', { area: [0, 0, 1000, 480], marcas: [{ em: '#novap', lado: 'e', dx: 6 }] });
  },
  async assistente(e) {
    const p = e.p; await clica(p, '#novap'); await p.waitForTimeout(700);
    await p.locator('#dlg input:not([type=radio]):not([type=checkbox]):not([type=search])').first().fill('Nara Brisalume');
    await opcao(p, 'Clérigo').scrollIntoViewIfNeeded(); await opcao(p, 'Clérigo').click();
    await foto(p, 'criar-1-classe', { area: PAINEL, marcas: [{ em: '#dlg input:not([type=radio]):not([type=checkbox]):not([type=search])', lado: 'c', dx: 250 }, { em: aoLado(p, 'Clérigo'), lado: 'd', sem: true }, AVANCAR] });
    await avanca(p); await opcao(p, 'Anão').click();
    await foto(p, 'criar-2-especie', { area: PAINEL, marcas: [{ em: aoLado(p, 'Anão'), lado: 'd', sem: true }, { em: '#dlg [data-ler]:below(b:text-is("Aasimar"))', lado: 'e' }, AVANCAR] });
    await avanca(p); await opcao(p, 'Eremita').scrollIntoViewIfNeeded(); await opcao(p, 'Eremita').click();
    await foto(p, 'criar-3-antecedente', { area: PAINEL, marcas: [{ em: aoLado(p, 'Eremita'), lado: 'd', sem: true }, AVANCAR] });
    await avanca(p); await opcao(p, '+2 em Sabedoria e +1 em Constituição').click();
    await foto(p, 'criar-4-bonus', { area: PAINEL, marcas: [{ em: aoLado(p, '+2 em Sabedoria e +1 em Constituição'), lado: 'd', sem: true }, AVANCAR] });
    await avanca(p);
    await clica(p, '#dlg button:has-text("Usar o conjunto")'); await p.waitForTimeout(400);
    await foto(p, 'criar-5-atributos', { area: PAINEL, marcas: [{ em: '#dlg button:has-text("Usar o conjunto")', lado: 'd' }, AVANCAR] });
    await avanca(p); for (const o of ['Dracônico', 'Élfico']) await opcao(p, o).click();
    await foto(p, 'criar-6-idiomas', { area: PAINEL });
    await avanca(p); for (const o of ['Intuição', 'Persuasão']) await opcao(p, o).click();
    await foto(p, 'criar-7-pericias', { area: PAINEL });
    await avanca(p); await opcao(p, 'Protetor').click(); await avanca(p);
    for (const o of ['Luz', 'Orientação', 'Taumaturgia']) await opcao(p, o).click();
    await foto(p, 'criar-8-magias', { area: PAINEL, marcas: [{ em: aoLado(p, 'Luz'), lado: 'd', sem: true }, { em: '#dlg [data-ler]:right-of(b:text-is("Luz"))', lado: 'e' }] });
    for (const o of ['Bênção', 'Curar Ferimentos', 'Escudo da Fé', 'Raio Guia']) await opcao(p, o).click();
    await avanca(p);
  },
  async equipamento(e) {
    const p = e.p;
    await foto(p, 'criar-9-equipamento', { area: PAINEL, marcas: [{ em: '#dlg b:text-is("Opção A") >> nth=0', lado: 'd', sem: true, dy: -9 }, { em: '#dlg b:text-is("Opção A") >> nth=1', lado: 'd', sem: true, dy: -9 }, AVANCAR] });
    await avanca(p);
    await foto(p, 'criar-10-resumo', { area: PAINEL, marcas: [{ em: '#dlg button:has-text("Concluir")', lado: 'e' }] });
    await clica(p, '#dlg button:has-text("Concluir")'); await p.waitForTimeout(1500);
  },
  async olho(e) {
    const p = e.p;
    // em 900 de altura o botão Pronto nasce embaixo da barra: rola a coluna, como a pessoa faria
    await p.mouse.move(1150, 500); await p.mouse.wheel(0, 600); await p.waitForTimeout(500);
    await foto(p, 'olho', { area: [0, 76, 1440, 824], marcas: [{ em: 'main :text-is("Pupila")', lado: 'd', sem: true }, { em: 'main :text-is("Cor")', lado: 'd', sem: true }, { em: '[data-volta-olho]', lado: 'd' }] });
    await clica(p, '[data-volta-olho]'); await p.waitForTimeout(1200);
    e.fid = await p.evaluate(() => window.CENTRAL.F().id);
    await foto(p, 'ficha-pronta');
  },
  async campanha(e) {
    const p = e.p; await vaiPara(p, 'campanhas');
    // a mestre abre a campanha: é o aparelho dela que publica o resumo dos personagens para a mesa
    e.h = await entra(e, 'Helena', { olho: false, deviceScaleFactor: 1 });
    await vaiPara(e.h, 'campanhas'); await aciona(e.h, `button:has-text("${C.CAMP_NOME}")`); await e.h.waitForTimeout(1500);
    await p.fill('#u-ccod', C.COD);
    await foto(p, 'codigo', { area: [0, 0, 1440, 700], marcas: [{ em: '#u-ccod', lado: 'c', dx: 130 }, { em: '#u-ccod >> xpath=following::button[1]', lado: 'd' }] });
    await clica(p, '#u-ccod >> xpath=following::button[1]'); await p.waitForTimeout(1800);
    const nara = 'main button:has-text("Nara Brisalume")';
    await foto(p, 'campanha-entrei', { area: [0, 0, 1000, 900], marcas: [{ em: nara, lado: 'd', dx: 10 }] });
    await clica(p, nara); await p.waitForTimeout(3000);
    await foto(p, 'campanha-pronta', { area: [0, 0, 1000, 900], marcas: [{ em: '#nvc [data-a=comb]', lado: 'b' }, { em: '#nvc [data-a=mapa]', lado: 'b' }, { em: '#nvc [data-a=pers]', lado: 'b' }] });
  },
  async ficha(e) {
    const p = e.p; await naFicha(p);
    await foto(p, 'ficha-partes', { marcas: [{ em: '.passos', lado: 'd', sem: true, caixa: true, dx: -4 }, { em: [206, 130, 160, 60], lado: 'e', sem: true }, { em: '[role=tablist]:has(#fa-ed)', lado: 'c' }, { em: '#acb .acbt', lado: 'e' }, { em: DADO, lado: 'e' }] });
    await p.evaluate(() => { window.FIXO = .7; });
    const intui = '[data-r=p][data-x="Intuição"]';
    await p.mouse.move(1050, 600); await p.mouse.wheel(0, 260); await p.waitForTimeout(400);
    await clica(p, intui); await p.waitForTimeout(1300);
    await foto(p, 'ficha-rolar', { area: [650, 225, 790, 675], marcas: [{ em: intui, lado: 'e', dx: 2 }, { em: '#rol button:has-text("Vantagem")', lado: 'b' }] });
    await clica(p, '#rol [data-ra=fecha]');
    await clica(p, '#fa-mag'); await p.waitForTimeout(500);
    await foto(p, 'ficha-magias', { area: [370, 150, 1070, 632], marcas: [{ em: [452, 390, 34, 74], lado: 'd' }, { em: 'button:has-text("Escolher magias")', lado: 'd' }, { em: '[data-pn=mag] summary:has-text("Luz") b, [data-pn=mag] summary:has-text("Luz")', lado: 'd', sem: true, dx: 90 }] });
    await clica(p, '#fa-eq'); await p.waitForTimeout(500);
    await foto(p, 'ficha-mochila', { area: [370, 150, 1070, 600], marcas: [{ em: '[data-pn=eq] :text-is("PO")', lado: 'c' }, { em: 'button:has-text("Adicionar item")', lado: 'b' }, { em: '[data-pn=eq] :text-is("Em uso")', lado: 'c', dy: 3 }] });
    await clica(p, '#fa-car'); await p.waitForTimeout(500);
    await foto(p, 'ficha-caracteristicas', { area: [370, 150, 1070, 632] });
    await clica(p, '#fa-pers'); await p.waitForTimeout(500);
    await foto(p, 'ficha-perfil', { area: [370, 150, 1070, 632] });
  },
  async compendio(e) {
    const p = e.p; await vaiPara(p, 'compendio');
    await foto(p, 'compendio', { marcas: [{ em: '#q', lado: 'd' }, { em: '.co [data-pt=magias]', lado: 'e', sem: true, dx: 4 }] });
    await clica(p, '.co [data-pt=magias]'); await p.waitForTimeout(500); await clica(p, 'main button:has-text("Filtrar"), main summary:has-text("Filtrar")');
    await p.locator('main select[id*=cl]:visible, main select:visible').first().selectOption('Clérigo'); await p.waitForTimeout(300);
    await p.locator('main select:visible').nth(1).selectOption({ label: '1º círculo' }); await p.waitForTimeout(500);
    await foto(p, 'compendio-filtro', { area: [0, 60, 760, 840], marcas: [{ em: 'main :is(button, summary):has-text("filtros")', lado: 'd' }, { em: 'main select:visible >> nth=0', lado: 'e', dx: 6 }, { em: 'main select:visible >> nth=1', lado: 'd' }] });
    await clica(p, 'main button:has-text("Raio Guia"), main a:has-text("Raio Guia")'); await p.waitForTimeout(1200);
    await foto(p, 'compendio-magia', { marcas: [{ em: '.pg button:text-is("Salvar")', lado: 'e' }, { em: '.pg button:text-is("Fechar")', lado: 'd' }] });
  },
  async luta(e) {
    const { p, h } = e;
    await C.luta(e.m.helena, e.fid); await h.waitForTimeout(1200);
    await aciona(h, '#nvc [data-a=comb]'); await h.waitForTimeout(900); await aciona(h, 'button:has-text("Próximo turno")');
    await p.locator('.marca').first().click(); await p.waitForTimeout(1500);
    await foto(p, 'inicio-luta', { area: [0, 720, 1440, 180], marcas: [{ em: 'main button:has-text("Voltar para a luta")', lado: 'e' }] });
    await clica(p, 'main button:has-text("Voltar para a luta")'); await p.waitForTimeout(1800);
    await foto(p, 'combate-tela', { marcas: [{ em: '.rod :text-is("É a sua vez")', lado: 'd', sem: true }, { em: '.cilio:has-text("Nara")', lado: 'e', sem: true, caixa: true }, { em: '.ainda', lado: 'e', dx: 10, sem: true, caixa: true }, { em: '.grupos button', lado: 'e' }] });
    await clica(p, '.acoes button:has-text("Raio Guia")'); await p.waitForTimeout(500);
    await clica(p, '.grupos button:has-text("À mão")'); await p.waitForTimeout(300);
    await clica(p, '.acoes button:has-text("Raio Guia")'); await p.waitForTimeout(900);
    await foto(p, 'combate-escolher', { marcas: [{ em: '.acoes button:has-text("Raio Guia")', lado: 'b', dx: -70, sem: true, caixa: true }, { em: '.cilio:has-text("Salteador")', lado: 'e', sem: true, caixa: true }, { em: '.carta .amendoa', lado: 'b' }] });
  },
  async golpe(e) {
    const p = e.p;
    await clica(p, '.carta .amendoa'); await p.waitForTimeout(3500);
    await foto(p, 'combate-acertou', { marcas: [{ em: '.placa.esq', lado: 'c', sem: true, caixa: true }, { em: '.placa.dir :is(button, a), [data-dano]:visible', lado: 'b' }] });
    await clica(p, '[data-dano]:visible'); await p.waitForTimeout(3500);
    await clica(p, '#rol [data-ra=fecha]'); await p.waitForTimeout(500);
    await foto(p, 'combate-dano', { marcas: [{ em: '.placa.dir', lado: 'c', sem: true, caixa: true }, { em: '.eco', lado: 'e', sem: true, caixa: true }, { em: '.esps', lado: 'd', sem: true, caixa: true, dx: -42, dy: 8 }] });
    await foto(p, 'combate-vida', { area: [0, 560, 430, 340], marcas: [{ em: '.passos [data-q="-1"]', lado: 'b' }, { em: 'button:has-text("Outro valor")', lado: 'c' }] });
    await clica(p, 'button:has-text("Outro valor")'); await p.waitForTimeout(400);
    await p.locator('.vida input:not([type=checkbox]):visible').last().fill('6'); await clica(p, '.vida button:text-is("Dano"):visible'); await p.waitForTimeout(1500);
    await clica(p, 'button:has-text("Outro valor")'); await p.waitForTimeout(400);
    await foto(p, 'combate-ferida', { area: [0, 560, 430, 340] });
  },
  async desfazer(e) {
    const p = e.p;
    await clica(p, 'button:has-text("Ficha inteira")'); await p.waitForTimeout(900); await clica(p, '#fa-comb'); await p.waitForTimeout(300); await p.locator('#desfaz').scrollIntoViewIfNeeded();
    await foto(p, 'desfazer', { marcas: [{ em: '#desfaz', lado: 'd' }, { em: '.cima button:has-text("Combate")', lado: 'b' }] });
    await clica(p, '#desfaz'); await p.waitForTimeout(700);
  },
  async atacar(e) {
    const p = e.p;
    await clica(p, '#fa-mag'); await clica(p, '#fa-comb'); await p.waitForTimeout(400);
    await p.mouse.move(1050, 500); await p.mouse.wheel(0, -2000); await p.waitForTimeout(300);
    await foto(p, 'atacar-ficha', { area: [650, 150, 790, 350], marcas: [{ em: '.atq button:has-text("+4")', lado: 'e', dx: 4 }] });
    await p.locator('.atq button', { hasText: '+4' }).first().click(); await p.waitForTimeout(1300);
    await foto(p, 'atacar-acerto', { area: [1012, 462, 428, 438], marcas: [{ em: '#rol [data-ra=dano]', lado: 'd', n: 2 }] });
    await clica(p, '#rol [data-ra=dano]'); await p.waitForTimeout(1300);
    await foto(p, 'atacar-dano', { area: [1012, 535, 428, 365] });
    await clica(p, '#rol [data-ra=fecha]');
    await clica(p, '.cima button:has-text("Combate")'); await p.waitForTimeout(1200);
  },
  async cura(e) {
    const p = e.p;
    await clica(p, 'button:has-text("Novo turno"):visible'); await p.waitForTimeout(500);
    await clica(p, '.passos [data-q="-1"]'); await clica(p, '.passos [data-q="-1"]'); await clica(p, '.passos [data-q="-1"]');
    await clica(p, '[data-lg=mag]'); await p.waitForTimeout(900);
    await foto(p, 'combate-magias', { marcas: [{ em: '[data-lg=mag]', lado: 'c' }, { em: '.cba button:has-text("Curar Ferimentos")', lado: 'e' }] });
    await clica(p, '.cba button:has-text("Curar Ferimentos")'); await p.waitForTimeout(900);
    await clica(p, '.carta .amendoa'); await p.waitForTimeout(3500);
    await foto(p, 'combate-cura');
  },
  async caiu(e) {
    const p = e.p;
    await clica(p, '.passos [data-q="-10"]'); await p.waitForTimeout(1500);
    await clica(p, '#rol [data-ra=fecha]'); await p.waitForTimeout(400);
    await foto(p, 'combate-zero', { area: [0, 400, 640, 500] });
    await clica(p, '.passos [data-q="10"]'); await p.waitForTimeout(600);
  },
  // a mestre desenha o mapa e põe as outras peças; a Marina põe a dela
  async mapa(e) {
    const { p, h } = e;
    await aciona(h, '#nvc [data-a=mapa]'); await h.waitForTimeout(700); await aciona(h, '[data-zero]'); await h.waitForTimeout(700);
    for (const r of [[3, 3, 10, 9], [12, 3, 21, 8], [10, 5, 12, 7], [13, 10, 20, 15], [15, 8, 17, 10]]) {
      await aciona(h, '[data-fer=sala]');
      const q = await h.evaluate(a => { const r = document.querySelector('.zbox').getBoundingClientRect(), V = window.NOVO.T.W, f = (x, y) => [r.left + V.tx + x * 48 * V.s, r.top + V.ty + y * 48 * V.s]; return [...f(a[0], a[1]), ...f(a[2], a[3])]; }, r);
      await h.mouse.move(q[0], q[1]); await h.mouse.down(); await h.mouse.move((q[0] + q[2]) / 2, (q[1] + q[3]) / 2); await h.mouse.move(q[2], q[3]); await h.mouse.up(); await h.waitForTimeout(150);
    }
    await h.fill('#zn', 'Porão da Estalagem'); await aciona(h, '[data-zpronto]');
    await h.waitForSelector('[data-m=mpon]', { state: 'attached', timeout: 15000 }); await aciona(h, '[data-m=mpon]');
    const mid = await h.evaluate(() => window.CENTRAL.MV.m), peca = (id, o) => C.admin.poe(`campanhas/${C.CAMP}/tokens/${id}`, { m: mid, f: '', dono: '', cb: '', cor: '#444', t: 1, at: Date.now(), ...o });
    await peca('t1', { x: 5, y: 5, n: 'Tobias Ferrolho', f: 'f-tobias', dono: e.m.rafael.uid }); await peca('t2', { x: 6, y: 7, n: 'Kestra Nun', f: 'f-kestra', dono: e.m.diego.uid });
    await peca('t3', { x: 14, y: 4, n: 'Salteador da Ponte', cb: 'm1' }); await peca('t4', { x: 18, y: 5, n: 'Cão de Fuligem', cb: 'm2' });
    await clica(p, '#nvc [data-a=mapa]'); await p.waitForTimeout(2000);
    await clica(p, '.abas button:has-text("Minha peça")'); await p.waitForTimeout(800);
    await foto(p, 'mapa-colocar', { marcas: [{ em: '.abas button:has-text("Minha peça")', lado: 'c' }, { em: '.pn button:has-text("Colocar")', lado: 'c' }] });
    await clica(p, '.pn button:has-text("Colocar")'); await p.waitForTimeout(1500); await clica(p, '.pn .fechap'); await p.waitForTimeout(800);
    e.casa = (x, y) => p.evaluate(([x, y]) => { const C = window.CENTRAL, V = C.MV, r = document.querySelector('#mapa-box').getBoundingClientRect(), cs = C.mpCel(C.MPS[V.c][V.m]); return [r.left + V.tx + (x + .5) * cs * V.s, r.top + V.ty + (y + .5) * cs * V.s]; }, [x, y]);
    const [ax, ay] = await e.casa(15, 10);
    await foto(p, 'mapa-peca', { marcas: [{ em: [ax - 20, ay - 20, 40, 40], lado: 'd' }, { em: '.ferr button:has-text("Mais perto")', lado: 'e' }, { em: '.ferr button:has-text("Medir")', lado: 'b' }] });
  },
  async mapa2(e) {
    const p = e.p, arrasta = async (a, b, solta = 1) => { const [x, y] = await e.casa(...a), [u, v] = await e.casa(...b); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + u) / 2, (y + v) / 2); await p.mouse.move(u, v); await p.waitForTimeout(300); if (solta) await p.mouse.up(); };
    await arrasta([15, 10], [14, 7]); await p.waitForTimeout(1000);
    await foto(p, 'mapa-movi', { area: [260, 100, 760, 560] });
    await clica(p, '.ferr button:has-text("Medir")'); await arrasta([13, 12], [19, 12]); await p.waitForTimeout(500);
    await foto(p, 'mapa-medir', { area: [260, 100, 1180, 800], marcas: [{ em: '.ferr button:has-text("Medir")', lado: 'b' }] });
    await clica(p, '.ferr button:has-text("Medir")');
    const [x, y] = await e.casa(19, 4); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(1000); await p.mouse.up();
    await tira(p, 'mapa-apontar', { area: [260, 100, 760, 560], espera: 100 });
  },
  async itens(e) {
    const p = e.p; await naFicha(p);
    await clica(p, '#fa-eq'); await clica(p, 'button:has-text("Adicionar item")'); await p.waitForTimeout(500);
    await p.fill('#dbus', 'poção'); await p.waitForTimeout(500);
    await foto(p, 'item-adicionar', { area: [745, 0, 695, 330], marcas: [{ em: '#dbus', lado: 'c', dx: 200 }, { em: '#dlg [data-mais]', lado: 'b' }] });
    await clica(p, '#dlg [data-mais]'); await clica(p, '#dlg button:has-text("Pronto")'); await p.waitForTimeout(500);
    const s = '[data-pn=eq] summary:has-text("Poção de Cura")'; await rola(p, s); await clica(p, s); await p.waitForTimeout(400);
    await rola(p, s);
    await foto(p, 'item-aberto', { area: [370, 220, 1070, 562], marcas: [{ em: '[data-pn=eq] details[open] input[type=text]:visible, [data-pn=eq] details[open] input[inputmode]:visible, [data-pn=eq] details[open] input[type=number]:visible', lado: 'c', dx: 90 }, { em: '[data-pn=eq] button:has-text("Tirar da ficha"):visible', lado: 'd' }] });
  },
  async descanso(e) {
    const p = e.p; await naFicha(p);
    await rola(p, '[data-desc=L]'); await foto(p, 'descanso', { area: [690, 225, 750, 610], marcas: [{ em: '[data-desc=C]', lado: 'c' }, { em: '[data-desc=L]', lado: 'c' }] });
    await clica(p, '[data-desc=L]'); await p.waitForTimeout(700);
    await rola(p, '#desfaz'); await foto(p, 'descanso-feito', { area: [690, 225, 750, 610], marcas: [{ em: '#desfaz', lado: 'd' }] });
  },
  async celular(e) {
    const c = e.c = await entra(e, 'Marina', CEL);
    await aciona(c, '.pal[data-ir=ficha]'); await c.waitForTimeout(900); if (await c.locator('.fs2 [data-abre]').count()) await aciona(c, '.fs2 [data-abre]'); await c.waitForTimeout(900);
    await foto(c, 'cel-ficha', { marcas: [{ em: '#nav', lado: 'b', sem: true, caixa: true, dx: 115 }, { em: '[role=tablist]:has(#fa-ed)', lado: 'c', dy: 2, sem: true, caixa: true, dx: 150 }, { em: '#acb .acbt', lado: 'c', dx: -36 }] });
    await aciona(c, '.cima button:has-text("Combate"), button:has-text("Combate, rodada")'); await c.waitForTimeout(1500);
    await foto(c, 'cel-combate', { marcas: [{ em: '.grupos button', lado: 'c' }, { em: '.acoes button:has-text("Raio Guia"), .cba button:has-text("Raio Guia")', lado: 'd', sem: true, dx: 2 }] });
    await aciona(c, '#nvc [data-a=mapa]'); await c.waitForTimeout(1800);
    await foto(c, 'cel-mapa', { marcas: [{ em: '.abas button:has-text("Minha peça")', lado: 'c' }, { em: '.ferr button:has-text("Tudo")', lado: 'e' }] });
  },
  async nivel(e) {
    const p = e.p; await naFicha(p); await clica(p, '#fa-ed'); await p.waitForTimeout(500);
    await foto(p, 'nivel-subir', { area: [340, 150, 1100, 330], marcas: [{ em: '#subir', lado: 'e', dx: 4 }] });
    await clica(p, '#subir'); await p.waitForTimeout(600);
    await avanca(p); await foto(p, 'nivel-pv', { area: PAINEL, marcas: [{ em: '#dlg b:has-text("Valor fixo")', lado: 'd', sem: true, dx: 30, dy: 8 }, { em: '#dlg b:has-text("Jogar 1d8")', lado: 'd', sem: true, dx: 62, dy: 8 }, AVANCAR] });
    await avanca(p);
    await opcao(p, 'Comando').click(); await p.waitForTimeout(700);   // escolhida a última, a janela avança sozinha
    await foto(p, 'nivel-resumo', { area: PAINEL, marcas: [{ em: '#dlg button:has-text("Concluir nível 2")', lado: 'e' }] });
    await clica(p, '#dlg button:has-text("Concluir nível 2")'); await p.waitForTimeout(1200);
    await foto(p, 'nivel-pronto', { area: [0, 60, 1440, 520], marcas: [{ em: 'main button:text-is("Desfazer"):visible', lado: 'd' }] });
  },
  async antigo(e) {
    const p = await entra(e, 'Marina', { visual: null });
    await foto(p, 'antigo-ir', { area: [0, 720, 1440, 180], marcas: [{ em: '#visual', lado: 'e' }] });
    await p.click('#visual'); await p.waitForTimeout(2500);
    await rola(p, '#visual'); await p.waitForTimeout(500);
    await foto(p, 'antigo-voltar', { area: [180, 130, 1000, 770], marcas: [{ em: '#visual', lado: 'd' }] });
    await p.click('#visual'); await p.waitForTimeout(2500); if (!await p.evaluate(() => document.documentElement.classList.contains('nv'))) throw new Error('não voltou ao visual novo');
    await p.context().close();
    const c = e.c; await aciona(c, '#nv-camp'); await c.waitForTimeout(500); await aciona(c, '.marca'); await c.waitForTimeout(900); await aciona(c, '.pal[data-ir=ficha]'); await c.waitForTimeout(900);
    await rola(c, '#visual'); await c.waitForTimeout(400);
    await foto(c, 'cel-antigo', { area: [0, 400, 390, 444], marcas: [{ em: '#visual', lado: 'b' }] });
  },
  async caderno(e) {
    const p = e.p = await entra(e, 'Marina');
    await aciona(p, '.pal[data-ir=campanhas], .pal:has-text("Campanhas")'); await p.waitForTimeout(1200);
    if (await p.evaluate(() => document.body.dataset.tela) == 'campanhas') await clica(p, 'main button:has-text("As Lanternas"), main a:has-text("As Lanternas")');
    await p.waitForTimeout(1200); await clica(p, '#nvc :text-is("Mesa")'); await p.waitForTimeout(900);
    await clica(p, 'button:text-is("Caderno")'); await p.waitForTimeout(500); await clica(p, 'button:has-text("Nova sessão")'); await p.waitForTimeout(1200);
    await p.fill('.npt', 'O porão da estalagem'); await p.fill('.npi textarea', 'Achamos três lanternas acesas e nenhuma vela. Tobias ficou com a chave.'); await p.locator('.npi textarea').blur(); await p.waitForTimeout(1500);
    await foto(p, 'caderno', { area: [0, 60, 960, 560], marcas: [{ em: 'button:text-is("Caderno")', lado: 'b' }, { em: '.npt', lado: 'c', dx: 130 }, { em: 'button:has-text("Novo post-it")', lado: 'd' }] });
  },
};
async function abre() { const e = {}; e.b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--disable-features=LocalNetworkAccessChecks', '--lang=pt-BR'], env: { ...process.env, LANGUAGE: 'pt_BR' } }); await e.b.newContext(); return e; }
module.exports = { ETAPAS, abre, entra, contexto, foto, clica, aciona, CEL };
if (require.main === module) (async () => {
  const e = await abre();
  for (const n in ETAPAS) { const t = Date.now(); await ETAPAS[n](e); console.log(n, ((Date.now() - t) / 1000).toFixed(0) + ' s'); }
  await e.b.close();
})().catch(x => { console.error(x); process.exit(1); });
