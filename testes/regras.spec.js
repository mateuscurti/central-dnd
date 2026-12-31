// Regras de acesso: quem lê e grava o quê. 200 = deixou, 403 = as regras negaram.
const { test, expect } = require('@playwright/test');
const { DONO_SITE, admin, banco, conta, mesa, novoId, entra, abreCampanha } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });
const OK = 200, NAO = 403;

// Mesa com duas jogadoras e um documento de cada tipo, todos de mentira
async function mesaCheia(...extras) {
  const ana = await conta('ana'), bia = await conta('bia'), m = await mesa(ana, bia, ...extras), c = 'campanhas/' + m.camp;
  const p = {
    camp: c, ficha: ana.caminho, conta: `data/users/${ana.uid}/${novoId('f')}`, doMestre: `data/users/${m.mestre.uid}/lists/mestre/${m.camp}`,
    combate: 'combates/' + m.camp, jogador: 'jogadores/' + ana.uid, hist: 'hist/' + novoId('h'),
    mapa: c + '/mapas/visivel', mapaOculto: c + '/mapas/oculto', imgOculta: c + '/mapimg/oculto', resumo: ana.caminho.replace('/fichas/', '/resumos/'), token: c + '/tokens/ana', tokenOculto: c + '/tokoc/t', nota: c + '/postits/n',
  };
  const mapa = { cols: 20, w: 100, h: 100, at: 1 };
  await Promise.all(Object.entries({
    conta: { v: { nome: 'Teste' } }, doMestre: { itens: [] }, combate: { on: true, ord: [] }, jogador: { nome: 'Ana' }, hist: { dono: ana.uid },
    mapa: { ...mapa, n: 'Mapa visível', on: 1 }, mapaOculto: { ...mapa, n: 'Mapa oculto', on: 0 }, imgOculta: { d: 'data:,' },
    token: { m: 'visivel', x: 1, y: 1, n: 'Ana', f: ana.ficha.id, dono: ana.uid, cb: '', cor: '#444', t: 1, at: 1 },
    tokenOculto: { m: 'visivel', x: 2, y: 2, n: 'Criatura oculta', f: '', dono: '', cb: '', cor: '#444', t: 1, at: 1 },
    resumo: { dono: ana.uid, camp: m.camp, at: 1, v: { nome: 'Ana' } },
    nota: { s: 's', t: 'Nota', x: 'texto', por: ana.uid, at: 1 },
  }).map(([k, doc]) => admin.poe(p[k], doc)));
  return { ...m, ana, bia, p };
}
const leituras = async (quem, p, quais) => Object.fromEntries(await Promise.all(quais.map(async k => [k, await quem.podeLer(p[k])])));
const todas = (quais, r) => Object.fromEntries(quais.map(k => [k, r]));
// próxima versão válida da ficha, como o site grava
const versao = (f, muda = {}) => ({ ...f, ...muda, cv: '3:' + novoId('v'), cva: f.cv });

test.describe('Funciona hoje', () => {
  test('sem conta: não lê nada', async () => {
    const { p } = await mesaCheia(), quais = Object.keys(p);
    expect(await leituras(banco(), p, quais)).toEqual(todas(quais, NAO));
  });

  test('estranho: não lê a campanha nem as fichas, e não grava nelas', async () => {
    const { p, ana } = await mesaCheia(), x = banco('estranho');
    const quais = ['camp', 'ficha', 'conta', 'doMestre', 'hist', 'mapa', 'mapaOculto', 'imgOculta', 'token', 'tokenOculto', 'nota'];
    expect(await leituras(x, p, quais)).toEqual(todas(quais, NAO));
    expect(await x.podeGravar(p.ficha, versao(ana.ficha))).toBe(NAO);
    expect(await x.podeGravar(p.combate, { on: false })).toBe(NAO);
    expect(await x.podeApagar(p.camp)).toBe(NAO);
  });

  test('entrar na campanha: só com o código certo', async () => {
    const { p, cod } = await mesaCheia(), x = banco('novato'), camp = await admin.le(p.camp);
    const com = c => ({ ...camp, mem: { ...camp.mem, novato: true }, ent: { ...camp.ent, novato: c } });
    expect(await x.podeGravar(p.camp, com('ERRADO'))).toBe(NAO);
    expect(await x.podeGravar(p.camp, com(cod))).toBe(OK);
    expect(await leituras(x, p, ['combate', 'resumo', 'ficha'])).toEqual({ combate: OK, resumo: OK, ficha: NAO });
  });

  test('jogador: lê a campanha, muda só o que é seu e não vê token escondido', async () => {
    const { p, ana, bia } = await mesaCheia(), a = banco(ana.uid), b = banco(bia.uid), token = await admin.le(p.token);
    expect(await leituras(b, p, ['camp', 'mapa', 'token', 'nota', 'combate'])).toEqual(todas(['camp', 'mapa', 'token', 'nota', 'combate'], OK));
    expect(await leituras(b, p, ['tokenOculto', 'doMestre', 'conta', 'hist'])).toEqual(todas(['tokenOculto', 'doMestre', 'conta', 'hist'], NAO));
    expect(await b.podeGravar(p.ficha, versao(ana.ficha))).toBe(NAO);
    expect(await b.podeApagar(p.ficha)).toBe(NAO);
    expect(await b.podeGravar(p.token, { ...token, x: 9 })).toBe(NAO);
    expect(await b.podeGravar(p.combate, { on: false })).toBe(NAO);
    expect(await b.podeGravar(p.mapa, { nome: 'x' })).toBe(NAO);
    expect(await a.podeGravar(p.ficha, versao(ana.ficha))).toBe(OK);
    expect(await a.podeGravar(p.token, { ...token, x: 9 })).toBe(OK);
  });

  test('I4: o jogador lê a própria ficha e o resumo dos colegas; a ficha do colega e o mapa não mostrado, nem um por um nem em lista', async () => {
    const { p, ana, bia, mestre, camp } = await mesaCheia(), a = banco(ana.uid), b = banco(bia.uid), m = banco(mestre.uid), c = 'campanhas/' + camp;
    const quais = ['ficha', 'resumo', 'mapa', 'mapaOculto', 'imgOculta'];
    expect(await leituras(b, p, quais)).toEqual({ ficha: NAO, resumo: OK, mapa: OK, mapaOculto: NAO, imgOculta: NAO });
    expect(await a.podeLer(p.ficha)).toBe(OK);
    for (const q of [m, banco(DONO_SITE)]) expect(await leituras(q, p, quais)).toEqual(todas(quais, OK));
    // listas: o que o site pede ao banco
    expect(await b.podeListar(c, 'fichas')).toBe(NAO);
    expect(await b.podeListar(c, 'fichas', 'dono', 'EQUAL', bia.uid)).toBe(OK);
    expect(await b.podeListar(c, 'fichas', 'dono', 'EQUAL', ana.uid)).toBe(NAO);
    expect(await b.podeListar(c, 'mapas')).toBe(NAO);
    expect(await b.podeListar(c, 'mapas', 'on', 'GREATER_THAN', 0)).toBe(OK);
    for (const q of ['fichas', 'mapas']) expect(await m.podeListar(c, q), q).toBe(OK);
    // o resumo é escrito pelo dono da ficha ou pelo mestre, com o dono certo
    const r = await admin.le(p.resumo);
    for (const [q, doc, ok] of [[a, r, OK], [m, r, OK], [b, r, NAO], [b, { ...r, dono: bia.uid }, NAO], [a, { ...r, dono: bia.uid }, NAO], [a, { ...r, eq: [] }, NAO]]) expect(await q.podeGravar(p.resumo, doc)).toBe(ok);
    expect(await b.podeApagar(p.resumo)).toBe(NAO);
    expect(await a.podeApagar(p.resumo)).toBe(OK);
  });

  test('trava de versão: gravação feita sobre uma ficha antiga é recusada', async () => {
    const { p, ana } = await mesaCheia(), a = banco(ana.uid), nova = versao(ana.ficha);
    expect(await a.podeGravar(p.ficha, nova)).toBe(OK);
    expect(await a.podeGravar(p.ficha, versao(ana.ficha))).toBe(NAO);
    expect(await a.podeGravar(p.ficha, versao(nova))).toBe(OK);
  });

  test('mestre: muda fichas, combate, mapas e tokens da mesa dele, e só dela', async () => {
    const { p, mestre, ana } = await mesaCheia(), outra = await mesaCheia(), m = banco(mestre.uid);
    expect(await m.podeGravar(p.ficha, versao(ana.ficha))).toBe(OK);
    for (const k of ['combate', 'mapaOculto', 'tokenOculto']) expect(await m.podeGravar(p[k], await admin.le(p[k])), k).toBe(OK);
    expect(await m.podeLer(p.conta), 'fichas fora da campanha').toBe(NAO);
    expect(await m.podeGravar(outra.p.ficha, versao(outra.ana.ficha))).toBe(NAO);
    expect(await m.podeGravar(outra.p.combate, { on: false })).toBe(NAO);
    expect(await m.podeLer(outra.p.tokenOculto)).toBe(NAO);
  });

  test('dono do site: o Painel lê todas as fichas e o histórico e edita ficha de campanha', async () => {
    const { p, ana } = await mesaCheia(), d = banco(DONO_SITE);
    expect(await leituras(d, p, ['ficha', 'conta', 'hist'])).toEqual(todas(['ficha', 'conta', 'hist'], OK));
    expect(await d.podeGravar(p.ficha, versao(ana.ficha))).toBe(OK);
    expect(await d.podeGravar(p.conta, { v: {} }), 'ficha fora de campanha').toBe(NAO);
  });

  test('C8: o dono do site lê tudo, mas só muda o que o papel dele na campanha deixa', async () => {
    const quais = ['camp', 'mapa', 'mapaOculto', 'imgOculta', 'token', 'tokenOculto', 'nota'], d = banco(DONO_SITE);
    const dentro = await mesaCheia({ uid: DONO_SITE, nome: 'dono' }), fora = await mesaCheia();
    for (const { p } of [dentro, fora]) {
      expect(await leituras(d, p, quais)).toEqual(todas(quais, OK));
      for (const k of ['camp', 'mapa', 'token', 'tokenOculto', 'combate']) expect(await d.podeGravar(p[k], { ...await admin.le(p[k]), n: 'x' }), k).toBe(NAO);
    }
  });

  test('I4: combate e nomes só para quem está na campanha; cada um põe só o próprio nome', async () => {
    const { p, ana, bia, mestre } = await mesaCheia(), x = banco('estranho'), camp = await admin.le(p.camp);
    expect(await leituras(x, p, ['combate', 'jogador'])).toEqual({ combate: NAO, jogador: NAO });
    expect(await leituras(banco(bia.uid), p, ['combate', 'jogador'])).toEqual({ combate: OK, jogador: NAO });
    expect(await leituras(banco(DONO_SITE), p, ['combate', 'jogador']), 'dono do site').toEqual({ combate: OK, jogador: OK });
    expect(await banco(ana.uid).podeLer(p.jogador)).toBe(OK);
    const com = nomes => ({ ...camp, nomes });
    expect(await banco(ana.uid).podeGravar(p.camp, com({ [ana.uid]: 'Ana' }))).toBe(OK);
    expect(await banco(bia.uid).podeGravar(p.camp, com({ [ana.uid]: 'Outro nome' }))).toBe(NAO);
    expect(await banco(bia.uid).podeGravar(p.camp, { ...com({ [ana.uid]: 'Ana', [bia.uid]: 'Bia' }), nome: 'Mudou' })).toBe(NAO);
    expect(await banco(bia.uid).podeGravar(p.camp, com({ [ana.uid]: 'Ana', [bia.uid]: 'Bia' }))).toBe(OK);
    expect(await x.podeGravar(p.camp, com({ [ana.uid]: 'Ana', [bia.uid]: 'Bia', estranho: 'x' }))).toBe(NAO);
    expect(await banco(mestre.uid).podeGravar(p.camp, com({}))).toBe(OK);
  });

  // a conta do dono do site lê tudo, mas isso não a faz mandar no mapa
  for (const [quem, uid] of [['criador que é só jogador', ''], ['dono do site que criou, mas é só jogador', DONO_SITE]])
    test(`papéis: ${quem} administra a campanha, mas não manda no mapa${uid ? '' : ' nem vê o escondido'}`, async () => {
      const cri = uid ? { uid, nome: 'dono' } : await conta('criador'), { p, ana, bia, mestre, cod, camp } = await mesaCheia(cri), c = banco(cri.uid);
      const doc = { ...await admin.le(p.camp), dono: cri.uid }, quais = ['camp', 'mapa', 'mapaOculto', 'imgOculta', 'token', 'tokenOculto', 'nota', 'combate', 'doMestre'];
      await admin.poe(p.camp, doc);
      expect(await leituras(c, p, quais)).toEqual(uid ? todas(quais, OK) : await leituras(banco(bia.uid), p, quais));
      if (!uid) expect(await leituras(c, p, ['tokenOculto', 'doMestre'])).toEqual({ tokenOculto: NAO, doMestre: NAO });
      for (const k of ['mapa', 'mapaOculto', 'imgOculta', 'token', 'tokenOculto', 'combate']) expect(await c.podeGravar(p[k], await admin.le(p[k])), k).toBe(NAO);
      for (const k of ['mapa', 'imgOculta', 'token', 'tokenOculto']) expect(await c.podeApagar(p[k]), 'apagar ' + k).toBe(NAO);
      if (!uid) expect(await c.podeGravar(p.ficha, versao(ana.ficha)), 'ficha de colega').toBe(NAO); // no Painel, a conta Curti edita
      // código, mestre e apagar
      expect(await c.podeGravar('codigos/N' + cod, { camp })).toBe(OK);
      expect(await c.podeApagar('codigos/' + cod)).toBe(OK);
      expect(await c.podeGravar(p.camp, { ...doc, cod: 'N' + cod, mestre: bia.uid })).toBe(OK);
      expect(await banco(bia.uid).podeLer(p.tokenOculto), 'mestre novo').toBe(OK);
      expect(await banco(mestre.uid).podeLer(p.tokenOculto), 'mestre antigo').toBe(NAO);
      for (const k of ['combate', 'ficha', 'camp']) expect(await c.podeApagar(p[k]), 'apagar ' + k).toBe(OK);
    });

  test('papéis: o mestre que não criou a campanha manda em tudo na mesa', async () => {
    const { p, ana, bia, mestre } = await mesaCheia(), m = banco(mestre.uid);
    await admin.poe(p.camp, { ...await admin.le(p.camp), dono: bia.uid });
    expect(await m.podeLer(p.tokenOculto)).toBe(OK);
    for (const k of ['mapa', 'mapaOculto', 'imgOculta', 'token', 'tokenOculto', 'combate']) expect(await m.podeGravar(p[k], await admin.le(p[k])), k).toBe(OK);
    expect(await m.podeGravar(p.ficha, versao(ana.ficha))).toBe(OK);
    for (const k of ['mapaOculto', 'imgOculta', 'token', 'tokenOculto']) expect(await m.podeApagar(p[k]), 'apagar ' + k).toBe(OK);
  });

  test('papéis: sem mestre na campanha, quem criou cuida do mapa até alguém assumir', async () => {
    const { p, ana, bia } = await mesaCheia(), a = banco(ana.uid), b = banco(bia.uid), { mestre, ...doc } = await admin.le(p.camp);
    doc.dono = ana.uid;
    for (const [caso, x] of [['vazio', { ...doc, mestre: '' }], ['sem o campo', doc], ['mestre fora da campanha', { ...doc, mestre: 'saiu' }]]) {
      // PATCH sem máscara troca o documento inteiro, então o campo some de verdade
      await admin.poe(p.camp, x);
      for (const k of ['mapaOculto', 'tokenOculto']) {
        expect(await a.podeGravar(p[k], await admin.le(p[k])), `${caso}: criador, ${k}`).toBe(OK);
        expect(await b.podeGravar(p[k], await admin.le(p[k])), `${caso}: jogador, ${k}`).toBe(NAO);
      }
      expect(await a.podeLer(p.tokenOculto), caso).toBe(OK);
      expect(await b.podeLer(p.tokenOculto), caso).toBe(NAO);
    }
    await admin.poe(p.camp, { ...doc, mestre: '' });
    expect(await b.podeGravar(p.camp, { ...doc, mestre: bia.uid }), 'assumir').toBe(OK);
    expect(await b.podeLer(p.tokenOculto)).toBe(OK);
    expect(await a.podeLer(p.tokenOculto)).toBe(NAO);
  });
});

// a conta do dono do site é uma só: estes testes rodam em fila, para um não apagar a conta do outro
test.describe('Tela do dono do site', () => {
  test.describe.configure({ mode: 'default' });

  for (const criou of [false, true]) test(`C8: na tela, o dono do site como jogador${criou ? ' que criou a campanha' : ''} vê o mesmo que os outros jogadores`, async ({ browser }) => {
    const d = await conta('dono', DONO_SITE), { ana, mestre, p } = await mesaCheia(d);
    if (criou) await admin.poe(p.camp, { ...await admin.le(p.camp), dono: d.uid });
    const [pa, pm, pd] = await Promise.all([ana, mestre, d].map(q => entra(browser, q)));
    await Promise.all([pa, pm, pd].map(p => abreCampanha(p, 'mapa')));
    // a lista com todos os mapas, até os não mostrados, fica no painel "Mesa" do mapa
    const painel = p => p.locator('.mpdk [data-m=mpdr][data-a=mesa]');
    for (const p of [pa, pm, pd]) await expect(p.locator('.mpdk')).toBeVisible();
    await painel(pm).click();
    // conta em vez de conferir se está visível: com fonte larga, os botões espremem o nome até largura zero
    await expect(pm.getByText('Mapa oculto'), 'está na lista do mestre').toHaveCount(1);
    for (const p of [pa, pd]) {
      await expect(painel(p)).toHaveCount(0);
      await expect(p.locator('[data-batg]'), 'a barra de ações aparece').toBeVisible();
    }
  });

  test('I3: tirar o acesso ao Livro dos Monstros vale na primeira vez', async ({ browser }) => {
    const d = await conta('dono', DONO_SITE), ana = await conta('ana'), bia = await conta('bia');
    await Promise.all([ana, bia].map(q => admin.poe('jogadores/' + q.uid, { nome: q.nome })));
    await admin.poe('config/mestres', { mem: { [ana.uid]: true, [bia.uid]: true }, marcas: false, ok: {} });
    const p = await entra(browser, d);
    await p.click('#nav [data-tab=painel]');
    await expect(p.locator('#mest-' + ana.uid)).toBeChecked();
    await p.locator('#mest-' + ana.uid).dispatchEvent('click'); // o Painel se redesenha enquanto carrega
    await expect.poll(async () => (await admin.le('config/mestres')).mem).toEqual({ [bia.uid]: true });
  });
});
