/* O que todas as telas do visual novo usam. Nada aqui grava nem calcula regra: isso continua no index.html (C = ponte). */
import{Olho}from'./olho.js';
export const C=window.CENTRAL,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],esc=C.esc;
export const largo=()=>innerWidth>=1024;
export const diz=t=>{const v=$('#vozes');if(v)v.textContent=t};
export const sg=n=>(n<0?'−':'+')+Math.abs(n);

/* ---------- olho de cada um ---------- */
export const FORMAS=[['redonda','Redonda'],['fenda','Fenda'],['bode','Bode'],['Gota','Gota'],['Estrela','Estrela'],['Coração','Coração'],['Raio','Raio'],['Duas','Duas'],['Abjuração','Sextavada'],['Adivinhação','Faísca'],['Invocação','Cruz'],['Encantamento','Trevo'],['Evocação','Estouro'],['Ilusão','Deitada'],['Necromancia','Fechadura'],['Transmutação','Mancha']];
export const TINTAS=[['Brasa','#ff6a4a','#a31f1c','#ffc19a'],['Cobre','#ff8a45','#a3361a','#ffd9a8'],['Âmbar','#f0b13c','#8a4a12','#ffe6a6'],['Limão','#c9d64a','#5b6416','#f4f7c0'],['Musgo','#8fbf3f','#3f6419','#e4f3bd'],['Jade','#47bfa6','#125a5a','#c9f2d6'],['Maré','#5cc3cf','#14596b','#cdf3ee'],['Céu','#7fb2f5','#26487f','#dbeaff'],['Anil','#9a97f7','#332f8a','#e0deff'],['Orquídea','#c88af0','#5a2486','#f0dcff'],['Flor','#ee7fae','#8a1f55','#ffd6e6'],['Osso','#d9ccd6','#6a5570','#fff8fb']];
const DACLASSE={barbaro:['bode','Brasa'],bardo:['Encantamento','Flor'],bruxo:['fenda','Orquídea'],clerigo:['Invocação','Âmbar'],druida:['Transmutação','Musgo'],feiticeiro:['Evocação','Cobre'],guardiao:['redonda','Jade'],guerreiro:['redonda','Céu'],ladino:['Ilusão','Limão'],mago:['Adivinhação','Anil'],monge:['Gota','Maré'],paladino:['Estrela','Osso']};
export const chaveF=n=>C.slug(n);
/* cor livre: tira a sombra e a luz dela. Escura demais, clareia, porque o texto da ficha vai por cima */
const tn={};
export const tons=hex=>tn[hex]||=(()=>{const[r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),dd=mx-mn;let h=0,l=(mx+mn)/2,s=dd?dd/(1-Math.abs(2*l-1)):0;if(dd)h=mx==r?((g-b)/dd+6)%6:mx==g?(b-r)/dd+2:(r-g)/dd+4;
 const cor=l=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h%2-1)),m=l-c/2;return[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h)%6].map(v=>v+m)},lum=c=>{const f=c.map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},hx=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
 while((lum(cor(l))+.05)/.0595<5.4&&l<.95)l+=.015;return[hx(cor(l)),hx(cor(l*.36)),hx(cor(Math.min(.93,l+(1-l)*.72)))]})();
export const irisDe=v=>{const t=TINTAS.find(t=>chaveF(t[0])==v);return t?t.slice(1):/^#?[0-9a-f]{6}$/i.test(v||'')?tons('#'+v.replace('#','')):null};
/* o olho de uma ficha: o que a pessoa escolheu ou, sem escolha, o da classe */
export function olhoF(f){const v=f&&f.v||{},cl=C.CLASSES.find(c=>c.n==v.classe),d=DACLASSE[cl&&cl.id]||['redonda','Cobre'];return{pup:(FORMAS.find(x=>chaveF(x[0])==v.pup)||[d[0]])[0],iris:irisDe(v.iris)||irisDe(chaveF(d[1]))}}
/* quem só aparece pelo nome (criatura, colega sem ficha): cor sempre a mesma para o mesmo nome */
export const CINZA={pup:'redonda',iris:['#b7a6bf','#5d4668','#efe4f2']};
export const coresIris=i=>({cIris:i[0],cIrisEsc:i[1],cIrisLuz:i[2]});
export const RUBRO={cIris:'#ff6a4a',cIrisEsc:'#a31f1c',cIrisLuz:'#ffc19a'},CORES0=RUBRO,PELE0={cPele:'#46175a',cPeleLuz:'#7d3d97',cPeleSombra:'#2c0b3a',cBorda:'#d391bf',cEscl:'#f3e6f1',cEsclLinha:'#8d5a9b',cTinta:'#19061f'};

/* pálpebra = quanto de vida resta */
export function olhinho(p,{a=1,cls='olhinho',mira=0,sg=0}={}){
 const[c,e,l]=p.iris,h=a<=0?-7:4+15*Math.min(1,a),y=20,cima=`M2 ${y+1}Q50 ${y-2*h} 98 ${y-3}`,baixo=`Q50 ${y+30} 2 ${y+1}Z`,id='o'+Math.random().toString(36).slice(2,8);
 let f='';for(let i=0;i<22;i++){const t=i/22*6.283,r1=8+(i*7%5),r2=16.2;f+=`M${(50+Math.cos(t)*r1).toFixed(1)} ${(y+Math.sin(t)*r1).toFixed(1)}L${(50+Math.cos(t)*r2).toFixed(1)} ${(y+Math.sin(t)*r2).toFixed(1)}`}
 return`<svg class="${cls}" viewBox="0 0 100 44" aria-hidden="true">${a<=0?`<path d="M2 ${y}Q50 ${y+17} 98 ${y-3}" fill="none" stroke="#dcbfdc" stroke-width="3"/><path d="M20 ${y+7}l-4 9M38 ${y+11}l-2 10M57 ${y+11}l2 10M76 ${y+6}l5 9" stroke="#dcbfdc" stroke-width="2.6" stroke-linecap="round"/>`:`<clipPath id="${id}"><path d="${cima}${baixo}"/></clipPath><path d="M2 ${y+1}Q50 ${y-40} 98 ${y-3}${baixo}" fill="#d391bf"/><g clip-path="url(#${id})"><path fill="#f3e6f1" d="M0-20h100v90H0z"/>${sg?`<path d="M4 22Q14 17 20 21T33 19M9 21Q16 27 24 26M96 18Q86 15 80 20T67 21M90 18Q84 25 76 26${sg>1?'M12 18Q20 11 30 13M88 16Q78 9 70 13M30 32Q38 27 40 33M62 33Q66 27 72 31':''}" fill="none" stroke="#d1274b" stroke-width="2.4" stroke-linecap="round"/>`:''}<g transform="translate(${mira*8} 0)"><circle cx="50" cy="${y}" r="18" fill="#19061f"/><circle cx="50" cy="${y}" r="16.4" fill="${c}"/><path d="${f}" stroke="${e}" stroke-width="1.7"/><path d="${Olho.caminhoPup(p.pup,20)}" transform="translate(50 ${y})" fill="#19061f"/><circle cx="43" cy="${y-7}" r="3" fill="#fff"/></g></g><path d="${cima}" fill="none" stroke="#19061f" stroke-width="4.5" stroke-linecap="round"/>`}</svg>`}
/* fio: cílio afilado entre dois pontos */
export const fio=(a,b,w,cls='',curva=.12)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(a[0]+b[0])/2+nx*l*curva,my=(a[1]+b[1])/2+ny*l*curva;return`<path class="fio ${cls}" d="M${a[0]+nx*w} ${a[1]+ny*w}Q${mx+nx*w*.6} ${my+ny*w*.6} ${b[0]} ${b[1]}Q${mx-nx*w*.6} ${my-ny*w*.6} ${a[0]-nx*w} ${a[1]-ny*w}Z"/>`};
/* uso que resta = olho aberto; gasto = fechado */
export const lasca=(on,cor='var(--iris)')=>on?`<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M1 16C12 3 20 1 27 1S42 6 49 13C40 26 33 29 25 29S9 26 1 16Z" fill="${cor}"/><ellipse cx="25" cy="15" rx="3.6" ry="11" fill="var(--furo,#19061f)"/></svg>`:'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M2 14Q25 30 48 12" fill="none" stroke="var(--fecho,#b793bd)" stroke-width="3.5" stroke-linecap="round"/></svg>';
export const riscos=n=>{let o='',x=0;for(let i=1;i<=n;i++){if(i%5){o+=`<path d="M${x+3} 3Q${x+7} 24 ${x+1} 52Q${x-2} 26 ${x+3} 3Z"/>`;x+=15}else{o+=`<path d="M${x-68} 40Q${x-30} 22 ${x+2} 10Q${x-28} 30 ${x-68} 40Z"/>`;x+=16}}return`<svg class="risco" viewBox="-3 0 ${Math.max(x,15)+6} 56" style="width:${Math.max(x,15)+6}px" aria-hidden="true">${o}</svg>`};
export const RISCO='<svg class="rsc" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg>';

/* ---------- escolas de magia ---------- */
export const ESCOLAS={Abjuração:['#8f83f0','#2e2384','#d9d3ff'],Adivinhação:['#e3c64a','#7a5a10','#fff3b8'],Encantamento:['#f07fb0','#8a1f55','#ffd3e4'],Evocação:['#ff6a4a','#a31f1c','#ffc19a'],Ilusão:['#5cc3cf','#14596b','#cdf3ee'],Invocação:['#f0a13c','#8a4412','#ffdda6'],Necromancia:['#93b36c','#37521f','#e2efc0'],Transmutação:['#47bfa6','#0f5a55','#c9f2d6']};
export const PQ={Abjuração:'proteger',Adivinhação:'descobrir',Encantamento:'mexer com a cabeça',Evocação:'causar estrago',Ilusão:'enganar',Invocação:'trazer ou levar',Necromancia:'vida e morte',Transmutação:'mudar as coisas'};
export const hitDe=q=>{const w=C.norm(q||'').trim().split(' ').filter(Boolean);return x=>w.every(p=>x._t.includes(p))};
export const ordena=(l,q)=>{const s=C.norm(q||'').trim();if(!s)return l;const r=x=>{const n=C.norm(x.n),e=C.norm(x.en||'');return n.startsWith(s)?0:e.startsWith(s)||n.split(' ').some(p=>p.startsWith(s))?1:n.includes(s)||e.includes(s)?2:3};return l.filter(hitDe(q)).map(x=>[x,r(x)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])};
export{Olho};
