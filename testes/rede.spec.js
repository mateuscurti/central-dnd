// Sem internet, resposta perdida e reconexão: o que o mestre faz fica guardado e vale uma vez só.
const { test, expect } = require('@playwright/test');
const { admin, assentada, conta, mesa, fichaTeste, entra, abreFicha, abreCampanha, digita, confirma, combate, golpe, boneco } = require('./apoio');
// aba aberta continua sincronizando e pesa nos testes seguintes
test.afterEach(async ({ browser }) => { for (const c of browser.contexts()) await c.close(); });

const SITE = 'http://localhost:5000/', SDK = 'https://www.gstatic.com/firebasejs/13.1.0/firebase-';
const fila = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('central-fila:')).length);
const aviso = p => p.locator('#rede');

test.describe('C6: a fila do mestre fica no aparelho', () => {
  test('mestre recarrega sem internet, duas vezes: dano, item e ficha chegam uma vez só', async ({ browser }) => {
    const { j, camp, lista, pm } = await combate(browser);
    await pm.context().setOffline(true);
    await expect(aviso(pm)).toHaveText('Sem conexão');
    await golpe(pm, 'm1', 5);
    await golpe(pm, 'j' + j.ficha.id, 4);
    await pm.click('#cv-itens');
    await pm.fill('#u-in', 'Poção de teste');
    await pm.click('form[data-form=item] .btn');
    await expect(aviso(pm)).toHaveText('Sem conexão. O que você mudou está guardado neste aparelho.');
    for (let i = 0; i < 2; i++) { await pm.reload(); await expect(aviso(pm)).toContainText('guardado neste aparelho'); }
    // enquanto isso, o jogador se cura em outro aparelho
    const pj = await entra(browser, j);
    await abreFicha(pj, j.ficha.v.nome, 'eq');
    await digita(pj, '#f-mpo', '20');
    await assentada(j.caminho, j.ficha);
    await pm.context().setOffline(false);
    await expect.poll(() => boneco(lista), { timeout: 20000 }).toEqual([15, 2]);
    await expect.poll(async () => (await admin.le(j.caminho)).v).toMatchObject({ pv: '6', mpo: '20' });
    expect((await admin.le(lista)).itens.map(i => i.n)).toEqual(['Poção de teste']);
    await expect.poll(async () => !!(await admin.le('combates/' + camp))).toBe(true);
    await expect(aviso(pm)).toBeHidden();
    expect(await fila(pm)).toBe(0);
    await pm.reload();
    await pm.waitForTimeout(3000);
    expect(await boneco(lista)).toEqual([15, 2]);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  for (const recarrega of [true, false]) test(`o banco grava, mas a resposta se perde${recarrega ? ' e a página recarrega' : ''}: nada conta duas vezes`, async ({ browser }) => {
    const { j, lista, pm } = await combate(browser);
    let perdidas = 0, perde = true;
    // o pedido chega ao banco; a resposta, não
    await pm.route(/:commit/, async r => { if (!perde) return r.continue(); perdidas++; await r.fetch(); await r.abort(); });
    await golpe(pm, 'm1', 5);
    await expect.poll(() => boneco(lista)).toEqual([15, 1]);
    await golpe(pm, 'j' + j.ficha.id, 4);
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv).toBe('6');
    expect(perdidas).toBeGreaterThan(0);
    // outra pessoa mexe antes de a resposta chegar: sem o número da ação, o dano contaria de novo
    const x = await admin.le(lista); x.cb.ord.find(e => e.k == 'm1').pv += 3; await admin.poe(lista, x);
    perde = false;
    if (recarrega) await pm.reload();
    await expect.poll(() => fila(pm), { timeout: 30000 }).toBe(0);
    expect((await boneco(lista))[0]).toBe(18);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  test('duas abas do mestre: a que fecha com coisa por mandar passa para a outra, uma vez só', async ({ browser }) => {
    const { j, lista, pm } = await combate(browser), c = pm.context(), p2 = await c.newPage();
    await p2.goto(SITE);
    await abreCampanha(p2, 'comb');
    await c.setOffline(true);
    await golpe(pm, 'm1', 5);
    await golpe(pm, 'j' + j.ficha.id, 4);
    const p3 = await c.newPage(); // uma terceira aba abre com a primeira ainda viva: não pode mandar junto
    await p3.goto(SITE);
    await pm.close();
    await c.setOffline(false);
    await expect.poll(() => boneco(lista), { timeout: 20000 }).toEqual([15, 2]);
    await expect.poll(async () => (await admin.le(j.caminho)).v.pv).toBe('6');
    await p2.waitForTimeout(3000);
    expect(await boneco(lista)).toEqual([15, 2]);
    expect((await admin.le(j.caminho)).v.pv).toBe('6');
  });

  test('mestre tira a ficha sem internet e recarrega: a marca chega depois', async ({ browser }) => {
    const { j, pm } = await combate(browser);
    await abreCampanha(pm, 'pers');
    await pm.context().setOffline(true);
    await confirma(pm, 'tiraF', j.ficha.id);
    await expect(pm.locator('main details.cp')).toHaveCount(0);
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(async () => !!(await admin.le(j.caminho)).saiu, { timeout: 20000 }).toBe(true);
    await abreCampanha(pm, 'pers');
    await expect(pm.locator('main details.cp')).toHaveCount(0);
  });

  test('mestre move e esconde token sem internet e recarrega: o mapa fica como ele deixou, sem desfazer o que veio depois', async ({ browser }) => {
    const { camp, pm } = await combate(browser), c = 'campanhas/' + camp;
    await admin.poe(c + '/mapas/m', { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 });
    for (const id of ['a', 'b']) await admin.poe(`${c}/tokens/${id}`, { m: 'm', x: 7, y: 7, n: id, f: '', dono: '', cb: '', cor: '#444', t: 1, at: 1 });
    await abreCampanha(pm, 'mapa');
    await expect(pm.locator('#mapa-box canvas')).toBeVisible();
    // seleciona pelo toque no quadrado, quando os tokens já chegaram, e usa o painel do token
    await expect(async () => {
      await pm.locator('#mapa-box canvas').click({ position: await pm.evaluate(() => { const b = document.querySelector('#mapa-box canvas').getBoundingClientRect(), s = Math.min(b.width / 400, b.height / 300); return { x: (b.width - 400 * s) / 2 + 150 * s, y: (b.height - 300 * s) / 2 + 150 * s }; }) });
      await expect(pm.locator('[data-m=mptam]').first()).toBeAttached({ timeout: 1000 });
    }).toPass({ timeout: 8000 });
    await pm.context().setOffline(true);
    const sel = await pm.locator('[data-m=mptam]').first().getAttribute('data-a'), id = sel.split(',')[0];
    await pm.locator(`[data-m=mptam][data-a="${id},1"]`).first().dispatchEvent('click');
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(async () => (await admin.le(`${c}/tokens/${id}`)).t, { timeout: 20000 }).toBe(2);
    expect((await admin.le(`${c}/tokens/${id == 'a' ? 'b' : 'a'}`)).t).toBe(1);
  });

  test('aviso: "Salvando…" enquanto a gravação não volta, e some depois', async ({ browser }) => {
    const { pm, lista } = await combate(browser);
    await expect(aviso(pm)).toBeHidden();
    let solta; const espera = new Promise(ok => solta = ok);
    await pm.route(/:commit/, async r => { await espera; await r.continue(); });
    await golpe(pm, 'm1', 5);
    await expect(aviso(pm)).toHaveText('Salvando…');
    solta();
    await expect(aviso(pm)).toBeHidden();
    expect(await boneco(lista)).toEqual([15, 1]);
  });

  test('mestre com o site antigo em outro aparelho: a fila do novo continua valendo uma vez só', async ({ browser }) => {
    const { mestre, lista, pm } = await combate(browser), velho = await entra(browser, mestre, 'd3b7c27');
    await abreCampanha(velho, 'comb');
    await expect(velho.locator('main')).toContainText('Boneco');
    await pm.context().setOffline(true);
    await golpe(pm, 'm1', 5);
    await golpe(velho, 'm1', 3);
    await expect.poll(() => boneco(lista)).toEqual([17, 1]);
    await pm.reload();
    await pm.context().setOffline(false);
    await expect.poll(() => boneco(lista), { timeout: 20000 }).toEqual([12, 2]);
    await golpe(velho, 'm1', 2);
    await expect.poll(() => boneco(lista)).toEqual([10, 3]);
  });
});

// o Firebase deste aparelho com um botão de queda: derruba() encerra todas as escutas com erro, como acontece quando o serviço falha
const QUEDA = `export * from '${SDK}firestore.js?liga';import{onSnapshot as o}from'${SDK}firestore.js?liga';
const vivas=new Set;let nega=0;window.derruba=(c,n)=>{nega=n;const l=[...vivas];vivas.clear();l.forEach(x=>x(c));return l.length};
export const onSnapshot=(q,...a)=>{const e=a[a.length-1];if(nega){nega--;setTimeout(()=>e({code:'unavailable'}),20);return()=>{}}const off=o(q,...a),x=c=>{off();e({code:c})};vivas.add(x);return()=>{vivas.delete(x);off()}}`;
async function comQueda(c) {
  const js = body => ({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body });
  await c.route(SDK + 'firestore.js', r => r.fulfill(js(QUEDA)));
  await c.route(SDK + 'firestore.js?liga', r => r.fulfill(js(`export * from '${SDK}firestore.js?puro';import{getFirestore as g,connectFirestoreEmulator as c}from'${SDK}firestore.js?puro';
export const getFirestore=a=>{const x=g(a);c(x,'127.0.0.1',8080);return x}`)));
}

test.describe('I10: reconecta sozinho', () => {
  // jogador com fichas fora de campanha
  async function solta(...nomes) {
    const j = await conta('ana');
    j.l = nomes.map(n => fichaTeste(n)).map(ficha => ({ ficha, caminho: `data/users/${j.uid}/${ficha.id}` }));
    for (const x of j.l) await admin.poe(x.caminho, x.ficha);
    return j;
  }

  test('todas as escutas caem: o aviso aparece, elas voltam sem recarregar e nada para de gravar', async ({ browser }) => {
    const { mestre, camp, j, lista, pm } = await combate(browser), c = 'campanhas/' + camp;
    await admin.poe(c + '/mapas/m', { n: 'Mapa de teste', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: 1 });
    await comQueda(pm.context());
    await pm.evaluate(() => localStorage.setItem('central-mpfs', '0')); // em tela cheia o mapa cobre o menu
    await pm.reload();
    await abreCampanha(pm, 'mapa');
    await expect(pm.locator('#mapa-box canvas')).toBeVisible();
    await abreCampanha(pm, 'comb');
    await expect(pm.locator('main')).toContainText('10 de 20');
    // cai tudo, e as primeiras tentativas de voltar também falham
    expect(await pm.evaluate(() => { window.mesma = true; return derruba('unavailable', 12); })).toBeGreaterThan(8);
    await expect(aviso(pm)).toContainText('Sem conexão');
    // enquanto está fora: o jogador perde vida, chega um token e o mestre continua batendo
    const x = await admin.le(j.caminho);
    await admin.poe(j.caminho, { ...x, v: { ...x.v, pv: '8' }, at: Date.now(), cv: '3:jogador', cva: x.cv, cvh: [x.cv] });
    await golpe(pm, 'm1', 5);
    await expect.poll(() => boneco(lista)).toEqual([15, 1]);
    await expect(pm.locator('main')).toContainText('8 de 20', { timeout: 20000 });
    await expect(aviso(pm)).toBeHidden({ timeout: 20000 });
    await admin.poe(c + '/tokens/a', { m: 'm', x: 1, y: 1, n: 'Token novo', f: '', dono: '', cb: '', cor: '#444', t: 1, at: Date.now() });
    await admin.poe(c + '/mapas/m', { n: 'Mapa com outro nome', w: 400, h: 300, cols: 20, ox: 0, oy: 0, gr: true, on: 1, at: Date.now() });
    await abreCampanha(pm, 'mapa');
    await expect(pm.locator('main')).toContainText('Mapa com outro nome');
    expect(await pm.evaluate(() => window.mesma), 'não recarregou').toBe(true);
  });

  test('o site abre sem conseguir baixar o Firebase: entra sozinho quando a internet volta', async ({ browser }) => {
    const j = await solta('Solta'), [{ ficha, caminho }] = j.l, p = await entra(browser, j), corta = r => r.abort();
    await abreFicha(p, 'Solta', 'eq');
    // se falhar, conta o que o navegador fez e em que segundo
    const t0 = Date.now(), passos = [], anota = x => passos.push(((Date.now() - t0) / 1000).toFixed(1) + ' ' + x);
    for (const e of ['request', 'requestfailed', 'requestfinished']) p.on(e, r => /gstatic|:8080|:9099/.test(r.url()) && anota(`${e.slice(7) || 'pede'} ${r.url().split('/').pop().slice(0, 45)}`));
    p.on('pageerror', e => anota('erro: ' + e.message));
    p.on('console', m => /error|warning/.test(m.type()) && anota('console: ' + m.text().slice(0, 200)));
    p.on('framenavigated', () => anota('página aberta'));
    await p.context().route('https://www.gstatic.com/**', corta);
    await p.reload();
    await digita(p, '#f-mpo', '40');
    anota('digitou');
    await p.waitForTimeout(2500);
    await p.context().unroute('https://www.gstatic.com/**', corta);
    anota('internet voltou');
    try {
      expect((await assentada(caminho, ficha)).v.mpo).toBe('40');
    } catch (e) {
      const tela = await p.evaluate(() => ['#rede', '#est', '#f-mpo'].map(s => document.querySelector(s)).map(x => x && (x.value || x.textContent)).join(' | '));
      console.log('PASSOS', passos.join('\nPASSOS '), '\nPASSOS tela:', tela, '\nPASSOS banco:', JSON.stringify(await admin.le(caminho)).slice(0, 400));
      throw e;
    }
  });

  test('uma ficha que o banco recusa não para as outras, e ela mesma vai quando der', async ({ browser }) => {
    const j = await solta('Solta', 'Outra ficha'), [boa, outra] = j.l, p = await entra(browser, j);
    await abreFicha(p, 'Outra ficha', 'eq');
    let nega = true;
    await p.route(/:commit/, r => nega && r.request().postData().includes(outra.ficha.id) ? r.fulfill({ status: 403, contentType: 'application/json', headers: { 'access-control-allow-origin': 'http://localhost:5000', 'access-control-allow-credentials': 'true' }, body: JSON.stringify({ error: { code: 403, status: 'PERMISSION_DENIED', message: 'teste' } }) }) : r.continue());
    await digita(p, '#f-mpo', '70');
    await p.waitForTimeout(2500);
    await expect(aviso(p)).toBeHidden(); // recusa não é falta de internet
    await abreFicha(p, 'Solta', 'eq');
    await digita(p, '#f-mpo', '60');
    await expect.poll(async () => (await admin.le(boa.caminho)).v.mpo).toBe('60');
    nega = false;
    await digita(p, '#f-mpo', '61');
    await expect.poll(async () => (await admin.le(outra.caminho)).v.mpo).toBe('70');
  });
});
