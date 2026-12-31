// Visual novo (pasta novo/): só desenho. Aqui se confere que ele nasce desligado, que toda tela abre sem erro,
// que o que se faz nele chega ao banco pelas mesmas funções de sempre e que nada do que já existia ficou sem botão.
const { test, expect } = require('@playwright/test'), fs = require('fs'), path = require('path');
const { admin, conta, mesa, entra, abreFicha, abreCampanha, noCaminho, boneco } = require('./apoio');
const RAIZ = path.join(__dirname, '..'), TIPO = { js: 'text/javascript', css: 'text/css', glsl: 'text/plain', woff2: 'font/woff2' };

// Sem placa de vídeo (como no GitHub) o olho é desenhado pelo processador. Por isso: um teste de cada vez neste arquivo,
// páginas fechadas no fim de cada um e mais prazo para clicar.
test.describe.configure({ mode: 'default' });
test.use({ actionTimeout: 25000 });
test.setTimeout(120000);
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });

// O mesmo aparelho dos outros testes, com o visual ligado e a pasta novo/ servida. "Reduzir movimento" deixa o olho parado.
const comNovo = (browser, opcoes = {}) => ({
  newContext: async () => {
    const c = await browser.newContext({ reducedMotion: 'reduce', ...opcoes }), rota = c.route.bind(c);
    await c.addInitScript(() => { try { localStorage.setItem('central-visual', 'novo'); } catch {} });
    // na tela inicial os nomes grandes são o menu, e o de cima some; os ajudantes dos testes clicam no de cima
    await c.addInitScript(() => addEventListener('DOMContentLoaded', () => setTimeout(() => { const s = document.createElement('style'); s.textContent = 'body[data-tela=inicio] #nav{visibility:visible!important}'; document.head.append(s); }, 0)));
    let feito = false;
    c.route = async (...a) => {
      await rota(...a);
      if (feito) return; feito = true;
      await rota(u => u.pathname.startsWith('/novo/'), r => {
        const arq = path.join(RAIZ, new URL(r.request().url()).pathname);
        return fs.existsSync(arq) ? r.fulfill({ body: fs.readFileSync(arq), contentType: TIPO[arq.split('.').pop()] }) : r.fulfill({ status: 404 });
      });
    };
    return c;
  },
});
const erros = p => { const l = []; p.on('pageerror', e => l.push(e.message)); p.on('console', m => { if (m.type() == 'error' && !/ERR_FAILED|404|WebGL/.test(m.text())) l.push(m.text()); }); return l; };
const tela = (p, t) => expect(p.locator('body')).toHaveAttribute('data-tela', t);
const clica = (p, s) => p.locator(s).first().dispatchEvent('click');
const mago = f => Object.assign(f.v, { nivel: '11', subclasse: 'Evocador', antecedente: 'Sábio', at3: '18', pv: '40' });

test('desligado para todo mundo: sem ligar, nada da pasta novo/ é baixado e o rodapé oferece a troca', async ({ browser }) => {
  const ana = await conta('ana'), p = await entra(browser, ana), pedidos = [];
  p.on('request', r => { if (/\/novo\//.test(r.url())) pedidos.push(r.url()); });
  await p.reload();
  await expect(p.locator('#visual')).toHaveText('Experimentar o visual novo');
  await expect(p.locator('#nav [data-tab=ficha]')).toBeVisible();
  expect(await p.evaluate(() => [typeof window.CENTRAL, document.documentElement.classList.contains('nv')])).toEqual(['undefined', false]);
  expect(pedidos.filter(u => !/pele\.css$/.test(u))).toEqual([]);
});

for (const [nome, opcoes] of [['PC', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]])
  test(`mestre: todas as telas abrem sem erro e sem rolar para o lado (${nome})`, async ({ browser }) => {
    const ana = await conta('ana'), m = await mesa(ana); mago(ana.ficha); await admin.poe(ana.caminho, ana.ficha);
    const p = await entra(comNovo(browser, opcoes), m.mestre), l = erros(p);
    const reta = async t => { await tela(p, t); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), t).toBeLessThanOrEqual(1); };
    await reta('inicio');
    for (const [aba, t] of [['ficha', 'fichas'], ['magias', 'compendio'], ['campanhas', 'campanhas']]) {
      if (await p.locator(`#nav [data-tab=${aba}]`).count()) await clica(p, `#nav [data-tab=${aba}]`); else await p.evaluate(() => { location.hash = 'compendio'; });
      await reta(t);
    }
    await clica(p, '.cs [data-m=camp]'); await reta('campanha');
    for (const [a, t] of [['nota', 'campanha'], ['comb', 'mestre'], ['mapa', 'mapa'], ['mons', 'monstros'], ['itens', 'itens']]) { await clica(p, `[data-m=aba][data-a=${a}]`); await reta(t); }
    expect(l).toEqual([]);
  });

test('jogador: PV mudado na ficha nova chega ao banco e volta igual depois de recarregar', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana); mago(ana.ficha); await admin.poe(ana.caminho, ana.ficha);
  const p = await entra(comNovo(browser), ana), l = erros(p);
  await abreFicha(p, ana.ficha.v.nome, 'comb'); await tela(p, 'ficha');
  await clica(p, '.fenda [data-q="-10"]');
  await expect.poll(async () => (await admin.le(ana.caminho)).v.pv).toBe('30');
  await p.reload(); await tela(p, 'ficha');
  await expect(p.locator('#f-pv')).toHaveValue('30');
  expect(l).toEqual([]);
});

test('a pupila e a cor escolhidas ficam salvas na ficha', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana); mago(ana.ficha); await admin.poe(ana.caminho, ana.ficha);
  const p = await entra(comNovo(browser), ana);
  await abreFicha(p, ana.ficha.v.nome, 'comb');
  await clica(p, '[data-olhar]'); await clica(p, '[data-pup=estrela]'); await clica(p, '[data-tinta]:not([aria-pressed=true])');
  await expect.poll(async () => { const v = (await admin.le(ana.caminho)).v; return [v.pup, !!v.iris]; }).toEqual(['estrela', true]);
});

test('PDF, texto e a etiqueta 5E continuam no visual novo', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana); mago(ana.ficha); await admin.poe(ana.caminho, ana.ficha);
  const p = await entra(comNovo(browser), ana);
  await abreFicha(p, ana.ficha.v.nome, 'pers');
  for (const b of ['#exppdf', '#exptx', '#exptxt']) await expect(p.locator(b)).toBeVisible();
  // o que o site marca como 5E mostra a etiqueta na lista nova
  await p.evaluate(() => { location.hash = 'compendio'; }); await tela(p, 'compendio');
  await p.evaluate(() => window.NOVO.T.parte('especies'));
  await expect(p.locator('.co .t5').first()).toHaveText(/5E/i);
});

test('mestre: item escrito na tela nova cai na ficha de quem ele escolher, uma vez só', async ({ browser }) => {
  const ana = await conta('ana'), m = await mesa(ana), p = await entra(comNovo(browser), m.mestre), l = erros(p);
  await abreCampanha(p, 'itens').catch(() => {}); if (await p.locator('body').getAttribute('data-tela') != 'itens') await clica(p, '[data-m=aba][data-a=itens]');
  await tela(p, 'itens');
  await clica(p, '#it-novo'); await p.fill('#u-in', 'Adaga de Teste'); await p.fill('#u-id', 'Rara. Pede sintonia.'); await clica(p, '.itn form .amendoa');
  await expect(p.locator('.itn .dz2 h2')).toHaveText('Adaga de Teste');
  await clica(p, `.itn [data-m=dar][data-a$=",${ana.ficha.id}"]`);
  await expect.poll(async () => (await admin.le(noCaminho(m.camp, ana.ficha))).eq.filter(i => i.n == 'Adaga de Teste').length).toBe(1);
  expect(l).toEqual([]);
});

test('mestre: mapa desenhado do zero grava as paredes em campos novos e abre igual no visual antigo', async ({ browser }) => {
  const ana = await conta('ana'), m = await mesa(ana), p = await entra(comNovo(browser), m.mestre), l = erros(p);
  await clica(p, '#nav [data-tab=campanhas]'); await tela(p, 'campanhas'); await clica(p, '.cs [data-m=camp]'); await tela(p, 'campanha');
  await clica(p, '[data-m=aba][data-a=mapa]'); await tela(p, 'mapa');
  await clica(p, '[data-zero]'); await expect(p.locator('.zbox')).toBeVisible();
  const [x0, y0, x1, y1] = await p.evaluate(() => { const r = document.querySelector('.zbox').getBoundingClientRect(), V = window.NOVO.T.W, q = (x, y) => [r.left + V.tx + x * 48 * V.s, r.top + V.ty + y * 48 * V.s]; return [...q(4, 5), ...q(10, 11)]; });
  await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2); await p.mouse.move(x1, y1); await p.mouse.up();
  await p.fill('#zn', 'Sala de teste'); await clica(p, '[data-zpronto]');
  await expect(p.locator('#mapa-box')).toBeVisible({ timeout: 15000 });
  await expect.poll(async () => { const x = (await admin.lista(`campanhas/${m.camp}/mapas`))[0]; return x ? [x.n, x.som, x.par.length > 8 && x.par.length % 4] : null; }).toEqual(['Sala de teste', true, 0]);
  expect(l).toEqual([]);
  const velho = await entra(browser, m.mestre), l2 = erros(velho);
  await abreCampanha(velho, 'mapa');
  await velho.getByRole('button', { name: 'Abrir aqui' }).click();
  await expect(velho.locator('#mapa-box')).toBeVisible();
  expect(l2).toEqual([]);
});

test('jogador não vê monstros, itens nem painel', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana);
  const p = await entra(comNovo(browser), ana);
  await clica(p, '#nav [data-tab=campanhas]'); await tela(p, 'campanhas'); await clica(p, '.cs [data-m=camp]'); await tela(p, 'campanha');
  for (const s of ['[data-m=aba][data-a=mons]', '[data-m=aba][data-a=itens]', '[data-tab=painel]']) await expect(p.locator(s)).toHaveCount(0);
});

test('teclado: "/" procura de qualquer tela, Enter abre e Esc volta', async ({ browser }) => {
  const ana = await conta('ana'), p = await entra(comNovo(browser), ana);
  await clica(p, '#nav [data-tab=campanhas]'); await tela(p, 'campanhas');
  await p.keyboard.press('/'); await p.keyboard.type('bola de fogo'); await tela(p, 'compendio');
  await p.keyboard.press('Enter');
  await expect(p.locator('.co .pg h2').first()).toHaveText(/Bola de Fogo/);
  await p.keyboard.press('Escape');
  await expect(p.locator('.co .pg')).toHaveCount(0);
});

// ---------- somar e desfazer pelos botões novos: o resultado no banco tem que ser o mesmo do visual antigo ----------
const vida = async j => (await admin.le(j.caminho)).v.pv ?? 'cheia';
const espera = (j, pv) => expect.poll(() => vida(j)).toBe(pv);
async function luta(browser, n = 1) {
  const js = []; for (let i = 0; i < n; i++) js.push(await conta('ana' + i));
  const m = await mesa(...js), lista = `data/users/${m.mestre.uid}/lists/mestre/${m.camp}`;
  await admin.poe(lista, { itens: [], cb: { rod: 1, vez: 'm1', log: [], ord: [
    ...js.map(j => ({ k: 'j' + j.ficha.id, t: 'j', fid: j.ficha.id, ini: '12', cond: [] })), { k: 'm1', t: 'm', n: 'Boneco', pub: 'Boneco', pv: 20, pvm: 20, ca: '10', ini: '9', cond: [] }] } });
  const pm = await entra(comNovo(browser), m.mestre);
  await clica(pm, '#nav [data-tab=campanhas]'); await tela(pm, 'campanhas'); await clica(pm, '.cs [data-m=camp]'); await tela(pm, 'campanha');
  await clica(pm, '[data-m=aba][data-a=comb]'); await tela(pm, 'mestre');
  await expect(pm.locator('.me .gen')).toContainText('Boneco');
  return { ...m, js, j: js[0], lista, pm };
}
async function bate(p, k, n, q = 'dano') {
  await clica(p, `.me [id="ms-${k}"]`);
  await p.locator(`.me [id="u-q-${k}"]`).fill(String(n));
  await clica(p, `.me [data-m=golpeC][data-a="${k},${q}"]`);
}
async function fichaAberta(browser, j) { const p = await entra(comNovo(browser), j); await abreFicha(p, j.ficha.v.nome, 'comb'); await tela(p, 'ficha'); return p; }

test('desfazer no painel do mestre devolve só o dano dele; o que o jogador mudou depois continua', async ({ browser }) => {
  const { j, lista, pm } = await luta(browser), k = 'j' + j.ficha.id;
  await bate(pm, k, 4); await espera(j, '6');
  const pj = await fichaAberta(browser, j);
  await pj.fill('#qt', '2'); await clica(pj, '[data-pv=dano]'); await espera(j, '4');
  await expect(pm.locator('.me .gen')).toContainText('4 de 20');
  await clica(pm, '.me [data-desf]'); await espera(j, '8');
  await expect.poll(async () => (await boneco(lista))[1]).toBe(0);
});

test('desfazer na ficha devolve só o dano do jogador; o do mestre continua', async ({ browser }) => {
  const { j, pm } = await luta(browser), pj = await fichaAberta(browser, j);
  await pj.fill('#qt', '4'); await pj.click('[data-pv=dano]'); await espera(j, '6');
  await expect(pm.locator('.me .gen')).toContainText('6 de 20');
  await bate(pm, 'j' + j.ficha.id, 3); await espera(j, '3');
  await pj.locator('#qt').blur(); // com o cursor num campo, o site segura a tela; é assim também no visual antigo
  await expect(pj.locator('#f-pv')).toHaveValue('3');
  await clica(pj, '#desfaz'); await espera(j, '7');
});

test('pedido de área: "Todos falharam" e "Ignorar" valem uma vez e voltam ao desfazer', async ({ browser }) => {
  const { mestre, camp, js, lista, pm } = await luta(browser, 2), al = [...js.map(j => 'j' + j.ficha.id), 'm1'];
  await admin.poe(`campanhas/${camp}/rolagens/${mestre.uid}`, { l: [{ i: 'r1', n: 'Teste', o: 'Onda', tp: 'Trovejante', tot: 6, cd: 13, sv: 'CON', me: 'metade', ef: ['Caído'], det: '', t: Date.now(), al, an: ['a', 'b', 'Boneco'] }] });
  await clica(pm, '.me [data-m=pdTodos]');
  for (const j of js) await espera(j, '4');
  await expect.poll(async () => (await boneco(lista))[0]).toBe(14);
  await expect(pm.locator('.me [data-m=pdTodos]')).toHaveCount(0);
  await clica(pm, '.me [data-desf]');
  for (const j of js) await espera(j, '10');
  await expect.poll(() => boneco(lista)).toEqual([20, 0]);
  await expect(pm.locator('.me [data-m=pdTodos]')).toHaveCount(1);
  // ignorar os três não mexe em vida nenhuma
  await clica(pm, '.me [data-ignora]');
  await expect(pm.locator('.me [data-m=pdAp]')).toHaveCount(0);
  for (const j of js) expect(await vida(j)).toBe('10');
  expect((await boneco(lista))[0]).toBe(20);
});

test('subir vários níveis de uma vez: do 3 ao 6, um passo a passo atrás do outro', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana);
  const p = await fichaAberta(browser, ana), l = erros(p), de = +(await admin.le(ana.caminho)).v.nivel;
  await clica(p, '#fa-ed');
  await p.locator('#nv-meta').selectOption(String(de + 3)); await clica(p, '#subir');
  await expect(p.locator('dialog[open]')).toBeVisible();
  for (let i = 0; i < 60 && (await admin.le(ana.caminho)).v.nivel != String(de + 3); i++) { const b = p.locator('dialog[open]').locator('[data-wa=vai],[data-wa=fim]').first(); if (await b.count()) await b.click(); await p.waitForTimeout(120); }
  await expect.poll(async () => (await admin.le(ana.caminho)).v.nivel).toBe(String(de + 3));
  expect(l).toEqual([]);
});
