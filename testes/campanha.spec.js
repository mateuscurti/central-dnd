// Ficha que entra e sai da campanha.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, noCaminho, entra, abreFicha, abreCampanha, digita, confirma } = require('./apoio');

// jogador com uma ficha solta entra pelo código e leva a ficha; depois muda o ouro para 777
async function entraEGanhaOuro(browser) {
  const j = await conta('ana'), f = fichaTeste('Viajante'), m = await mesa();
  await admin.poe(`data/users/${j.uid}/${f.id}`, f);
  const pj = await entra(browser, j), caminho = noCaminho(m.camp, f);
  await pj.click('#nav [data-tab=campanhas]');
  await pj.fill('#u-ccod', m.cod);
  await pj.click('main button:has-text("Entrar")');
  await pj.click(`[data-m=entraF][data-a="${f.id}"]`);
  const dentro = await assentada(caminho, f);
  await abreFicha(pj, 'Viajante', 'eq');
  await digita(pj, '#f-mpo', '777');
  expect((await assentada(caminho, dentro)).v.mpo).toBe('777');
  return { ...m, j, f, pj, caminho, dentro };
}

test.describe('Funciona hoje', () => {
  test('entrar pelo código leva a ficha inteira para a campanha', async ({ browser }) => {
    const { dentro, f, j } = await entraEGanhaOuro(browser);
    expect(dentro).toMatchObject({ v: f.v, eq: f.eq, dono: j.uid });
  });

  test('o jogador sai por conta própria e leva o que mudou', async ({ browser }) => {
    const { j, f, pj, camp, caminho } = await entraEGanhaOuro(browser);
    await abreCampanha(pj, 'pers');
    await confirma(pj, 'saiC', camp);
    await expect.poll(() => admin.le(caminho)).toBeNull();
    await expect.poll(async () => (await admin.le(`data/users/${j.uid}/${f.id}`)).v.mpo).toBe('777');
  });
});

test.describe('Bug conhecido (falha esperada)', () => {
  test('C1: mestre tira a ficha com o jogador fora: em outro aparelho ela volta atualizada', async ({ browser }) => {
    const { mestre, j, f, pj, caminho } = await entraEGanhaOuro(browser);
    await pj.context().close();
    const pm = await entra(browser, mestre);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraF', f.id);
    await expect.poll(() => admin.le(caminho)).toBeNull();
    const outro = await entra(browser, j);
    await abreFicha(outro, 'Viajante', 'eq');
    test.fail(true, 'C1');
    await expect(outro.locator('#f-mpo')).toHaveValue('777');
  });

  test('C1: ficha criada dentro da campanha continua na conta depois que a campanha é apagada', async ({ browser }) => {
    const j = await conta('ana'), { mestre, camp } = await mesa(j), pj = await entra(browser, j);
    await abreCampanha(pj, 'pers');
    await pj.locator('[data-m=novaF]').dispatchEvent('click');
    await pj.fill('#w-nome', 'Nascida na mesa');
    await pj.click('#dlg [data-wa=cancela]');
    await abreFicha(pj, 'Nascida na mesa', 'eq');
    await expect.poll(async () => (await admin.lista(`campanhas/${camp}/fichas`)).map(f => f.v.nome)).toContain('Nascida na mesa');
    await pj.context().close();
    const pm = await entra(browser, mestre);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'apagaC', camp);
    await expect.poll(() => admin.le('campanhas/' + camp)).toBeNull();
    const outro = await entra(browser, j);
    await outro.click('#nav [data-tab=ficha]');
    test.fail(true, 'C1');
    await expect(outro.locator('main button', { hasText: 'Nascida na mesa' }).first()).toBeVisible();
  });
});
