// Junta de fichas: duas pessoas, ou dois aparelhos, mexendo na mesma ficha.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, entra, abreFicha, abreCampanha, mestreAbre, digita } = require('./apoio');

// jogador e mestre com a mesma ficha aberta, na mesma aba
async function doisNaFicha(browser, aba, { extra, antigo } = {}) {
  const j = await conta('ana'), { mestre } = await mesa(j);
  if (extra) await admin.poe(j.caminho, Object.assign(j.ficha, extra));
  const [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre, antigo)]);
  await Promise.all([abreFicha(pj, j.ficha.v.nome, aba), mestreAbre(pm, j.ficha, aba)]);
  return { j, pj, pm };
}
// digita e clica de uma vez: se a tela se redesenhar no meio, o número digitado some (I6), e aqui o assunto é outro
const dano = async (p, n) => {
  await p.locator('#qt').waitFor();
  await p.evaluate(n => { document.querySelector('#qt').value = n; document.querySelector('[data-pv=dano]').click(); }, n);
};

const total = (f, nome) => f.eq.filter(e => e.n == nome).reduce((s, e) => s + +e.q, 0);

test.describe('Funciona hoje', () => {
  test('dano do mestre e do jogador ao mesmo tempo: os dois contam', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'comb');
    await Promise.all([dano(pj, '3'), dano(pm, '2')]);
    expect((await assentada(j.caminho, j.ficha)).v.pv).toBe('5');
  });

  test('espaço de magia gasto pelos dois ao mesmo tempo: gasta dois', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'mag');
    await Promise.all([pj, pm].map(p => p.locator('[data-cx=eg1]').first().click()));
    expect((await assentada(j.caminho, j.ficha)).v.eg1).toBe('2');
  });

  test('campos diferentes ao mesmo tempo: nenhum se perde', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await Promise.all([digita(pj, '#f-mpo', '20'), digita(pm, '#f-mpp', '7')]);
    expect((await assentada(j.caminho, j.ficha)).v).toMatchObject({ mpo: '20', mpp: '7' });
  });

  test('jogador sem internet: ao reconectar, junta com o que o mestre fez', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await pj.context().setOffline(true);
    await digita(pj, '#f-mpo', '99');
    await pm.click('#fa-comb');
    await dano(pm, '2');
    const doMestre = await assentada(j.caminho, j.ficha);
    expect(doMestre.v).toMatchObject({ pv: '8', mpo: '13' });
    await pj.context().setOffline(false);
    expect((await assentada(j.caminho, doMestre)).v).toMatchObject({ pv: '8', mpo: '99' });
  });

  test('jogador sem internet fecha o site: ao reabrir, nada se perdeu', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq'), aparelho = pj.context();
    await aparelho.setOffline(true);
    await digita(pj, '#f-mpo', '99');
    await pj.close();
    await pm.click('#fa-comb');
    await dano(pm, '2');
    const doMestre = await assentada(j.caminho, j.ficha);
    expect(doMestre.v).toMatchObject({ pv: '8', mpo: '13' });
    await aparelho.setOffline(false);
    await (await aparelho.newPage()).goto('http://localhost:5000/');
    expect((await assentada(j.caminho, doMestre)).v).toMatchObject({ pv: '8', mpo: '99' });
  });
});

// ficha antiga: nada tem id, e há item e ataque repetidos
const ANTIGA = { eq: [{ id: '', n: 'Corda de teste', q: '2' }, { id: '', n: 'Tocha de teste', q: '1' }, { id: '', n: 'Tocha de teste', q: '1' }],
  atk: [['Soco', '+2', '1d4', ''], ['Soco', '+2', '1d4', '']], mag: [{ id: '', n: 'Magia de teste' }] };
const idsDe = f => [...f.eq.map(e => e.k), ...f.atk.map(a => a[4]), ...f.mag.map(m => m.k)];
const comIds = f => { const l = idsDe(f); expect(l.every(Boolean), 'todos têm id').toBe(true); expect(new Set(l).size, 'nenhum id repetido').toBe(l.length); };
const novoItem = async (p, nome) => { await p.fill('#eqn', nome); await p.click('#maise'); };

test.describe('C2: cada item tem o seu id', () => {
  test('mestre entrega o mesmo item duas vezes e a ficha fica com os dois', async ({ browser }) => {
    const { j, pm } = await doisNaFicha(browser, 'eq');
    await abreCampanha(pm, 'itens');
    await pm.fill('#u-in', 'Item de teste');
    await pm.click('main button:has-text("Guardar item")');
    await pm.locator('[data-m=dar]').first().dispatchEvent('click');
    const uma = await assentada(j.caminho, j.ficha);
    expect(total(uma, 'Item de teste')).toBe(1);
    await pm.locator('[data-m=dar]').first().dispatchEvent('click');
    const duas = await assentada(j.caminho, uma);
    expect(total(duas, 'Item de teste')).toBe(2);
    comIds(duas);
  });

  test('itens e ataques iguais escritos à mão continuam na ficha', async ({ browser }) => {
    const { j, pj } = await doisNaFicha(browser, 'eq');
    for (let i = 0; i < 2; i++) await novoItem(pj, 'Coisa de teste');
    await pj.click('#fa-comb');
    for (let i = 0; i < 2; i++) { await pj.click('#maisa'); await pj.fill(`#a-${i}-0`, 'Soco'); }
    const f = await assentada(j.caminho, j.ficha);
    expect(total(f, 'Coisa de teste')).toBe(2);
    expect(f.atk.map(a => a[0])).toEqual(['Soco', 'Soco']);
    comIds(f);
  });

  test('ficha antiga aberta em dois aparelhos ao mesmo tempo: os ids são os mesmos, nada some e nada duplica', async ({ browser }) => {
    const j = await conta('ana'); await mesa(j);
    await admin.poe(j.caminho, Object.assign(j.ficha, ANTIGA));
    const dois = await Promise.all([entra(browser, j), entra(browser, j)]);
    await Promise.all(dois.map(p => abreFicha(p, j.ficha.v.nome, 'eq')));
    const [a, b] = await Promise.all(dois.map(p => p.evaluate(([u, i]) => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^central-fichas.*:/.test(k) && k.endsWith(u))))[i], [j.uid, j.ficha.id])));
    comIds(a);
    expect(idsDe(b)).toEqual(idsDe(a));
    await Promise.all(dois.map((p, i) => novoItem(p, 'Novo ' + i)));
    const f = await assentada(j.caminho, j.ficha);
    expect(f.eq.map(e => e.n).sort()).toEqual(['Corda de teste', 'Novo 0', 'Novo 1', 'Tocha de teste', 'Tocha de teste']);
    expect(f.eq.map(e => e.k)).toEqual(expect.arrayContaining(a.eq.map(e => e.k)));
    expect(f.atk.map(x => x.slice(0, 4))).toEqual(ANTIGA.atk);
  });

  test('os dois mudam coisas diferentes do mesmo item, e um tira outro item', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq', { extra: ANTIGA });
    for (const p of [pj, pm]) await p.locator('details:has(#eq-0-q) > summary').click();
    await pj.locator('details:has(#eq-1-q) > summary').click();
    await Promise.all([pj.locator('[data-rme="1"]').click(), pm.locator('#eq-0-s').check()]);
    const f = await assentada(j.caminho, j.ficha);
    expect(f.eq.map(e => [e.n, e.s])).toEqual([['Corda de teste', 1], ['Tocha de teste', undefined]]);
  });

  test('mestre com o site antigo aberto não apaga ids nem itens', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq', { extra: { eq: ANTIGA.eq.slice(0, 2), atk: [ANTIGA.atk[0]] }, antigo: true });
    await novoItem(pj, 'Do jogador');
    const antes = await assentada(j.caminho, j.ficha);
    await Promise.all([novoItem(pj, 'Outro do jogador'), novoItem(pm, 'Do mestre antigo')]);
    const depois = await assentada(j.caminho, antes);
    await novoItem(pj, 'Mais um');
    const f = await assentada(j.caminho, depois);
    expect(f.eq.map(e => e.n).sort()).toEqual(['Corda de teste', 'Do jogador', 'Do mestre antigo', 'Mais um', 'Outro do jogador', 'Tocha de teste']);
    comIds({ ...f, atk: [], mag: [] }); // ataques e magias ganham id no banco quando mudarem
    for (const e of antes.eq) expect(f.eq).toContainEqual(e);
  });
});

// Em cada teste daqui, só a conferência depois de test.fail() pode falhar.
// Se o preparo quebrar, ou se o bug for corrigido, o teste fica vermelho.
test.describe('Bug conhecido (falha esperada)', () => {
  test('C4: ouro 13, jogador gasta 5 e mestre dá 100: fica 108', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await Promise.all([digita(pj, '#f-mpo', '8'), digita(pm, '#f-mpo', '113')]);
    const { v } = await assentada(j.caminho, j.ficha);
    test.fail(true, 'C4');
    expect(v.mpo).toBe('108');
  });

  test('C4: item com 2, jogador usa 1 e mestre dá 5: fica 6', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await Promise.all([pj, pm].map(p => p.locator('details:has(#eq-0-q) > summary').click()));
    await Promise.all([digita(pj, '#eq-0-q', '1'), digita(pm, '#eq-0-q', '7')]);
    const { eq } = await assentada(j.caminho, j.ficha);
    expect(eq).toHaveLength(1);
    test.fail(true, 'C4');
    expect(eq[0].q).toBe('6');
  });

  test('C5: ficha fora de campanha em dois aparelhos: as duas mudanças ficam', async ({ browser }) => {
    const j = await conta('ana'), f = fichaTeste('Solta'), caminho = `data/users/${j.uid}/${f.id}`;
    await admin.poe(caminho, f);
    const [a, b] = await Promise.all([entra(browser, j), entra(browser, j)]);
    await Promise.all([a, b].map(p => abreFicha(p, 'Solta', 'eq')));
    await Promise.all([digita(a, '#f-mpo', '50'), digita(b, '#f-mpp', '9')]);
    const { v } = await assentada(caminho, f);
    expect(v.mpo == '50' || v.mpp == '9', 'pelo menos uma das mudanças chegou').toBe(true);
    test.fail(true, 'C5');
    expect({ mpo: v.mpo, mpp: v.mpp }).toEqual({ mpo: '50', mpp: '9' });
  });
});
