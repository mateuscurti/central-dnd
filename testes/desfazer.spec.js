// Desfazer tira só o efeito daquela ação. O que outra pessoa mudou depois continua.
const { test, expect } = require('@playwright/test');
const { admin, conta, mesa, entra, abreFicha, mestreAbre, digita, combate, golpe, boneco } = require('./apoio');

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
