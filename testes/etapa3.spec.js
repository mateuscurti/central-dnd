// Acesso e combate (etapa 3 do diagnóstico). Cada teste de tela roda nos dois visuais.
const { test, expect, devices } = require('@playwright/test');
const { admin, conta, mesa, entra, abreFicha, abreCampanha, combate, comNovo, banco } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });
test.setTimeout(90000);
test.use({ actionTimeout: 20000 });
const VISUAIS = [['antigo', b => b], ['novo', (b, o) => comNovo(b, { olho: false, ...o })]];
const clica = (p, s) => p.locator(s).first().dispatchEvent('click');
// no visual novo os botões da criatura ficam na ficha dela, aba "Na mesa"
async function botoesDe(p, k) {
  if (!await p.evaluate(() => document.documentElement.classList.contains('nv'))) return;
  await clica(p, `[id="ms-${k}"]`); await clica(p, '[data-mais=cond]'); await clica(p, '[data-aba=mesa]');
}
const DESFAZ = '[data-m=desfazC], [data-desf]';
const MAPA = { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 };
const token = extra => ({ m: 'm', x: 5, y: 5, n: 'Boneco', f: '', dono: '', cb: 'm1', cor: '#444', t: 1, at: 1, ...extra });

for (const [visual, com] of VISUAIS) test.describe(`visual ${visual}`, () => {
  // sem placa de vídeo o olho é desenhado pelo processador: um teste de cada vez, como em visual.spec.js
  if (visual == 'novo') test.describe.configure({ mode: 'default' });
  test('1: esconder ou revelar a criatura no combate faz o mesmo nos mapas, e no mapa faz o mesmo no combate', async ({ browser }) => {
    const { camp, lista, pm } = await combate(com(browser)), c = 'campanhas/' + camp;
    await Promise.all([admin.poe(c + '/mapas/m', MAPA), admin.poe(c + '/mapas/n', { ...MAPA, on: 0 }), admin.poe(c + '/tokens/a', token()), admin.poe(c + '/tokens/b', token({ m: 'n' })), admin.poe(c + '/tokens/outro', token({ cb: '' }))]);
    const onde = async () => ({
      tokens: (await admin.lista(c + '/tokens')).length, escondidos: (await admin.lista(c + '/tokoc')).filter(t => t.m).length,
      noCombate: !!(await admin.le(lista)).cb.ord.find(e => e.k == 'm1').oc, jogadorVe: (await admin.le('combates/' + camp))?.ord.some(e => e.k == 'm1'),
    });
    const visivel = { tokens: 3, escondidos: 0, noCombate: false, jogadorVe: true }, oculta = { tokens: 1, escondidos: 2, noCombate: true, jogadorVe: false };
    // o mestre ainda nem abriu o mapa neste aparelho
    await botoesDe(pm, 'm1');
    await clica(pm, '[data-m=oc][data-a=m1]'); await expect.poll(onde).toEqual(oculta);
    await clica(pm, DESFAZ); await expect.poll(onde).toEqual(visivel);
    await clica(pm, '[data-m=oc][data-a=m1]'); await expect.poll(onde).toEqual(oculta);
    await clica(pm, '[data-m=oc][data-a=m1]'); await expect.poll(onde).toEqual(visivel);
    await abreCampanha(pm, 'mapa');
    await clica(pm, '[data-m=mpdr][data-a=comb]');
    await clica(pm, '[data-m=mpachaE][data-a=m1]');
    await clica(pm, '[data-m=mpdr][data-a=tok]');
    await clica(pm, '[data-m=mpoc]'); await expect.poll(onde).toEqual(oculta);
  });

  test('2: o colega aparece só com o resumo, sempre em dia; o mapa escondido não chega; quem vira mestre passa a ver tudo', async ({ browser }) => {
    const ana = await conta('ana'), bia = await conta('bia'), { mestre, camp } = await mesa(ana, bia), c = 'campanhas/' + camp;
    Object.assign(bia.ficha.v, { classe: 'Bárbaro', at1: '16', at2: '16', nivel: '5', pv: '30' });
    await Promise.all([admin.poe(bia.caminho, bia.ficha), admin.poe(c, { ...await admin.le(c), dono: ana.uid }), admin.poe(c + '/mapas/m', { ...MAPA, on: 0 }), admin.poe(c + '/tokens/a', token({ n: 'Segredo', cb: '' })), admin.poe(c + '/tokens/b', token({ m: 'n', cb: '' }))]);
    const b = com(browser), pm = await entra(b, mestre);
    await abreCampanha(pm, 'pers');
    const cartao = (p, f) => p.locator(`details[data-it="p-${f.id}"]`), nums = async p => (await cartao(p, bia.ficha).textContent()).replace(/Recursos que restam[^]*|Abrir ficha[^]*/, '').replace(/(Quantidade)?DanoCurarTemporários/, '').replace(/\s+/g, ' ');
    await expect(cartao(pm, bia.ficha)).toContainText('30 de');
    const pa = await entra(b, ana);
    await abreCampanha(pa, 'pers');
    await expect(cartao(pa, bia.ficha)).toContainText('30 de');
    await expect(cartao(pa, bia.ficha)).toContainText('Bárbaro');
    await expect.poll(async () => await nums(pa) == await nums(pm)).toBe(true);
    await expect(cartao(pa, bia.ficha).locator('[data-m=abreF]')).toHaveCount(0);
    await admin.poe(bia.caminho, { ...bia.ficha, v: { ...bia.ficha.v, pv: '12' }, at: Date.now(), cv: '3:outra', cva: '3:inicio' });
    await expect(cartao(pa, bia.ficha)).toContainText('12 de');
    // mapa: nada enquanto está escondido; aparece com os tokens dele quando o mestre mostra
    await pa.evaluate(() => localStorage.setItem('central-mpfs', '0')); // em tela cheia o mapa cobre o menu
    await abreCampanha(pa, 'mapa');
    await expect(pa.locator('main')).toContainText(/ainda não/i);
    await expect(pa.locator('.mpcv')).toHaveCount(0);
    await pa.waitForTimeout(1000); // o emulador (só ele, e sem o site também) perde o aviso do que é gravado no instante em que a escuta abre
    await admin.poe(c + '/mapas/m', { ...MAPA, on: Date.now() });
    await expect(pa.locator('.mpcv')).toBeVisible();
    // quem criou troca o mestre por si: as fichas inteiras chegam sem recarregar
    await abreCampanha(pa, 'pers');
    await clica(pa, `[data-m=conf][data-a="daM${ana.uid}"]`); await clica(pa, `[data-m=daM][data-a="${ana.uid}"]`);
    await clica(pa, `[data-m=abreF][data-a="${bia.ficha.id}"]`);
    await clica(pa, '#fa-eq');
    await expect(pa.locator('#f-mpo')).toHaveValue('13');
  });

  test('3: dano de dois tipos: a resistência vale só para a parte do tipo dela, na mesa e na jogada do jogador', async ({ browser }) => {
    const { camp, j, mestre, pm } = await combate(com(browser)), k = 'j' + j.ficha.id;
    // Genasi do Fogo resiste a Ígneo: 11 de Ígneo viram 5, e os 10 de Contundente entram inteiros; quem passa leva a metade de cada um
    await admin.poe(j.caminho, { ...j.ficha, v: { ...j.ficha.v, especie: 'Genasi do Fogo' }, at: Date.now(), cv: '3:g', cva: '3:inicio' });
    const pede = (i, o) => ({ i, n: 'Teste', o: i, tp: 'Ígneo Contundente', tot: 21, det: '', t: Date.now(), al: [k], an: ['x'], ...o });
    const mostra = l => admin.poe(`campanhas/${camp}/rolagens/${mestre.uid}`, { l });
    const botao = r => pm.locator(`[data-m=pdAp][data-a$="|${k}|${r}"]`).first();
    await mostra([pede('dois', { cd: 15, sv: 'DES', me: 'metade', pt: [{ t: 'Ígneo', n: 11 }, { t: 'Contundente', n: 10 }] })]);
    await expect(botao('f')).toHaveText(/15/);
    await expect(botao('p')).toHaveText(/7/);
    await expect(pm.locator('main')).toContainText('resistente a Ígneo');
    // jogada de verdade: o que cada dado deu vai separado por tipo
    const pj = await entra(com(browser), j);
    await abreFicha(pj, j.ficha.v.nome, 'comb');
    await pj.evaluate(() => { const b = document.createElement('button'); Object.assign(b.dataset, { r: 'mdano', x: 'chuva-de-meteoros|20d6 Ígneo + 20d6 Contundente' }); document.querySelector('#out').append(b); b.click(); b.remove(); });
    await expect.poll(async () => (await admin.le(`campanhas/${camp}/rolagens/${j.uid}`))?.l[0].pt?.map(x => x.t)).toEqual(['Ígneo', 'Contundente']);
    const r = (await admin.le(`campanhas/${camp}/rolagens/${j.uid}`)).l[0];
    expect(r.pt[0].n + r.pt[1].n).toBe(+r.tot);
  });

  test('4: rodada cheia: nenhum pedido de dano se perde, nem quando a jogada já saiu da lista da mesa', async ({ browser }) => {
    const { camp, j, lista, pm } = await combate(com(browser)), rol = `campanhas/${camp}/rolagens/`, t = Date.now();
    const rola = (i, o) => ({ i, n: 'Teste', o: 'Rajada', tp: '', tot: 1, det: '', t: t + i.length, ...o }), pede = i => rola(i, { al: ['m1'], an: ['Boneco'], t: t - 5000 });
    const dez = (n, f) => Array.from({ length: n }, (_, i) => f('r' + i)), pv = async () => +(await admin.le(lista)).cb.ord.find(e => e.k == 'm1').pv;
    // 8 pedidos, mais velhos que outras 40 jogadas
    await Promise.all(['a', 'b', 'c', 'd'].map(u => admin.poe(rol + u, { l: dez(10, i => rola(i)) })));
    await admin.poe(rol + 'x', { l: dez(8, pede) });
    await expect.poll(async () => (await admin.le(lista)).ped?.length).toBe(8);
    await Promise.all(['a', 'b', 'c', 'd', 'x'].map(u => admin.poe(rol + u, { l: [] })));
    await pm.reload(); // o site volta sozinho para o combate
    for (let n = 19; n >= 12; n--) { await clica(pm, '[data-m=pdAp]'); await expect.poll(pv).toBe(n); }
    await expect(pm.locator('[data-m=pdAp]')).toHaveCount(0);
    // no aparelho do jogador, a lista cheia larga uma jogada sem alvo, não o pedido
    await admin.poe(rol + j.uid, { l: [...dez(9, i => rola('n' + i)), pede('velho')] });
    const pj = await entra(com(browser), j);
    await abreFicha(pj, j.ficha.v.nome, 'comb');
    await expect.poll(async () => { await clica(pj, '[data-r=ini]'); return (await admin.le(rol + j.uid)).l[0].i; }).not.toBe('nr0');
    const l = (await admin.le(rol + j.uid)).l;
    expect(l.length).toBe(10);
    expect(l.map(e => e.i)).toContain('velho');
  });

  test('5: quem assume a campanha recebe o combate, os itens e os monstros em uso; jogador nenhum lê isso', async ({ browser }) => {
    const b = com(browser), { camp, js: [ana, bia], mestre, lista, pm } = await combate(b, 2), c = 'campanhas/' + camp, listaDe = j => `data/users/${j.uid}/lists/mestre/${camp}`;
    const monstro = { t: 'Nome: Boneco de palha\nCA: 10\nPV: 20', ok: true }, z = await admin.le(lista);
    z.cb.ord.find(e => e.k == 'm1').ci = 'mo1';
    await Promise.all([admin.poe(c, { ...await admin.le(c), dono: ana.uid }), admin.poe(`data/users/${mestre.uid}/lists/monstros/mo1`, monstro), admin.poe(`data/users/${mestre.uid}/lists/monstros/outra`, monstro), admin.poe(lista, { ...z, itens: [{ n: 'Lanterna de teste', d: '' }] })]);
    await expect(pm.locator('main')).toContainText('Boneco');
    const dano = async (p, n) => { await p.locator('details:has(#u-q-m1)').evaluateAll(l => l.forEach(d => d.open = true)); await p.locator('#u-q-m1').first().fill(String(n)); await clica(p, '[data-m=golpeC][data-a="m1,dano"]'); };
    const pv = async j => (await admin.le(listaDe(j)))?.cb?.ord.find(e => e.k == 'm1').pv, publico = async () => (await admin.le('combates/' + camp))?.ord.length;
    await dano(pm, 5);
    await expect.poll(async () => +(await admin.le(c + '/tokoc/mesa'))?.z.cb.ord.find(e => e.k == 'm1').pv).toBe(15);
    expect(await banco(ana.uid).podeLer(c + '/tokoc/mesa')).toBe(403);
    expect(await publico()).toBe(3);
    await pm.close();
    // quem criou a campanha assume, com o mestre de antes longe
    const pa = await entra(b, ana);
    await abreCampanha(pa, 'pers');
    await clica(pa, `[data-m=conf][data-a="daM${ana.uid}"]`); await clica(pa, `[data-m=daM][data-a="${ana.uid}"]`);
    await expect.poll(async () => +await pv(ana)).toBe(15);
    expect((await admin.le(listaDe(ana))).itens.map(i => i.n)).toEqual(['Lanterna de teste']);
    await expect.poll(async () => (await admin.le(`data/users/${ana.uid}/lists/monstros/mo1`))?.t).toBe(monstro.t);
    expect(await admin.le(`data/users/${ana.uid}/lists/monstros/outra`)).toBeNull(); // o que não é desta campanha fica com o dono
    await abreCampanha(pa, 'comb');
    await dano(pa, 3);
    await expect.poll(async () => +await pv(ana)).toBe(12);
    expect(await publico()).toBe(3);
    // o mestre larga e outra pessoa assume
    await abreCampanha(pa, 'pers');
    await clica(pa, `[data-m=conf][data-a="largaM${camp}"]`); await clica(pa, `[data-m=largaM][data-a="${camp}"]`);
    await expect.poll(async () => (await admin.le(c)).mestre).toBe('');
    const pb = await entra(b, bia);
    await abreCampanha(pb, 'pers');
    await clica(pb, '[data-m=souM]');
    await expect.poll(async () => +await pv(bia)).toBe(12);
    expect(await publico()).toBe(3);
  });

  test('6: apagar a campanha apaga mapas, imagens, tokens e notas, e não toca na ficha do jogador que está longe', async ({ browser }) => {
    const b = com(browser), { camp, j, mestre, pm } = await combate(b), c = 'campanhas/' + camp, por = { por: j.uid, at: 1 };
    const PARTES = { mapas: { m: MAPA, n: { ...MAPA, on: 0 } }, mapimg: { m: { d: 'x' }, n: { d: 'x' }, solta: { d: 'x' } }, tokens: { a: token() }, tokoc: { b: token({ m: 'n' }) }, nsess: { s: { t: 'Sessão', ...por } },
      postits: { p: { s: 's', t: 'Nota', x: 'texto', ...por } }, rolagens: { [j.uid]: { l: [], at: 1 } } };
    await Promise.all(Object.entries(PARTES).flatMap(([k, o]) => Object.entries(o).map(([i, d]) => admin.poe(`${c}/${k}/${i}`, d))));
    const sobra = async () => Object.fromEntries((await Promise.all(Object.keys(PARTES).map(async k => [k, (await admin.lista(`${c}/${k}`)).length]))).filter(x => x[1]));
    expect(Object.keys(await sobra()).length).toBe(7);
    const antes = await admin.le(j.caminho);
    await abreCampanha(pm, 'pers');
    await clica(pm, `[data-m=conf][data-a="apagaC${camp}"]`); await clica(pm, `[data-m=apagaC][data-a="${camp}"]`);
    await expect.poll(sobra).toEqual({});
    // a ficha espera o dono; a campanha só some depois que ela sai
    expect(await admin.le(j.caminho)).toEqual(antes);
    expect((await admin.le(c)).fim).toBeTruthy();
    const pj = await entra(b, j);
    await expect.poll(async () => (await admin.le(`data/users/${j.uid}/${j.ficha.id}`))?.v?.mpo).toBe(antes.v.mpo);
    await expect.poll(() => admin.le(j.caminho)).toBeNull();
    await expect.poll(() => admin.le(c)).toBeNull();
    expect(await sobra()).toEqual({});
  });

  test('7: no celular, o mapa continua em tela cheia quando a tela se refaz e quando o mestre troca de mapa', async ({ browser }) => {
    const j = await conta('ana'), { camp } = await mesa(j), c = 'campanhas/' + camp;
    await Promise.all([admin.poe(c + '/mapas/m', MAPA), admin.poe(c + '/mapas/n', { ...MAPA, n: 'Outro mapa', on: 0 })]);
    // no visual novo, o botão de tela cheia do aparelho só existe da largura de um tablet para cima
    const celular = { newContext: o => browser.newContext({ ...o, ...devices['Pixel 7'], ...visual == 'novo' && { viewport: { width: 1280, height: 800 } } }) }, p = await entra(com(celular), j);
    await p.evaluate(() => localStorage.setItem('central-mpfs', '0'));
    await abreCampanha(p, 'mapa');
    await p.press(visual == 'novo' ? '[data-cheia]' : '[data-m=mpfs]', 'Enter'); // a barra de ações pode estar por cima do botão
    const cheia = () => p.evaluate(() => !!document.fullscreenElement), mapa = p.locator('.mpfs');
    await expect.poll(cheia).toBe(true);
    // de agora em diante, qualquer saída fica anotada
    await p.evaluate(() => document.addEventListener('fullscreenchange', () => window.saiu = true));
    await admin.poe(j.caminho, { ...j.ficha, v: { ...j.ficha.v, pv: '3' }, at: Date.now(), cv: '3:g', cva: '3:inicio' });
    await admin.poe(c + '/mapas/m', { ...MAPA, on: 0 });
    await expect(p.locator('main')).toContainText(/ainda não/i);
    await admin.poe(c + '/mapas/n', { ...MAPA, n: 'Outro mapa', on: Date.now() });
    await expect(mapa.locator('.mpcv')).toBeVisible();
    expect(await p.evaluate(() => [!!document.fullscreenElement, !!window.saiu])).toEqual([true, false]);
    if (visual == 'novo') return;
    await p.tap('[data-m=mpfs]'); // o botão continua tirando da tela cheia
    await expect.poll(cheia).toBe(false);
  });

  test('8: enquanto a ficha não chega, o mestre vê "Carregando" e os botões esperam; quando ela chega, funcionam', async ({ browser }) => {
    const { camp, j, mestre, lista, pm } = await combate(com(browser)), k = 'j' + j.ficha.id;
    await admin.poe(`campanhas/${camp}/rolagens/${mestre.uid}`, { l: [{ i: 'r1', n: 'Teste', o: 'Rajada', tp: '', tot: 1, det: '', t: Date.now(), al: [k], an: ['x'] }] });
    // segura só o pedido das fichas da campanha: o combate chega antes delas
    let solta, visto = 0; const porta = new Promise(r => { solta = r; });
    await pm.context().route(/\/Listen\/channel/, async r => {
      if (decodeURIComponent(r.request().postData() || '').includes('"collectionId":"fichas"')) { visto++; await porta; }
      await r.fallback();
    });
    await pm.reload();
    const main = pm.locator('main'), botao = pm.locator(`[data-m=golpeC][data-a="${k},dano"]`).first(), campo = pm.locator(`[id="u-q-${k}"]`).first();
    await expect.poll(() => visto).toBeGreaterThan(0);
    await expect(main).toContainText('Boneco');
    if (visual == 'novo') await clica(pm, `[id="ms-${k}"]`);
    await expect(main).toContainText('Carregando');
    await expect(main).not.toContainText(/undefined|caiu/);
    await expect(botao).toBeDisabled();
    // uma jogada para aplicar também espera
    await pm.evaluate(() => { for (const b of document.querySelectorAll('main [data-m=pdAp][data-a$="|f"]')) b.click(); });
    solta();
    await expect(botao).toBeEnabled();
    await expect(main).not.toContainText('Carregando');
    await expect(main).toContainText('10 de 20');
    await expect(pm.locator('[data-m=pdAp][data-a$="|f"]').first()).toBeEnabled();
    await clica(pm, '[data-m=pdAp][data-a$="|f"]');
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv).toBe('9');
    await expect(async () => { // a tela pode se refazer entre abrir e digitar
      await pm.locator(`details:has([id="u-q-${k}"])`).evaluateAll(l => l.forEach(d => d.open = true));
      await campo.fill('3', { timeout: 1000 });
    }).toPass({ timeout: 20000 });
    await clica(pm, `[data-m=golpeC][data-a="${k},dano"]`);
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv).toBe('6');
    expect((await admin.le(lista)).cb.ord.length).toBe(2);
  });

  test('9: número pela metade não grava; o que o outro mudou no meio conta; fechar a página não perde o valor', async ({ browser }) => {
    const b = com(browser), j = await conta('ana'), { mestre, camp } = await mesa(j), eu = 'j' + j.ficha.id, lista = `data/users/${mestre.uid}/lists/mestre/${camp}`;
    const ouro = async () => (await admin.le(j.caminho)).v.mpo, muda = async f => { const x = await admin.le(j.caminho); f(x.v); await admin.poe(j.caminho, { ...x, at: Date.now(), cva: x.cv, cv: '3:mestre', cvh: [...x.cvh || [], x.cv].slice(-40) }); };
    const pj = await entra(b, j), campo = pj.locator('#f-mpo');
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    // tudo o que chega ao banco enquanto a pessoa digita 120 no lugar de 13
    const vistos = new Set(), olho = setInterval(() => ouro().then(v => vistos.add(v), () => {}), 60);
    await campo.click();
    await pj.keyboard.press('ControlOrMeta+a');
    await pj.keyboard.type('1');
    await expect(pj.locator('#est')).toContainText('Salvando');
    await pj.waitForTimeout(900);
    await pj.keyboard.type('2');
    const gasto = muda(v => { v.mpo = '3'; }); // o mestre gasta 10; a gravação dele não pode alongar a pausa entre as teclas
    await pj.waitForTimeout(1200);
    await pj.keyboard.type('0');
    await expect(campo).toHaveValue('120');
    await gasto;
    await campo.blur();
    await expect.poll(ouro).toBe('110');
    clearInterval(olho);
    expect([...vistos].filter(v => !['13', '3', '110'].includes(v))).toEqual([]);
    await expect(campo).toHaveValue('110');
    // sai da página com o cursor ainda no campo
    await campo.click();
    await pj.keyboard.press('ControlOrMeta+a');
    await pj.keyboard.type('45');
    await pj.goto('about:blank');
    await pj.goto('http://localhost:5000/');
    await expect.poll(ouro, { timeout: 20000 }).toBe('45'); // guardado ao fechar, vai ao banco quando o site abre: em máquina lenta leva 10 segundos
    // no combate do mestre: baixar os PV máximos de 20 para 16 não deixa a criatura com 1 PV
    await admin.poe(lista, { itens: [], cb: { rod: 1, vez: 'm1', log: [], ord: [{ k: eu, t: 'j', fid: j.ficha.id, ini: '12', cond: [] }, { k: 'm1', t: 'm', n: 'Boneco', pub: 'Boneco', pv: 18, pvm: 20, ca: '10', ini: '9', cond: [] }] } });
    const pm = await entra(b, mestre), boneco = async () => (await admin.le(lista)).cb.ord.find(e => e.k == 'm1');
    await abreCampanha(pm, 'comb');
    await botoesDe(pm, 'm1');
    const max = pm.locator('[id="ce-m1-pvm"]').first();
    await expect(max).toBeAttached();
    await pm.locator('details:has([id="ce-m1-pvm"])').evaluateAll(l => l.forEach(d => d.open = true));
    await max.click();
    await pm.keyboard.press('ControlOrMeta+a');
    await pm.keyboard.type('1');
    await pm.waitForTimeout(900);
    await pm.keyboard.type('6');
    await max.blur();
    await expect.poll(async () => +(await boneco()).pvm).toBe(16);
    expect(+(await boneco()).pv).toBe(16);
  });
});
