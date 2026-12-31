/* ================= GRAVURAS: os itens a buril =================
   Cada desenho é uma pilha de recortes: [contorno, cor]. O risco da sombra sai da conta, sempre com a luz da esquerda.
   Cores: a = cor do item, d = escuro dela, l = claro, o = meio-tom, k = tinta. Área útil: -42 a 42. */
const oval=(x,y,a,b=a)=>{const k=.5523;return`M${x-a} ${y}C${x-a} ${y-b*k} ${x-a*k} ${y-b} ${x} ${y-b}C${x+a*k} ${y-b} ${x+a} ${y-b*k} ${x+a} ${y}C${x+a} ${y+b*k} ${x+a*k} ${y+b} ${x} ${y+b}C${x-a*k} ${y+b} ${x-a} ${y+b*k} ${x-a} ${y}Z`};
export const GRAV={
 faca:{r:32,p:[['M-8 12L-9 -20Q-7 -36 5 -44Q10 -24 8 12Z','l'],['M2 10L3 -30Q8 -20 6 10Z','o'],['M-15 11L15 11L13 18L-13 18Z','a'],['M-5 18L5 18L6 36L-6 36Z','d'],[oval(0,39,6),'a']]},
 espada:{r:28,p:[['M-6 16L-6 -36L0 -46L6 -36L6 16Z','l'],['M-1.5 14L-1.5 -30L1.5 -30L1.5 14Z','o'],['M-20 11Q0 19 20 11L20 17Q0 25 -20 17Z','a'],['M-4 21L4 21L4 37L-4 37Z','d'],[oval(0,40,6),'a']]},
 capa:{p:[['M-12 -32Q0 -24 12 -32Q24 -18 32 34Q20 28 12 37Q3 29 -5 38Q-14 29 -32 34Q-24 -18 -12 -32Z','a'],['M-3 -26Q-14 6 -5 38Q3 29 9 36Q2 2 3 -26Z','d'],['M-16 -32Q-14 -47 0 -47Q14 -47 16 -32Q8 -22 0 -22Q-8 -22 -16 -32Z','a'],['M-9 -33Q-6 -41 0 -41Q6 -41 9 -33Q4 -28 0 -28Q-4 -28 -9 -33Z','k'],[oval(0,-22,4.5),'l']]},
 anel:{p:[[oval(0,13,28,27)+oval(0,13,18,17),'a'],['M-13 -13L13 -13L8 -5L-8 -5Z','d'],['M-15 -26L-8 -38L8 -38L15 -26L0 -9Z','l'],['M-6 -26L0 -38L6 -26L0 -9Z','o']],x:'M-15 -26L15 -26'},
 lanterna:{p:[[oval(0,-37,8)+oval(0,-37,4.5),'d'],['M-15 -19L15 -19L8 -31L-8 -31Z','d'],['M-13 -19L13 -19L18 24L-18 24Z','l'],['M0 20Q-13 8 1 -13Q2 -2 8 4Q12 14 0 20Z','a'],['M0 18Q-5 11 1 2Q6 11 0 18Z','l'],['M-21 24L21 24L21 33L-21 33Z','d']],x:'M-7 -19L-9 24M7 -19L9 24'},
 pocao:{p:[['M-7 -26L7 -26L7 -9C26 0 30 30 12 37L-12 37C-30 30 -26 0 -7 -9Z','l'],['M-22 10Q-8 4 2 10Q12 15 22 9C25 22 21 33 11 36L-11 36C-21 33 -25 22 -22 10Z','a'],['M-10 -28L10 -28L10 -23L-10 -23Z','d'],['M-6 -40L6 -40L7 -28L-7 -28Z','o'],[oval(-8,22,3.5),'l'],[oval(2,28,2.2),'l'],[oval(-2,15,2),'l']]},
 sino:{p:[[oval(0,-37,8)+oval(0,-37,4),'d'],['M-7 -31L7 -31C18 -24 15 4 28 24L-28 24C-15 4 -18 -24 -7 -31Z','a'],['M-32 23L32 23L30 32L-30 32Z','d']],x:'M-15 -8Q0 -4 15 -8M-17 0Q0 4 17 0'},
 chave:{r:28,p:[['M-3.5 -10L3.5 -10L3.5 42L-3.5 42Z','a'],['M3 20L18 20L18 27L11 27L11 30L3 30Z','a'],['M3 34L15 34L15 41L3 41Z','a'],[oval(0,-24,17)+oval(0,-24,9),'a'],['M-7 -10L7 -10L7 -5L-7 -5Z','d']]},
 escudo:{p:[['M-30 -32Q0 -44 30 -32Q34 14 0 43Q-34 14 -30 -32Z','a'],['M-21 -25Q0 -33 21 -25Q23 10 0 32Q-23 10 -21 -25Z','l'],[oval(0,-3,9),'d'],[oval(0,-4,4),'a']],x:'M8 -29L4 -19L10 -14M-10 5L-14 11L-9 17L-11 21'},
 carta:{r:-9,p:[['M-32 -21L32 -21L32 25L-32 25Z','l'],['M-32 -21L32 -21L0 10Z','o'],[oval(0,8,10),'a'],['M-5 8Q0 2 5 8Q0 14 -5 8Z','d']],x:'M-32 25L-9 4M32 25L9 4'},
 cajado:{r:12,p:[['M-5 45C-1 12 -11 4 -7 -16C-3 -42 28 -44 26 -20C24 -6 7 -6 8 -17L13 -17C14 -13 19 -14 19 -21C18 -34 2 -32 1 -15C-1 2 7 12 4 45Z','d'],[oval(10,-20,7.5),'a'],['M-7 14L6 14L6 19L-7 19Z','a']]},
 varinha:{r:38,p:[['M-4 42L-2.5 -18L2.5 -18L4 42Z','d'],['M-6 20L6 20L6 26L-6 26Z','a'],['M0 -45L4 -30L16 -28L6 -20L8 -8L0 -15L-8 -8L-6 -20L-16 -28L-4 -30Z','a']]},
 moeda:{p:[[oval(5,4,33),'d'],[oval(-1,-1,33),'a'],[oval(-1,-1,25),'l'],['M-20 -1Q-1 -21 18 -1Q-1 19 -20 -1Z','a'],[oval(-1,-1,6.5),'k']]},
 olho:{p:[[oval(0,0,35),'l'],[oval(3,3,19),'a'],[oval(3,3,9),'k'],[oval(-3,-4,3.5),'l']],x:'M-34 -6Q-26 -8 -22 -2M-26 -8L-23 -14M-22 27Q-16 22 -15 16M31 -15Q24 -14 20 -19'},
 armadura:{p:[['M-15 -33Q0 -20 15 -33L31 -25Q21 -8 24 10L19 36L-19 36L-24 10Q-21 -8 -31 -25Z','l'],['M0 -24Q12 -26 17 -14Q18 2 0 6Q-18 2 -17 -14Q-12 -26 0 -24Z','o'],['M-23 11L23 11L22 18L-22 18Z','a']],x:'M0 -24L0 36M-21 25L21 25'},
 botas:{p:[['M-16 -30L9 -30L9 7Q32 11 34 28L-16 28Z','a'],['M-19 -40L12 -40L12 -28L-19 -28Z','d'],['M-18 28L35 28L35 36L6 36L4 33L-3 33L-3 38L-18 38Z','d']],x:'M2 -20L9 -17M2 -11L9 -8M2 -2L9 1'},
 bolsa:{p:[['M-9 -21C-38 -4 -36 34 -20 38L20 38C36 34 38 -4 9 -21Z','a'],['M-17 -40L-6 -34L1 -41L7 -34L17 -39L9 -21L-9 -21Z','d'],['M-11 -24L11 -24L11 -18L-11 -18Z','l']],x:'M8 -18Q16 -8 12 2M11 -18Q22 -12 21 -3'}
};
let gvn=0;
/* risco afilado: nasce grosso na sombra e morre fino na luz */
function risco(d){const n=(d.match(/-?\d*\.?\d+/g)||[]).map(Number);let a=1e9,b=-1e9,c=1e9,e=-1e9;for(let i=0;i<n.length;i+=2){a=Math.min(a,n[i]);b=Math.max(b,n[i]);c=Math.min(c,n[i+1]);e=Math.max(e,n[i+1])}
 const w=b-a;let s='';for(let y=c-w*.15,i=0;y<e+w*.3;y+=2.3,i++){const k=w*(.40+.11*Math.sin(i*1.7)+.06*Math.sin(i*.6)),q=w*.16;s+=`M${(b+1).toFixed(1)} ${(y-q-.75).toFixed(1)}L${(b-k).toFixed(1)} ${y.toFixed(1)}L${(b+1).toFixed(1)} ${(y-q+.75).toFixed(1)}Z`}return s}
export function gravura(g){const G=GRAV[g]||GRAV.bolsa,C={a:'var(--a)',d:'var(--d)',l:'#fff4f3',o:'#cdb4d0',k:'#19061f'};
 return`<g transform="rotate(${G.r||0})" stroke-linejoin="round">${G.p.map(([d,c])=>{const id='g'+gvn++;return`<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${C[c]}" fill-rule="evenodd"/>${c=='k'?'':`<path clip-path="url(#${id})" d="${risco(d)}" fill="#19061f"/>`}<path d="${d}" fill="none" stroke="#19061f" stroke-width="2"/>`}).join('')}${G.x?`<path d="${G.x}" fill="none" stroke="#19061f" stroke-width="1.7" stroke-linecap="round"/>`:''}</g>`}
/* a lágrima: fio que sai da pálpebra e engorda. R = raio da barriga, L = comprimento do fio */
export function gota(it,R,L,seca){const H=L+2.5*R,y=H-R,t=Math.max(1.3,R*.028),n=seca?t:Math.min(R*.5,34),W=2*R+8,f=v=>v.toFixed(1);
 const lado=s=>`C${f(-s*n*.34)} ${f(L*.03)} ${f(-s*t)} ${f(L*.2)} ${f(-s*t)} ${f(L)}C${f(-s*t)} ${f(L+R*.62)} ${f(-s*R)} ${f(y-R*.92)} ${f(-s*R)} ${f(y)}`;
 const volta=`C${f(t)} ${f(L*.2)} ${f(n*.34)} ${f(L*.03)} ${f(n)} -3`;
 const d=`M${f(-n)} -3${lado(1)}C${f(-R)} ${f(y+R*.56)} ${f(-R*.56)} ${f(y+R)} 0 ${f(y+R)}C${f(R*.56)} ${f(y+R)} ${f(R)} ${f(y+R*.56)} ${f(R)} ${f(y)}C${f(R)} ${f(y-R*.92)} ${f(t)} ${f(L+R*.62)} ${f(t)} ${f(L)}${volta}Z`;
 const p=(r,g)=>{const a=g*Math.PI/180;return`${f(Math.cos(a)*r)} ${f(y+Math.sin(a)*r)}`};
 /* sombra no alto à direita, cáustica embaixo: a luz atravessa a gota e junta do outro lado */
 let h='';for(let i=0;i<12;i++){const r=R*(.955-i*.03);h+=`M${p(r,-66+i*5.5)}A${f(r)} ${f(r)} 0 0 1 ${p(r,38-i*6.2)}`}
 let c='';for(let g=48;g<158;g+=3.2){const k=Math.sin((g-48)/110*Math.PI);c+=`M${p(R*.95,g-.8)}L${p(R*(.95-.22*k),g)}L${p(R*.95,g+.8)}Z`}
 return`<svg class="gota" viewBox="${f(-W/2)} -4 ${f(W)} ${f(H+8)}" width="${f(W)}" height="${f(H+8)}" style="--a:${it.c[0]};--d:${it.c[1]}" aria-hidden="true"><g class="solta"><path class="agua" d="${d}"/><path d="M${p(R*.96,42)}A${f(R*.96)} ${f(R*.96)} 0 0 1 ${p(R*.96,164)}A${f(R*1.12)} ${f(R*1.12)} 0 0 0 ${p(R*.96,42)}Z" fill="var(--a)" opacity=".55"/><path d="${c}" fill="var(--d)"/><path d="${h}" fill="none" stroke="#19061f" stroke-width="${f(Math.max(.9,R*.014))}" stroke-linecap="round"/><g transform="translate(0 ${f(y+R*.02)}) scale(${(R*.70/42).toFixed(3)})">${gravura(it.des)}</g><path d="M${p(R*.86,196)}A${f(R*.86)} ${f(R*.86)} 0 0 1 ${p(R*.86,232)}" fill="none" stroke="#fff" stroke-width="${f(R*.075)}" stroke-linecap="round"/></g></svg>`}

/* o desenho sai do nome; sem pista, do tipo */
const PISTA=[[/\b(faca|adaga|punhal)/,'faca','Arma'],[/\b(espada|sabre|lamina|machado|lanca|martelo|maca|arco)/,'espada','Arma'],[/\bescudo/,'escudo','Escudo'],[/\b(armadura|cota|couraca|peitoral|gibao)/,'armadura','Armadura'],[/\b(anel|alianca)/,'anel','Anel'],[/\b(pocao|elixir|frasco|oleo|veneno)/,'pocao','Poção'],[/\b(pergaminho|carta|livro|mapa|bilhete)/,'carta','Pergaminho'],[/\b(cajado|bastao|bordao)/,'cajado','Cajado'],[/\bvarinha/,'varinha','Varinha'],[/\b(capa|manto|capuz|tunica)/,'capa','Roupa'],[/\b(bota|sapato|sandalia)/,'botas','Roupa'],[/\b(lanterna|lampiao|tocha|vela)/,'lanterna','Outro'],[/\b(sino|sineta)/,'sino','Outro'],[/\bchave/,'chave','Outro'],[/\b(moeda|medalha|medalhao)/,'moeda','Outro'],[/\bolho/,'olho','Outro']];
const sa=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const DOTIPO={A:'espada',D:'armadura',E:'escudo',N:'anel',B:'cajado',C:'cajado',V:'varinha',S:'carta',P:'pocao'};
export const desenho=(nome,tipo)=>{const t=sa(nome),p=PISTA.find(x=>x[0].test(t));return p?p[1]:DOTIPO[tipo]||'bolsa'};
/* cor de cada tipo de item: [cor, escuro] */
const CORT={A:['#ff6a4a','#a31f1c'],D:['#7fb2f5','#26487f'],E:['#5cc3cf','#14596b'],N:['#f0b13c','#8a4a12'],B:['#c88af0','#5a2486'],C:['#8fbf3f','#3f6419'],V:['#ee7fae','#8a1f55'],S:['#d9ccd6','#6a5570'],P:['#47bfa6','#125a5a'],M:['#9a97f7','#332f8a']};
export const corTipo=t=>CORT[t]||CORT.M;
export const tipoDe=nome=>{const p=PISTA.find(x=>x[0].test(sa(nome)));return p?({Arma:'A',Escudo:'E',Armadura:'D',Anel:'N','Poção':'P',Pergaminho:'S',Cajado:'C',Varinha:'V'}[p[2]]||'M'):'M'};
