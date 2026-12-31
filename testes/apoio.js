// Tudo aqui aponta para o emulador (127.0.0.1) e para um projeto "demo-", que o Firebase nunca liga a um projeto real.
const { execFileSync } = require('child_process');
const { expect } = require('@playwright/test'), fs = require('fs'), path = require('path'), regras = require('./regras-no-emulador');
const RAIZ = path.join(__dirname, '..'), PROJETO = 'demo-central', SITE = 'http://localhost:5000/';
// o banco dos testes; as contas são sempre as do PROJETO
let banco1 = process.env.BANCO || PROJETO;
const BANCO = () => `http://127.0.0.1:8080/v1/projects/${banco1}/databases/(default)/documents/`;
// o site como era em outro commit (true = antes dos ids nas fichas): quem ainda está com ele aberto não pode estragar nada
const siteAntigo = v => execFileSync('git', ['show', (v === true ? '79bff31' : v) + ':index.html'], { cwd: RAIZ, maxBuffer: 1e8 });
const SENHA = 'senha-de-teste';
const DONO_SITE = /donoSite\(\) \{ return eu\(\) == '(\w+)'/.exec(fs.readFileSync(path.join(RAIZ, 'regras-firestore.txt'), 'utf8'))[1];

let n = 0;
const novoId = p => p + Date.now().toString(36) + process.pid.toString(36) + n++;

// ---------- banco ----------
// lista dentro de lista (os ataques) vai embrulhada em {"~": […]}, como o site faz
const paraRest = v => v === null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(x => paraRest(Array.isArray(x) ? { '~': x } : x)) } }
  : typeof v == 'object' ? { mapValue: { fields: campos(v) } } : typeof v == 'number' ? { doubleValue: v }
  : typeof v == 'boolean' ? { booleanValue: v } : { stringValue: v };
const campos = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, paraRest(v)]));
const deRest = v => {
  const [tipo, x] = Object.entries(v)[0];
  return tipo == 'mapValue' ? (x.fields && x.fields['~'] ? deRest(x.fields['~']) : deCampos(x.fields)) : tipo == 'arrayValue' ? (x.values || []).map(deRest) : tipo == 'integerValue' ? +x : x;
};
const deCampos = (c = {}) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, deRest(v)]));

// uid: undefined = sem conta; ADMIN = ignora as regras (só o emulador aceita)
const ADMIN = Symbol('admin');
function banco(uid) {
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const token = uid === ADMIN ? 'owner' : uid && `${b64({ alg: 'none' })}.${b64({ sub: uid, user_id: uid, aud: PROJETO, iss: 'https://securetoken.google.com/' + PROJETO, iat: 0, exp: 9999999999 })}.`;
  const pede = async (caminho, method = 'GET', doc) => {
    const r = await fetch(BANCO() + caminho, { method, headers: token ? { Authorization: 'Bearer ' + token } : {}, body: doc && JSON.stringify({ fields: campos(doc) }) });
    if (![200, 403, 404].includes(r.status)) throw new Error(`${method} ${caminho}: ${r.status} ${await r.text()}`);
    return { status: r.status, corpo: await r.json() };
  };
  return {
    // códigos HTTP: 200 = deixou, 403 = as regras negaram
    podeLer: async c => (await pede(c)).status,
    podeGravar: async (c, doc) => (await pede(c, 'PATCH', doc)).status,
    podeApagar: async c => (await pede(c, 'DELETE')).status,
    // lista de uma coleção, inteira ou filtrada como o site pede
    podeListar: async (pai, col, k, op, v) => (await fetch(BANCO() + pai + ':runQuery', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: col }], ...(k && { where: { fieldFilter: { field: { fieldPath: k }, op, value: Number.isInteger(v) ? { integerValue: v } : paraRest(v) } } }) } }) })).status,
    le: async c => { const r = await pede(c); return r.status == 200 ? deCampos(r.corpo.fields) : null; },
    lista: async c => ((await pede(c)).corpo.documents || []).map(d => deCampos(d.fields)),
    poe: async (c, doc) => { const r = await pede(c, 'PATCH', doc); if (r.status != 200) throw new Error('não gravou ' + c); },
  };
}
const admin = banco(ADMIN);

// Espera a sincronia terminar: a ficha mudou depois de `antes` e ficou 5 s sem nenhuma gravação nova.
async function assentada(caminho, antes) {
  let at = antes.at, desde = 0, doc;
  await expect.poll(async () => {
    doc = await admin.le(caminho);
    if (doc && doc.at !== at) { at = doc.at; desde = Date.now(); }
    return !!desde && Date.now() - desde > 5000;
  }, { timeout: 20000, message: 'a mudança não chegou ao banco: ' + caminho }).toBe(true);
  return doc;
}

// ---------- dados fictícios ----------
async function conta(nome, localId) {
  nome = novoId(nome.toLowerCase());
  const pede = (acao, corpo) => fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PROJETO}/accounts${acao}`, {
    method: 'POST', headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify(corpo),
  });
  if (localId) await pede(':delete', { localId }); // sobra de uma rodada anterior, se o emulador ficou aberto
  const r = await pede('', { email: nome + '@central-dnd.firebaseapp.com', password: SENHA, displayName: nome, ...(localId && { localId }) });
  if (!r.ok) throw new Error('conta: ' + await r.text());
  return { nome, uid: (await r.json()).localId };
}
const fichaTeste = (nome, extra = {}) => ({
  id: novoId('f'), at: Date.now(), atk: [], mag: [], eq: [{ id: '', n: 'Corda de teste', q: '2' }],
  v: { nivel: '3', nome, classe: 'Mago', especie: 'Humano', at0: '10', at1: '10', at2: '14', at3: '15', at4: '10', at5: '10', pv: '10', mpo: '13', xp: '900' }, ...extra,
});
const noCaminho = (camp, f) => `campanhas/${camp}/fichas/${f.id}`;

// Campanha pronta: um mestre e jogadores, cada um já com uma ficha dentro
async function mesa(...jogadores) {
  const mestre = await conta('mestre'), camp = novoId('c'), cod = camp.slice(-6).toUpperCase(), gente = [mestre, ...jogadores];
  await admin.poe('campanhas/' + camp, {
    nome: 'Mesa de teste', mestre: mestre.uid, dono: mestre.uid, at: Date.now(), cod,
    mem: Object.fromEntries(gente.map(g => [g.uid, true])), ent: Object.fromEntries(jogadores.map(j => [j.uid, cod])),
  });
  await admin.poe('codigos/' + cod, { camp });
  for (const j of jogadores) {
    j.ficha = fichaTeste('Herói ' + j.nome, { dono: j.uid, camp, cv: '3:inicio', cva: '' });
    j.caminho = noCaminho(camp, j.ficha);
    await admin.poe(j.caminho, j.ficha);
  }
  return { mestre, camp, cod };
}

// Um banco só para este teste, com as regras de antes da etapa 3. Devolve quem publica as regras novas nele; o teste termina com voltaBanco()
async function bancoAntigo() {
  banco1 = novoId('demo-');
  await regras.poe(banco1, execFileSync('git', ['show', '64ec0e7:regras-firestore.txt'], { cwd: RAIZ, encoding: 'utf8' }));
  const b = banco1;
  return () => regras.poe(b, fs.readFileSync(path.join(RAIZ, 'regras-firestore.txt'), 'utf8'));
}
const voltaBanco = () => { banco1 = process.env.BANCO || PROJETO; };

// ---------- navegador ----------
const SDK = 'https://www.gstatic.com/firebasejs/13.1.0/firebase-';
const LIGA = {
  auth: `export * from '${SDK}auth.js?puro';import{getAuth as g,connectAuthEmulator as c}from'${SDK}auth.js?puro';
export const getAuth=a=>{const x=g(a);c(x,'http://127.0.0.1:9099',{disableWarnings:true});return x}`,
  firestore: `export * from '${SDK}firestore.js?puro';import{getFirestore as g,connectFirestoreEmulator as c}from'${SDK}firestore.js?puro';
export const getFirestore=a=>{const x=g(a);c(x,'127.0.0.1',8080);return x}`,
};
const js = body => ({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body });

// Um aparelho novo: abre o site da pasta do repositório, sem servidor e sem internet
async function aparelho(browser, antigo) {
  const c = await browser.newContext();
  // o visual novo é o padrão; aqui, fora de comNovo, o aparelho é o de quem escolheu o antigo
  if (!c.comVisual) await c.addInitScript(() => { try { localStorage.setItem('central-visual', 'antigo'); } catch {} });
  await c.route(() => true, r => {
    const url = new URL(r.request().url());
    if (['127.0.0.1:8080', '127.0.0.1:9099'].includes(url.host)) return r.continue();
    if (url.href.startsWith(SDK)) {
      const parte = url.pathname.match(/firebase-(\w+)\.js$/)[1];
      return r.fulfill(js(LIGA[parte] && !url.search ? LIGA[parte] : fs.readFileSync(path.join(__dirname, 'node_modules/firebase', `firebase-${parte}.js`), 'utf8')));
    }
    if (url.origin + '/' == SITE) {
      if (url.pathname == '/config.js') return r.fulfill(js(`const firebaseConfig={apiKey:'teste',projectId:'${banco1}'}`));
      // só o necessário: o cofre e o livro do mestre nem são abertos
      const arq = { '/': 'index.html', '/version.txt': 'version.txt' }[url.pathname];
      if (antigo && arq == 'index.html') return r.fulfill({ contentType: 'text/html', body: siteAntigo(antigo) });
      return arq ? r.fulfill({ path: path.join(RAIZ, arq), contentType: arq == 'index.html' ? 'text/html' : 'text/plain' }) : r.fulfill({ status: 404 });
    }
    return r.abort();
  });
  return c;
}
// o mesmo aparelho, na próxima vez que abrir, já recebe o site novo
const usaSiteNovo = c => c.route(SITE, r => r.fulfill({ path: path.join(RAIZ, 'index.html'), contentType: 'text/html' }));
async function entra(browser, quem, antigo) {
  const c = await aparelho(browser, antigo), p = await c.newPage();
  p.on('dialog', d => d.accept());
  await p.goto(SITE);
  await p.fill('#u-nome', quem.nome);
  await p.fill('#u-csn', SENHA);
  await p.click('form[data-form=conta] .btn.hot');
  await expect(p.locator('#nav [data-tab=ficha]')).toBeVisible({ timeout: 20000 });
  await expect(p.locator('#u-csn')).toHaveCount(0);
  return p;
}
// no visual novo sem placa de vídeo, o olho ocupa o processador e o clique comum espera a tela parar: ali o clique vai direto ao botão
const toca = async alvo => await alvo.page().evaluate(() => document.documentElement.classList.contains('nv')) ? alvo.dispatchEvent('click') : alvo.click();
async function abreFicha(p, nome, aba) {
  await toca(p.locator('#nav [data-tab=ficha]'));
  const volta = p.locator('#volta'), cartao = p.locator('main button', { hasText: nome }).first();
  await expect(volta.or(cartao).first()).toBeVisible({ timeout: 25000 }); // o clique direto não espera a tela assentar; a folga dele passa para cá
  if (await volta.isVisible()) await toca(volta);
  await toca(cartao);
  await toca(p.locator('#fa-' + aba));
}
async function abreCampanha(p, aba) {
  // no visual novo, dentro da campanha, o menu do topo já é o dela
  const dentro = p.locator(`html.nv #topo nav [data-m=aba][data-a=${aba}]`).first();
  if (await dentro.isVisible()) return toca(dentro);
  await toca(p.locator('#nav [data-tab=campanhas]'));
  const cartao = p.locator('main button', { hasText: 'Mesa de teste' }).first(), abas = p.locator(`#cv-${aba}, html.nv #topo nav [data-m=aba][data-a=${aba}]`).first();
  await expect(cartao.or(abas).first()).toBeVisible({ timeout: 25000 });
  if (!await abas.isVisible()) await toca(cartao);
  await toca(abas);
}
// o mestre abre a ficha de um jogador pela campanha
async function mestreAbre(p, ficha, aba) {
  await abreCampanha(p, 'pers');
  await p.locator(`[data-m=abreF][data-a="${ficha.id}"]`).first().dispatchEvent('click'); // fica dentro de um bloco recolhido
  await p.click('#fa-' + aba);
}
async function digita(p, campo, valor) {
  await p.fill(campo, valor);
  await p.locator(campo).blur();
}
// botão que pede confirmação ("Tirar" → "Tirar mesmo")
async function confirma(p, acao, alvo) {
  await p.locator(`[data-m=conf][data-a="${acao}${alvo}"]`).first().dispatchEvent('click');
  await p.locator(`[data-m=${acao}][data-a="${alvo}"]`).first().dispatchEvent('click');
}

// mesa com um jogador e um combate já começado, visto pelo mestre
async function combate(browser, jogadores = 1) {
  const js = []; for (let i = 0; i < jogadores; i++) js.push(await conta('ana' + i));
  const m = await mesa(...js), lista = `data/users/${m.mestre.uid}/lists/mestre/${m.camp}`;
  await admin.poe(lista, { itens: [], cb: { rod: 1, vez: 'm1', log: [], ord: [
    ...js.map(j => ({ k: 'j' + j.ficha.id, t: 'j', fid: j.ficha.id, ini: '12', cond: [] })), { k: 'm1', t: 'm', n: 'Boneco', pub: 'Boneco', pv: 20, pvm: 20, ca: '10', ini: '9', cond: [] }] } });
  const pm = await entra(browser, m.mestre);
  await abreCampanha(pm, 'comb');
  await expect(pm.locator('main')).toContainText('Boneco');
  await expect(pm.locator('main')).toContainText(js[0].ficha.v.nome);
  return { ...m, js, j: js[0], lista, pm };
}
const golpe = (p, k, n, q = 'dano') => p.evaluate(([k, n, q]) => {
  const i = document.querySelector('#u-q-' + k); i.value = n; i.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector(`[data-m=golpeC][data-a="${k},${q}"]`).click();
}, [k, String(n), q]);
const boneco = async lista => { const x = await admin.le(lista), e = x.cb.ord.find(e => e.k == 'm1'); return [e.pv, x.cb.log.length]; };

// ---------- visual novo ----------
const TIPO = { js: 'text/javascript', css: 'text/css', glsl: 'text/plain', woff2: 'font/woff2' };
// O mesmo aparelho dos outros testes, com o visual ligado e a pasta novo/ servida. "Reduzir movimento" deixa o olho parado.
// visual: null é o aparelho de quem nunca escolheu. olho: false é o navegador sem WebGL: sem placa de vídeo, preparar o olho trava
// cada página por segundos, e quem testa outra coisa não precisa dele.
const comNovo = (browser, { visual = 'novo', olho = true, ...opcoes } = {}) => ({
  newContext: async () => {
    const c = await browser.newContext({ reducedMotion: 'reduce', ...opcoes }), rota = c.route.bind(c);
    c.comVisual = true;
    if (visual) await c.addInitScript(v => { try { localStorage.setItem('central-visual', v); } catch {} }, visual);
    if (!olho) await c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t == 'webgl2' ? null : g.call(this, t, ...a); }; });
    // na tela inicial os nomes grandes são o menu, e o de cima some; os ajudantes dos testes clicam no de cima
    await c.addInitScript(() => addEventListener('DOMContentLoaded', () => setTimeout(() => { const s = document.createElement('style'); s.textContent = 'body[data-tela=inicio] #nav{visibility:visible!important}'; document.head.append(s); }, 0)));
    let feito = false;
    c.route = async (...a) => {
      await rota(...a);
      if (feito) return; feito = true;
      await rota(u => u.pathname.startsWith('/novo/'), r => {
        const arq = path.join(RAIZ, new URL(r.request().url()).pathname);
        return fs.existsSync(arq) ? r.fulfill({ body: fs.readFileSync(arq), contentType: TIPO[arq.split('.').pop()] }) : r.fulfill({ status: 404 });
      });
    };
    return c;
  },
});

module.exports = { aparelho, DONO_SITE, admin, banco, assentada, conta, fichaTeste, mesa, novoId, noCaminho, entra, abreFicha, abreCampanha, mestreAbre, digita, confirma, usaSiteNovo, combate, golpe, boneco, comNovo, bancoAntigo, voltaBanco };
