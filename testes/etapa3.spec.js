// Acesso e combate (etapa 3 do diagnóstico). Cada teste de tela roda nos dois visuais.
const { test, expect } = require('@playwright/test');
const { admin, conta, mesa, entra, abreCampanha, combate, comNovo } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });
test.setTimeout(90000);
test.use({ actionTimeout: 20000 });
const VISUAIS = [['antigo', b => b], ['novo', comNovo]];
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
  test('1: esconder ou revelar a criatura no combate faz o mesmo nos mapas, e no mapa faz o mesmo no combate', async ({ browser }) => {
    const { camp, lista, pm } = await combate(com(browser)), c = 'campanhas/' + camp;
    await Promise.all([admin.poe(c + '/mapas/m', MAPA), admin.poe(c + '/mapas/n', { ...MAPA, on: 0 }), admin.poe(c + '/tokens/a', token()), admin.poe(c + '/tokens/b', token({ m: 'n' })), admin.poe(c + '/tokens/outro', token({ cb: '' }))]);
    const onde = async () => ({
      tokens: (await admin.lista(c + '/tokens')).length, escondidos: (await admin.lista(c + '/tokoc')).length,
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
});
