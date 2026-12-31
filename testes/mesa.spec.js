// Combate, mapa e avisos: o que cada pessoa vê e faz na mesa.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, entra, abreFicha, abreCampanha, digita, confirma } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });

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

test('I2: sem apelido, o nome da criatura só chega aos jogadores quando o mestre revela', async ({ browser }) => {
  const j = await conta('ana'), { mestre, camp } = await mesa(j);
  const [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre)]);
  await Promise.all([pj, pm].map(p => abreCampanha(p, 'comb')));
  await pm.click('main [data-m=cbIni]');
  for (const [k, v] of [['mn', 'Vilão secreto'], ['mq', '2'], ['mp', '7']]) await pm.fill('#u-' + k, v);
  await pm.click('form[data-form=criat] .btn.hot');
  await expect(pj.locator('main')).toContainText('Criatura 1');
  await expect(pj.locator('main')).toContainText('Criatura 2');
  expect(JSON.stringify(await admin.le('combates/' + camp))).not.toContain('secreto');
  await pm.locator('.cbr', { hasText: 'Vilão secreto 1' }).locator('summary').first().click();
  await pm.locator('.cbr', { hasText: 'Vilão secreto 1' }).locator('[data-m=revN]').click();
  await expect(pj.locator('main')).toContainText('Vilão secreto 1');
  await expect(pj.locator('main')).toContainText('Criatura 2');
  await expect(pj.locator('main')).not.toContainText('Vilão secreto 2');
});

test('I2: no mapa, o token da criatura também não leva o nome verdadeiro', async ({ browser }) => {
  const { mestre, camp } = await comMapa();
  await admin.podeApagar('combates/' + camp); // este combate começa pela tela do mestre
  const pm = await entra(browser, mestre);
  await abreCampanha(pm, 'mapa');
  await painel(pm, 'comb');
  await pm.click('main [data-m=cbIni]');
  for (const [k, v] of [['mn', 'Vilão secreto'], ['mp', '7']]) await pm.fill('#u-' + k, v);
  await pm.click('form[data-form=criat] .btn.hot');
  const tokens = () => admin.lista(`campanhas/${camp}/tokens`).then(l => l.map(t => t.n));
  await expect.poll(tokens).toContain('Criatura 1');
  expect((await tokens()).join()).not.toContain('secreto');
});

for (const onde of ['na conta', 'na campanha'])
  test(`I5: o status diz "Salvando" desde a primeira tecla (ficha ${onde})`, async ({ browser }) => {
    const j = await conta('ana'), solta = fichaTeste('Solta');
    if (onde == 'na conta') await admin.poe(`data/users/${j.uid}/${solta.id}`, solta); else await mesa(j);
    const p = await entra(browser, j), nome = j.ficha ? j.ficha.v.nome : 'Solta';
    await abreFicha(p, nome, 'eq');
    await digita(p, '#f-mpp', '1');
    await expect(p.locator('#est')).toHaveText(j.ficha ? 'Salvo na campanha' : 'Salvo neste navegador e na sua conta');
    // digita e lê o status no mesmo instante
    const logo = await p.evaluate(() => {
      const c = document.querySelector('#f-mpp');
      c.value = '2'; c.dispatchEvent(new Event('input', { bubbles: true }));
      return document.querySelector('#est').textContent;
    });
    expect(logo).toMatch(/^Salvando na/);
    await expect(p.locator('#est')).toHaveText(/^Salvo n/);
  });

test('I8: no celular, o mapa ocupa a tela toda desde que abre e quando o espaço muda', async ({ browser }) => {
  const { j } = await comMapa(), p = await entra(browser, j);
  await p.setViewportSize({ width: 390, height: 844 });
  await abreCampanha(p, 'mapa');
  // tamanho do desenho e da área do mapa, em pontos da tela
  const medidas = () => p.evaluate(() => {
    const cv = document.querySelector('.mpcv'), a = document.querySelector('#mapa-box').getBoundingClientRect(), d = devicePixelRatio;
    return { desenho: [cv.width / d, cv.height / d].map(Math.round), area: [a.width, a.height].map(Math.round) };
  });
  await expect(p.locator('.mpcv')).toBeVisible();
  const cheia = async t => { await expect.poll(async () => (await medidas()).desenho).toEqual(t); expect((await medidas()).area).toEqual(t); };
  await cheia([390, 844]);
  // a área muda sem a janela mudar, como quando a tela cheia do aparelho termina de abrir
  await p.addStyleTag({ content: '.mpfs{bottom:200px!important}' });
  await cheia([390, 644]);
});

test('I7: a imagem escolhida para o mapa continua lá quando a tela se refaz', async ({ browser }) => {
  const j = await conta('ana'), { mestre, camp } = await mesa(j), p = await entra(browser, mestre);
  await abreCampanha(p, 'mapa');
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const dano = pv => admin.poe(j.caminho, { ...j.ficha, v: { ...j.ficha.v, pv }, at: Date.now() });
  const refeita = async pv => { // alguém perde PV e a tela do mestre se refaz
    await p.evaluate(() => { document.querySelector('#mp-arq').velho = true; document.activeElement.blur(); }); // o iPhone não foca este campo
    await dano(pv);
    await expect.poll(() => p.evaluate(() => !!document.querySelector('#mp-arq').velho)).toBe(false);
  };
  const [galeria] = await Promise.all([p.waitForEvent('filechooser'), p.click('#mp-arq')]);
  await refeita('5'); // com a galeria ainda aberta
  await galeria.setFiles({ name: 'caverna.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await refeita('3');
  await expect(p.getByText('Imagem escolhida: caverna.png')).toBeVisible();
  await p.click('main [data-m=mpcria]');
  await expect.poll(async () => (await admin.lista(`campanhas/${camp}/mapas`)).length).toBe(1);
});

test('I9: versão nova só avisa; a página não recarrega sozinha e a ficha continua gravando', async ({ browser }) => {
  const j = await conta('ana');
  await mesa(j);
  const p = await entra(browser, j);
  await abreFicha(p, j.ficha.v.nome, 'eq');
  await p.route('**/version.txt*', r => r.fulfill({ body: '9999999999' }));
  await p.evaluate(() => { window.mesma = true; });
  const aviso = p.locator('#velho'), confere = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await confere();
  await expect(aviso).toBeVisible();
  await digita(p, '#f-mpo', '50');
  expect((await assentada(j.caminho, j.ficha)).v.mpo).toBe('50');
  expect(await p.evaluate(() => window.mesma), 'não recarregou').toBe(true);
  // o servidor ainda entrega o arquivo antigo: recarrega uma vez e não insiste
  await Promise.all([p.waitForEvent('load'), aviso.getByText('Atualizar agora').click()]);
  await Promise.all([p.waitForResponse('**/version.txt*'), confere()]);
  await p.waitForTimeout(300);
  await expect(aviso).toHaveCount(0);
});

for (const [especie, tp] of [['Elfo Marinho', 'Gélido'], ['Tritão', 'Gélido'], ['Genasi do Fogo', 'Ígneo']])
  test(`I11: ${especie} leva metade do dano ${tp}`, async ({ browser }) => {
    const j = await conta('ana'), { mestre, camp } = await mesa(j), alvo = 'j' + j.ficha.id;
    await admin.poe(j.caminho, { ...j.ficha, v: { ...j.ficha.v, especie } });
    await admin.poe(`campanhas/${camp}/rolagens/${mestre.uid}`, { l: [{ i: 'r1', n: 'Teste', o: 'Rajada', tp, tot: 10, det: '', t: Date.now(), al: [alvo], an: ['x'] }] });
    const pm = await entra(browser, mestre);
    await abreCampanha(pm, 'comb');
    await pm.click('main [data-m=cbIni]');
    await expect(pm.locator('.pend')).toContainText('(resistente)');
    await expect(pm.locator('.pend [data-m=pdAp]').first()).toHaveText('Aplicar 5');
  });

test('I11: toda resistência escrita no código usa um tipo de dano que existe', () => {
  const site = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  const tipos = /const DANO=\[(.*?)\]/.exec(site)[1].split(',').map(x => x.slice(1, -1));
  const usados = [...site.matchAll(/[^\w.]res\('([^']+)'/g)].map(m => m[1]);
  expect(usados.length).toBeGreaterThan(5);
  expect(usados.filter(t => !tipos.includes(t))).toEqual([]);
});

test('I4: na campanha, cada um vê o nome dos colegas e o combate', async ({ browser }) => {
  const { j, mestre, camp } = await comMapa(), nova = await conta('bia');
  await Promise.all([mestre, j, nova].map(q => admin.poe('jogadores/' + q.uid, { nome: q.nome })));
  const pm = await entra(browser, mestre), pj = await entra(browser, j);
  await abreCampanha(pj, 'pers');
  await expect(pj.locator('.mem')).toContainText(mestre.nome);
  await pj.click('#cv-comb');
  await expect(pj.locator('main')).toContainText('Boneco');
  // quem entra depois também vê e é visto
  const pn = await entra(browser, nova), cod = (await admin.le('campanhas/' + camp)).cod;
  await pn.click('#nav [data-tab=campanhas]');
  await pn.fill('#u-ccod', cod);
  await pn.click('main button:has-text("Entrar")');
  for (const q of [mestre, j]) await expect(pn.locator('.mem')).toContainText(q.nome);
  await abreCampanha(pm, 'pers');
  await expect(pm.locator('.mem')).toContainText(nova.nome);
});

test('papéis: quem criou e só joga não vê o escondido, mas troca o mestre com o mapa aberto', async ({ browser }) => {
  const { mestre, camp, j } = await comMapa(), c = 'campanhas/' + camp, token = { m: 'm', y: 5.5, f: '', dono: '', cb: '', cor: '#444', t: 4, at: 1 };
  await admin.poe(c, { ...await admin.le(c), dono: j.uid });
  await Promise.all([admin.poe(c + '/tokoc/t', { ...token, x: 8, n: 'Criatura oculta' }), admin.poe(c + '/tokens/v', { ...token, x: 12, n: 'Criatura à vista' })]);
  const [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre)]);
  // o mapa é um desenho: toca no lugar do token e lê o nome que aparece (x em pontos do mapa, de 400 por 300)
  const toca = async (p, x) => {
    const { width: w, height: h } = await p.locator('.mpcv').boundingBox(), s = Math.min(w / 400, h / 300);
    await p.locator('.mpcv').click({ position: { x: w / 2 + (x - 200) * s, y: h / 2 } });
  };
  const ve = (p, x, nome) => expect(async () => { await toca(p, x); await expect(p.locator('.mpsel')).toContainText(nome, { timeout: 700 }); }).toPass({ timeout: 20000 });
  const naoVe = async p => { await ve(p, 280, 'Criatura à vista'); await toca(p, 200); await expect(p.locator('.mpsel')).toHaveCount(0); };
  await Promise.all([pj, pm].map(p => abreCampanha(p, 'mapa')));
  await ve(pm, 200, 'Criatura oculta');
  await naoVe(pj);
  await expect(pj.locator('.mpdk [data-m=mpdr][data-a=mesa]')).toHaveCount(0);
  // administra: vê o código, pode apagar e troca o mestre
  const pj2 = await entra(browser, j);
  await abreCampanha(pj2, 'pers');
  for (const m of ['trocaC', 'apagaC']) await expect(pj2.locator(`[data-m=conf][data-a="${m}${camp}"]`)).toHaveCount(1);
  await expect(pj2.locator(`[data-m=abreF][data-a="${j.ficha.id}"]`)).toHaveCount(1);
  await confirma(pj2, 'daM', j.uid);
  await expect.poll(async () => (await admin.le(c)).mestre).toBe(j.uid);
  // sem recarregar: o mestre novo passa a ver, o antigo deixa de ver
  await ve(pj, 200, 'Criatura oculta');
  await expect(pm.locator('.mpdk [data-m=mpdr][data-a=mesa]')).toHaveCount(0);
  await naoVe(pm);
  await expect.poll(() => admin.le('combates/' + camp), 'o combate termina').toBe(null);
});

test('M1: Ação, Ação Bônus e Reação voltam quando chega a vez do personagem', async ({ browser }) => {
  const { j, camp } = await comMapa(), p = await entra(browser, j), cb = await admin.le('combates/' + camp), eu = 'j' + j.ficha.id;
  const passa = muda => admin.poe('combates/' + camp, { ...cb, ...muda });
  const acao = p.locator('[data-bae=a]'), reacao = p.locator('[data-bae=r]'), gasta = (b, sim) => expect(b).toHaveAttribute('aria-pressed', String(sim));
  await abreFicha(p, j.ficha.v.nome, 'comb');
  await expect(p.locator('.fxc')).toContainText('Vez de Boneco');
  await acao.click(); await reacao.click();
  await gasta(acao, true); await gasta(reacao, true);
  await passa({ vez: eu });
  await expect(p.locator('.fxc')).toContainText('É a sua vez');
  await gasta(acao, false); await gasta(reacao, false);
  // outra mudança no combate, ainda na mesma vez, não devolve o que já foi gasto
  await acao.click();
  await passa({ vez: eu, ord: cb.ord.map(e => ({ ...e, cond: ['Caído'] })) });
  await expect(p.locator('.fxc')).toContainText('Caído');
  await gasta(acao, true);
  await passa({ vez: eu, rod: 2 });
  await expect(p.locator('.fxc')).toContainText('rodada 2');
  await gasta(acao, false);
});
