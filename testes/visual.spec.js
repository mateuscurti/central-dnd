// Visual novo (pasta novo/): só desenho. Aqui se confere que ele nasce ligado, que o antigo continua a um toque, que toda tela abre sem erro,
// que o que se faz nele chega ao banco pelas mesmas funções de sempre e que nada do que já existia ficou sem botão.
const { test, expect } = require('@playwright/test');
const { admin, conta, mesa, fichaTeste, entra, abreFicha, abreCampanha, noCaminho, novoId, boneco, comNovo } = require('./apoio');

// Sem placa de vídeo (como no GitHub) o olho é desenhado pelo processador. Por isso: um teste de cada vez neste arquivo,
// páginas fechadas no fim de cada um e mais prazo para clicar.
test.describe.configure({ mode: 'default' });
test.use({ actionTimeout: 25000 });
test.setTimeout(120000);
// quanto levou cada passo: em máquina lenta, separa demora de travamento
let passos = [];
const passo = n => passos.push([n, Date.now()]);
test.afterEach(async ({ browser }) => {
  if (passos.length) { passo('fim'); console.log('Tempo de cada passo (ms): ' + passos.slice(0, -1).map(([n, t], i) => `${n} ${passos[i + 1][1] - t}`).join(' | ')); passos = []; }
  for (const c of browser.contexts()) await c.close();
});

const erros = p => { const l = []; p.on('pageerror', e => l.push(e.message)); p.on('console', m => { if (m.type() == 'error' && !/ERR_FAILED|404|WebGL/.test(m.text())) l.push(m.text()); }); return l; };
const tela = (p, t) => expect(p.locator('body')).toHaveAttribute('data-tela', t);
const clica = (p, s) => p.locator(s).first().dispatchEvent('click');
const mago = f => Object.assign(f.v, { nivel: '11', subclasse: 'Evocador', antecedente: 'Sábio', at3: '18', pv: '40' });

const APARELHOS = [['PC', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]];
for (const [nome, opcoes] of APARELHOS)
  test(`ligado para quem nunca escolheu; quem volta ao antigo pelo rodapé fica nele, sem baixar o código do novo (${nome})`, async ({ browser }) => {
    const ana = await conta('ana'), p = await entra(comNovo(browser, { visual: null, ...opcoes }), ana), l = erros(p), pedidos = [], html = p.locator('html');
    await expect(html).toHaveClass(/nv pronto/);
    await expect(p.locator('#visual')).toHaveText('Voltar ao visual antigo');
    // aqui não há placa de vídeo: o olho é desenhado em meia resolução, para não segurar o resto do site
    expect(await p.evaluate(() => document.querySelector('#olho').width / innerWidth)).toBeCloseTo(.5, 1);
    await p.reload();
    await expect(html).toHaveClass(/nv pronto/);
    if (nome == 'celular') await clica(p, '#nav [data-tab=ficha]'); // no celular a tela inicial não tem rodapé
    await p.locator('#visual').click();
    await expect(p.locator('#visual')).toHaveText('Experimentar o visual novo');
    p.on('request', r => { if (/\/novo\//.test(r.url())) pedidos.push(r.url()); });
    await p.goto('http://localhost:5000/');
    await expect(p.locator('#visual')).toHaveText('Experimentar o visual novo');
    await expect(p.locator('#nav [data-tab=ficha]')).toBeVisible();
    expect(await p.evaluate(() => [typeof window.CENTRAL, document.documentElement.className])).toEqual(['undefined', '']);
    expect(pedidos.filter(u => !/\.css$/.test(u))).toEqual([]); // o estilo fica à espera, desligado; código, nenhum
    await p.locator('#visual').click();
    await expect(html).toHaveClass(/nv pronto/);
    expect(l).toEqual([]);
  });

test('Gráficos: Alto usa a resolução cheia da tela, Baixo a metade, e a escolha fica no aparelho', async ({ browser }) => {
  const ana = await conta('ana'), p = await entra(comNovo(browser), ana), l = erros(p), graf = p.locator('#graf');
  const res = () => p.evaluate(() => document.querySelector('#olho').width / innerWidth);
  await expect(graf).toHaveValue('');
  expect(await res()).toBeCloseTo(.5, 1); // automático, sem placa de vídeo
  await graf.selectOption('alto');
  expect(await res()).toBe(1);
  await p.reload();
  await expect(graf).toHaveValue('alto');
  expect(await res()).toBe(1);
  await graf.selectOption('baixo');
  expect(await res()).toBeCloseTo(.5, 1);
  await graf.selectOption('');
  expect(await p.evaluate(() => localStorage.getItem('central-grafico'))).toBeNull();
  expect(l).toEqual([]);
});

test('internet lenta: o visual antigo serve enquanto o novo não chega, e depois o novo entra sozinho', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana);
  const p = await entra(comNovo(browser, { visual: null }), ana), l = erros(p), html = p.locator('html');
  await p.route('**/novo/novo.js', async r => { await new Promise(ok => setTimeout(ok, 10000)); await r.fallback(); });
  await p.reload();
  await expect(html).not.toHaveClass(/nv/);
  await p.click('#nav [data-tab=ficha]');
  await expect(p.locator('main')).toContainText(ana.ficha.v.nome);
  await expect(html).toHaveClass(/nv pronto/, { timeout: 25000 }); // só a demora de propósito já são 10 segundos
  await tela(p, 'fichas');
  await expect(p.locator('#nv-pele')).toHaveAttribute('media', 'all');
  expect(l).toEqual([]);
});

for (const [nome, opcoes] of APARELHOS)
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
  await expect.poll(async () => { const x = (await admin.lista(`campanhas/${m.camp}/mapas`))[0]; return x ? [x.n, x.som, x.par?.length > 8 && x.par.length % 4] : null; }).toEqual(['Sala de teste', true, 0]);
  expect(l).toEqual([]);
  const velho = await entra(browser, m.mestre), l2 = erros(velho);
  await abreCampanha(velho, 'mapa');
  await velho.locator('.mpgc', { hasText: 'Sala de teste' }).click();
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
  // a vida de cada um chega depois da lista; até lá a tela mostra 0 e o golpe não tem em quem bater
  for (const j of js) await expect(pm.locator(`.me .gen li[data-k="j${j.ficha.id}"]`)).toContainText('de 20 PV');
  await expect(pm.locator('.me .gen li.caiu')).toHaveCount(0);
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

// ---------- conferência de antes de publicar: nos dois visuais, tudo que se muda chega ao banco e nada além disso ----------
const itens = f => (f.eq || []).map(e => [e.n, e.q]).sort(), ataques = f => f.atk.map(a => a.slice(0, 4)), confere = f => [itens(f), ataques(f), f.mag.map(m => m.n).sort()];
const semAnimar = p => p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
for (const [visual, com] of [['antigo', b => b], ['novo', comNovo]]) test.describe('visual ' + visual, () => {
  const abre = async (browser, j, aba) => { const p = await entra(com(browser), j); await semAnimar(p); await abreFicha(p, j.ficha.v.nome, aba); return p; };
  const fichaMago = async () => { const j = await conta('ana'); const m = await mesa(j); mago(j.ficha); await admin.poe(j.caminho, j.ficha); return { j, m }; };
  const noBanco = j => admin.le(j.caminho);

  test('fichas de formatos antigos, na conta e neste navegador: abrem sem perder nem duplicar nada', async ({ browser }) => {
    test.setTimeout(240000); // 70 passos: no GitHub já levou 104 s, e o ritmo de lá varia quase 50%
    const j = await conta('ana'), at = Date.now() - 1e6, corpo = { eq: [{ id: '', n: 'Corda de teste', q: '2' }, { id: '', n: 'Tocha de teste', q: '1' }, { id: '', n: 'Tocha de teste', q: '1' }], atk: [['Soco', '+2', '1d4', ''], ['Soco', '+2', '1d4', '']], mag: [{ id: '', n: 'Magia de teste' }, { id: 'bola-de-fogo', n: 'Bola de Fogo', l: 1 }] };
    const velha = (n, extra) => ({ id: 'velha' + n + j.uid.slice(0, 6), at, ...JSON.parse(JSON.stringify(corpo)), v: { nivel: '3', nome: 'Velha ' + n, classe: 'Mago', at3: '15', mpo: '1.000', pv: '7', equip: 'texto antigo', notas: 'linha 1\nlinha 2', ca: '12', mod3: '2' }, ...extra });
    const conta1 = velha(1), semConta = velha(2), gaveta = velha(3), nosDois = velha(4), semItens = velha(5); delete semItens.eq;
    const onde = f => `data/users/${j.uid}/${f.id}`;
    await admin.poe(onde(conta1), conta1); await admin.poe(onde(semItens), semItens); await admin.poe(onde(nosDois), nosDois);
    const daqui = { ...JSON.parse(JSON.stringify(nosDois)), at: at + 5000 }; daqui.v.mpo = '900';
    const semeado = { newContext: async () => { const c = await com(browser).newContext(); await c.addInitScript(([u, a, b]) => { if (localStorage.semeado) return; localStorage.semeado = 1; localStorage.setItem('central-fichas', a); localStorage.setItem('central-fichas:' + u, b); }, [j.uid, JSON.stringify({ [semConta.id]: semConta }), JSON.stringify({ [gaveta.id]: gaveta, [nosDois.id]: daqui })]); return c; } };
    passo('entrar');
    const p = await entra(semeado, j), l = erros(p), todas = [conta1, semConta, gaveta, { ...nosDois, v: daqui.v }, { ...semItens, eq: [] }];
    const igual = async () => { for (const f of todas) { const x = await admin.le(onde(f)); expect(confere(x), f.v.nome).toEqual(confere(f)); expect(x.v, f.v.nome).toEqual(f.v); } };
    passo('juntar no banco');
    await expect.poll(async () => { for (const f of todas) if (!await admin.le(onde(f))) return f.v.nome; return (await admin.le(onde(nosDois))).v.mpo; }, { timeout: 20000 }).toBe('900');
    for (let i = 0; i < 2; i++) {
      passo(`volta ${i + 1} lista`);
      await p.click('#nav [data-tab=ficha]');
      for (const f of todas) await expect(p.locator('main button', { hasText: f.v.nome }), 'uma só na lista').toHaveCount(1);
      for (const f of todas) for (const aba of ['comb', 'mag', 'eq', 'car', 'pers', 'ed']) { passo(`${i + 1}/${f.v.nome}/${aba}`); if (aba == 'comb') await abreFicha(p, f.v.nome, aba); else await clica(p, '#fa-' + aba); }
      passo(`volta ${i + 1} conferir`);
      await p.waitForTimeout(1500); await igual();
      passo(`volta ${i + 1} recarregar`);
      await p.reload();
    }
    // e uma mudança leva só ela
    passo('mudar uma e conferir todas');
    await abreFicha(p, 'Velha 1', 'eq'); await p.fill('#f-mpp', '4'); await p.locator('#f-mpp').blur();
    await expect.poll(async () => (await admin.le(onde(conta1))).v.mpp).toBe('4');
    conta1.v.mpp = '4'; await igual();
    expect((await admin.lista(`data/users/${j.uid}`)).filter(x => x.v).length).toBe(5);
    expect(l).toEqual([]);
  });

  test('"Excluir" com dois aparelhos abertos apaga só a ficha certa', async ({ browser }) => {
    const j = await conta('ana'), fs = ['Some', 'Fica', 'Outra', 'Longe'].map(n => fichaTeste(n)), onde = f => `data/users/${j.uid}/${f.id}`, vivas = async () => { const r = []; for (const f of fs) { const x = await admin.le(onde(f)); if (!x.del) r.push(x.v.nome); } return r; };
    for (const f of fs) await admin.poe(onde(f), f);
    const [a, b] = await Promise.all([entra(com(browser), j), entra(com(browser), j)]);
    // B está com o botão já armado na ficha que A apaga: o segundo clique não pode cair em outra
    await abreFicha(a, 'Some', 'pers'); await abreFicha(b, 'Some', 'pers');
    await clica(b, '#apaga');
    await clica(a, '#apaga'); await clica(a, '#apaga');
    await expect.poll(vivas).toEqual(['Fica', 'Outra', 'Longe']);
    await expect(b.locator('#apaga')).toHaveCount(0);
    await abreFicha(b, 'Fica', 'pers'); await abreFicha(a, 'Outra', 'pers');
    // os dois apagam ao mesmo tempo, cada um a sua; a confirmação vale 5 s, então só arma com as duas fichas abertas
    await Promise.all([clica(a, '#apaga'), clica(b, '#apaga')]);
    for (const p of [a, b]) await expect(p.locator('#apaga')).toHaveText(/Confirmar/);
    await Promise.all([clica(a, '#apaga'), clica(b, '#apaga')]);
    await expect.poll(vivas).toEqual(['Longe']);
    // B mexe, sem internet, na ficha que A apaga: ela não volta, e a outra continua inteira
    await b.waitForTimeout(1000);
    for (const p of [a, b]) { await p.reload(); await p.click('#nav [data-tab=ficha]'); await expect(p.locator('main button', { hasText: 'Longe' })).toHaveCount(1); for (const n of ['Some', 'Fica', 'Outra']) await expect(p.locator('main button', { hasText: n })).toHaveCount(0); }
    const x = await admin.le(onde(fs[3])); expect([x.v, itens(x)]).toEqual([fs[3].v, itens(fs[3])]);
  });

  test('"Excluir" uma ficha da campanha não mexe na outra nem na campanha', async ({ browser }) => {
    const { j, m } = await fichaMago(), outra = { ...fichaTeste('Segunda', { dono: j.uid, camp: m.camp, cv: '3:b', cva: '' }) }, o = noCaminho(m.camp, outra);
    await admin.poe(o, outra);
    const [a, b] = await Promise.all([abre(browser, j, 'pers'), entra(com(browser), j)]);
    await abreFicha(b, 'Segunda', 'eq');
    await clica(a, '#apaga'); await clica(a, '#apaga');
    await expect.poll(() => noBanco(j)).toBe(null);
    await b.fill('#f-mpo', '20'); await b.locator('#f-mpo').blur();
    await expect.poll(async () => (await admin.le(o)).v.mpo).toBe('20');
    await b.waitForTimeout(2000);
    expect(await noBanco(j)).toBe(null);
    expect((await admin.le('campanhas/' + m.camp)).mem[j.uid]).toBe(true);
  });

  test('ficha: PV, ouro, item, ataque, magia, espaço e descanso chegam ao banco; o desfazer volta só o descanso', async ({ browser }) => {
    const { j } = await fichaMago(), p = await abre(browser, j, 'comb'), l = erros(p);
    const v = campos => expect.poll(async () => { const f = await noBanco(j); return Object.fromEntries(Object.keys(campos).map(k => [k, f.v[k] ?? ''])); }).toEqual(campos); // em campanha, apagar um campo grava ''
    await p.fill('#f-pv', '25'); await p.locator('#f-pv').blur(); await v({ pv: '25' });
    await clica(p, '#fa-eq');
    await p.fill('#f-mpo', '77'); await p.locator('#f-mpo').blur(); await v({ mpo: '77' });
    await p.fill('#eqn', 'Lanterna de teste'); await clica(p, '#maise');
    await p.locator('details:has(#eq-1-q) > summary').click(); await p.fill('#eq-1-q', '3'); await p.locator('#eq-1-q').blur();
    await expect.poll(async () => itens(await noBanco(j))).toEqual([['Corda de teste', '2'], ['Lanterna de teste', '3']]);
    await p.locator('details:has(#eq-1-q) [data-rme]').click();
    await expect.poll(async () => itens(await noBanco(j))).toEqual([['Corda de teste', '2']]);
    await clica(p, '#fa-comb'); await clica(p, '#maisa'); await p.fill('#a-0-0', 'Garra de teste'); await p.fill('#a-0-2', '1d6'); await p.locator('#a-0-2').blur();
    await expect.poll(async () => ataques(await noBanco(j))).toEqual([['Garra de teste', '', '1d6', '']]);
    await clica(p, '#fa-mag'); await p.fill('#magn', 'Bola de Fogo'); await clica(p, '#maism');
    await expect.poll(async () => (await noBanco(j)).mag.map(m => m.n)).toEqual(['Bola de Fogo']);
    await p.locator('[data-ml]').first().click();
    await expect.poll(async () => 'l' in (await noBanco(j)).mag[0]).toBe(true);
    await p.locator('[data-cx=eg1]').first().click(); await v({ eg1: '1' });
    await clica(p, '#fa-comb'); await clica(p, '[data-desc=L]'); await v({ eg1: '', pv: '', mpo: '77' });
    await clica(p, '#desfaz'); await v({ eg1: '1', pv: '25', mpo: '77' });
    const f = await noBanco(j); expect([itens(f), ataques(f), f.mag.length]).toEqual([[['Corda de teste', '2']], [['Garra de teste', '', '1d6', '']], 1]);
    await p.reload(); await abreFicha(p, j.ficha.v.nome, 'comb'); await expect(p.locator('#f-pv')).toHaveValue('25');
    expect(l).toEqual([]);
  });

  test('ouro 13, o mestre gasta 3 e o jogador digita 20 devagar: fica 17', async ({ browser }) => {
    const { j } = await fichaMago(), p = await abre(browser, j, 'eq');
    await p.locator('#f-mpo').click();
    const x = await noBanco(j); await admin.poe(j.caminho, { ...x, v: { ...x.v, mpo: '10' }, at: Date.now(), cv: '3:gasto', cva: x.cv, cvh: [...(x.cvh || []), x.cv, '3:gasto'] });
    await expect.poll(() => p.evaluate(i => { const k = Object.keys(localStorage).find(k => k.startsWith('central-fichas2:')); return JSON.parse(localStorage[k])[i].v.mpo; }, j.ficha.id)).toBe('10');
    await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type('20', { delay: 700 });
    await expect(p.locator('#f-mpo')).toHaveValue('20');
    await p.locator('#f-mpo').blur();
    await expect.poll(async () => (await noBanco(j)).v.mpo, { timeout: 15000 }).toBe('17');
    await expect(p.locator('#f-mpo')).toHaveValue('17');
  });

  test('mapa: arrastar o token grava o lugar novo, só dele', async ({ browser }) => {
    const { m } = await fichaMago(), c = 'campanhas/' + m.camp;
    await admin.poe(c + '/mapas/m', { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 });
    await admin.poe(c + '/tokens/a', { m: 'm', x: 7, y: 7, n: 'a', f: '', dono: '', cb: '', cor: '#444', t: 1, at: 1 });
    await admin.poe(c + '/tokens/b', { m: 'm', x: 2, y: 2, n: 'b', f: '', dono: '', cb: '', cor: '#444', t: 1, at: 1 });
    const p = await entra(com(browser), m.mestre), l = erros(p);
    await clica(p, '#nav [data-tab=campanhas]'); await clica(p, 'main [data-m=camp]'); await clica(p, '[data-m=aba][data-a=mapa]');
    await expect(p.locator('#mapa-box canvas').first()).toBeVisible();
    await p.waitForTimeout(1500);
    // o lugar do token na tela, contado como o próprio mapa conta
    const antes = await admin.le(c + '/tokens/a');
    await expect(async () => {
      const [x, y, q] = await p.evaluate(() => { const b = document.querySelector('#mapa-box canvas').getBoundingClientRect(), M = window.CENTRAL?.MV, s = M ? M.s : Math.min(b.width / 400, b.height / 300), tx = M ? M.tx : (b.width - 400 * s) / 2, ty = M ? M.ty : (b.height - 300 * s) / 2; return [b.x + tx + 150 * s, b.y + ty + 150 * s, 20 * s]; });
      await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + q, y, { steps: 4 }); await p.mouse.move(x + 3 * q, y, { steps: 4 }); await p.mouse.up();
      await expect.poll(async () => (await admin.le(c + '/tokens/a')).x, { timeout: 2500 }).toBe(antes.x + 3);
    }).toPass({ timeout: 20000 });
    expect((await admin.le(c + '/tokens/a')).y).toBe(7);
    expect(await admin.le(c + '/tokens/b')).toMatchObject({ x: 2, y: 2 });
    expect(l).toEqual([]);
  });

  test('mapa: o mestre acha o mapa pela imagem; o que é de antes ganha a miniatura sozinho', async ({ browser }) => {
    const ana = await conta('ana'), m = await mesa(ana), c = 'campanhas/' + m.camp, d = 'data:image/png;base64,' + require('fs').readFileSync(require('path').join(__dirname, '../icon-180.png'), 'base64');
    const mapa = { w: 180, h: 180, cols: 20, ox: 0, oy: 0, gr: true, at: 1 };
    await Promise.all([admin.poe(c + '/mapas/m', { ...mapa, n: 'Taverna', on: 1 }), admin.poe(c + '/mapas/n', { ...mapa, n: 'Cripta', on: 0 }), admin.poe(c + '/mapas/q', { ...mapa, n: 'Sem imagem', on: 0 }), admin.poe(c + '/mapimg/m', { d }), admin.poe(c + '/mapimg/n', { d })]);
    const p = await entra(com(browser), m.mestre), l = erros(p);
    await clica(p, '#nav [data-tab=campanhas]'); await clica(p, 'main [data-m=camp]'); await clica(p, '[data-m=aba][data-a=mapa]'); await clica(p, '[data-m=mpdr][data-a=mesa]');
    const cartao = n => p.locator('.mpgc', { hasText: n });
    await expect(cartao('Taverna').locator('img')).toBeVisible(); await expect(cartao('Cripta').locator('img')).toBeVisible();
    await expect(cartao('Sem imagem')).toContainText('sem prévia');
    await expect.poll(async () => (await admin.le(c + '/mapas/n')).mini || '').toMatch(/^data:image\/jpeg;base64,/);
    expect(await admin.le(c + '/mapas/n')).toMatchObject({ ...mapa, n: 'Cripta', on: 0 });
    // tocar na imagem abre só para o mestre; mostrar é outro toque
    await expect(cartao('Taverna')).toContainText('Na mesa');
    await cartao('Cripta').dispatchEvent('click');
    await expect(cartao('Cripta')).toHaveAttribute('aria-pressed', 'true');
    expect((await admin.le(c + '/mapas/n')).on).toBe(0);
    await clica(p, '.mpab [data-m=mpon]');
    await expect.poll(async () => [(await admin.le(c + '/mapas/m')).on, (await admin.le(c + '/mapas/n')).on > 0]).toEqual([0, true]);
    expect(l).toEqual([]);
  });

  test('mapa: o mestre troca o olho da criatura por uma imagem, repete nas iguais e cria PdM já com imagem', async ({ browser }) => {
    const ana = await conta('ana'), m = await mesa(ana), c = 'campanhas/' + m.camp, tk = { m: 'm', f: '', dono: '', cor: '#b3261e', t: 2, at: 1 };
    const goblin = (k, n) => ({ k, t: 'm', n: 'Goblin ' + n, pub: 'Criatura ' + n, pv: 7, pvm: 7, ca: '15', ini: '9', cond: [] });
    await Promise.all([admin.poe(c + '/mapas/m', { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 }),
      admin.poe(c + '/mapimg/m', { d: 'data:image/png;base64,' + require('fs').readFileSync(require('path').join(__dirname, '../icon-512.png'), 'base64'), at: 1 }),
      admin.poe(`data/users/${m.mestre.uid}/lists/mestre/${m.camp}`, { itens: [], cb: { rod: 1, vez: 'g1', log: [], ord: [goblin('g1', 1), goblin('g2', 2), { ...goblin('x', 3), n: 'Lobo' }] } }),
      admin.poe(c + '/tokens/a', { ...tk, x: 6, y: 6, n: 'Criatura 1', cb: 'g1' }), admin.poe(c + '/tokoc/b', { ...tk, x: 10, y: 6, n: 'Criatura 2', cb: 'g2' }), admin.poe(c + '/tokens/l', { ...tk, x: 2, y: 2, n: 'Criatura 3', cb: 'x' })]);
    const abre = async quem => { const p = await entra(com(browser), quem); await clica(p, '#nav [data-tab=campanhas]'); await clica(p, 'main [data-m=camp]'); await clica(p, '[data-m=aba][data-a=mapa]'); await expect(p.locator('#mapa-box canvas').first()).toBeVisible(); return p; };
    const p = await abre(m.mestre), l = erros(p), img = async id => (await admin.le(c + '/' + id))?.img || '';
    const escolhe = async a => { const [g] = await Promise.all([p.waitForEvent('filechooser'), clica(p, `[data-m=mpimg][data-a="${a}"]`)]); await g.setFiles(require('path').join(__dirname, '../icon-180.png')); };
    await clica(p, '[data-m=mpdr][data-a=comb]'); await clica(p, '[data-m=mpachaE][data-a=g1]'); await clica(p, '[data-m=mpdr][data-a=tok]');
    await expect(p.locator('[data-m=mpolho][data-a=a]')).toHaveAttribute('aria-pressed', 'true');
    await escolhe('a');
    await expect.poll(() => img('tokens/a')).toMatch(/^data:image\/jpeg;base64,/);
    const posta = await img('tokens/a');
    expect(posta.length).toBeLessThan(60001);
    // as iguais só mudam quando ele pede; a escondida continua escondida e o lobo não entra
    expect(await img('tokoc/b')).toBe('');
    await clica(p, '[data-m=mpimgT]');
    await expect.poll(() => img('tokoc/b')).toBe(posta);
    expect(await img('tokens/l')).toBe('');
    // quem joga vê a imagem no lugar do olho
    const pj = await abre(ana), centro = q => q.evaluate(() => { const v = document.querySelector('#mapa-box canvas'), b = v.getBoundingClientRect(), d = v.width / b.width, M = window.CENTRAL?.MV, s = M ? M.s : Math.min(b.width / 400, b.height / 300), tx = M ? M.tx : (b.width - 400 * s) / 2, ty = M ? M.ty : (b.height - 300 * s) / 2; return v.getContext('2d').getImageData(Math.round((tx + 140 * s - 12 * s) * d), Math.round((ty + 140 * s) * d), 1, 1).data.join(); });
    await expect.poll(() => centro(pj)).not.toBe('0,0,0,0'); // o visual novo só desenha as peças quando a imagem do mapa chega
    await pj.waitForTimeout(1500);
    const comImg = await centro(pj);
    await clica(p, '[data-m=mpolho][data-a=a]');
    await expect.poll(() => img('tokens/a')).toBe('');
    await expect.poll(() => centro(pj)).not.toBe(comImg);
    // PdM criado na hora
    await clica(p, '[data-m=mpdr][data-a=mesa]');
    await clica(p, '[data-m=mpms][data-a=por]');
    await p.locator('[data-it=mpcria] summary').click();
    await expect(p.locator('#u-mpn')).toBeVisible();
    await p.fill('#u-mpn', 'Taverneiro');
    await escolhe('');
    await expect(p.locator('[data-m=mpimg][data-a=""]')).toHaveText('Trocar imagem');
    await clica(p, '[data-m=mpnovo]');
    await expect.poll(async () => (await admin.lista(c + '/tokens')).find(t => t.n == 'Taverneiro')?.img).toBe(posta);
    expect(l).toEqual([]);
  });
});

// textos e olhos que se atropelam: devolve os pares que se encostam entre os elementos visíveis dos seletores
const atropelos = (p, sel) => p.evaluate(sel => {
  const v = [...document.querySelectorAll(sel)].map(e => ({ e, r: e.getBoundingClientRect(), n: (e.innerText || e.className || '').trim().slice(0, 24) })).filter(x => x.r.width && x.r.height);
  const cruza = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, l = [];
  v.forEach((a, i) => v.slice(i + 1).forEach(b => { if (!a.e.contains(b.e) && !b.e.contains(a.e) && cruza(a.r, b.r)) l.push(a.n + ' x ' + b.n); }));
  return l;
}, sel);

for (const [nome, tam] of [['PC', { width: 1366, height: 800 }], ['celular', { width: 390, height: 844 }]])
  test(`lista de campanhas: nome de um lado, olho do outro, alternando e sem texto por cima (${nome})`, async ({ browser }) => {
    const eu = await conta('zeca'), outro = await conta('lia'), nomes = ['Abc', 'Luz de Teste', 'Os Caçadores de Coisas Compridas'];
    for (const [i, n] of nomes.entries()) {
      const c = novoId('c'), m = i ? outro : eu;
      await admin.poe('campanhas/' + c, { nome: n, mestre: m.uid, dono: m.uid, at: Date.now() - i * 1000, cod: c.slice(-6).toUpperCase(), mem: { [eu.uid]: true, [outro.uid]: true } });
    }
    const p = await entra(comNovo(browser), eu);
    await p.setViewportSize(tam);
    await clica(p, '#nav [data-tab=campanhas]'); await tela(p, 'campanhas');
    await expect(p.locator('.cs [data-m=camp]')).toHaveCount(3);
    await expect.poll(() => atropelos(p, '.cs .dz > *, .cs .fresta')).toEqual([]);
    const lado = await p.evaluate(() => [...document.querySelectorAll('.cs [data-m=camp] .fresta')].map(e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2 > innerWidth / 2 ? 'direita' : 'esquerda'; }));
    expect(lado).toEqual(['direita', 'esquerda', 'direita']);
  });

test('cartão do personagem: contorno, pele e título chegam ao banco, e a arte aparece na carta', async ({ browser }) => {
  const ana = await conta('ana'); await mesa(ana); mago(ana.ficha);
  const img = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  Object.assign(ana.ficha.v, { mold: 'ouro', cor: 'mar', img }); await admin.poe(ana.caminho, ana.ficha);
  const p = await entra(comNovo(browser), ana), l = erros(p);
  await abreFicha(p, ana.ficha.v.nome, 'pers');
  await p.getByRole('button', { name: 'Imagem, cor e visual do personagem' }).click();
  await expect(p.locator('.carta-o image')).toHaveAttribute('href', img);
  // o que já estava salvo continua escolhido
  await expect(p.locator('[data-mold=ouro]')).toHaveAttribute('aria-pressed', 'true');
  await expect(p.locator('[data-cor=mar]')).toHaveAttribute('aria-pressed', 'true');
  await p.locator('[data-mold=arcana]').click(); await expect(p.locator('[data-mold=arcana]')).toBeFocused();
  await p.locator('[data-cor=vinho]').click(); await expect(p.locator('[data-cor=vinho]')).toHaveAttribute('aria-pressed', 'true');
  await p.getByLabel('Título ou apelido').fill('a Vesga'); await expect(p.locator('#cf-ti')).toHaveText('a Vesga');
  await expect.poll(async () => { const v = (await admin.le(ana.caminho)).v; return [v.mold, v.cor, v.tit, v.img == img]; }).toEqual(['arcana', 'vinho', 'a Vesga', true]);
  await p.locator('[data-nvolho]').click(); await expect(p.locator('#dlg')).toBeHidden(); await expect(p.locator('[data-pup=estrela]')).toBeVisible();
  expect(l).toEqual([]);
});
