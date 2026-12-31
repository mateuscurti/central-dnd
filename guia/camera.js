// Tira o print, recorta a área e desenha os números (1, 2, 3) ao lado do que se clica, com um contorno em volta do alvo.
const fs = require('fs'), path = require('path');
const PASTA = path.join(__dirname, 'prints');
const COR = '#d8ff3e', TINTA = '#19061f';

// tudo parado: sem animação do navegador correndo, sem aviso "Salvando…", e a tela igual em dois quadros seguidos do conteúdo
async function assenta(p, ms = 350) {
  await p.waitForFunction(() => !document.getAnimations().some(a => a.playState == 'running' && a.effect?.getTiming().iterations !== Infinity), null, { timeout: 6000 }).catch(() => {});
  await p.waitForFunction(() => ![...document.querySelectorAll('body *')].some(e => !e.children.length && /^Salvando/.test(e.textContent) && e.getClientRects().length), null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(ms);
}
const caixaDe = async (p, alvo) => {
  if (Array.isArray(alvo)) return { x: alvo[0], y: alvo[1], width: alvo[2], height: alvo[3] };
  const l = typeof alvo == 'string' ? p.locator(alvo) : alvo, todos = await l.count();
  if (!todos) throw new Error('alvo não está na tela: ' + alvo);
  // tenta de novo: a tela pode estar se redesenhando depois de salvar
  for (let v = 0; v < 5; v++) { for (let i = 0; i < todos; i++) { const b = await l.nth(i).boundingBox().catch(() => null); if (b && b.width && b.height) return b; } await p.waitForTimeout(300); }
  throw new Error('alvo escondido: ' + alvo);
};
// a primeira linha do texto do alvo, que costuma ser bem mais estreita que a caixa dele
const linhaDe = async (p, alvo) => { const b = await (typeof alvo == 'string' ? p.locator(alvo).first() : alvo).evaluate(el => { const r = document.createRange(); let n = el; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim()) { n = w.currentNode; break; } r.selectNodeContents(n); const q = r.getClientRects()[0]; return { x: q.x, y: q.y, width: q.width, height: q.height }; }); return b; };
/* foto(p, nome, { area: [x, y, l, a] | seletor | nada = tela toda, folga, marcas: [{ em, lado, n, dx, dy, sem }] })
   lado: e(squerda) d(ireita) c(ima) b(aixo) do alvo; sem: true tira o contorno e encosta no texto (caixa: true encosta na caixa); pasta: onde guardar */
async function foto(p, nome, { area, folga = 24, marcas = [], larg = 1280, espera, pasta = PASTA } = {}) {
  await assenta(p, espera);
  const v = p.viewportSize(), dpr = await p.evaluate(() => devicePixelRatio);
  let a = area ? await caixaDe(p, area) : { x: 0, y: 0, width: v.width, height: v.height };
  if (area && !Array.isArray(area)) a = { x: a.x - folga, y: a.y - folga, width: a.width + 2 * folga, height: a.height + 2 * folga };
  const x0 = Math.max(0, a.x), y0 = Math.max(0, a.y), x1 = Math.min(v.width, a.x + a.width), y1 = Math.min(v.height, a.y + a.height), R = v.width < 600 ? 13 : 17, ms = [];
  for (const [i, m] of marcas.entries()) {
    const b = await (m.sem && !Array.isArray(m.em) && !m.caixa ? linhaDe : caixaDe)(p, m.em), f = 5, q = { x: b.x - f, y: b.y - f, w: b.width + 2 * f, h: b.height + 2 * f }, d = R + 5, lado = m.lado || 'e';
    const c = { e: [q.x - d, q.y + q.h / 2], d: [q.x + q.w + d, q.y + q.h / 2], c: [q.x + q.w / 2, q.y - d], b: [q.x + q.w / 2, q.y + q.h + d] }[lado];
    const cx = c[0] + (m.dx || 0), cy = c[1] + (m.dy || 0);
    if (cx - R < x0 || cx + R > x1 || cy - R < y0 || cy + R > y1) throw new Error(`${nome}: o número ${m.n || i + 1} cai fora do recorte (${cx | 0}, ${cy | 0})`);
    ms.push({ n: m.n || i + 1, cx, cy, q: m.sem ? null : q });
  }
  const png = (await p.screenshot()).toString('base64');
  const ajuda = await p.context().browser().contexts()[0].newPage();
  try {
    const url = await ajuda.evaluate(async ({ png, x0, y0, x1, y1, dpr, ms, R, larg, COR, TINTA }) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
      const w = x1 - x0, h = y1 - y0, k = Math.min(dpr, larg / w), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, x0 * dpr, y0 * dpr, w * dpr, h * dpr, 0, 0, c.width, c.height); g.scale(k, k); g.translate(-x0, -y0);
      for (const m of ms) if (m.q) for (const [cor, l] of [[TINTA, 6], [COR, 3]]) { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.roundRect(m.q.x, m.q.y, m.q.w, m.q.h, 9); g.stroke(); }
      for (const m of ms) { g.beginPath(); g.arc(m.cx, m.cy, R, 0, 7); g.fillStyle = COR; g.fill(); g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = TINTA; g.font = `800 ${R * 1.25}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.n, m.cx, m.cy + 1); }
      return c.toDataURL('image/webp', .8);
    }, { png, x0, y0, x1, y1, dpr, ms, R, larg, COR, TINTA });
    fs.mkdirSync(pasta, { recursive: true });
    fs.writeFileSync(path.join(pasta, nome + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
  } finally { await ajuda.close(); }
}
module.exports = { foto, assenta, PASTA };
