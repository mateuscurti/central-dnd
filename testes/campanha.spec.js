// Ficha que entra e sai da campanha.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, noCaminho, entra, abreFicha, abreCampanha, digita, confirma, mestreAbre, usaSiteNovo, bancoAntigo, voltaBanco } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); voltaBanco(); });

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

  test('quem sai e volta na mesma hora, com o código, entra de novo', async ({ browser }) => {
    const { pj, camp } = await entraEGanhaOuro(browser), { cod } = await admin.le('campanhas/' + camp);
    await abreCampanha(pj, 'pers');
    await confirma(pj, 'saiC', camp);
    await pj.fill('#u-ccod', cod);
    await expect.poll(async () => Object.keys((await admin.le('campanhas/' + camp)).mem).length, { intervals: [20] }).toBe(1);
    await pj.click('main button:has-text("Entrar")');
    await expect(pj.locator('#cv-comb')).toBeVisible();
  });
});

// abre em um aparelho novo e confere o ouro da ficha na aba Fichas
async function confereEmOutro(browser, quem, nome, ouro) {
  const p = await entra(browser, quem);
  await abreFicha(p, nome, 'eq');
  await expect(p.locator('#f-mpo')).toHaveValue(ouro);
  return p;
}
const naConta = (j, f) => `data/users/${j.uid}/${f.id}`;
const soltaCom = (caminho, ouro) => expect.poll(async () => { const x = await admin.le(caminho); return x && !x.camp && x.v.mpo; }, { timeout: 20000 }).toBe(ouro);

test.describe('C1: a ficha sai da campanha sem perder nada', () => {
  test('mestre tira a ficha com o jogador fora: ela espera, e em outro aparelho volta atualizada', async ({ browser }) => {
    const { mestre, j, f, pj, caminho } = await entraEGanhaOuro(browser);
    await pj.context().close();
    const pm = await entra(browser, mestre);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraF', f.id);
    await expect.poll(async () => !!(await admin.le(caminho)).saiu).toBe(true);
    await expect(pm.locator('main')).not.toContainText('Viajante');
    await confereEmOutro(browser, j, 'Viajante', '777');
    await soltaCom(naConta(j, f), '777');
    await expect.poll(() => admin.le(caminho)).toBeNull();
  });

  test('campanha apagada com o jogador ausente: a ficha criada nela vai para a conta e só então a campanha some', async ({ browser }) => {
    const j = await conta('ana'), { mestre, camp, cod } = await mesa(j), pj = await entra(browser, j);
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
    await expect(pm.locator('main')).not.toContainText('Mesa de teste');
    await expect.poll(async () => !!(await admin.le('campanhas/' + camp)).fim).toBe(true);
    await expect.poll(() => admin.le('codigos/' + cod)).toBeNull();
    const outro = await entra(browser, j);
    await outro.click('#nav [data-tab=ficha]');
    await expect(outro.locator('main button', { hasText: 'Nascida na mesa' }).first()).toBeVisible();
    await expect.poll(() => admin.lista(`campanhas/${camp}/fichas`)).toEqual([]);
    await expect.poll(() => admin.le('campanhas/' + camp)).toBeNull();
    await expect.poll(async () => (await admin.lista(`data/users/${j.uid}`)).filter(f => !f.camp).map(f => f.v.nome).sort()).toEqual([j.ficha.v.nome, 'Nascida na mesa'].sort());
  });

  test('mestre tira o jogador ausente: ele leva a ficha, deixa a campanha e pode voltar com o código', async ({ browser }) => {
    const { mestre, camp, cod, j, f, pj, caminho } = await entraEGanhaOuro(browser);
    await pj.context().close();
    const pm = await entra(browser, mestre);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraJ', j.uid);
    await expect.poll(async () => (await admin.le('campanhas/' + camp)).ent[j.uid]).toBe('saiu');
    await expect(pm.locator('main')).not.toContainText('Viajante');
    await expect(pm.locator('.mem')).not.toContainText(j.nome);
    const p = await confereEmOutro(browser, j, 'Viajante', '777');
    await soltaCom(naConta(j, f), '777');
    await expect.poll(() => admin.le(caminho)).toBeNull();
    await expect.poll(async () => Object.keys((await admin.le('campanhas/' + camp)).mem)).toEqual([mestre.uid]);
    await p.click('#nav [data-tab=campanhas]');
    await expect(p.locator('main')).not.toContainText('Mesa de teste');
    await p.fill('#u-ccod', cod);
    await p.click('main button:has-text("Entrar")');
    await p.click(`[data-m=entraF][data-a="${f.id}"]`);
    await expect.poll(async () => { const x = await admin.le(caminho); return x && x.v.mpo; }).toBe('777');
  });

  // fecha o site em cada ponto da saída: antes de a conta confirmar e antes de a ficha da campanha ser apagada
  // a ficha já teve mais gravações na campanha do que o histórico guarda (40)
  for (const [onde, trava] of [['antes de gravar na conta', 'data/users'], ['depois da conta, antes de apagar da campanha', 'delete']])
    test(`fechar o site no meio da saída, ${onde}: outro aparelho termina`, async ({ browser }) => {
      const { camp, j, f, pj, caminho } = await entraEGanhaOuro(browser);
      const x = await admin.le(caminho);
      await admin.poe(caminho, { ...x, cv: '3:fim', cva: '3:h39', cvh: [...Array(40)].map((_, i) => '3:h' + i), at: x.at + 1 });
      await pj.waitForTimeout(500);
      await pj.route(/:commit/, r => { const c = r.request().postData() || ''; return (trava == 'delete' ? c.includes('"delete"') && c.includes(caminho) : c.includes('/' + naConta(j, f) + '"')) ? r.abort() : r.continue(); });
      await abreCampanha(pj, 'pers');
      await confirma(pj, 'saiC', camp);
      await expect.poll(async () => !!(await admin.le(caminho)).saiu).toBe(true);
      if (trava == 'delete') await soltaCom(naConta(j, f), '777'); else await pj.waitForTimeout(1500);
      expect((await admin.le(caminho)).v.mpo).toBe('777');
      const aparelho = pj.context();
      await pj.close();
      await confereEmOutro(browser, j, 'Viajante', '777');
      await soltaCom(naConta(j, f), '777');
      await expect.poll(() => admin.le(caminho)).toBeNull();
      // o aparelho que fechou volta, deixa a campanha e não traz nada velho
      const p = await aparelho.newPage();
      await p.goto('http://localhost:5000/');
      await expect.poll(async () => j.uid in (await admin.le('campanhas/' + camp)).mem).toBe(false);
      await abreFicha(p, 'Viajante', 'eq');
      await expect(p.locator('#f-mpo')).toHaveValue('777');
      expect((await admin.le(naConta(j, f))).v.mpo).toBe('777');
    });

  test('dois aparelhos do jogador, um sem internet e com mudança: ao voltar, a ficha não reaparece na campanha e nada se perde', async ({ browser }) => {
    const j = await conta('ana'), { mestre } = await mesa(j);
    const [a, b, pm] = await Promise.all([entra(browser, j), entra(browser, j), entra(browser, mestre)]);
    await Promise.all([a, b].map(p => abreFicha(p, j.ficha.v.nome, 'eq')));
    await b.context().setOffline(true);
    await digita(b, '#f-mpp', '5');
    await digita(a, '#f-mpo', '777');
    await assentada(j.caminho, j.ficha);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraF', j.ficha.id);
    await soltaCom(naConta(j, j.ficha), '777');
    await expect.poll(() => admin.le(j.caminho)).toBeNull();
    await b.context().setOffline(false);
    await expect.poll(async () => (await admin.le(naConta(j, j.ficha))).v, { timeout: 30000 }).toMatchObject({ mpo: '777', mpp: '5' });
    await expect(a.locator('#f-mpp')).toHaveValue('5');
    expect(await admin.le(j.caminho)).toBeNull();
  });

  test('mudança do mestre feita logo antes de tirar vai junto', async ({ browser }) => {
    const j = await conta('ana'), { mestre } = await mesa(j), [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre)]);
    await mestreAbre(pm, j.ficha, 'eq');
    await digita(pm, '#f-mpo', '50');
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraF', j.ficha.id);
    await soltaCom(naConta(j, j.ficha), '50');
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    await expect(pj.locator('#f-mpo')).toHaveValue('50');
  });

  for (const antigo of ['79bff31', 'd3b7c27']) test(`jogador com o site antigo aberto (${antigo}): a ficha espera ele atualizar`, async ({ browser }) => {
    await bancoAntigo(); // as regras novas só vão ao ar depois que todos têm o site novo
    const j = await conta('ana'), { mestre } = await mesa(j), [pj, pm] = await Promise.all([entra(browser, j, antigo), entra(browser, mestre)]);
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraF', j.ficha.id);
    await expect.poll(async () => !!(await admin.le(j.caminho)).saiu).toBe(true);
    const antes = await admin.le(j.caminho);
    await digita(pj, '#f-mpo', '60'); // o site antigo não conhece a marca e segue gravando na campanha
    expect((await assentada(j.caminho, antes)).v.mpo).toBe('60');
    await usaSiteNovo(pj.context());
    await pj.reload();
    await soltaCom(naConta(j, j.ficha), '60');
    await expect.poll(() => admin.le(j.caminho)).toBeNull();
  });

  for (const tira of [false, true]) test(`regras novas publicadas com o site antigo aberto (${tira ? 'mestre tira a ficha' : 'ficha fica na mesa'}): nada se perde`, async ({ browser }) => {
    const publica = await bancoAntigo(), j = await conta('ana'), { mestre } = await mesa(j), [pj, pm] = await Promise.all([entra(browser, j, 'd3b7c27'), entra(browser, mestre)]);
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    await abreCampanha(pm, 'pers');
    await publica();
    if (tira) await confirma(pm, 'tiraF', j.ficha.id);
    await digita(pj, '#f-mpo', '60');
    await soltaCom(naConta(j, j.ficha), '60');
    await usaSiteNovo(pj.context());
    await pj.reload();
    if (tira) return expect.poll(() => admin.le(j.caminho)).toBeNull();
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    await expect(pj.locator('#est')).toContainText('na campanha');
    await digita(pj, '#f-mpo', '77');
    await expect.poll(async () => (await admin.le(j.caminho)).v.mpo).toBe('77');
  });

  test('mestre com o site antigo apaga a ficha direto: a cópia do jogador volta para a conta', async ({ browser }) => {
    const j = await conta('ana'), { mestre } = await mesa(j), [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre, 'd3b7c27')]);
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    const antes = await admin.le(j.caminho);
    await digita(pj, '#f-mpo', '60');
    await assentada(j.caminho, antes);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraF', j.ficha.id);
    await soltaCom(naConta(j, j.ficha), '60');
    expect(await admin.le(j.caminho)).toBeNull();
  });
});
