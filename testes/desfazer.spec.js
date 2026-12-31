// Desfazer tira só o efeito daquela ação. O que outra pessoa mudou depois continua.
const { test, expect } = require('@playwright/test');
const { admin, conta, mesa, entra, abreFicha, mestreAbre, digita, combate, golpe, boneco } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });

const vida = async j => (await admin.le(j.caminho)).v.pv ?? 'cheia';
const espera = (j, pv) => expect.poll(() => vida(j)).toBe(pv);
// o aparelho do jogador já recebeu esta mudança
const naTela = (p, j, k, v) => expect.poll(() => p.evaluate(i => Object.keys(localStorage).map(k => localStorage.getItem(k)).filter(x => x.includes(i)).map(x => { try { return JSON.parse(x)[i]?.v; } catch { return null; } }).find(Boolean), j.ficha.id)).toMatchObject({ [k]: v });
// muda a vida pela ficha do jogador, como ele faria
async function mudaVida(p, q, n) {
  await p.fill('#qt', String(n));
  await p.click(`[data-pv=${q}]`);
}

test.describe('C7: desfazer do combate', () => {
  for (const [q, depois, fim] of [['cura', '8', '12'], ['dano', '4', '8']])
    test(`mestre dá 4 de dano, o jogador leva 2 de ${q}: desfazer devolve só os 4`, async ({ browser }) => {
      const { j, lista, pm } = await combate(browser);
      await golpe(pm, 'j' + j.ficha.id, 4);
      await espera(j, '6');
      const pj = await entra(browser, j);
      await abreFicha(pj, j.ficha.v.nome, 'comb');
      await mudaVida(pj, q, 2);
      await espera(j, depois);
      await expect(pm.locator('main')).toContainText(depois + ' de 20');
      await pm.click('main [data-m=desfazC]');
      await espera(j, fim);
      await expect.poll(async () => (await boneco(lista))[1]).toBe(0);
    });

  test('dano no monstro, e o mestre mexe em outro aparelho: só o dano volta', async ({ browser }) => {
    const { mestre, lista, pm } = await combate(browser);
    await golpe(pm, 'm1', 5);
    await expect.poll(() => boneco(lista)).toEqual([15, 1]);
    // outro aparelho do mestre: mais 3 de dano, uma condição e um item
    const x = await admin.le(lista), m = x.cb.ord.find(e => e.k == 'm1');
    m.pv = 12; m.cond = ['Caído']; x.cb.log.push([1, '', 'Boneco', '3 de dano', 'm1']); x.itens = [{ n: 'Poção' }];
    await admin.poe(lista, x);
    await expect(pm.locator('main')).toContainText('Caído');
    await pm.click('main [data-m=desfazC]');
    await expect.poll(() => boneco(lista)).toEqual([17, 1]);
    const y = await admin.le(lista);
    expect(y.cb.ord.find(e => e.k == 'm1').cond).toEqual(['Caído']);
    expect(y.itens).toEqual([{ n: 'Poção' }]);
  });
});

test.describe('C7: desfazer da ficha', () => {
  test('jogador leva 4 de dano, o mestre dá mais 3: desfazer devolve só os 4', async ({ browser }) => {
    const { j, pm } = await combate(browser), pj = await entra(browser, j);
    await abreFicha(pj, j.ficha.v.nome, 'comb');
    await mudaVida(pj, 'dano', 4);
    await espera(j, '6');
    await expect(pm.locator('main')).toContainText('6 de 20');
    await golpe(pm, 'j' + j.ficha.id, 3);
    await espera(j, '3');
    await naTela(pj, j, 'pv', '3');
    await pj.click('#desfaz');
    await espera(j, '7');
  });

  test('subir de nível e desfazer: o dano e o ouro que chegaram no meio ficam', async ({ browser }) => {
    const { j, pm } = await combate(browser), pj = await entra(browser, j);
    await abreFicha(pj, j.ficha.v.nome, 'comb');
    const antes = (await admin.le(j.caminho)).v;
    await pj.click('#subir');
    for (let i = 0; i < 15 && await pj.locator('dialog[open]').count(); i++) { await pj.locator('dialog[open]').locator('[data-wa=vai],[data-wa=fim]').first().click(); await pj.waitForTimeout(150); }
    await expect.poll(async () => (await admin.le(j.caminho)).v.nivel).toBe('4');
    await expect(pm.locator('main')).toContainText('10 de 26');
    await golpe(pm, 'j' + j.ficha.id, 3);
    await mestreAbre(pm, j.ficha, 'eq');
    await digita(pm, '#f-mpo', '50');
    await expect.poll(async () => (await admin.le(j.caminho)).v).toMatchObject({ pv: '7', mpo: '50' });
    await naTela(pj, j, 'mpo', '50');
    await pj.click('#dessobe');
    await expect.poll(async () => (await admin.le(j.caminho)).v).toEqual({ ...antes, pv: '7', mpo: '50' });
  });
});

test.describe('I14: "Todos falharam" é uma ação só', () => {
  test('desfazer devolve a vida e a condição de todos, e o pedido volta para "Para aplicar"', async ({ browser }) => {
    const { mestre, camp, js, lista, pm } = await combate(browser, 2), al = [...js.map(j => 'j' + j.ficha.id), 'm1'];
    await admin.poe(`campanhas/${camp}/rolagens/${mestre.uid}`, { l: [{ i: 'r1', n: 'Teste', o: 'Onda', tp: 'Trovejante', tot: 6, cd: 13, sv: 'CON', me: 'metade', ef: ['Caído'], det: '', t: Date.now(), al, an: ['a', 'b', 'Boneco'] }] });
    await pm.click('[data-m=pdTodos]');
    for (const j of js) await espera(j, '4');
    await expect.poll(async () => (await boneco(lista))[0]).toBe(14);
    await expect(pm.locator('.pend')).toHaveCount(0);
    // um jogador toma uma poção antes de o mestre desfazer
    const x = await admin.le(js[1].caminho);
    await admin.poe(js[1].caminho, { ...x, v: { ...x.v, pv: '7' }, at: Date.now(), cv: '3:pocao', cva: x.cv, cvh: [...(x.cvh || []), x.cv] });
    await expect(pm.locator('main')).toContainText('7 de 20');
    await pm.click('main [data-m=desfazC]');
    await espera(js[0], '10');
    await espera(js[1], '13');
    await expect.poll(() => boneco(lista)).toEqual([20, 0]);
    const z = await admin.le(lista);
    expect(z.apl).toEqual([]);
    expect(z.cb.ord.map(e => e.cond)).toEqual([[], [], []]);
    await expect(pm.locator('.pend [data-m=pdTodos]')).toBeVisible();
    // e dá para aplicar de novo
    await pm.click('[data-m=pdTodos]');
    await espera(js[0], '4');
    await espera(js[1], '7');
  });

  test('"Ignorar" sem querer: desfazer traz o pedido de volta', async ({ browser }) => {
    const { mestre, camp, lista, pm } = await combate(browser);
    await golpe(pm, 'm1', 5); // a ação anterior não pode ser desfeita no lugar
    await admin.poe(`campanhas/${camp}/rolagens/${mestre.uid}`, { l: [{ i: 'r1', n: 'Teste', o: 'Raio', tp: 'Ígneo', tot: 6, det: '', t: Date.now(), al: ['m1'], an: ['Boneco'] }] });
    await pm.locator('.pend button', { hasText: 'Ignorar' }).click();
    await expect(pm.locator('.pend')).toHaveCount(0);
    await pm.click('main [data-m=desfazC]');
    await expect(pm.locator('.pend')).toBeVisible();
    await expect.poll(() => boneco(lista)).toEqual([15, 1]);
  });
});
