// Junta modelo.html, o texto e os prints de cada guia num arquivo só: guia-do-jogador.html e guia-do-mestre.html.
// Uso: node guia/monta.js  (os prints vêm de guia/prints.js e guia/prints-mestre.js)
const fs = require('fs'), path = require('path');
const aqui = f => path.join(__dirname, f), le = f => fs.readFileSync(aqui(f), 'utf8'), b64 = f => fs.readFileSync(aqui(f)).toString('base64');
const slug = t => t.replace(/<[^>]+>/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// largura e altura de um webp, para a página não pular enquanto carrega
function medida(f) {
  const b = fs.readFileSync(aqui(f)), t = b.toString('latin1', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1];
}

const GUIAS = [
  { sai: 'guia-do-jogador.html', texto: 'texto.html', prints: 'prints', titulo: 'Guia do jogador', sub: 'Tudo para criar sua ficha, entrar na campanha e jogar na Central.',
    desc: 'Guia ilustrado, em português, para jogadores da Central de D&amp;D 5.5: criar conta, montar a ficha, entrar na campanha, jogar um combate, usar o mapa e subir de nível. Traz sumário fixo, busca, passos numerados e imagens que ampliam. Visual roxo escuro com laranja. Também chamado de manual, tutorial ou ajuda do site.' },
  { sai: 'guia-do-mestre.html', texto: 'texto-mestre.html', prints: 'prints-mestre', titulo: 'Guia do mestre', sub: 'Tudo para criar a campanha, preparar a sessão e conduzir a luta na Central.',
    desc: 'Guia ilustrado, em português, para mestres da Central de D&amp;D 5.5: criar a campanha, chamar os jogadores, guardar monstros e itens, montar e conduzir a luta e desenhar mapas com sombra. Traz sumário fixo, busca, passos numerados e imagens que ampliam. Visual roxo escuro com laranja. Também chamado de manual do mestre ou tutorial do mestre.' },
];

const fonte = (nome, peso, f) => `@font-face{font-family:${nome};font-weight:${peso};font-display:swap;src:url(data:font/woff2;base64,${b64('../novo/fontes/' + f)}) format('woff2')}`;
const fontes = [fonte('Rakkas', 400, 'rakkas-latin-400-normal.woff2'), ...[500, 800].map(p => fonte("'Alegreya Sans'", p, `alegreya-sans-latin-${p}-normal.woff2`))].join('\n');

// a capa: o olho da Central, no traço do site
const raios = Array.from({ length: 72 }, (_, i) => { const a = i * 5 * Math.PI / 180, r = 62 + (i * 37 % 23), c = Math.cos(a), s = Math.sin(a); return `M${(300 + c * r).toFixed(1)} ${(200 + s * r).toFixed(1)}L${(300 + c * 116).toFixed(1)} ${(200 + s * 116).toFixed(1)}`; }).join('');
const cilios = Array.from({ length: 15 }, (_, i) => { const t = (i + 1) / 16, x = 30 + 540 * t, y = 200 - 4 * t * (1 - t) * 165, d = (t - .5) * 60; return `M${(x - 6).toFixed(0)} ${y.toFixed(0)}L${(x + d).toFixed(0)} ${(y - 44).toFixed(0)}L${(x + 6).toFixed(0)} ${y.toFixed(0)}Z`; }).join('');
const olho = `<svg viewBox="0 0 600 370" aria-hidden="true"><defs><clipPath id="oc"><path d="M20 205Q300-130 580 205Q300 480 20 205Z"/></clipPath></defs><path d="${cilios}" fill="#19061f"/><path d="M4 206Q300-160 596 206Q300 510 4 206Z" fill="#c77fc4"/><path d="M20 205Q300-130 580 205Q300 480 20 205Z" fill="#f3e6f1"/><g clip-path="url(#oc)"><path d="M0 0H600V120Q300 10 0 200Z" fill="#7d3d97" opacity=".35"/><circle cx="300" cy="200" r="128" fill="#19061f"/><circle cx="300" cy="200" r="118" fill="#ff6a4a"/><path d="${raios}" stroke="#a31f1c" stroke-width="3" stroke-linecap="round"/><circle cx="300" cy="200" r="66" fill="none" stroke="#ffc19a" stroke-width="4" stroke-dasharray="14 9"/><path d="M300 92Q344 200 300 308Q256 200 300 92Z" fill="#19061f"/><ellipse cx="256" cy="148" rx="22" ry="14" transform="rotate(-35 256 148)" fill="#fff"/></g></svg>`;

for (const g of GUIAS) {
  const usados = new Set();
  let texto = le(g.texto).replace(/\{\{([\w-]+)\|([^|}]+)(?:\|(\w))?\}\}/g, (_, nome, alt, tam) => {
    usados.add(nome + '.webp'); const f = `${g.prints}/${nome}.webp`, [l, a] = medida(f);
    return `<figure${tam ? ` class="${tam}"` : ''}><button type="button" aria-label="Ampliar: ${alt}"><img src="data:image/webp;base64,${b64(f)}" width="${l}" height="${a}" alt="${alt}"></button></figure>`;
  });
  const ids = new Set();
  texto = texto.replace(/<h3(?: id="([^"]+)")?>(.*?)<\/h3>/g, (_, id, t) => { id ||= slug(t); if (ids.has(id)) throw new Error('subtópico repetido: ' + t); ids.add(id); return `<h3 id="${id}">${t}</h3>`; });
  // o número de cada passo, que é o mesmo da imagem
  texto = texto.replace(/<ol(?: start="(\d+)")?>([\s\S]*?)<\/ol>/g, (_, de, x) => { let n = +(de || 1); return `<ol${de ? ` start="${de}"` : ''}>${x.replace(/<li>/g, () => `<li data-n="${n++}">`)}</ol>`; });
  texto = texto.replace(/<\/section>/g, '<a class="sobe" href="#sumario">Voltar ao sumário</a>\n</section>');

  const lista = '<ul class="lista">' + [...texto.matchAll(/<section id="([^"]+)">\s*<h2>(.*?)<\/h2>([\s\S]*?)<\/section>/g)].map(([, id, t, c], i) =>
    `<li><a href="#${id}">${i + 1}. ${t}</a><ul>${[...c.matchAll(/<h3 id="([^"]+)">(.*?)<\/h3>/g)].map(h => `<li><a href="#${h[1]}">${h[2]}</a></li>`).join('')}</ul></li>`).join('') + '</ul>';
  const alvos = new Set([...texto.matchAll(/ id="([^"]+)"/g)].map(m => m[1]).concat('sumario'));
  for (const [, h] of texto.matchAll(/href="#([^"]+)"/g)) if (!alvos.has(h)) throw new Error('link sem destino: #' + h);
  { let i = 0; texto = texto.replace(/<h2>/g, () => `<h2>${++i}. `); }

  const html = le('modelo.html').replace('{{fontes}}', () => fontes).replace('{{olho}}', () => olho).replaceAll('{{lista}}', () => lista).replaceAll('{{titulo}}', g.titulo).replace('{{sub}}', g.sub).replace('{{desc}}', () => g.desc).replace('{{texto}}', () => texto);
  fs.writeFileSync(aqui(g.sai), html);
  console.log(`${g.sai}: ${(html.length / 1048576).toFixed(1)} MB, ${usados.size} imagens`);
  const sobra = fs.readdirSync(aqui(g.prints)).filter(f => !usados.has(f)); if (sobra.length) console.log('prints sem uso:', sobra.join(', '));
}
