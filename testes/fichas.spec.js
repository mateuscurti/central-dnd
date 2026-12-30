// Junta de fichas: duas pessoas, ou dois aparelhos, mexendo na mesma ficha.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, entra, abreFicha, abreCampanha, mestreAbre, digita } = require('./apoio');

// jogador e mestre com a mesma ficha aberta, na mesma aba
async function doisNaFicha(browser, aba) {
  const j = await conta('ana'), { mestre } = await mesa(j);
  const [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre)]);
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

// Em cada teste daqui, só a conferência depois de test.fail() pode falhar.
// Se o preparo quebrar, ou se o bug for corrigido, o teste fica vermelho.
test.describe('Bug conhecido (falha esperada)', () => {
  test('C2: mestre entrega o mesmo item duas vezes e a ficha fica com os dois', async ({ browser }) => {
    const { j, pm } = await doisNaFicha(browser, 'eq'); // o item só some com o jogador também conectado
    await abreCampanha(pm, 'itens');
    await pm.fill('#u-in', 'Item de teste');
    await pm.click('main button:has-text("Guardar item")');
    await pm.locator('[data-m=dar]').first().dispatchEvent('click');
    const uma = await assentada(j.caminho, j.ficha);
    expect(total(uma, 'Item de teste')).toBe(1);
    await pm.locator('[data-m=dar]').first().dispatchEvent('click');
    const duas = await assentada(j.caminho, uma);
    test.fail(true, 'C2');
    expect(total(duas, 'Item de teste')).toBe(2);
  });

  test('C2: dois itens iguais escritos à mão continuam na ficha', async ({ browser }) => {
    const { j, pj } = await doisNaFicha(browser, 'eq');
    for (let i = 0; i < 2; i++) { await pj.fill('#eqn', 'Coisa de teste'); await pj.click('#maise'); }
    const quantos = total(await assentada(j.caminho, j.ficha), 'Coisa de teste');
    expect(quantos, 'pelo menos um chegou').toBeGreaterThan(0);
    test.fail(true, 'C2');
    expect(quantos).toBe(2);
  });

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
