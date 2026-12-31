/* ================= COMPÊNDIO: o olho composto =================
   Mil olhos num só, como o da mutuca: cada coisa do jogo é uma faceta, e cada parte do livro é uma faixa de cor.
   Procurar fecha as facetas que não servem. Abrir uma é chegar tão perto que a pupila dela vira a página. */
const CAPIT=[['magias','Magias','Evocação',['#ff6a4a','#a31f1c','#ffc19a']],['classes','Classes','bode',['#f0a13c','#8a4412','#ffdda6']],['subclasses','Subclasses','Invocação',['#e3c64a','#7a5a10','#fff3b8']],['especies','Espécies','fenda',['#9cc24a','#3f6419','#e6f5b8']],['antecedentes','Antecedentes','Adivinhação',['#47bfa6','#0f5a55','#c9f2d6']],['talentos','Talentos','Transmutação',['#6fa6ee','#214a8e','#d5e6ff']],['equipamento','Equipamento','Abjuração',['#b08cf0','#4a2a8e','#e6dbff']],['invocacoes','Invocações','Encantamento',['#f07fb0','#8a1f55','#ffd3e4']]];
const PARTE=Object.fromEntries(CAPIT.map(p=>[p[0],p])),CATT={O:'Origem',G:'Geral',L:'Estilo de luta',E:'Dádiva épica'},GRE={armas:'Armas',armaduras:'Armaduras',itens:'Itens de aventura',ferramentas:'Ferramentas',montarias:'Montarias'},ATN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',CAR:'Carisma'};
const lado1=(p,x)=>({magias:()=>x.c?x.c+'º':'truque',classes:()=>x.tr[1][1].split(' ')[0].toLowerCase(),subclasses:()=>x.cl,especies:()=>x.tam.split(/ ou |,|\(/)[0],antecedentes:()=>x.at.map(a=>a.slice(0,3)).join(' '),talentos:()=>(x.at||[]).length>4?'qualquer':(x.at||[]).map(a=>a.slice(0,3)).join(' '),equipamento:()=>x.d?x.d.split(' ')[0]:x.ca?'CA '+x.ca:x.po||'',invocacoes:()=>'nível '+x.nv})[p]();
const grupoDe=(p,x)=>p=='talentos'?CATT[x.cat]:p=='equipamento'?GRE[x.gr]:p=='magias'?(x.c?x.c+'º círculo':'Truques'):null;
/* tudo que dá para consultar, numa lista só */
const TUDO=CAPIT.flatMap(([p])=>(p=='magias'?MAGIAS:[...REGRAS[p]].sort((a,b)=>(p=='equipamento'?Object.keys(GRE).indexOf(a.gr)-Object.keys(GRE).indexOf(b.gr):p=='talentos'?'OGLE'.indexOf(a.cat)-'OGLE'.indexOf(b.cat):0)||a.n.localeCompare(b.n,'pt'))).map(x=>({p,x,n:x.n,id:p+'/'+semAc(x.n).replace(/[^a-z0-9]+/g,'-')})));
for(const e of TUDO){e._n=semAc(e.n);e._e=semAc(e.x.en||'');e._t=semAc(JSON.stringify(e.x).replace(/<[^>]+>|"[a-z]+":/g,' '))}
const achaTudo=(q,l=TUDO)=>{const w=semAc(q.trim()).split(/\s+/).filter(Boolean);if(!w.length)return l;const f=w.join(' ');return l.map(e=>[e,e._n.startsWith(f)?0:w.every(t=>e._n.split(/[ /(-]/).some(z=>z.startsWith(t)))?1:e._n.includes(f)||e._e.includes(f)?2:w.every(t=>e._t.includes(t))&&f.length>3?3:9]).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]).map(x=>x[0])};
const LIGA=new Map;for(const e of TUDO)if(!LIGA.has(e.n))LIGA.set(e.n,e.id);
const rico=t=>String(t).replace(/\[\[([^\]]+)\]\]/g,(_,n)=>LIGA.has(n)?`<button class="lg" data-e="${LIGA.get(n)}">${n}</button>`:`<b>${n}</b>`).split(/<br>/).map(p=>`<p>${p}</p>`).join('');
const nomes=t=>t.split(', ').map(n=>LIGA.has(n)?`<button class="lg" data-e="${LIGA.get(n)}">${n}</button>`:n).join(', ');

/* ---- as facetas ---- */
const Facetas={
 S:6.35,cel:null,cur:null,
 monta(){const l=[],m=10.1;for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const x=i+(j&1?.5:0),y=j*.866,r=Math.hypot(x,y*1.03);if(r<=m)l.push([x,y,r])}
  l.sort((a,b)=>a[2]-b[2]);const v=l.slice(0,TUDO.length).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);this.cel=v.map(([x,y,r],i)=>({x,y,r,e:TUDO[i],ab:0,al:1,t0:0,h:Math.sin(i*127.1)*43758.5%1}));this.por=new Map(this.cel.map(c=>[c.e.id,c]));
  this.meio={};for(const[p]of CAPIT){const q=this.cel.filter(c=>c.e.p==p);this.meio[p]=[0,q.reduce((a,c)=>a+c.y,0)/q.length]}
  this.ch=new Set(this.cel.map(c=>c.x.toFixed(1)+','+c.y.toFixed(2)))},
 liga(cv){this.cv=cv;this.g=cv.getContext('2d');if(!this.cel)this.monta();this.mx=this.my=-1e4;this.sp={};this.tam();const t=performance.now();for(const c of this.cel){c.ab=Olho.calmo?1:0;c.t0=t+c.r*26}this.vivo=1},
 desliga(){this.vivo=0;cancelAnimationFrame(this.raf);this.raf=0;this.cv=null},
 tam(){const d=Math.min(2,devicePixelRatio||1);this.d=d;this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.sp={}},
 vai(a,seco){this.alvo=a;if(!this.cur||seco||Olho.calmo)this.cur={...a};this.acorda()},
 acorda(){if(!this.raf&&this.vivo){this.ult=performance.now();this.raf=requestAnimationFrame(t=>this.passo(t))}},
 passo(t){this.raf=0;if(!this.vivo)return;const dt=Math.min(.05,Math.max(.001,(t-this.ult)/1000));this.ult=t;let a=false;const C=this.cur,A=this.alvo,k=1-Math.exp(-dt*(A.Z>C.Z?11:9));
  for(const n of['ox','oy','cx','cy','R']){const v=A[n]-C[n];if(Math.abs(v)>(n[0]=='o'?.0015:.2)){C[n]+=v*k;a=true}else C[n]=A[n]}
  const z=Math.log(A.Z/C.Z);if(Math.abs(z)>.0012){C.Z*=Math.exp(z*k);a=true}else C.Z=A.Z;
  for(const c of this.cel){if(t<c.t0){a=true;continue}const v=c.al-c.ab;if(Math.abs(v)>.01){c.ab+=v*(Olho.calmo?1:1-Math.exp(-dt*(v>0?13:22)));a=true}else c.ab=c.al}
  this.pinta();if(a){this.ult=t;this.raf=requestAnimationFrame(t=>this.passo(t))}},
 /* uma faceta em -.5..5: moldura, íris a buril, pupila e o brilho de sempre no alto à esquerda */
 hexa(g,r){g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath()},
 raios(g,n,r0,r1,w,s){g.beginPath();for(let i=0;i<n;i++){const a=(i+.35*Math.sin(i*2.4+s))/n*Math.PI*2,r=r1+(r0-r1)*(.35+.65*Math.abs(Math.sin(i*1.9+s))),c=Math.cos(a),z=Math.sin(a);g.moveTo(c*r1-z*w,z*r1+c*w);g.lineTo(c*r,z*r);g.lineTo(c*r1+z*w,z*r1-c*w)}g.fill()},
 faceta(g,p,q,dil,h=0,guarda){const[,,pu,[c,e,l]]=p;g.fillStyle='#19061f';this.hexa(g,.575);g.fill();g.save();this.hexa(g,.535);g.clip();g.fillStyle=e;g.fillRect(-.6,-.6,1.2,1.2);g.fillStyle=c;g.beginPath();g.arc(0,0,.455,0,7);g.fill();
  g.fillStyle=e;this.raios(g,q>1?190:q?64:26,q>1?.36:.22,.47,q>1?.0032:q?.0075:.017,h*9);g.fillStyle=l;this.raios(g,q>1?210:q?56:20,q>1?.445:.38,q>1?.38:.14+.05*dil,q>1?.0026:q?.006:.013,h*5+1);g.fillStyle='#19061f';g.beginPath();g.arc(0,0,.575,0,7);g.arc(0,0,.452,0,7,true);g.globalAlpha=.55;g.fill();g.globalAlpha=1;
  g.fill(this.pup(pu,.36+.24*dil));g.fillStyle='#fff';g.beginPath();g.ellipse(-.17,-.19,.062,.036,-.7,0,7);g.fill();if(guarda){g.fillStyle='#fff4f3';g.beginPath();g.arc(.21,.23,.055,0,7);g.fill()}g.restore()},
 pups:{},pup(n,k){const id=n+k.toFixed(2);return this.pups[id]||=(()=>{const a=new Path2D;a.addPath(new Path2D(Olho.caminhoPup(n,100)),new DOMMatrix().scale(k/100*1.25));return a})()},
 fechada(g){g.fillStyle='#19061f';this.hexa(g,.575);g.fill();g.fillStyle='#2f1139';this.hexa(g,.53);g.fill();g.strokeStyle='#7d5088';g.lineWidth=.035;g.lineCap='round';g.beginPath();g.moveTo(-.29,-.02);g.quadraticCurveTo(0,.19,.29,-.02);g.stroke();g.lineWidth=.024;g.beginPath();for(const x of[-.15,0,.15]){g.moveTo(x,.075-Math.abs(x)*.25);g.lineTo(x*1.35,.19-Math.abs(x)*.3)}g.stroke()},
 carimbo(id,px,f){const b=px<70?70:px<130?130:240,k=id+b;let s=this.sp[k];if(!s){s=this.sp[k]=document.createElement('canvas');const n=Math.ceil(b*1.2);s.width=s.height=n;const g=s.getContext('2d');g.translate(n/2,n/2);g.scale(b,b);f(g);s.k=n/b}return s},
 onde(c){const C=this.cur,dx=c.x-C.ox,dy=c.y-C.oy,r=Math.hypot(dx,dy),th=r/this.S;if(th>1.5)return null;const R=C.R*C.Z,s=Math.sin(th),m=r?s/r:1/this.S;return{x:C.cx+dx*m*R,y:C.cy+dy*m*R,a:Math.atan2(dy,dx),rad:Math.cos(th),tan:r?s/th:1,th,t:R/this.S}},
 pinta(){const g=this.g,d=this.d,C=this.cur,W=innerWidth,H=innerHeight;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const R=C.R*C.Z,px=R/this.S,L=[];
  /* borda do olho: a pele em volta segura a cúpula */
  if(R<4000){g.fillStyle='#19061f';g.beginPath();g.arc(C.cx,C.cy,R*1.012,0,7);g.fill()}
  const raio=Math.min(this.S*1.5,(Math.hypot(W,H)/2+px+Math.hypot(C.cx-W/2,C.cy-H/2))/px*1.25);for(let j=Math.floor((C.oy-raio)/.866);j<=Math.ceil((C.oy+raio)/.866);j++)for(let i=Math.floor(C.ox-raio)-1;i<=C.ox+raio+1;i++){const x=i+(j&1?.5:0),y=j*.866;if(!this.ch.has(x.toFixed(1)+','+y.toFixed(2)))L.push({x,y,ab:0,dorme:1})}
  for(const c of[...L,...this.cel]){const o=this.onde(c);if(!o)continue;const v=px*.6;if(o.x<-v||o.x>W+v||o.y<-v||o.y>H+v){c.o=null;continue}c.o=o;const co=Math.cos(o.a),si=Math.sin(o.a),A=o.rad*co*co+o.tan*si*si,B=(o.rad-o.tan)*co*si,D=o.rad*si*si+o.tan*co*co,z=px*d;
   const usa=(f,id,e)=>{g.setTransform(A*z*e,B*z*e,B*z*e,D*z*e,o.x*d,o.y*d);if(px*d<250){const s=this.carimbo(id,px*d,f);g.drawImage(s,-s.k/2,-s.k/2,s.k,s.k)}else f(g)};
   if(c.ab<.985)usa(g=>this.fechada(g),'f',1);
   if(c.ab>.02){const P=PARTE[c.e.p],perto=Math.hypot(o.x-this.mx,o.y-this.my)/px,dil=c.e.id==this.sel?0:Math.round(Math.max(0,1-perto/2.4)*4)/4,gu=CO.fav.has(c.e.id);
    usa(g=>this.faceta(g,P,c.e.id==this.sel?2:px*d>=250,dil,px*d>=250?c.h:0,gu),c.e.p+dil+gu,c.ab);
    if(c.e.id==this.sel&&this.pag){g.fillStyle='#19061f';g.globalAlpha=Math.min(1,Math.max(0,(px-200)/220));g.beginPath();g.arc(0,0,.402,0,7);g.fill();this.raios(g,150,.445,.398,.0042,2);g.globalAlpha=1}}
   if(this.pag&&c.e?.id!=this.sel){g.setTransform(A*z,B*z,B*z,D*z,o.x*d,o.y*d);g.fillStyle='#19061fea';this.hexa(g,.585);g.fill()}if(o.th>.35){g.setTransform(A*z,B*z,B*z,D*z,o.x*d,o.y*d);g.fillStyle=`rgba(25,6,31,${Math.min(.86,(o.th-.35)*.72).toFixed(2)})`;this.hexa(g,.58);g.fill()}}},
 acha(x,y){let m=null,b=1e9;const px=this.cur.R*this.cur.Z/this.S;for(const c of this.cel){if(!c.o||c.al<.5)continue;const v=Math.hypot(c.o.x-x,c.o.y-y);if(v<b){b=v;m=c}}return b<px*.56?m:null}
};

const CO={p:null,sel:null,q:'',g:null,aba:'f',ab:0,fav:new Set,vim:null,foi:[]};
const Compendio={
 get e(){return CO.sel&&TUDO.find(e=>e.id==CO.sel)},
 l(){let l=CO.p=='salvos'?TUDO.filter(e=>CO.fav.has(e.id)):CO.p&&!CO.q?TUDO.filter(e=>e.p==CO.p):CO.p?TUDO.filter(e=>e.p==CO.p):TUDO;if(CO.g)l=l.filter(e=>grupoDe(e.p,e.x)==CO.g);return achaTudo(CO.q,l)},
 get indice(){return!CO.p&&!CO.q},
 cena(w,h){Olho.plateia({olhos:[],passo:()=>false});const cv=$('.co canvas');if(cv){if(Facetas.cv!=cv)Facetas.liga(cv);else Facetas.tam();this.mira(!Facetas.cur)}},
 mira(seco){const w=innerWidth,h=innerHeight,L=largo(),e=this.e,F=Facetas;let a;
  if(e){const c=F.por.get(e.id);a=L?{cx:400+(w-400)*.5,cy:h*.565,Z:1,R:Math.max((w-400)*1.08,h*1.17)*F.S,ox:c.x,oy:c.y}:{cx:w*.5,cy:112+Math.max(h*1.22,w*1.5)*.402,Z:1,R:Math.max(h*1.22,w*1.5)*F.S,ox:c.x,oy:c.y}}
  else{const R=L?Math.min(h*.58,w*.37):CO.p||CO.q?Math.min(w*.53,h*.27):Math.min(w*.5,h*.232),ps=CO.p&&F.meio[CO.p]?F.meio[CO.p]:[0,0];a=L?{cx:w*.685,cy:h*.545,R,Z:CO.p?1.45:1,ox:ps[0],oy:ps[1]}:{cx:w*.5,cy:CO.p||CO.q?150:h*.232+34,R,Z:CO.p?1.3:CO.q?.9:1,ox:ps[0],oy:ps[1]}}
  a.Z*=a.R;a.R=1;F.sel=CO.sel;F.pag=!!e;F.vai(a,seco)},
 html(){return`<section class="t co" aria-label="Compêndio"><canvas aria-hidden="true"></canvas><p class="rot disp" aria-hidden="true"></p><div class="col"></div><article class="pg" aria-live="polite" hidden></article></section>`},
 liga(){this.col();this.pagina();this.filtra();const s=$('.co'),cv=$('canvas',s);
  s.addEventListener('input',e=>{if(e.target.id!='kq2')return;CO.q=e.target.value;CO.g=null;if(CO.sel){CO.sel=null;this.pagina()}this.lista(1);this.filtra();this.mira();s.classList.toggle('busca',!!CO.q)});
  cv.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;this.passa(e.clientX,e.clientY)});cv.addEventListener('pointerleave',()=>this.passa(-1e4,-1e4));cv.addEventListener('click',e=>{const c=Facetas.acha(e.clientX,e.clientY);if(c)this.abre(c.e.id)});
  for(const t of['pointerover','focusin'])s.addEventListener(t,e=>{const b=e.target.closest?.('.col [data-e],.col [data-pt]');this.aponta(b)});$('.col',s).addEventListener('pointerleave',()=>this.aponta());
  if(largo()&&matchMedia('(hover:hover)').matches&&!CO.sel)$('#kq2').focus({preventScroll:true})},
 sai(){Facetas.desliga();Facetas.cur=null;Olho.plateia(null);Olho.cores(PELE0)},
 passa(x,y){const F=Facetas;F.mx=x;F.my=y;const c=F.acha(x,y),r=$('.co .rot');F.cv.style.cursor=c?'pointer':'';if(c&&!CO.sel){r.textContent=c.e.n;r.style.transform=`translate(${Math.min(innerWidth-r.offsetWidth-16,Math.max(8,c.o.x-r.offsetWidth/2))}px,${c.o.y-Math.min(120,F.cur.Z/F.S*.62)-34}px)`;r.classList.add('ve')}else r.classList.remove('ve');F.acorda()},
 /* apontar no nome acende a faceta dele */
 aponta(b){const F=Facetas,D=b?.dataset;if(CO.sel)return;if(D?.pt&&this.indice){for(const c of F.cel)c.al=D.pt=='salvos'?+CO.fav.has(c.e.id):+(c.e.p==D.pt);F.acorda();this.ap=1}else if(D?.e){const c=F.por.get(D.e);if(c?.o){F.mx=c.o.x;F.my=c.o.y;F.acorda()}}else if(this.ap){this.ap=0;this.filtra()}},
 filtra(){const s=this.indice?null:new Set(this.l().map(e=>e.id));for(const c of Facetas.cel)c.al=!s||s.has(c.e.id)||c.e.id==CO.sel?1:0;Facetas.acorda()},
 campo(ph){return`<label class="campo"><span class="so-leitor">${ph}</span><input id="kq2" type="search" placeholder="${ph}" autocomplete="off" spellcheck="false" value="${limpo(CO.q)}"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label>`},
 col(){const e=$('.co .col'),s=$('.co');s.classList.toggle('indice',!CO.p);s.classList.toggle('busca',!!CO.q);
  e.innerHTML=CO.p?`<button class="lk" data-idx>Compêndio</button><h1 class="disp">${CO.p=='salvos'?'Salvos':PARTE[CO.p][1]}</h1>${this.campo('Procurar aqui')}<div class="gs"></div><div class="rl2"><ul></ul></div>`
  :`<h1 class="so-leitor">Compêndio</h1>${this.campo('O que você procura?')}<ul class="pts">${[...CAPIT,['salvos','Salvos',,['#fff4f3']]].map(([p,n,,c])=>`<li style="--c:${c[0]}"><button data-pt="${p}"><b class="disp">${n}</b><span>${p=='salvos'?CO.fav.size||'':TUDO.filter(x=>x.p==p).length}</span></button></li>`).join('')}</ul><div class="rl2"><ul></ul></div>`;this.lista(1)},
 lista(topo){const l=this.l(),u=$('.co .rl2 ul'),gs=$('.co .gs');if(gs){const g=[...new Set(TUDO.filter(e=>e.p==CO.p).map(e=>grupoDe(e.p,e.x)))].filter(Boolean);gs.innerHTML=g.length>1&&!CO.q?g.map(x=>`<button data-gr="${x}" aria-pressed="${CO.g==x}">${x}</button>`).join(''):''}
  if(this.indice){u.innerHTML='';return}
  let ug='';u.innerHTML=l.length?l.slice(0,CO.p?400:60).map(e=>{const g=CO.p&&!CO.q&&!CO.g?grupoDe(e.p,e.x):null,h=g&&g!=ug?`<li class="gp">${ug=g}</li>`:'';return h+`<li><button data-e="${e.id}" aria-current="${e.id==CO.sel}" style="--c:${PARTE[e.p][3][0]}"><b class="disp">${e.n}</b><span>${CO.p&&CO.p!='salvos'?lado1(e.p,e.x):PARTE[e.p][1].replace(/s$/,'').replace(/Invocaçõe/,'Invocação')}</span></button></li>`}).join(''):`<li class="nada"><p class="disp">${CO.p=='salvos'&&!CO.q?'Nada salvo ainda.':'Não achei.'}</p><p>${CO.p=='salvos'&&!CO.q?'Abra qualquer coisa e toque em Salvar.':'Tente o nome em inglês ou uma palavra só.'}</p></li>`;if(topo)$('.co .rl2').scrollTop=0},
 parte(p){CO.p=p;CO.g=null;CO.q='';CO.sel=null;CO.foi=[];this.ap=0;this.col();this.pagina();this.filtra();this.mira();if(largo())$('#kq2').focus({preventScroll:true});else $('.co h1')?.scrollIntoView?.({block:'nearest'});diz(p?`${p=='salvos'?'Salvos':PARTE[p][1]}. ${this.l().length} na lista.`:'Compêndio.')},
 abre(id,volta){const e=TUDO.find(x=>x.id==id);if(!e)return;if(CO.sel&&!volta&&CO.sel!=id)CO.foi.push(CO.sel);const p0=CO.p;if(CO.p&&CO.p!='salvos'&&e.p!=CO.p){CO.p=e.p;CO.g=null;CO.q=''}CO.sel=id;CO.aba='f';CO.ab=0;$('.co .rot').classList.remove('ve');if(p0!=CO.p)this.col();$$('.co .col [data-e]').forEach(b=>b.setAttribute('aria-current',b.dataset.e==id));$('.co .col [aria-current=true]')?.scrollIntoView({block:'nearest'});this.pagina();this.filtra();this.mira();diz(e.n)},
 fecha(){const s=CO.sel;CO.sel=null;CO.foi=[];this.pagina();this.filtra();this.mira();const b=$(`.co .col [data-e="${s}"]`)||$('#kq2');$$('.co .col [data-e]').forEach(b=>b.setAttribute('aria-current',false));b?.focus({preventScroll:largo()})},
 pagina(){const e=this.e,a=$('.co .pg'),s=$('.co');s.classList.toggle('lendo',!!e);a.hidden=!e;if(!e){a.innerHTML='';return}const P=PARTE[e.p];a.style.setProperty('--c',P[3][0]);const r=this['ler_'+e.p](e.x),ab=r.abas,k=ab&&ab.some(x=>x[0]==CO.aba)?CO.aba:ab?.[0][0];
  a.innerHTML=`<p class="kk">${r.k}</p><h2 class="disp" style="--n:${e.n.length>24?.62:e.n.length>15?.78:1}">${e.n}</h2>${r.tag?`<p class="tg">${r.tag}</p>`:''}${r.f?.length?`<dl>${r.f.filter(x=>x[1]).map(([t,d])=>`<div class="${String(d).length<9?'gd':''}"><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`:''}
  ${ab?`<nav aria-label="Partes">${ab.map(([i,n])=>`<button data-ab="${i}" aria-pressed="${i==k}">${n}</button>`).join('')}</nav>`:''}<div class="tx">${ab?ab.find(x=>x[0]==k)[2]():r.t||''}</div><p class="pe2">${CO.foi.length?'<button class="lk" data-antes>Voltar</button>':''}<button class="lk" data-salva>${CO.fav.has(e.id)?'Tirar dos salvos':'Salvar'}</button>${e.p=='magias'?'<button class="lk" data-magia>Rolar na tela de magias</button>':''}<button class="lk" data-fecha2>Fechar</button></p>`;a.scrollTop=0},
 /* uma por vez: tocar no nome abre o texto */
 passos(f,nv){return`<ol class="fs">${f.map(([l,n,en,tx],i)=>`<li>${nv?`<span class="nv">${i&&f[i-1][0]==l?'':l}</span>`:''}<div><button data-f="${i}" aria-expanded="${CO.ab==i}"><b class="disp">${n}</b></button>${CO.ab==i?rico(tx):''}</div></li>`).join('')}</ol>`},
 ler_magias(m){return{k:`${m.esc}, ${circ(m.c)}. ${m.cl.join(', ')}`,f:[['Tempo',m.t.split(',')[0]],['Alcance',m.a],['Dura',m.d.replace(/^Concentração, até /,'até ')],['Pede',m.comp]],t:`${/^Concentra/.test(m.d)?'<p class="av">Exige concentração.</p>':''}${m.fx.map(rico).join('')}${m.up?`<p><b>${m.c?'Em círculo maior':'Conforme você sobe de nível'}:</b> ${m.up}</p>`:''}`}},
 ler_classes(c){const g=n=>(c.tr.find(t=>t[0]==n)||[])[1],s=REGRAS.subclasses.filter(x=>x.cl==c.n);return{k:'Classe. Em inglês, '+c.en,f:[['Dado de Vida',g('Dado de Vida').split(' ')[0]],['Atributo principal',g('Atributo primário')],['Salvaguardas',g('Salvaguardas')]],abas:[['f','Características',()=>this.passos(c.f,1)],['i','Para começar',()=>`<dl class="ini">${c.tr.slice(3).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`],['t','Tabela',()=>`<div class="rolat" tabindex="0" role="region" aria-label="Tabela de níveis"><table><thead><tr><th>Nível</th><th>O que ganha</th>${c.cols.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${c.prog.map((r,i)=>`<tr><th>${i+1}</th>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`],['s','Subclasse',()=>s.map(x=>`<button class="gb" data-e="${LIGA.get(x.n)}"><b class="disp">${x.n}</b><span>${x.tag}</span></button>`).join('')]]}},
 ler_subclasses(x){return{k:`Subclasse de <button class="lg" data-e="${LIGA.get(x.cl)}">${x.cl}</button>`,tag:x.tag,t:this.passos(x.f,1)+(x.mg?`<h3 class="disp">Magias que vêm junto</h3><dl class="ini">${x.mg.map(([n,t])=>`<div><dt>Nível ${n}</dt><dd>${nomes(t)}</dd></div>`).join('')}</dl>`:'')}},
 ler_especies(x){return{k:'Espécie. Em inglês, '+x.en,tag:x.tag,f:[['Anda',x.des],['Vê no escuro',x.vis?x.vis+' m':'não'],['Tamanho',x.tam]],t:this.passos(x.f)}},
 ler_antecedentes(x){return{k:'Antecedente. Em inglês, '+x.en,tag:x.tx,f:[['Talento',nomes(x.tal)+(x.lista?` (${x.lista})`:'')],['Perícias',x.per]],t:`<dl class="ini"><div><dt>Atributos</dt><dd>${x.at.map(a=>ATN[a]||a).join(', ')}. Some +2 em um e +1 em outro, ou +1 nos três.</dd></div><div><dt>Ferramenta</dt><dd>${x.fer}</dd></div><div><dt>Começa com</dt><dd>${x.kit}. Ou 50 PO.</dd></div></dl>`}},
 ler_talentos(x){return{k:`Talento, ${CATT[x.cat].toLowerCase()}. Em inglês, ${x.en}`,f:[['Pede',x.pre],['Aumenta',(x.at||[]).length>5?'um atributo':(x.at||[]).map(a=>ATN[a]||a).join(' ou ')]],t:(x.b||[]).map(([n,t])=>`${n?`<h3 class="disp">${n}</h3>`:''}${rico(t)}`).join('')}},
 ler_equipamento(x){const ps=(x.p||'').split(/, (?![^(]*\))/).filter(Boolean);return{k:`${x.gr=='armas'?'Arma, '+x.g.toLowerCase():x.gr=='armaduras'?(x.cat=='Escudo'?'Escudo':'Armadura '+x.cat.toLowerCase()):GRE[x.gr].replace(/s$/,'').replace('Itens de aventura','Item de aventura')}. Em inglês, ${x.en}`,f:[['Dano',x.d],['CA',x.ca],['Custa',x.po],['Pesa',x.kg=='—'?'':x.kg],['Pede',x.fo?'Força '+x.fo:''],['Atributo',x.atr]],
  t:`${x.m&&MAEST[x.m]?`<h3 class="disp">Maestria: ${x.m}</h3><p>${MAEST[x.m][1]}</p>`:''}${ps.map(p=>{const n=p.replace(/ \(.*/,'');return PROPR[n]?`<h3 class="disp">${p}</h3><p>${PROPR[n][1]}</p>`:`<h3 class="disp">${p}</h3>`}).join('')}${x.fu?'<p class="av">Atrapalha a Furtividade.</p>':''}${x.tx?rico(x.tx):''}${x.uso?`<h3 class="disp">Serve para</h3><p>${x.uso}</p>`:''}${x.fab?`<h3 class="disp">Fabrica</h3><p>${nomes(x.fab)}</p>`:''}`}},
 ler_invocacoes(x){return{k:'Invocação de Bruxo. Em inglês, '+x.en,f:[['Nível',String(x.nv)],['Pede',x.pre]],t:rico(x.tx)}},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.pt)this.parte(D.pt);else if('idx' in D)this.parte(null);else if(D.gr){CO.g=CO.g==D.gr?null:D.gr;this.lista(1);this.filtra();$(`.co [data-gr="${D.gr}"]`)?.focus()}
  else if(D.e){const ja=CO.sel;this.abre(D.e);if(!largo()||b.closest('.pg'))$('.co .pg').focus?.()}
  else if(D.ab){CO.aba=D.ab;CO.ab=0;this.pagina();$(`.co [data-ab=${D.ab}]`).focus({preventScroll:true})}
  else if(D.f){const t=$('.co .pg').scrollTop;CO.ab=CO.ab==+D.f?-1:+D.f;this.pagina();$('.co .pg').scrollTop=t;const x=$(`.co .pg [data-f="${D.f}"]`);x.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})}
  else if('salva' in D){CO.fav.has(CO.sel)?CO.fav.delete(CO.sel):CO.fav.add(CO.sel);b.textContent=CO.fav.has(CO.sel)?'Tirar dos salvos':'Salvar';diz(CO.fav.has(CO.sel)?'Salvo.':'Tirado.');if(CO.p=='salvos')this.lista()}
  else if('antes' in D)this.abre(CO.foi.pop(),1);else if('fecha2' in D)this.fecha();else if('magia' in D){M.sel=this.e.x.id;M.q='';M.c=M.e=null;vai('magias');if(!largo())Magias.abre(M.sel)}},
 tecla(e){const k=e.key,cp=e.target.id=='kq2';if(k=='Escape'){if(CO.sel)this.fecha();else if(CO.q){CO.q='';this.col();this.filtra();this.mira();$('#kq2').focus()}else if(CO.p)this.parte(null);return true}
  if(k=='Enter'&&cp){const e=this.l()[0];if(e&&!this.indice)this.abre(e.id);return true}
  if(k=='ArrowDown'||k=='ArrowUp'){if(e.target.closest?.('.rolat'))return;const v=k=='ArrowDown'?1:-1;if(CO.sel){const l=this.l(),i=l.findIndex(x=>x.id==CO.sel),n=l[Math.max(0,Math.min(l.length-1,i+v))];if(n&&n.id!=CO.sel){CO.foi=[];this.abre(n.id,1)}return true}
   const l=$$('.co .col '+(this.indice?'[data-pt]':'[data-e]')),i=l.indexOf(document.activeElement),n=l[i+v];if(n)n.focus();else if(i==0)$('#kq2').focus();return true}}
};
