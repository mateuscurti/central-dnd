// Sorteio: vários aparelhos na mesma ficha solta, com respostas perdidas e recargas. Usa as funções de dentro do index.html, sem navegador.
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path'), vm = require('vm');
const SITE = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const corta = (de, ate) => { const i = SITE.indexOf(de), j = SITE.indexOf(ate, i); if (i < 0 || j < 0) throw new Error('mudou de lugar no index.html: ' + de); return SITE.slice(i, j); };
const CODIGO = corta('const REDE=e', 'let rodM=false') + corta('// troca a base', 'function chegou(') + corta('// manda = guarda', 'async function escoaM()')
  + corta('const boa=f', '// redesenha sem') + corta('// chegaram as fichas da conta', 'function recebeMesa(');
const copia = x => JSON.parse(JSON.stringify(x));

// o resto da página vira peça falsa: o banco é db.d, e perdeu() diz se a resposta do banco se perdeu no caminho
const PECAS = `var FS={},BASE={},SAT={},OS={},MS={},EU={id:'u'},fila={},rodando=false,nuvem='',guardado='{}';
const clone=x=>JSON.parse(JSON.stringify(x)),estado=()=>{},hBase=estado,mexeu=estado,setTimeout=estado,clearTimeout=estado,escoaM=estado,guardaFila=estado,deuCerto=estado,mxF=()=>0,juntaM=estado,SAI={};let semNet=false;
function gravaLocal(){guardado=JSON.stringify(Object.fromEntries(Object.entries(FS).map(([i,f])=>[i,comBase(f)])))}
var col={doc:()=>({tx:async f=>{const o=f(db.d&&clone(db.d));if(o!==undefined)db.d=clone(o);if(perdeu())throw{code:'unavailable'}}})};`;
const ACOES = `ap.edita=g=>{const f=FS.f;g(f);marca(f);f.at=Math.max(Date.now(),f.at+1);gravaLocal();fila.f=1};
ap.recarrega=()=>{const d=JSON.parse(guardado),q=fila.f;FS={};BASE={};SAT={};fila={};for(const i in d)adota(i,d[i]);if(q)fila.f=1};
ap.envia=()=>escoa();ap.le=()=>recebe([clone(db.d)]);ap.ficha=()=>FS.f;`;

async function rodada(rnd, novos, comAntigo) {
  const ri = n => Math.floor(rnd() * n), db = {}, T = ['A', 'B', 'B'].map((n, i) => ({ id: '', n, q: i ? '1' : '5000' }));
  let hora = 1e12, perde = false, ouro = 1e5, qtd = 5000, criados = 0;
  db.d = { id: 'f', at: 1, v: { mpo: '100000', nome: 'x' }, atk: [['Soco', '', '', ''], ['Soco', '', '', '']], mag: [], eq: T };
  const aps = Array.from({ length: novos }, () => {
    const c = { db, ap: {}, perdeu: () => perde, Date: { now: () => hora += 1 + ri(3) } };
    vm.runInNewContext(PECAS + CODIGO + ACOES, c); c.ap.le(); return c.ap;
  });
  // o site antigo grava a ficha inteira por cima
  let velho = copia(db.d), pend = false;
  for (let t = 0; t < 60; t++) {
    if (comAntigo && rnd() < .25) {
      const z = rnd();
      if (z < .4) { velho.v.mpp = String(+(velho.v.mpp || 0) + 1); velho.at = Math.max(hora += 5, velho.at + 1); pend = true; }
      else if (z < .7) { if (pend) db.d = copia(velho); pend = false; }
      else if (db.d.at > velho.at) { velho = copia(db.d); pend = false; }
      continue;
    }
    const a = aps[ri(novos)], k = rnd(), d = ri(21) - 10;
    if (k < .3) { ouro += d; a.edita(f => { f.v.mpo = String(+f.v.mpo + d); }); }
    else if (k < .4) { qtd += d; a.edita(f => { const x = f.eq.find(e => e.n == 'A'); x.q = String(+x.q + d); }); }
    else if (k < .47) { criados++; a.edita(f => f.eq.push({ id: '', n: 'Novo', q: '1' })); }
    else if (k < .75) { perde = rnd() < .25; await a.envia(); perde = false; }
    else if (k < .93) a.le();
    else a.recarrega();
  }
  if (pend) db.d = copia(velho);
  for (let v = 0; v < 4; v++) for (const a of aps) { a.le(); await a.envia(); }
  for (const a of aps) a.le();
  const conta = (f, n) => f.eq.filter(e => e.n == n).length;
  for (const f of [db.d, ...aps.map(a => a.ficha())]) {
    expect({ ouro: +f.v.mpo, qtd: +f.eq.find(e => e.n == 'A').q, novos: conta(f, 'Novo'), iguais: conta(f, 'B'), ataques: f.atk.length, ids: new Set(f.eq.map(e => e.k)).size })
      .toEqual({ ouro, qtd, novos: criados, iguais: 2, ataques: 2, ids: f.eq.length });
  }
}
for (const [nome, novos, antigo] of [['2 a 4 aparelhos com o site novo', 0, false], ['1 aparelho novo e 1 com o site antigo', 1, true]])
  test(`sorteio: ${nome}: nada se perde nem conta duas vezes`, async () => {
    let s = 1; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let r = 0; r < 200; r++) await test.step('rodada ' + r, () => rodada(rnd, novos || 2 + r % 3, antigo));
  });
