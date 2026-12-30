// Sem internet, resposta perdida e reconexão: o que o mestre faz fica guardado e vale uma vez só.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, mesa, entra, abreFicha, abreCampanha, digita, confirma, combate, golpe, boneco } = require('./apoio');

const SITE = 'http://localhost:5000/';
const fila = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('central-fila:')).length);
const aviso = p => p.locator('#rede');

test.describe('C6: a fila do mestre fica no aparelho', () => {
  test('mestre recarrega sem internet, duas vezes: dano, item e ficha chegam uma vez só', async ({ browser }) => {
    const { j, camp, lista, pm } = await combate(browser);
    await pm.context().setOffline(true);
    await expect(aviso(pm)).toHaveText('Sem conexão');
    await golpe(pm, 'm1', 5);
    await golpe(pm, 'j' + j.ficha.id, 4);
    await pm.click('#cv-itens');
    await pm.fill('#u-in', 'Poção de teste');
    await pm.click('form[data-form=item] .btn');
    await expect(aviso(pm)).toHaveText('Sem conexão. O que você mudou está guardado neste aparelho.');
    for (let i = 0; i < 2; i++) { await pm.reload(); await expect(aviso(pm)).toContainText('guardado neste aparelho'); }
    // enquanto isso, o jogador se cura em outro aparelho
    const pj = await entra(browser, j);
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    await digita(pj, '#f-mpo', '20');
    await assentada(j.caminho, j.ficha);
    await pm.context().setOffline(false);
    await expect.poll(() => boneco(lista), { timeout: 20000 }).toEqual([15, 2]);
    await expect.poll(async () => (await admin.le(j.caminho)).v).toMatchObject({ pv: '6', mpo: '20' });
    expect((await admin.le(lista)).itens.map(i => i.n)).toEqual(['Poção de teste']);
    await expect.poll(async () => !!(await admin.le('combates/' + camp))).toBe(true);
    await expect(aviso(pm)).toBeHidden();
    expect(await fila(pm)).toBe(0);
    await pm.reload();
    await pm.waitForTimeout(3000);
    expect(await boneco(lista)).toEqual([15, 2]);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  for (const recarrega of [true, false]) test(`o banco grava, mas a resposta se perde${recarrega ? ' e a página recarrega' : ''}: nada conta duas vezes`, async ({ browser }) => {
    const { j, lista, pm } = await combate(browser);
    let perdidas = 0, perde = true;
    // o pedido chega ao banco; a resposta, não
    await pm.route(/:commit/, async r => { if (!perde) return r.continue(); perdidas++; await r.fetch(); await r.abort(); });
    await golpe(pm, 'm1', 5);
    await expect.poll(() => boneco(lista)).toEqual([15, 1]);
    await golpe(pm, 'j' + j.ficha.id, 4);
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv).toBe('6');
    expect(perdidas).toBeGreaterThan(0);
    // outra pessoa mexe antes de a resposta chegar: sem o número da ação, o dano contaria de novo
    const x = await admin.le(lista); x.cb.ord.find(e => e.k == 'm1').pv += 3; await admin.poe(lista, x);
    perde = false;
    if (recarrega) await pm.reload();
    await expect.poll(() => fila(pm), { timeout: 30000 }).toBe(0);
    expect((await boneco(lista))[0]).toBe(18);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  test('duas abas do mestre: a que fecha com coisa por mandar passa para a outra, uma vez só', async ({ browser }) => {
    const { j, lista, pm } = await combate(browser), c = pm.context(), p2 = await c.newPage();
    await p2.goto(SITE);
    await abreCampanha(p2, 'comb');
    await c.setOffline(true);
    await golpe(pm, 'm1', 5);
    await golpe(pm, 'j' + j.ficha.id, 4);
    const p3 = await c.newPage(); // uma terceira aba abre com a primeira ainda viva: não pode mandar junto
    await p3.goto(SITE);
    await pm.close();
    await c.setOffline(false);
    await expect.poll(() => boneco(lista), { timeout: 20000 }).toEqual([15, 2]);
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv).toBe('6');
    await p2.waitForTimeout(3000);
    expect(await boneco(lista)).toEqual([15, 2]);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  test('mestre tira a ficha sem internet e recarrega: a marca chega depois', async ({ browser }) => {
    const { j, pm } = await combate(browser);
    await abreCampanha(pm, 'pers');
    await pm.context().setOffline(true);
    await confirma(pm, 'tiraF', j.ficha.id);
    await expect(pm.locator('main details.cp')).toHaveCount(0);
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(async () => !!(await admin.le(j.caminho)).saiu, { timeout: 20000 }).toBe(true);
    await abreCampanha(pm, 'pers');
    await expect(pm.locator('main details.cp')).toHaveCount(0);
  });

  test('mestre move e esconde token sem internet e recarrega: o mapa fica como ele deixou, sem desfazer o que veio depois', async ({ browser }) => {
    const { camp, pm } = await combate(browser), c = 'campanhas/' + camp;
    await admin.poe(c + '/mapas/m', { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 });
    for (const id of ['a', 'b']) await admin.poe(`${c}/tokens/${id}`, { m: 'm', x: 1, y: 1, n: id, f: '', dono: '', cb: '', cor: '#444', t: 1, at: 1 });
    await abreCampanha(pm, 'mapa');
    await expect(pm.locator('#mapa-box canvas')).toBeVisible();
    await pm.waitForTimeout(500);
    await pm.context().setOffline(true);
    // seleciona pelo toque no quadrado e usa o painel do token
    await pm.locator('#mapa-box canvas').click({ position: await pm.evaluate(() => { const b = document.querySelector('#mapa-box canvas').getBoundingClientRect(), s = Math.min(b.width / 400, b.height / 300); return { x: (b.width - 400 * s) / 2 + 30 * s, y: (b.height - 300 * s) / 2 + 30 * s }; }) });
    const sel = await pm.locator('[data-m=mptam]').first().getAttribute('data-a'), id = sel.split(',')[0];
    await pm.locator(`[data-m=mptam][data-a="${id},1"]`).first().dispatchEvent('click');
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(async () => (await admin.le(`${c}/tokens/${id}`)).t, { timeout: 20000 }).toBe(2);
    expect((await admin.le(`${c}/tokens/${id == 'a' ? 'b' : 'a'}`)).t).toBe(1);
  });

  test('aviso: "Salvando…" enquanto a gravação não volta, e some depois', async ({ browser }) => {
    const { pm, lista } = await combate(browser);
    await expect(aviso(pm)).toBeHidden();
    let solta; const espera = new Promise(ok => solta = ok);
    await pm.route(/:commit/, async r => { await espera; await r.continue(); });
    await golpe(pm, 'm1', 5);
    await expect(aviso(pm)).toHaveText('Salvando…');
    solta();
    await expect(aviso(pm)).toBeHidden();
    expect(await boneco(lista)).toEqual([15, 1]);
  });

  test('mestre com o site antigo em outro aparelho: a fila do novo continua valendo uma vez só', async ({ browser }) => {
    const { mestre, lista, pm } = await combate(browser), velho = await entra(browser, mestre, 'd3b7c27');
    await abreCampanha(velho, 'comb');
    await expect(velho.locator('main')).toContainText('Boneco');
    await pm.context().setOffline(true);
    await golpe(pm, 'm1', 5);
    await golpe(velho, 'm1', 3);
    await expect.poll(() => boneco(lista)).toEqual([17, 1]);
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(() => boneco(lista), { timeout: 20000 }).toEqual([12, 2]);
    await golpe(velho, 'm1', 2);
    await expect.poll(() => boneco(lista)).toEqual([10, 3]);
  });
});
