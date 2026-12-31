// Bugs achados na revisão de antes do visual novo. Cada teste falha no site de antes da correção.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, fichaTeste, mesa, entra, abreFicha, abreCampanha, mestreAbre, digita, confirma, combate, golpe } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });

const fila = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('central-fila:')).length);
// a ficha como está guardada neste aparelho: diz se a mudança do outro já chegou aqui, mesmo com o campo aberto
const daqui = (p, id) => p.evaluate(id => { for (const k in localStorage) if (k.startsWith('central-fichas2:')) { const f = JSON.parse(localStorage[k])[id]; if (f) return f; } }, id);
// tecla por tecla, com pausa para cada pedaço do número ser gravado
const tecla = async (p, texto, pausa = 0) => { for (const c of texto) { await p.keyboard.type(c); await p.waitForTimeout(pausa); } };
const abreItem = (p, i = 0) => p.locator(`details:has(#eq-${i}-q) > summary`).click();

test.describe('Número digitado: vale a diferença desde que a pessoa começou', () => {
  async function dois(browser, aba, v) {
    const j = await conta('ana'), { mestre } = await mesa(j);
    j.ficha.v = { ...j.ficha.v, ...v };
    await admin.poe(j.caminho, j.ficha);
    const [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre)]);
    await Promise.all([abreFicha(pj, j.ficha.v.nome, aba), mestreAbre(pm, j.ficha, aba)]);
    return { j, pj, pm };
  }
  // o jogador abre o campo, o mestre muda, e só então o jogador digita. "usos" é a reserva de cura do Paladino
  for (const [nome, aba, k, de, mestre, jogador, fica] of [
    ['ouro 13, mestre gasta 3, jogador digita 20', 'eq', 'mpo', '13', '10', '20', '17'],
    ['ouro 100, mestre gasta 50, jogador digita 90', 'eq', 'mpo', '100', '50', '90', '40'],
    ['ouro 100, mestre gasta 95, jogador digita 90: só o resultado final para no zero', 'eq', 'mpo', '100', '5', '90', '0'],
    ['XP 900, mestre dá 300, jogador digita 950', 'pers', 'xp', '900', '1200', '950', '1250'],
    ['vida 10, mestre tira 3, jogador digita 15', 'comb', 'pv', '10', '7', '15', '12'],
    ['vida 10, mestre dá 5, jogador digita 19: não passa do máximo', 'comb', 'pv', '10', '15', '19', '20'],
  ]) for (const pausa of k == 'mpo' ? [0, 700] : [700]) test(`${nome} (${pausa ? 'devagar' : 'de uma vez'})`, async ({ browser }) => {
    const { j, pj, pm } = await dois(browser, aba, { [k]: de }), campo = '#f-' + k;
    await pj.locator(campo).click();
    await digita(pm, campo, mestre);
    await expect.poll(async () => (await daqui(pj, j.ficha.id)).v[k], { timeout: 15000 }).toBe(mestre);
    await expect(pj.locator(campo), 'o campo aberto não muda sozinho').toHaveValue(de);
    const antes = await admin.le(j.caminho);
    await pj.keyboard.press('ControlOrMeta+a');
    await tecla(pj, jogador, pausa);
    await expect(pj.locator(campo), 'o que a pessoa digitou não muda debaixo dela').toHaveValue(jogador);
    await pj.locator(campo).blur();
    expect((await assentada(j.caminho, antes)).v[k]).toBe(fica);
    for (const p of [pj, pm]) await expect(p.locator(campo), 'depois, as duas telas mostram o valor certo').toHaveValue(fica);
  });

  test('usos digitados: reserva de cura do Paladino, de 8, mestre baixa para 4 e jogador digita 10', async ({ browser }) => {
    const { j, pj, pm } = await dois(browser, 'comb', { classe: 'Paladino', nivel: '5' }), campo = p => p.locator('[data-pn=comb] .gn input[data-k^="u-"]').first();
    const k = await campo(pj).getAttribute('data-k');
    await digita(pj, '#' + await campo(pj).getAttribute('id'), '8');
    const um = await assentada(j.caminho, j.ficha);
    await campo(pj).click();
    await campo(pm).fill('4'); await campo(pm).blur();
    await expect.poll(async () => (await daqui(pj, j.ficha.id)).v[k], { timeout: 15000 }).toBe('4');
    await pj.keyboard.press('ControlOrMeta+a');
    await tecla(pj, '10', 700);
    await campo(pj).blur();
    await expect.poll(async () => (await admin.le(j.caminho)).v[k], { timeout: 15000 }).toBe('6');
    expect(um.v[k]).toBe('8');
  });

  test('a mudança do outro chega entre uma tecla e outra: conta uma vez só', async ({ browser }) => {
    const { j, pj, pm } = await dois(browser, 'eq', { mpo: '100' });
    await pj.locator('#f-mpo').click();
    await pj.keyboard.press('End');
    await pj.keyboard.type('0'); // 1000
    await expect.poll(async () => (await admin.le(j.caminho)).v.mpo).toBe('1000');
    await expect(pm.locator('#f-mpo')).toHaveValue('1000');
    await digita(pm, '#f-mpo', '970'); // −30
    await expect.poll(async () => (await daqui(pj, j.ficha.id)).v.mpo, { timeout: 15000 }).toBe('970');
    await pj.keyboard.press('Backspace'); await pj.waitForTimeout(700);
    await pj.keyboard.type('5'); // 1005: +905 sobre os 100 de quando começou
    await pj.locator('#f-mpo').blur();
    await expect.poll(async () => (await admin.le(j.caminho)).v.mpo, { timeout: 15000 }).toBe('975');
    await expect(pj.locator('#f-mpo')).toHaveValue('975');
  });

  test('quantidade de um item: 5, mestre usa 2, jogador digita 12: fica 10', async ({ browser }) => {
    const j = await conta('ana'), { mestre } = await mesa(j);
    j.ficha.eq = [{ id: '', n: 'Flecha de teste', q: '5' }];
    await admin.poe(j.caminho, j.ficha);
    const [pj, pm] = await Promise.all([entra(browser, j), entra(browser, mestre)]);
    await Promise.all([abreFicha(pj, j.ficha.v.nome, 'eq'), mestreAbre(pm, j.ficha, 'eq')]);
    await Promise.all([abreItem(pj), abreItem(pm)]);
    await pj.locator('#eq-0-q').click();
    await digita(pm, '#eq-0-q', '3');
    await expect.poll(async () => (await daqui(pj, j.ficha.id)).eq[0].q, { timeout: 15000 }).toBe('3');
    const antes = await admin.le(j.caminho);
    await pj.keyboard.press('ControlOrMeta+a');
    await tecla(pj, '12', 700);
    await expect(pj.locator('#eq-0-q')).toHaveValue('12');
    await pj.locator('#eq-0-q').blur();
    expect((await assentada(j.caminho, antes)).eq[0].q).toBe('10');
    for (const p of [pj, pm]) await expect(p.locator('#eq-0-q')).toHaveValue('10');
  });
});

test.describe('Fila do mestre: a ação só sai quando o banco confirma', () => {
  // A causa: o Firestore devolve na hora a própria gravação ("saiu"), ainda sem resposta do banco, e o site a tomava por confirmada.
  // Aqui a gravação fica presa e a escuta continua viva: é o instante entre a internet cair e o navegador perceber.
  test('tira a ficha e a internet cai: a ação continua guardada, sobrevive a recarregar e chega', async ({ browser }) => {
    const { j, pm } = await combate(browser);
    await abreCampanha(pm, 'pers');
    let presa = 0;
    await pm.route(/Firestore\/Write/, () => { presa++; });
    await confirma(pm, 'tiraF', j.ficha.id);
    await expect(pm.locator('main details.cp')).toHaveCount(0);
    await expect.poll(() => presa).toBeGreaterThan(0);
    const guardada = () => pm.evaluate(i => Object.keys(localStorage).some(k => k.startsWith('central-fila:') && (JSON.parse(localStorage[k]).f[i] || []).some(f => f.sai)), j.ficha.id);
    await pm.waitForTimeout(1500);
    expect(await guardada(), 'a ação saiu da fila sem o banco confirmar').toBe(true);
    await expect(pm.locator('main details.cp'), 'e a ficha não volta para a tela').toHaveCount(0);
    await pm.context().setOffline(true);
    await pm.reload();
    expect(await guardada()).toBe(true);
    expect((await admin.le(j.caminho)).saiu).toBeUndefined();
    await pm.unroute(/Firestore\/Write/);
    await pm.context().setOffline(false);
    await expect.poll(async () => !!(await admin.le(j.caminho)).saiu, { timeout: 20000 }).toBe(true);
    await expect.poll(() => fila(pm), { timeout: 20000 }).toBe(0);
  });

  test('dano e logo depois tirar o jogador, sem internet: o dano também chega', async ({ browser }) => {
    const { j, camp, pm } = await combate(browser);
    await pm.context().setOffline(true);
    await golpe(pm, 'j' + j.ficha.id, 4);
    await abreCampanha(pm, 'pers');
    await confirma(pm, 'tiraJ', j.uid);
    await pm.waitForTimeout(1500);
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(async () => ((await admin.le('campanhas/' + camp)).ent || {})[j.uid], { timeout: 20000 }).toBe('saiu');
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv, { timeout: 20000 }).toBe('6');
    await expect.poll(() => fila(pm), { timeout: 20000 }).toBe(0);
    await pm.waitForTimeout(2000);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  test('o mestre fecha antes da resposta, o jogador leva a ficha e volta com ela: a ação velha não tira de novo', async ({ browser }) => {
    const { j, pm } = await combate(browser), pj = await entra(browser, j);
    await abreCampanha(pm, 'pers');
    // guarda a fila como ela está quando a gravação sai do aparelho
    let velha;
    await pm.route(/Firestore\/Write/, async r => {
      velha ||= await pm.evaluate(i => { const k = Object.keys(localStorage).find(k => k.startsWith('central-fila:') && ((JSON.parse(localStorage[k]).f[i] || [])[0] || {}).sai); return k && [k, localStorage[k]]; }, j.ficha.id);
      await r.continue();
    });
    await confirma(pm, 'tiraF', j.ficha.id);
    await expect.poll(async () => { const x = await admin.le(`data/users/${j.uid}/${j.ficha.id}`); return !!x && !x.camp; }, { timeout: 20000 }).toBe(true);
    await expect.poll(() => admin.le(j.caminho), { timeout: 20000 }).toBe(null);
    expect(velha).toBeTruthy();
    await pm.unroute(/Firestore\/Write/);
    await pm.goto('about:blank');
    await abreCampanha(pj, 'pers');
    await pj.locator(`[data-m=entraF][data-a="${j.ficha.id}"]`).click();
    await expect.poll(async () => { const x = await admin.le(j.caminho); return !!x && !x.saiu; }, { timeout: 20000 }).toBe(true);
    await pm.addInitScript(([k, v]) => { if (!sessionStorage.posta) { sessionStorage.posta = 1; localStorage.setItem(k, v); } }, velha);
    await pm.goto('http://localhost:5000/');
    await pm.waitForTimeout(6000);
    expect((await admin.le(j.caminho) || {}).saiu, 'a ficha que voltou continua na campanha').toBeUndefined();
    await expect.poll(() => fila(pm)).toBe(0);
    await abreCampanha(pm, 'pers');
    await expect(pm.locator('main details.cp')).toHaveCount(1);
  });
});

test.describe('A tela se refaz e não atrapalha', () => {
  async function ficha(browser, eq) {
    const j = await conta('ana'); await mesa(j);
    j.ficha.eq = eq; await admin.poe(j.caminho, j.ficha);
    const p = await entra(browser, j);
    await abreFicha(p, j.ficha.v.nome, 'eq');
    // outro aparelho muda a ficha: grava como o site grava, com a linhagem, para a junta ser a de verdade
    let n = 0;
    const deFora = async muda => { const x = await admin.le(j.caminho); muda(x); const cv = '3:fora' + n++; await admin.poe(j.caminho, { ...x, at: Math.max(Date.now(), x.at + 1), cv, cva: x.cv, cvh: [...(x.cvh || []), x.cv, cv] }); };
    const chegou = f => expect.poll(async () => f(await daqui(p, j.ficha.id)), { timeout: 15000 }).toBe(true);
    return { j, p, deFora, chegou };
  }
  const ITENS = [{ k: 'aaa', id: '', n: 'Corda de teste', q: '2' }, { k: 'bbb', id: '', n: 'Flecha de teste', q: '5' }];

  test('quantidade: a mudança que chega no meio não troca o que foi digitado, nem o cursor, nem fecha o item', async ({ browser }) => {
    const { p, deFora, chegou, j } = await ficha(browser, ITENS);
    await abreItem(p, 1);
    await p.locator('#eq-1-q').click();
    await deFora(x => { x.eq[1].q = '4'; });
    await chegou(f => f.eq[1].q == '4');
    await p.keyboard.press('End'); await p.keyboard.type('0'); // 5 → 50
    const ve = () => p.evaluate(() => { const a = document.activeElement; return [a.id, a.value, a.selectionStart, a.closest('details').open]; });
    expect(await ve()).toEqual(['eq-1-q', '50', 2, true]);
    await p.keyboard.press('Home'); await p.keyboard.type('1');
    expect(await ve()).toEqual(['eq-1-q', '150', 1, true]);
    await p.locator('#eq-1-q').blur();
    await expect.poll(async () => (await admin.le(j.caminho)).eq[1].q, { timeout: 15000 }).toBe('149');
  });

  test('outro aparelho tira um item de cima: continua aberto e digitando no mesmo item', async ({ browser }) => {
    const { p, deFora, chegou, j } = await ficha(browser, ITENS), flecha = p.locator('details', { has: p.locator('summary', { hasText: 'Flecha de teste' }) }).last();
    await abreItem(p, 1);
    await p.locator('#eq-1-q').click();
    await p.keyboard.press('End');
    await deFora(x => { x.eq.shift(); });
    await chegou(f => f.eq.length == 1);
    await p.keyboard.type('0');
    expect(await p.evaluate(() => [document.activeElement.value, document.activeElement.closest('details').querySelector('summary').textContent.includes('Flecha')])).toEqual(['50', true]);
    await expect(flecha).toHaveAttribute('open', '');
    await p.evaluate(() => document.activeElement.blur());
    await expect.poll(async () => (await admin.le(j.caminho)).eq.map(e => [e.n, e.q]), { timeout: 15000 }).toEqual([['Flecha de teste', '50']]);
    await expect(flecha).toHaveAttribute('open', '');
  });

  test('ataque escrito à mão: outro aparelho tira o de cima e o texto fica no ataque certo', async ({ browser }) => {
    const { p, deFora, chegou, j } = await ficha(browser, []);
    await deFora(x => { x.atk = [['Garra', '+3', '1d6', '', 'g1'], ['Mordida', '+4', '1d8', '', 'm1']]; });
    await chegou(f => f.atk.length == 2);
    await p.click('#fa-comb');
    await p.locator('#a-1-3').click();
    await p.keyboard.type('ven');
    await deFora(x => { x.atk.splice(0, 1); });
    await chegou(f => f.atk.length == 1);
    await p.keyboard.type('eno');
    await p.evaluate(() => document.activeElement.blur());
    await expect.poll(async () => (await admin.le(j.caminho)).atk, { timeout: 15000 }).toEqual([['Mordida', '+4', '1d8', 'veneno', 'm1']]);
  });

  test('número da caixa de dano e nome de item por escrever ficam quando a tela se refaz', async ({ browser }) => {
    const { p, deFora, chegou } = await ficha(browser, ITENS);
    await p.fill('#eqn', 'Tocha de te');
    await p.click('#fa-comb');
    await p.fill('#qt', '7');
    await p.evaluate(() => { document.activeElement.blur(); document.querySelector('#qt').velho = true; });
    await deFora(x => { x.v.mpp = '9'; });
    await chegou(f => f.v.mpp == '9');
    await expect.poll(() => p.evaluate(() => !!document.querySelector('#qt').velho), 'a tela se refez').toBe(false);
    await expect(p.locator('#qt')).toHaveValue('7');
    await expect(p.locator('#eqn')).toHaveValue('Tocha de te');
    // depois de usado, o campo volta vazio
    await p.click('[data-pv=dano]');
    await expect(p.locator('#qt')).toHaveValue('');
  });

  test('botão apertado enquanto a tela se refaria: o clique vale', async ({ browser }) => {
    const { p, j, deFora, chegou } = await ficha(browser, ITENS);
    await abreItem(p, 1);
    await p.locator('[data-rme]').nth(1).hover();
    await p.mouse.down();
    await deFora(x => { x.eq.shift(); x.v.mpp = '9'; });
    await chegou(f => f.v.mpp == '9');
    await p.waitForTimeout(300);
    await p.mouse.up();
    // e tira o item em que a pessoa clicou, mesmo com a lista já menor
    await expect.poll(async () => (await admin.le(j.caminho)).eq.length, { timeout: 15000 }).toBe(0);
    await deFora(x => { x.v.mpp = '11'; });
    await p.click('#fa-eq');
    await expect(p.locator('#f-mpp'), 'e a tela volta a se atualizar').toHaveValue('11');
  });

  test('mestre digita a iniciativa e clica direto em um botão: o clique vale', async ({ browser }) => {
    const { lista, pm } = await combate(browser);
    await pm.locator('#ci-m1').click();
    await pm.keyboard.press('ControlOrMeta+a'); await pm.keyboard.type('19');
    await pm.locator('main [data-m=prox]').first().hover();
    await pm.mouse.down(); await pm.waitForTimeout(250); await pm.mouse.up();
    await expect.poll(async () => { const { cb } = await admin.le(lista); return [cb.ord.find(e => e.k == 'm1').ini, cb.vez != 'm1']; }).toEqual(['19', true]);
  });
});

test('imagem do mapa arrastada para o campo: o mapa é criado', async ({ browser }) => {
  const j = await conta('ana'), { mestre, camp } = await mesa(j), p = await entra(browser, mestre);
  await abreCampanha(p, 'mapa');
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  // soltar um arquivo no campo troca a escolha e avisa com "change", sem nenhum clique
  await p.setInputFiles('#mp-arq', { name: 'caverna.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await p.click('main [data-m=mpcria]');
  await expect.poll(async () => (await admin.lista(`campanhas/${camp}/mapas`)).length).toBe(1);
  await expect(p.locator('main')).not.toContainText('Escolha a imagem do mapa');
});
