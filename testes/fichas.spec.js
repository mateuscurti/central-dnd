// Junta de fichas: duas pessoas, ou dois aparelhos, mexendo na mesma ficha.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, entra, abreFicha, abreCampanha, mestreAbre, digita, confirma, usaSiteNovo, bancoAntigo, voltaBanco } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); voltaBanco(); });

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

test.describe('C4: moedas, XP e quantidade somam as duas mudanças', () => {
  for (const [nome, aba, campo, de, jog, mes, fica] of [
    ['ouro 13, jogador gasta 5 e mestre dá 100: fica 108', 'eq', 'mpo', '13', '8', '113', '108'],
    ['ouro com ponto de milhar: 1.000, −200 e +500 fica 1300', 'eq', 'mpo', '1.000', '800', '1500', '1300'],
    ['ouro 13, os dois gastam 10: fica 0, nunca negativo', 'eq', 'mpo', '13', '3', '3', '0'],
    ['XP 900, +50 do jogador e +300 do mestre: fica 1250', 'pers', 'xp', '900', '950', '1200', '1250'],
  ]) test(nome, async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, aba, { extra: { v: { ...fichaTeste('Rica').v, [campo]: de } } });
    await Promise.all([digita(pj, '#f-' + campo, jog), digita(pm, '#f-' + campo, mes)]);
    expect((await assentada(j.caminho, j.ficha)).v[campo]).toBe(fica);
    for (const p of [pj, pm]) await expect(p.locator('#f-' + campo)).toHaveValue(fica);
  });

  test('item com 2, jogador usa 1 e mestre dá 5: fica 6', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await Promise.all([pj, pm].map(p => p.locator('details:has(#eq-0-q) > summary').click()));
    await Promise.all([digita(pj, '#eq-0-q', '1'), digita(pm, '#eq-0-q', '7')]);
    const { eq } = await assentada(j.caminho, j.ficha);
    expect(eq).toHaveLength(1);
    expect(eq[0].q).toBe('6');
  });

  test('o ouro muda enquanto o jogador digita: vale a diferença do que ele via', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await pj.focus('#f-mpo');
    await digita(pm, '#f-mpo', '113');
    await assentada(j.caminho, j.ficha);
    await expect(pj.locator('#f-mpo'), 'o campo aberto não muda sozinho').toHaveValue('13');
    await digita(pj, '#f-mpo', '8');
    await expect(pj.locator('#f-mpo')).toHaveValue('108');
    await expect.poll(async () => (await admin.le(j.caminho)).v.mpo).toBe('108');
  });

  test('recarregar não aplica de novo o dano nem o ouro que já tinham chegado', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await digita(pj, '#f-mpo', '8');
    await pj.click('#fa-comb');
    await dano(pj, '3');
    const antes = await assentada(j.caminho, j.ficha);
    await pj.close({ runBeforeUnload: false });
    await pm.click('#fa-comb');
    await dano(pm, '1');
    const doMestre = await assentada(j.caminho, antes);
    const p = await pj.context().newPage();
    await p.goto('http://localhost:5000/');
    await abreFicha(p, j.ficha.v.nome, 'eq');
    await digita(p, '#f-mpp', '1'); // uma gravação nova mostra que a ficha sincronizou
    expect((await assentada(j.caminho, doMestre)).v).toMatchObject({ mpo: '8', pv: '6', mpp: '1' });
  });

  test('fechar logo depois de digitar: ao reabrir, a mudança conta uma vez só', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq');
    await digita(pj, '#f-mpo', '8');
    await pj.waitForTimeout(360); // no meio do envio
    await pj.close();
    await pm.evaluate(() => { const c = document.querySelector('#f-mpo'); c.value = +c.value + 100; c.dispatchEvent(new Event('input', { bubbles: true })); }); // a tela do mestre pode já mostrar 8
    const p = await pj.context().newPage();
    await p.goto('http://localhost:5000/');
    expect((await assentada(j.caminho, j.ficha)).v.mpo).toBe('108');
  });

  test('duas abas do mesmo navegador: cada mudança conta uma vez só', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq'), aba2 = await pj.context().newPage();
    await aba2.goto('http://localhost:5000/');
    await abreFicha(aba2, j.ficha.v.nome, 'eq');
    await digita(pj, '#f-mpo', '8');
    const uma = await assentada(j.caminho, j.ficha);
    expect(uma.v.mpo).toBe('8');
    await digita(pm, '#f-mpo', '108');
    const duas = await assentada(j.caminho, uma);
    expect(duas.v.mpo).toBe('108');
    await digita(aba2, '#f-mpo', '100');
    expect((await assentada(j.caminho, duas)).v.mpo).toBe('100');
  });

  test('mestre com o site antigo aberto: o ouro dos dois conta', async ({ browser }) => {
    const { j, pj, pm } = await doisNaFicha(browser, 'eq', { antigo: true });
    await digita(pj, '#f-mpo', '8');
    const uma = await assentada(j.caminho, j.ficha);
    await digita(pm, '#f-mpo', '108');
    const duas = await assentada(j.caminho, uma);
    await digita(pj, '#f-mpo', '100');
    expect((await assentada(j.caminho, duas)).v.mpo).toBe('100');
  });

  test('ficha guardada pelo site antigo: ao atualizar, nada é somado de novo', async ({ browser }) => {
    await bancoAntigo(); // as regras novas só vão ao ar depois que todos têm o site novo
    const j = await conta('ana'); await mesa(j);
    const velho = await entra(browser, j, true), c = velho.context();
    await abreFicha(velho, j.ficha.v.nome, 'eq');
    await digita(velho, '#f-mpo', '8');
    const antes = await assentada(j.caminho, j.ficha);
    await velho.close();
    await usaSiteNovo(c);
    const p = await c.newPage();
    await p.goto('http://localhost:5000/');
    await abreFicha(p, j.ficha.v.nome, 'eq');
    await digita(p, '#f-mpp', '1');
    expect((await assentada(j.caminho, antes)).v).toMatchObject({ mpo: '8', mpp: '1' });
  });

  test('7 pessoas ao mesmo tempo: mestre e 6 jogadores, nada se perde', async ({ browser }) => {
    test.setTimeout(120000);
    const js = await Promise.all(Array.from({ length: 6 }, (_, i) => conta('j' + i))), { mestre } = await mesa(...js);
    const [pm, ...ps] = await Promise.all([mestre, ...js].map(q => entra(browser, q)));
    await Promise.all(ps.map((p, i) => abreFicha(p, js[i].ficha.v.nome, 'eq')));
    const mestreDa = async () => { for (const j of js) { await mestreAbre(pm, j.ficha, 'eq'); await digita(pm, '#f-mpo', String(+await pm.inputValue('#f-mpo') + 100)); await novoItem(pm, 'Presente'); } };
    await Promise.all([mestreDa(), ...ps.map(async p => {
      for (let i = 0; i < 4; i++) { await digita(p, '#f-mpo', String(+await p.inputValue('#f-mpo') - 1)); await p.waitForTimeout(400); }
      await novoItem(p, 'Presente');
    })]);
    for (const j of js) {
      await expect.poll(async () => { const f = await admin.le(j.caminho); return [f.v.mpo, total(f, 'Presente')]; }, { timeout: 20000 }).toEqual(['109', 2]);
      comIds({ ...await admin.le(j.caminho), atk: [], mag: [] });
    }
  });
});

test.describe('C5: ficha fora de campanha em vários aparelhos', () => {
  // n aparelhos da mesma pessoa com a mesma ficha solta aberta em Itens
  async function solta(browser, n, extra = {}, antigos = []) {
    const j = await conta('ana'), f = fichaTeste('Solta', extra), caminho = `data/users/${j.uid}/${f.id}`;
    await admin.poe(caminho, f);
    const ps = await Promise.all(Array.from({ length: n }, (_, i) => entra(browser, j, antigos.includes(i))));
    await Promise.all(ps.map(p => abreFicha(p, 'Solta', 'eq')));
    return { j, f, caminho, ps };
  }
  const abreDeNovo = async (c, aba) => { const p = await c.newPage(); await p.goto('http://localhost:5000/'); await abreFicha(p, 'Solta', aba); return p; };

  test('dois aparelhos mudam campos diferentes: as duas mudanças ficam, no banco e nas telas', async ({ browser }) => {
    const { f, caminho, ps: [a, b] } = await solta(browser, 2);
    await Promise.all([digita(a, '#f-mpo', '50'), digita(b, '#f-mpp', '9')]);
    expect((await assentada(caminho, f)).v).toMatchObject({ mpo: '50', mpp: '9' });
    for (const p of [a, b]) { await expect(p.locator('#f-mpo')).toHaveValue('50'); await expect(p.locator('#f-mpp')).toHaveValue('9'); }
  });

  test('dois aparelhos mudam o mesmo ouro, o mesmo item e criam itens iguais: tudo conta', async ({ browser }) => {
    const { f, caminho, ps } = await solta(browser, 2, { eq: ANTIGA.eq, atk: ANTIGA.atk });
    await Promise.all(ps.map(p => p.locator('details:has(#eq-0-q) > summary').click()));
    await Promise.all(ps.map((p, i) => digita(p, '#f-mpo', ['8', '113'][i])));
    const um = await assentada(caminho, f);
    expect(um.v.mpo).toBe('108');
    await Promise.all(ps.map((p, i) => digita(p, '#eq-0-q', ['1', '7'][i])));
    const dois = await assentada(caminho, um);
    expect(dois.eq[0].q).toBe('6');
    await Promise.all(ps.map(p => novoItem(p, 'Tocha de teste')));
    const tres = await assentada(caminho, dois);
    expect(tres.eq.filter(e => e.n == 'Tocha de teste')).toHaveLength(4);
    comIds({ ...tres, atk: [], mag: [] });
    expect(tres.atk.map(x => x.slice(0, 4))).toEqual(ANTIGA.atk);
  });

  test('sem internet, fechado e reaberto: junta com o outro aparelho e nada conta duas vezes', async ({ browser }) => {
    const { f, caminho, ps: [a, b] } = await solta(browser, 2), c = a.context();
    await c.setOffline(true);
    await digita(a, '#f-mpo', '8');
    await novoItem(a, 'Sem internet');
    await a.close();
    await digita(b, '#f-mpo', '113');
    const antes = await assentada(caminho, f);
    expect(antes.v.mpo).toBe('113');
    await c.setOffline(false);
    const a2 = await abreDeNovo(c, 'eq'), depois = await assentada(caminho, antes);
    expect(depois.v.mpo).toBe('108');
    expect(total(depois, 'Sem internet')).toBe(1);
    await a2.reload();
    await abreFicha(a2, 'Solta', 'eq');
    await digita(a2, '#f-mpp', '1');
    expect((await assentada(caminho, depois)).v).toMatchObject({ mpo: '108', mpp: '1' });
  });

  test('sem internet com o site aberto: ao voltar a conexão, grava sozinho', async ({ browser }) => {
    const { f, caminho, ps: [a, b] } = await solta(browser, 2);
    await a.context().setOffline(true);
    await digita(a, '#f-mpo', '8');
    await digita(b, '#f-mpo', '113');
    const antes = await assentada(caminho, f);
    await a.context().setOffline(false);
    expect((await assentada(caminho, antes)).v.mpo).toBe('108');
  });

  test('outro aparelho com o site antigo: ninguém perde nada e os ids continuam', async ({ browser }) => {
    const { f, caminho, ps: [novo, velho] } = await solta(browser, 2, { eq: ANTIGA.eq }, [1]);
    await novoItem(novo, 'Do novo');
    await assentada(caminho, f);
    await Promise.all([digita(novo, '#f-mpo', '50').then(() => novoItem(novo, 'Outro do novo')), digita(velho, '#f-mpp', '9')]);
    await expect.poll(async () => { const x = await admin.le(caminho); return [x.v.mpo, x.v.mpp, x.eq.length]; }, { timeout: 20000 }).toEqual(['50', '9', 5]);
    comIds({ ...await admin.le(caminho), atk: [], mag: [] });
    await expect(velho.locator('#f-mpo')).toHaveValue('50');
  });

  test('site antigo sem internet volta e grava por cima: o aparelho novo devolve o que foi apagado', async ({ browser }) => {
    const { f, caminho, ps: [novo, velho] } = await solta(browser, 2, {}, [1]), c = novo.context();
    await velho.context().setOffline(true);
    await digita(velho, '#f-mpp', '9');
    let antes = f;
    for (const v of ['20', '30', '40']) { await digita(novo, '#f-mpo', v); antes = await assentada(caminho, antes); }
    await novoItem(novo, 'Do novo');
    antes = await assentada(caminho, antes);
    await novo.close();
    await velho.context().setOffline(false);
    const porCima = await assentada(caminho, antes);
    expect(porCima.v, 'o site antigo gravou por cima').toMatchObject({ mpo: '13', mpp: '9' });
    await abreDeNovo(c, 'eq');
    const f2 = await assentada(caminho, porCima);
    expect(f2.v).toMatchObject({ mpo: '40', mpp: '9' });
    expect(total(f2, 'Do novo')).toBe(1);
  });

  test('ficha que sai da campanha com dois aparelhos abertos: o ouro não dobra', async ({ browser }) => {
    const j = await conta('ana'), m = await mesa(j), conta1 = `data/users/${j.uid}/${j.ficha.id}`;
    const [a, b] = await Promise.all([entra(browser, j), entra(browser, j)]);
    await Promise.all([a, b].map(p => abreFicha(p, j.ficha.v.nome, 'eq')));
    await digita(a, '#f-mpo', '777');
    await assentada(j.caminho, j.ficha);
    await abreCampanha(a, 'pers');
    await confirma(a, 'saiC', m.camp);
    await expect.poll(async () => { const x = await admin.le(conta1); return x && !x.camp && x.v.mpo; }, { timeout: 20000 }).toBe('777');
    const fora = await admin.le(conta1);
    await abreFicha(a, j.ficha.v.nome, 'eq');
    await digita(a, '#f-mpo', '700');
    expect((await assentada(conta1, fora)).v.mpo).toBe('700');
    await abreFicha(b, j.ficha.v.nome, 'eq');
    await expect(b.locator('#f-mpo')).toHaveValue('700');
  });

  test('ficha apagada em um aparelho some do outro', async ({ browser }) => {
    const { caminho, ps: [a, b] } = await solta(browser, 2);
    await a.click('#fa-pers');
    await a.click('#apaga');
    await a.click('#apaga'); // confirma
    await expect.poll(async () => (await admin.le(caminho)).del).toBe(true);
    await expect(b.locator('main button', { hasText: 'Solta' })).toHaveCount(0);
  });

  test('7 aparelhos ao mesmo tempo na mesma ficha: todas as mudanças contam', async ({ browser }) => {
    test.setTimeout(120000);
    const { caminho, ps } = await solta(browser, 7, { v: { ...fichaTeste('Solta').v, mpo: '100' } });
    await Promise.all(ps.map(async (p, i) => {
      await p.evaluate(() => { const c = document.querySelector('#f-mpo'); c.value = c.value - 1; c.dispatchEvent(new Event('input', { bubbles: true })); });
      await novoItem(p, 'Item ' + i);
    }));
    await expect.poll(async () => { const x = await admin.le(caminho); return [x.v.mpo, x.eq.length]; }, { timeout: 60000 }).toEqual(['93', 8]);
    for (const p of ps) await expect(p.locator('#f-mpo')).toHaveValue('93');
  });
});
