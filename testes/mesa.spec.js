// Combate, mapa e avisos: o que cada pessoa vê e faz na mesa.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, mesa, entra, abreCampanha, digita } = require('./apoio');

// mesa com uma jogadora, um mapa mostrado e um combate com uma criatura
async function comMapa() {
  const j = await conta('ana'), m = await mesa(j), c = 'campanhas/' + m.camp;
  await admin.poe(c + '/mapas/m', { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 });
  await admin.poe('combates/' + m.camp, { on: true, rod: 1, vez: 'm1', ord: [{ k: 'j' + j.ficha.id, t: 'j', fid: j.ficha.id, ini: '12', cond: [] }, { k: 'm1', t: 'm', n: 'Boneco', ini: '9', cond: [] }] });
  return { ...m, j };
}
const painel = (p, qual) => p.click(`.mpdk [data-m=mpdr][data-a=${qual}]`);

test('C3: a ficha aberta no mapa grava o que se digita e marca', async ({ browser }) => {
  const { j } = await comMapa(), pj = await entra(browser, j);
  await abreCampanha(pj, 'mapa');
  await painel(pj, 'ficha');
  await digita(pj, '#f-pv', '4');
  await pj.click('#fa-mag');
  await pj.locator('[data-cx=eg1]').first().click();
  expect((await assentada(j.caminho, j.ficha)).v).toMatchObject({ pv: '4', eg1: '1' });
});

test('C3: no mapa, a magia lançada pela barra deixa marcar os alvos do combate', async ({ browser }) => {
  const { j } = await comMapa();
  await admin.poe(j.caminho, { ...j.ficha, mag: [{ id: 'raio-de-fogo', n: 'Raio de Fogo' }] });
  const pj = await entra(browser, j);
  await abreCampanha(pj, 'mapa');
  await pj.click('[data-batg]');
  await pj.click('[data-bas="mag:raio-de-fogo"]');
  await pj.click('[data-alv="raio-de-fogo|m1"]');
  await expect(pj.locator('[data-alv="raio-de-fogo|m1"]')).toHaveAttribute('aria-pressed', 'true');
});
