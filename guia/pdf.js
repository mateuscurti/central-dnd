// Faz o PDF de um guia já montado. Uso: node guia/pdf.js guia-do-jogador
const path = require('path'), { chromium } = require('../testes/node_modules/@playwright/test');
(async () => {
  const nome = process.argv[2] || 'guia-do-jogador', b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' }), p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, nome + '.html'));
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].filter(i => i.src).map(i => i.decode())]));
  // em JPEG o PDF guarda a imagem como está; em WebP ele a expande e passa de 40 MB
  await p.evaluate(async () => { for (const i of document.querySelectorAll('main img')) { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); i.src = c.toDataURL('image/jpeg', .86); await i.decode(); } });
  // cada bloco (título, texto, passos e imagem) fica inteiro na mesma página
  await p.evaluate(() => {
    const img = e => e?.matches('figure, .par, .lado'), ol = e => e?.matches('ol');
    for (const s of document.querySelectorAll('section')) for (let e = s.firstElementChild; e; e = e.nextElementSibling) {
      if (!e.matches('h3, p, ol')) continue;
      const g = [e]; let x = e, v = ol(e), i = false;
      while ((x = x.nextElementSibling) && !x.matches('h2, h3, .sobe')) {
        if (img(x)) { if (i) break; g.push(x); i = true; if (v || x.matches('.lado, .par')) break; }
        else if (ol(x)) { if (v) break; g.push(x); v = true; if (i || !img(x.nextElementSibling) && !x.nextElementSibling?.matches('p')) break; }
        else if (i) break; else g.push(x);
      }
      if (!i && !v || g.length < 2) { if (!e.matches('h3') || !g[1]) continue; g.length = 2; }
      const d = document.createElement('div'); d.className = 'junto'; e.before(d); d.append(...g); e = d;
    }
  });
  await p.pdf({ path: path.join(__dirname, nome + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: false, outline: true, tagged: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;font:8px sans-serif;color:#4d2259;text-align:center"><span class="pageNumber"></span></div>' });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
