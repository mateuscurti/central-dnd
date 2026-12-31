// Refaz todos os prints do guia do mestre: anda pelo site como a Helena, no emulador, e fotografa cada passo.
// Uso, com o emulador ligado (npm run emulador, em testes/):  node guia/prints-mestre.js
const path = require('path'), C = require('./cenario'), G = require('./prints');
const { clica, aciona, entra, contexto, CEL } = G, PASTA = path.join(__dirname, 'prints-mestre');
const foto = (p, nome, o) => G.foto(p, nome, { pasta: PASTA, ...o });
const tem = (p, s) => p.locator(s).count();
const menu = async (p, t) => { await clica(p, `#nvc button:has-text("${t}"), #nvc a:has-text("${t}")`); await p.waitForTimeout(1500); };
const rolaAte = async (p, s) => { await p.locator(s).first().evaluate(x => x.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(400); };
const nome = t => `.me li:has-text("${t}")`;
const escolhe = async (p, t) => { await clica(p, nome(t) + ' .qm'); await p.waitForTimeout(900); };
const dado = (p, v) => p.evaluate(v => { window.FIXO = v; }, v);
const passa = async (p, ate) => { for (let i = 0; i < 9 && !await tem(p, `.me .gen li.vez:has-text("${ate}")`); i++) { await clica(p, '#nv-prox'); await p.waitForTimeout(900); } };
const ALVO = '.me .miolo', FAIXA = [0, 700, 1440, 200], TELA = [0, 60, 1440, 840];
// o olho do meio, com folga para os números
const meio = (dx = 0) => [440 - dx, 150, 560 + 2 * dx, 500];
const arrasta = async (p, a, b) => { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); await p.mouse.move(...b); await p.mouse.up(); await p.waitForTimeout(250); };
const noDesenho = (p, x, y) => p.evaluate(([x, y]) => { const r = document.querySelector('.zbox').getBoundingClientRect(), V = window.NOVO.T.W; return [r.left + V.tx + x * 48 * V.s, r.top + V.ty + y * 48 * V.s]; }, [x, y]);
const casa = (p, x, y) => p.evaluate(([x, y]) => { const C = window.CENTRAL, V = C.MV, r = document.querySelector('#mapa-box').getBoundingClientRect(), cs = C.mpCel(C.MPS[V.c][V.m]); return [r.left + V.tx + (x + .5) * cs * V.s, r.top + V.ty + (y + .5) * cs * V.s]; }, [x, y]);
const pecas = p => p.evaluate(() => { const C = window.CENTRAL, V = C.MV; return C.mpToks(V.c, V.m).map(t => [t.n, t.x, t.y]); });

// e passa de uma etapa para a outra: { b, h (Helena), m (Helena, Rafael, Diego, Marina), camp }
const ETAPAS = {
  async conta(e) {
    await C.limpa(); e.m = { helena: await C.conta('Helena') };
    const p = await contexto(e); await p.waitForTimeout(800);
    await foto(p, 'entrar', { marcas: [{ em: 'button:text-is("Criar conta")', lado: 'd' }] });
    await clica(p, 'button:text-is("Criar conta")'); await p.waitForTimeout(500);
    await p.fill('#u-nome', 'Helena'); await p.locator('input[type=password]:visible').first().fill(C.SENHA);
    await foto(p, 'criar-conta', { area: [0, 170, 690, 640], marcas: [{ em: '#u-nome', lado: 'd' }, { em: 'input[type=password]:visible', lado: 'd' }, { em: 'form[data-form=conta] .btn.hot', lado: 'd' }] });
    await p.context().close();
    const h = e.h = await entra(e, 'Helena');
    await foto(h, 'inicio', { marcas: [{ em: '.pal:has-text("Campanhas")', lado: 'b', sem: true, caixa: true, dy: -112 }] });
    await clica(h, '.pal:has-text("Campanhas")'); await h.waitForTimeout(1200);
    await foto(h, 'campanhas', { area: [0, 280, 760, 380], marcas: [{ em: 'button:has-text("Criar uma campanha")', lado: 'd' }] });
    await clica(h, 'button:has-text("Criar uma campanha")'); await h.waitForTimeout(700);
    await h.fill('#u-cnome', C.CAMP_NOME); await h.locator('#u-cm').selectOption('eu'); await h.locator('#u-cnome').evaluate(x => { x.blur(); x.scrollLeft = 0; });
    await foto(h, 'criar-campanha', { area: [0, 280, 760, 380], marcas: [{ em: '#u-cnome', lado: 'c', dx: 78 }, { em: '#u-cm', lado: 'c', dx: 50 }, { em: 'button:has-text("Criar campanha")', lado: 'c' }] });
    await clica(h, 'button:has-text("Criar campanha")'); await h.waitForTimeout(2500);
    // o código e a cor saem no sorteio: troca pela campanha do cenário, para a imagem sair sempre igual
    const cod = (await C.admin.lista('codigos'))[0], nova = await C.admin.le('campanhas/' + cod.camp); e.camp = C.CAMP;
    await C.admin.podeApagar('campanhas/' + cod.camp); await C.admin.podeApagar('codigos/' + nova.cod);
    await C.admin.poe('campanhas/' + C.CAMP, { ...nova, cod: C.COD }); await C.admin.poe('codigos/' + C.COD, { camp: C.CAMP });
    await h.reload(); await h.waitForFunction(() => document.documentElement.classList.contains('pronto') && document.body.dataset.tela); await h.waitForTimeout(1500);
    if (await h.evaluate(() => document.body.dataset.tela) != 'campanha') { if (await tem(h, '.pal:has-text("Campanhas"):visible')) await clica(h, '.pal:has-text("Campanhas")'); await h.waitForTimeout(1200); if (await tem(h, '.cs [data-m=camp]')) await clica(h, '.cs [data-m=camp]'); await h.waitForTimeout(2000); }
    await foto(h, 'campanha-codigo', { marcas: [{ em: '.cp button:text-is("Copiar")', lado: 'e' }] });
  },
  async mesa(e) {
    const h = e.h; const [rafael, diego, marina] = await C.grupo(e.camp, e.m.helena); Object.assign(e.m, { rafael, diego, marina });
    await h.waitForTimeout(3000);
    await foto(h, 'campanha', { marcas: [{ em: '#nvc', lado: 'd' }, { em: '.cp .duo button >> nth=1', lado: 'd', sem: true, caixa: true }, { em: '.cp .corpo summary:has-text("Kestra")', lado: 'd', sem: true }, { em: '.cp button:text-is("Copiar")', lado: 'e' }] });
    await clica(h, '.cp .corpo summary:has-text("Nara")'); await h.waitForTimeout(700); await rolaAte(h, '.cp .corpo [data-m=abreF][data-a=f-nara]');
    await h.locator('.cp .corpo details[open] input:visible').first().fill('3');
    await foto(h, 'jogador-aberto', { area: [0, 160, 720, 660], marcas: [{ em: '.cp .corpo details[open] input:visible', lado: 'c', dx: 40 }, { em: '.cp .corpo details[open] button:text-is("Dano")', lado: 'c' }, { em: '.cp .corpo [data-m=abreF][data-a=f-nara]', lado: 'c', dx: 48 }] });
    await clica(h, '.cp .corpo details[open] button:text-is("Dano")'); await h.waitForTimeout(1800); await h.locator('.cp .corpo').evaluate(x => { x.scrollTop = 0; });
    await foto(h, 'jogador-dano', { area: [0, 160, 720, 420] });
    await clica(h, '.cp .corpo [data-m=abreF][data-a=f-nara]'); await h.waitForTimeout(2200);
    await foto(h, 'ficha-aberta', { marcas: [{ em: '.cima button:has-text("As Lanternas"), .cima a:has-text("As Lanternas")', lado: 'e' }, { em: '[role=tablist]:has(#fa-ed)', lado: 'c' }] });
    await clica(h, '#fa-ed'); await h.waitForTimeout(900);
    await foto(h, 'ficha-nivel', { area: [340, 150, 1100, 330], marcas: [{ em: '#subir', lado: 'e', dx: 4 }] });
    await clica(h, '.cima button:has-text("As Lanternas"), .cima a:has-text("As Lanternas")'); await h.waitForTimeout(1500);
    await rolaAte(h, '.cp .corpo summary:has-text("Capa e cor")'); await clica(h, '.cp .corpo summary:has-text("Capa e cor")'); await h.waitForTimeout(600); await rolaAte(h, '.cp .corpo button:has-text("Pôr capa")');
    await foto(h, 'campanha-ajustes', { area: [0, 340, 720, 560] });
  },
  async monstros(e) {
    const h = e.h; await menu(h, 'Monstros'); await h.waitForTimeout(800);
    await foto(h, 'monstros', { marcas: [{ em: '#bq', lado: 'c' }, { em: '#lm-add', lado: 'b' }] });
    await clica(h, '#lm-add'); await h.waitForTimeout(900);
    await foto(h, 'monstro-pedir', { area: [760, 60, 680, 500], marcas: [{ em: '.lm button:has-text("Copiar texto pronto")', lado: 'd' }] });
    await h.fill('#u-mt', C.SALTEADOR + '\n---\n' + C.CAO); await h.waitForTimeout(500);
    await rolaAte(h, '.lm button:has-text("Transformar em ficha")');
    await foto(h, 'monstro-colar', { area: [760, 60, 680, 840], marcas: [{ em: '#u-mt', lado: 'e' }, { em: '.lm button:has-text("Transformar em ficha")', lado: 'b' }] });
    await clica(h, '.lm button:has-text("Transformar em ficha")'); await h.waitForTimeout(1200);
    await foto(h, 'monstro-lidas', { area: [860, 60, 580, 480], marcas: [{ em: '.lm .prev summary', lado: 'd', sem: true }, { em: '.lm button:has-text("Guardar as 2 fichas")', lado: 'b' }] });
    await clica(h, '.lm button:has-text("Guardar as 2 fichas")'); await h.waitForTimeout(2200);
    await h.fill('#bq', 'fuligem'); await h.waitForTimeout(900);
    await foto(h, 'monstro-busca', { marcas: [{ em: '#bq', lado: 'd' }, { em: '.lm button:has-text("Cão de Fuligem")', lado: 'e' }] });
    await h.keyboard.press('Enter'); await h.waitForTimeout(1600);
    await foto(h, 'monstro-ficha', { marcas: [{ em: '#la-toda', lado: 'c' }, { em: '.lm [data-fora]', lado: 'c' }] });
    await clica(h, '#la-toda'); await h.waitForTimeout(900);
    await foto(h, 'monstro-conferir', { area: [860, 60, 580, 840], marcas: [{ em: '.lm button:has-text("Conferi com o livro")', lado: 'e' }] });
    await clica(h, '.lm button:has-text("Conferi com o livro")'); await h.waitForTimeout(900);
  },
  async itens(e) {
    const h = e.h; await menu(h, 'Itens'); await h.waitForTimeout(900);
    await clica(h, '#it-novo'); await h.waitForTimeout(700);
    await h.fill('#u-in', 'Chave de Vidro Fumê'); await h.fill('#u-id', 'Abre qualquer tranca uma vez por noite.\nIncomum. Pede sintonia.\nFica quente quando há alguém do outro lado da porta.'); await h.waitForTimeout(700);
    await foto(h, 'item-escrever', { area: [180, 60, 1170, 700], marcas: [{ em: '#u-in', lado: 'e' }, { em: '#u-id', lado: 'e' }, { em: '.novo2 .amendoa', lado: 'd' }] });
    await clica(h, '.novo2 .amendoa'); await h.waitForTimeout(1500);
    await foto(h, 'item-mandar', { marcas: [{ em: '.quem button:has-text("Kestra")', lado: 'c' }] });
    await clica(h, '.quem button:has-text("Kestra")'); await h.waitForTimeout(1800);
    await foto(h, 'item-foi', { area: [0, 740, 1440, 160] });
    await clica(h, '.itn [data-fora]'); await h.waitForTimeout(1500);
    await foto(h, 'itens', { marcas: [{ em: '#it-novo', lado: 'c' }, { em: '.itn button:has-text("Chave de Vidro")', lado: 'd' }] });
  },
  async montar(e) {
    const h = e.h; await dado(h, .7); await menu(h, 'Combate'); await h.waitForTimeout(800);
    if (await tem(h, '.me button:text-is("Limpar"):visible')) { await clica(h, '.me button:text-is("Limpar")'); await h.waitForTimeout(600); }
    await h.fill('#mb', 'fuligem'); await h.waitForTimeout(500); await clica(h, nome('Cão de Fuligem') + ' [aria-label=Mais]'); await h.waitForTimeout(500);
    await h.fill('#mb', 'salteador'); await h.waitForTimeout(500); for (const i of [1, 2]) { await clica(h, nome('Salteador da Ponte') + ' [aria-label=Mais]'); await h.waitForTimeout(500); }
    await foto(h, 'luta-montar', { marcas: [{ em: nome('Kestra') + ' .qm b', lado: 'c' }, { em: '#mb', lado: 'e' }, { em: nome('Cão de Fuligem') + ' [aria-label=Mais]', lado: 'd', dx: -7 }, { em: '.me [data-poe]', lado: 'd' }] });
    await clica(h, '.me [data-poe]'); await h.waitForTimeout(2500);
    await foto(h, 'luta-preparo', { marcas: [{ em: nome('Kestra') + ' .ini2 input', lado: 'd' }, { em: '#nv-prox', lado: 'd' }] });
    for (const [n, v] of [['Kestra', '18'], ['Nara', '15'], ['Tobias', '9']]) { await h.locator(nome(n) + ' .ini2 input').first().click(); await h.keyboard.type(v); await h.keyboard.press('Tab'); await h.waitForTimeout(1300); }
    await clica(h, '#nv-prox'); await h.waitForTimeout(1500);
    await foto(h, 'luta-tela', { marcas: [{ em: [500, 180, 440, 440], lado: 'c', sem: true, dy: 36 }, { em: nome('Nara') + ' .qm b', lado: 'c' }, { em: nome('Salteador da Ponte 2') + ' .qm b', lado: 'c' }, { em: '#nv-prox', lado: 'c', dx: 60 }, { em: [40, 812, 172, 26], lado: 'c' }, { em: '.me button:has-text("Desfazer")', lado: 'c' }] });
  },
  async vez(e) {
    const h = e.h; await passa(h, 'Salteador');
    await foto(h, 'vez-criatura', { area: meio(120), marcas: [{ em: '.me [data-at]:has-text("Facão")', lado: 'e' }] });
    await clica(h, '.me [data-at]:has-text("Facão")'); await h.waitForTimeout(900);
    await foto(h, 'vez-alvo', { area: [0, 60, 1000, 640], marcas: [{ em: '.me .mirar:has-text("Nara") .qm b', lado: 'c' }] });
    await dado(h, .8); await clica(h, '.me .mirar:has-text("Nara") .qm'); await h.waitForTimeout(1500);
    await foto(h, 'vez-acertou', { area: [0, 60, 1000, 640], marcas: [{ em: '.me .miolo [data-desf]', lado: 'b' }] });
    await dado(h, .3); await clica(h, '.me .mirar:has-text("Tobias") .qm'); await h.waitForTimeout(1500);
    await foto(h, 'vez-errou', { area: meio(120) });
    await clica(h, '.me [data-fecha]').catch(() => {}); await passa(h, 'Cão'); await dado(h, .32);
    await clica(h, '.me [data-at]:has-text("Bafo")'); await h.waitForTimeout(1500);
    await foto(h, 'area-pergunta', { area: [0, 60, 1000, 640], marcas: [{ em: '.me .ap [data-ar$="|f"]', lado: 'b' }, { em: '.me .ap [data-ar$="|p"]', lado: 'b' }, { em: '.me .ap [data-ar$="|x"]', lado: 'b' }] });
    await clica(h, '.me .ap [data-ar$="|f"]'); await h.waitForTimeout(600); await clica(h, '.me .ap [data-ar$="|p"]'); await h.waitForTimeout(600); await clica(h, '.me .ap [data-ar$="|x"]'); await h.waitForTimeout(1300);
    await foto(h, 'area-feita', { area: [0, 60, 1000, 640] });
  },
  // a Marina lança uma magia no aparelho dela e o pedido chega para a mestre
  async chega(e) {
    const h = e.h, p = e.p = await entra(e, 'Marina'); await passa(h, 'Nara'); await dado(p, .44);
    if (await tem(p, 'main button:has-text("Voltar para a luta")')) await clica(p, 'main button:has-text("Voltar para a luta")'); else await menu(p, 'Combate');
    await p.waitForTimeout(2000); await clica(p, '.acoes button:has-text("Raio Guia")'); await p.waitForTimeout(800);
    await clica(p, '.carta .amendoa'); await p.waitForTimeout(3000); await p.locator('[data-dano]:visible').first().click(); await p.waitForTimeout(3500);
    await foto(h, 'pedido-chegou', { marcas: [{ em: '.me .faixa .recs', lado: 'c' }, { em: '.me .gen .ap button', lado: 'b' }] });
    await clica(h, '.me .gen .ap button'); await h.waitForTimeout(1500);
    await foto(h, 'pedido-feito', { area: [440, 60, 1000, 640] });
  },
  async paineis(e) {
    const h = e.h; await escolhe(h, 'Salteador da Ponte 2');
    if (await tem(h, '.me button:text-is("Dano e cura")')) { await clica(h, '.me button:text-is("Dano e cura")'); await h.waitForTimeout(600); }
    await h.locator('.me .gp input').fill('5');
    await foto(h, 'dano-mao', { area: [440, 60, 1000, 640], marcas: [{ em: nome('Salteador da Ponte 2') + ' .qm b', lado: 'c' }, { em: '.me .gp input', lado: 'e' }, { em: '.me .gp [data-a$=",dano"]', lado: 'e' }] });
    await clica(h, '.me .gp [data-a$=",dano"]'); await h.waitForTimeout(1500);
    await foto(h, 'dano-feito', { area: [440, 60, 1000, 640] });
    await clica(h, '.me [data-mais=cond]'); await h.waitForTimeout(1200); if (!await tem(h, '.me .olhar select')) await clica(h, '.me #cd-caido'); await h.waitForTimeout(1000);
    await foto(h, 'condicoes', { area: [850, 60, 590, 840], marcas: [{ em: '.me #cd-caido', lado: 'e' }, { em: '.me .olhar select', lado: 'b' }] });
    await clica(h, '.me [data-aba=mesa]'); await h.waitForTimeout(1000);
    await foto(h, 'na-mesa', { area: [850, 60, 590, 840], marcas: [{ em: '.me .olhar button:has-text("Esconder da mesa")', lado: 'e' }, { em: '.me .olhar button:has-text("Revelar o nome")', lado: 'd' }, { em: '.me .olhar button:has-text("Tirar da luta")', lado: 'e' }] });
    await clica(h, '.me [data-menos]'); await h.waitForTimeout(700);
    await escolhe(h, 'Nara'); await clica(h, '.me button:text-is("Ficha")'); await h.waitForTimeout(1200);
    await foto(h, 'painel-jogador', { area: [880, 60, 560, 340] });
    await clica(h, '.me [data-menos]'); await h.waitForTimeout(700);
    await clica(h, '.me [data-nova]'); await h.waitForTimeout(1200);
    for (const [i, v] of ['Corvo da Torre', '2', '3', '12', '14'].entries()) { await h.locator('.me .olhar .corpo input:visible').nth(i).fill(v); await h.waitForTimeout(250); }
    await foto(h, 'sem-ficha', { area: [880, 60, 560, 440], marcas: [{ em: '.me .olhar button:text-is("Adicionar")', lado: 'd' }] });
    await clica(h, '.me [data-menos]'); await h.waitForTimeout(700);
    await clica(h, '.me [data-gastos]'); await h.waitForTimeout(1200);
    await foto(h, 'gastos', { area: [880, 60, 560, 400] });
    await clica(h, '.me [data-menos]'); await h.waitForTimeout(700);
    await clica(h, '.fab'); await h.waitForTimeout(1000);
    await foto(h, 'dados', { area: [900, 500, 540, 400], marcas: [{ em: '#rol :text("Rolar escondido")', lado: 'c' }] });
    await clica(h, '#rol [data-ra=fecha]'); await h.waitForTimeout(500);
  },
  async desenho(e) {
    const h = e.h; await menu(h, 'Mapa');
    await foto(h, 'mapa-vazio', { marcas: [{ em: '[data-zero]', lado: 'd' }] });
    await clica(h, '[data-zero]'); await h.waitForTimeout(1200); await h.fill('#zn', 'Porão da Estalagem');
    for (const r of [[4, 5, 10, 12], [10, 8, 11, 9], [12, 4, 19, 9], [20, 11, 27, 17], [19, 6, 23, 8], [21, 7, 23, 11]]) await arrasta(h, await noDesenho(h, r[0], r[1]), await noDesenho(h, r[2], r[3]));
    const a = await noDesenho(h, 4, 5), b = await noDesenho(h, 10, 12);
    await foto(h, 'mapa-sala', { marcas: [{ em: '#zn', lado: 'c', dx: 60 }, { em: '[data-fer=sala]', lado: 'e' }, { em: [a[0] - 4, a[1] - 4, 8, 8], lado: 'e' }, { em: [b[0] - 4, b[1] - 4, 8, 8], lado: 'b' }] });
    await clica(h, '[data-fer=porta]'); await h.waitForTimeout(300); const q = await noDesenho(h, 10, 8.5); await h.mouse.click(...q); await h.waitForTimeout(500);
    await foto(h, 'mapa-porta', { marcas: [{ em: '[data-fer=porta]', lado: 'c' }, { em: [q[0] - 8, q[1] - 14, 16, 28], lado: 'c' }, { em: '[data-zpronto]', lado: 'c', dx: 60 }] });
    await clica(h, '[data-zpronto]'); await h.waitForSelector('[data-m=mpon]', { timeout: 15000 }); await h.waitForTimeout(1500);
    await foto(h, 'mapa-guardado', { marcas: [{ em: '.rod [data-m=mpon]', lado: 'd' }] });
    await clica(h, '.rod [data-m=mpon]'); await h.waitForTimeout(1500);
  },
  async mapa(e) {
    const h = e.h; await clica(h, '.abas button:has-text("Mesa")'); await h.waitForTimeout(1000);
    await foto(h, 'mapa-colocar', { marcas: [{ em: '.abas button:has-text("Mesa")', lado: 'c' }, { em: '.pn [data-m=mppers]', lado: 'd' }, { em: '.pn [data-m=mpcomb]', lado: 'e' }] });
    await clica(h, '.pn [data-m=mppers]'); await h.waitForTimeout(1600); await clica(h, '.pn [data-m=mpcomb]'); await h.waitForTimeout(1600); await clica(h, '.mp .fechap'); await h.waitForTimeout(900);
    for (const [n, x, y] of [['Kestra Nun', 6, 9], ['Tobias Ferrolho', 8, 8], ['Nara Brisalume', 7, 10], ['Criatura 1', 15, 8], ['Criatura 2', 13, 10], ['Criatura 3', 22, 13]]) { const t = (await pecas(h)).find(t => t[0] == n); if (!t) throw new Error('falta a peça ' + n); await arrasta(h, await casa(h, t[1], t[2]), await casa(h, x, y)); await h.waitForTimeout(500); }
    let [x, y] = await casa(h, 9.5, 8);
    await foto(h, 'mapa-pecas', { marcas: [{ em: [x - 10, y - 16, 20, 32], lado: 'c' }] });
    await h.mouse.click(x, y); await h.waitForTimeout(1200);
    await foto(h, 'mapa-aberta', { area: [150, 100, 960, 660] });
    await clica(h, '.ferr [data-mesa]'); await h.waitForTimeout(1000);
    await foto(h, 'mapa-como-mesa', {});
    await clica(h, '.ferr [data-mesa]'); await h.waitForTimeout(700);
    [x, y] = await casa(h, 13, 10); await h.mouse.click(x, y); await h.waitForTimeout(1000); [x, y] = await casa(h, 13, 10);
    await foto(h, 'mapa-peca', { marcas: [{ em: [x - 18, y - 18, 36, 36], lado: 'e' }, { em: '.pn button:has-text("Esconder dos jogadores")', lado: 'd' }, { em: '.pn button:has-text("Tirar do mapa")', lado: 'e' }] });
    await clica(h, '#mt-prep'); await h.waitForTimeout(1200);
    await foto(h, 'mapa-preparar', { marcas: [{ em: '#mt-prep', lado: 'c' }, { em: '.pr :text("Enxergam até")', lado: 'e' }, { em: '.pr .amendoa[data-prep]', lado: 'c', dx: 60 }] });
    await clica(h, '.pr .amendoa[data-prep]'); await h.waitForTimeout(700);
  },
  async resto(e) {
    const h = e.h; await menu(h, 'Combate'); await clica(h, '.me [data-modo=enc]'); await h.waitForTimeout(1200); await h.fill('#mb', 'salteador'); await h.waitForTimeout(600);
    await clica(h, nome('Salteador da Ponte') + ' [aria-label=Mais]'); await h.waitForTimeout(700);
    await foto(h, 'reforco', { marcas: [{ em: '#mb', lado: 'e' }, { em: nome('Salteador da Ponte') + ' [aria-label=Mais]', lado: 'd', dx: -7 }, { em: '.me [data-poe]', lado: 'd' }] });
    await clica(h, nome('Salteador da Ponte') + ' [aria-label=Menos]'); await clica(h, '.me [data-modo=mesa]'); await h.waitForTimeout(900);
    await clica(h, '.me button:has-text("Encerrar luta")'); await h.waitForTimeout(700);
    await foto(h, 'encerrar', { area: FAIXA, marcas: [{ em: '.me button:has-text("Encerrar mesmo")', lado: 'b', dy: -8 }] });
    e.c = await entra(e, 'Helena', CEL); const c = e.c;
    await aciona(c, '.pal:has-text("Campanhas")'); await c.waitForTimeout(1300); if (await tem(c, '.cs [data-m=camp]')) await aciona(c, '.cs [data-m=camp]'); await c.waitForTimeout(1500); await aciona(c, '#nvc :text("Combate")'); await c.waitForTimeout(2000);
    await foto(c, 'cel-combate', { marcas: [{ em: '#nv-prox', lado: 'c', dx: 60 }] });
    await aciona(c, '#nvc [data-a=mapa]'); await c.waitForTimeout(2000);
    await foto(c, 'cel-mapa', { marcas: [{ em: '.abas button:has-text("Mesa")', lado: 'c' }] });
    await clica(h, '.me button:has-text("Encerrar mesmo")'); await h.waitForTimeout(1500);
    await menu(h, 'Mesa'); await clica(h, '.cp [data-ab=rol]'); await h.waitForTimeout(900);
    await foto(h, 'rolagens', { area: [0, 60, 1000, 840] });
    await clica(h, '.cp [data-ab=cad]'); await h.waitForTimeout(600); await clica(h, 'button:has-text("Nova sessão")'); await h.waitForTimeout(1200);
    await h.fill('.npt', 'O porão da estalagem'); await h.fill('.npi textarea', 'Os Salteadores fugiram pela ponte. Um deles deixou cair a Chave de Vidro Fumê.'); await h.locator('.npi textarea').blur(); await h.waitForTimeout(1500);
    await foto(h, 'caderno', { area: [0, 60, 960, 560], marcas: [{ em: '.cp [data-ab=cad]', lado: 'b' }, { em: '.npt', lado: 'c', dx: 130 }, { em: 'button:has-text("Novo post-it")', lado: 'd' }] });
  },
  async antigo(e) {
    const p = await entra(e, 'Helena', { visual: null });
    await foto(p, 'antigo-ir', { area: [0, 720, 1440, 180], marcas: [{ em: '#visual', lado: 'e' }] });
    await p.click('#visual'); await p.waitForTimeout(2500); await rolaAte(p, '#visual'); await p.waitForTimeout(500);
    await foto(p, 'antigo-voltar', { area: [180, 130, 1000, 770], marcas: [{ em: '#visual', lado: 'd' }] });
    await p.context().close();
  },
};
module.exports = { ETAPAS };
if (require.main === module) (async () => {
  const e = await G.abre();
  for (const n in ETAPAS) { const t = Date.now(); await ETAPAS[n](e); console.log(n, ((Date.now() - t) / 1000).toFixed(0) + ' s'); }
  await e.b.close();
})().catch(x => { console.error(x); process.exit(1); });
