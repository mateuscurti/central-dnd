/* Mapa da campanha: visto por dentro da pupila. Peças, zoom, régua, sinal, grade e o que cada um pode mexer são do site
   (MV, mpSolta, mpToks, clicaMapa). Aqui trocamos o desenho e somamos a sombra: paredes e portas em campos novos
   do documento do mapa (som, par, por, vr), gravados pela mesma grava() que já guarda a grade. */
import{C,$,$$,Olho,esc,largo,olhoF,olhinho,CINZA,PELE0,CORES0,coresIris,diz}from'../base.js';
import{irisC}from'./campanhas.js';
import{rostoCr}from'./mestre.js';
import{perto,fazPorta,cruza,visao,dentro,nova,cava,folha}from'../planta.js';
const molde=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content},P=e=>e?e.outerHTML:'',TI='#19061f',CL='#f3e6f1',RV='#a31f1c';
/* só desta tela */
export const MP={prep:0,fer:'sala',risco:null,ant:[],mesa:0,zero:null,zv:null,zf:null};
const plano=l=>l.flatMap(s=>s.map(v=>Math.round(v*1e4)/1e4)),parte=(l,n)=>{const r=[];for(let i=0;i+n<=(l||[]).length;i+=n)r.push(l.slice(i,i+n).map(Number));return r};
/* paredes ficam guardadas em milésimos da largura da imagem: acertar a grade depois não tira nada do lugar */
const le=x=>{const k=(+x.cols||20)/1000;return{par:parte(x.par,4).map(s=>s.map(v=>v*k)),por:parte(x.por,5).map(s=>[...s.slice(0,4).map(v=>v*k),s[4]])}};
const escreve=(x,cols,par,por)=>{const k=1000/cols;return{par:plano(par.map(s=>s.map(v=>v*k))),por:plano(por.map(s=>[...s.slice(0,4).map(v=>v*k),s[4]]))}};
const ALC=[4,6,9,12,18,24];

export const Mapa={fixa:1,
 get c(){return C.S.camp},get x(){return C.mpVendo(this.c)},get mm(){return C.mpManda(this.c)},
 /* o mestre vê tudo, mas sabe o que está no escuro; quem joga (ou o mestre olhando "como a mesa") só vê o que o grupo enxerga */
 get cego(){const x=this.x;return!!(x&&x.som&&(!this.mm||MP.mesa)&&!MP.prep)},
 entra(){Object.assign(MP,{prep:0,risco:null,ant:[],mesa:0,zero:null});this.cam=this.abre=1;this.ch='';this.chM=''},
 /* a barra de ações de quem está na luta continua aqui embaixo */
 get bar(){const b=C.CB[this.c];return!this.mm&&!!(b&&b.on&&(b.ord||[]).some(e=>e.fid&&C.FS[e.fid]))},
 aberto(){return!!(MP.prep||MP.zero||C.MV&&C.MV.c==this.c&&C.MV.dr||!this.x&&this.mm)},
 lugar(w,h){const L=largo(),ab=this.aberto(),pw=ab?Math.min(440,w*.36):0,mt=L?70:58,tb=this.bar?46:0,mb=(L?124:ab?h*.56:196)+(ab&&!L?0:tb),mx=L?44:8,cw=w-(L?pw:0);return{L,pw,cx:cw/2+(ab&&L?6:0),cy:mt+(h-mt-mb)/2,a:cw/2-mx,b:(h-mt-mb)/2,R:Math.max(1100,w*.86)}},
 raio(t){const o=this.o,n=3.4;return(Math.abs(Math.cos(t)/o.a)**n+Math.abs(Math.sin(t)/o.b)**n)**(-1/n)},
 cena(w,h){const o=this.o=this.lugar(w,h);Olho.pele(0);Olho.materia(0);Olho.aneis([]);Olho.plateia(null);Olho.cores({...PELE0,...CORES0,...coresIris(irisC(this.c))});Olho.camera({cx:o.cx,cy:o.cy,s:o.R/.6,tilt:0,w:6,r:.6},this.cam?{}:{seco:true});this.cam=0;Olho.vai({hu:3,hl:3,calmo:.35,brilho:0,sangue:0,gx:0,gy:0,ps:1});Olho.pupila(Array.from({length:128},(_,i)=>this.raio(i/128*Math.PI*2)/o.R));Olho.quieta($$('#topo .marca,#topo nav button,#topo .lupa,#nv-camp,.mp .rod,.mp .ferr button'))},

 /* ================= HTML ================= */
 html(l){let h=l();const c=this.c,x=this.x,mm=this.mm;if(x&&C.MV&&!C.MV.fs){C.MV.fs=true;h=l()}const o=molde(h),s=this.o=this.lugar(innerWidth,innerHeight);document.body.style.setProperty('--cam',irisC(c)[0]);document.body.style.setProperty('--mpw',s.pw+'px');document.body.style.setProperty('--tb',this.bar?'46px':'0px');
  if(MP.zero)return this.htZero(s);
  if(!x)return`<section class="t mp semm" style="${this.est(s)}"><div class="nada"><h1 class="disp">${C.NV!='ok'?'Abrindo o mapa':'Nada à vista'}</h1><p>${C.NV!='ok'?'':mm?'Ponha uma imagem ou desenhe um do zero.':'O mestre ainda não mostrou nenhum mapa.'}</p></div>${mm?`<aside class="pn"><div class="corpo ve" data-rola="pn">${this.zeroB()}${this.mapas(o)}</div></aside>`:''}</section>`;
  const I=C.mpIni(c),dr=MP.prep?'prep':C.MV.dr,db=$('.mpdrb',o),vz=$('.mpvz',o),px=$('.mpft [data-m=prox]',o),so=$('.mpft .aviso',o),tabs=$$('.mpdk button',o),msg=$('.mpfmsg',o);
  if(this.cego&&!mm)for(const b of db?$$('[data-m=mpachaE]',db):[]){const e=I&&I.l.find(e=>e.k==b.dataset.a),t=e&&C.mpTkE(c,x,e);if(t&&!this.visto(t,x)){b.removeAttribute('data-m');const m=$('small',b);if(m)m.textContent='fora da vista'}}
  const vt=I&&I.vez&&I.l.find(e=>e.k==I.vez),vtk=vt&&C.mpTkE(c,x,vt),vn=vz?$('b',vz).textContent:'';
  return`<section class="t mp mpfs${dr?' ab dr-'+dr:''}" aria-label="Mapa" style="${this.est(s)}"><div id="mapa-box" class="mpbox"></div>
  <div class="rod">${I?`<p><b class="disp">${I.rod?'Rodada '+I.rod:'Combate'}</b>${vt?`<button class="lk" data-m="${vtk&&this.cego&&!mm&&!this.visto(vtk,x)?'':'mpachaE'}" data-a="${esc(vt.k)}">vez de ${esc(vn)}</button>`:''}</p>${px?`<button class="amendoa" data-m="prox" data-a="${c}">${I.rod?'Próximo':'Começar'}</button>`:''}`:`<p><b class="disp">${esc(x.n||'Mapa')}</b><span>${this.dica(x)}</span></p>`}${so?'<button class="lk so" data-m="mpon" data-a="'+x.id+',1">Mostrar para a mesa</button>':''}</div>
  <div class="abas" role="group" aria-label="Painéis do mapa">${tabs.map(b=>`<button id="mt-${b.dataset.a}" data-m="mpdr" data-a="${b.dataset.a}" aria-pressed="${dr==b.dataset.a}">${b.innerHTML.replace('Meu token','Minha peça').replace(/^Token/,'Peça')}</button>`).join('')}${mm?`<button id="mt-prep" data-prep aria-pressed="${!!MP.prep}">Preparar</button>`:''}</div>
  <div class="ferr" role="group" aria-label="Ferramentas do mapa"><button data-m="mpzoom" data-a="1" aria-label="Aproximar"><span>Mais </span>perto</button><button data-m="mpzoom" data-a="-1" aria-label="Afastar"><span>Mais </span>longe</button><button data-m="mpcentro">Tudo</button><button data-m="mpregua" aria-pressed="${!!C.MV.regua}">Medir</button>${mm&&x.som&&!MP.prep?`<button data-mesa aria-pressed="${!!MP.mesa}">Ver como a mesa</button>`:''}<button data-cheia>Tela cheia</button></div>
  ${msg?`<p class="msg" role="status">${msg.innerHTML}</p>`:''}
  ${MP.prep?`<aside class="pn" aria-label="Preparar o mapa">${this.htPrep(x)}</aside>`:dr?`<aside class="pn" aria-label="${esc($('.mpdr',o)?.getAttribute('aria-label')||'Painel')}"><button class="lk fechap" data-m="mpdr" data-a="">Fechar</button><div class="corpo ve" data-rola="pn">${dr=='mesa'?`<h2 class="disp">Mapas</h2>${this.zeroB()}${this.mapas(o)}`:(dr=='tok'?this.som1(x):'')+db.innerHTML}</div></aside>`:''}</section>`},
 est(s){return`--l:${s.cx-s.a}px;--tp:${s.cy-s.b}px;--w:${s.a*2}px;--h:${s.b*2}px;--pw:${s.pw}px`},
 dica(x){return C.MV.regua?'Arraste para medir':this.mm?'Arraste as peças. Segure o dedo para apontar':'Arraste a sua peça. Segure o dedo para apontar'},
 som1(){return''},
 zeroB(){return'<p class="bar"><button class="btn hot" data-zero>Desenhar um mapa do zero</button></p>'},
 /* painel do mestre do site, sem a parte da grade, que mora em Preparar */
 mapas(o){const b=$('.mpdrb',o)||o;$('[data-it=mpgr]',b)?.remove();if(b==o){let h=$$('h3',o).find(h=>h.textContent=='Mapas da campanha'),r='';for(h=h&&h.nextElementSibling;h;h=h.nextElementSibling)r+=P(h);return r}$$('h3',b).forEach(h=>{if(h.textContent=='Mapas da campanha')h.textContent='Os que você já tem'});return b.innerHTML},
 grade(x){const g=(a,t,n)=>`<button data-m="mpgrade" data-a="${a}" aria-label="${n}">${t}</button>`;return`<section><h2 class="disp">1. Grade</h2><div class="lin"><span>${+x.cols||20} quadrados de largura</span>${g('cols,-5','−5','Cinco a menos')}${g('cols,-1','−','Um a menos')}${g('cols,1','+','Um a mais')}${g('cols,5','+5','Cinco a mais')}</div><div class="lin"><span>Empurrar</span>${[['ox,-1','←','esquerda'],['ox,1','→','direita'],['oy,-1','↑','cima'],['oy,1','↓','baixo']].map(([v,t,n])=>g(v,t,'Empurrar a grade para '+n)).join('')}</div><button class="lk" data-m="mpgrade" data-a="gr,0">${x.gr===false?'Mostrar a grade':'Esconder a grade'}</button></section>`},
 fers(z){return`<div class="fers" role="group" aria-label="O que riscar">${[['sala','Sala'],['parede','Parede'],['porta','Porta'],['apaga','Apagar'],['move','Mover']].map(([k,n])=>`<button id="fe-${k}" data-fer="${k}" aria-pressed="${MP.fer==k}">${n}</button>`).join('')}</div><p class="dic" role="status">${z&&this.cavas[MP.fer]||this.dicas[MP.fer]}</p>`},
 cavas:{sala:'Arraste de um canto ao outro e a sala abre na pedra. Uma encostada na outra vira passagem.',parede:'Arraste uma linha para dividir uma sala.',apaga:'Toque na sala, na parede ou na porta que sobrou.'},
 dicas:{sala:'Arraste de um canto ao outro. As quatro paredes já tapam a visão.',parede:'Arraste uma linha. Quem está atrás dela não aparece.',porta:'Toque numa parede. Depois, tocar na porta abre e fecha.',apaga:'Toque na parede que sobrou.',move:'Arraste o mapa. A roda do mouse aproxima.'},
 htPrep(x){const a=x.vr||12;return`<div class="pr" data-rola="pn">${this.grade(x)}<section><h2 class="disp">2. Sombra</h2><p class="lin"><button class="lk" data-som>${x.som?'Desligar a sombra':'Ligar a sombra'}</button></p>${x.som?`<div class="lin"><span>Enxergam até ${String(a*1.5).replace('.',',')} m</span><button data-vr="-1" aria-label="Enxergam menos"${a<=ALC[0]?' disabled':''}>−</button><button data-vr="1" aria-label="Enxergam mais"${a>=ALC.at(-1)?' disabled':''}>+</button></div>`:'<p class="dic">Ligada, cada jogador só vê o que o grupo enxerga. Criatura fora da vista some.</p>'}</section><section><h2 class="disp">3. Paredes</h2>${this.fers()}<p class="bar"><button class="lk" data-solta${MP.ant.length?'':' disabled'}>Desfazer</button>${(x.par||[]).length||(x.por||[]).length?'<button class="lk" data-zera>Limpar tudo</button>':''}</p></section><button class="amendoa" data-prep>Pronto</button></div>`},
 htZero(s){const Z=MP.zero;return`<section class="t mp ab dr-prep" aria-label="Desenhar um mapa" style="${this.est(s)}"><div class="mpbox zbox"><canvas class="zc" aria-label="Mapa em desenho"></canvas></div><aside class="pn"><div class="pr" data-rola="pn"><section><h2 class="disp">1. Nome</h2><input id="zn" maxlength="60" autocomplete="off" spellcheck="false" placeholder="Porão da taverna" value="${esc(Z.nome)}"></section><section><h2 class="disp">2. Tamanho</h2><div class="lin"><span>${Z.COL} por ${Z.LIN} quadrados</span><button data-zc="-2" aria-label="Menor"${Z.COL<=12?' disabled':''}>−</button><button data-zc="2" aria-label="Maior"${Z.COL>=50?' disabled':''}>+</button></div></section><section><h2 class="disp">3. Salas</h2>${this.fers(1)}<p class="bar"><button class="lk" data-solta${MP.ant.length?'':' disabled'}>Desfazer</button></p></section><button class="amendoa" data-zpronto${Z.indo?' disabled':''}>${Z.indo?'Guardando':'Guardar mapa'}<small>com a sombra já pronta</small></button><button class="lk" data-zfora>Largar o desenho</button>${C.V.mpmsg?`<p class="dic" role="status">${esc(C.V.mpmsg)}</p>`:''}</div></aside></section>`},

 /* ================= sombra ================= */
 grupo(x){return C.mpToks(this.c,x.id).filter(t=>t.f)},
 casa(t,x){const cs=C.mpCel(x),r=(+t.t||1)/2;return[(+x.ox||0)/10+(+t.x||0)+r,(+x.oy||0)/10+(+t.y||0)+r]},
 calc(x){if(!x.som)return;const g=this.grupo(x),R=x.vr||12,ch=JSON.stringify([x.id,x.par,x.por,R,x.cols,x.ox,x.oy,g.map(t=>[t.x,t.y,t.t])]);if(ch==this.ch)return;const mapa=JSON.stringify([x.id,x.par,x.por,R,x.cols,x.ox,x.oy]);this.ch=ch;const{par,por}=le(x);this.par=par;this.por=por;this.seg=[...par,...por.filter(p=>!p[4])];const k='central-visto:'+x.id;
  if(!this.pos||this.posK!=k){this.posK=k;try{this.pos=new Set(JSON.parse(localStorage.getItem(k)||'[]'))}catch{this.pos=new Set}}
  this.vis=g.map(t=>visao(this.seg,...this.casa(t,x),R));const cols=+x.cols||20,q=Math.min(24,1600/cols),W=Math.ceil(cols*q),H=Math.ceil(W*x.h/x.w);let novo=0;
  if(!this.mem||this.mapaK!=mapa){this.mapaK=mapa;this.mem=document.createElement('canvas');this.mem.width=W;this.mem.height=H;this.mq=q;for(const p of[...this.pos].slice(-160))this.pinta1(visao(this.seg,...p.split(',').map(Number),R));novo=1}
  this.vis.forEach(v=>this.pinta1(v));const n0=this.pos.size;g.forEach(t=>this.pos.add(this.casa(t,x).join()));if(this.pos.size!=n0)try{localStorage.setItem(k,JSON.stringify([...this.pos].slice(-160)))}catch{}
  this.lemK=''},
 pinta1(v){const m=this.mem.getContext('2d'),q=this.mq;m.fillStyle='#fff';m.beginPath();v.forEach(([a,b],i)=>i?m.lineTo(a*q,b*q):m.moveTo(a*q,b*q));m.fill()},
 /* a mesma imagem tingida, para o que já foi visto e para o escuro do mestre */
 tinge(im,x){if(this.escK==im)return this.esc;const f=Math.min(1,1600/im.width),e=document.createElement('canvas');e.width=im.width*f;e.height=im.height*f;const d=e.getContext('2d');d.drawImage(im,0,0,e.width,e.height);d.globalCompositeOperation='saturation';d.fillStyle='#777';d.fillRect(0,0,e.width,e.height);d.globalCompositeOperation='multiply';d.fillStyle='#5a2f74';d.fillRect(0,0,e.width,e.height);d.globalCompositeOperation='source-over';d.fillStyle='#19061f66';d.fillRect(0,0,e.width,e.height);this.escK=im;this.lemK='';return this.esc=e},
 visto(t,x){if(!x.som)return true;this.calc(x);const[a,b]=this.casa(t,x);return(this.vis||[]).some(v=>dentro(v,a,b))},
 aparece(t,x){return!this.cego||t.f||this.visto(t,x)},

 /* ================= desenho: entra no lugar do mpDesenha enquanto esta tela está aberta ================= */
 /* no celular o mapa inteiro fica pequeno demais: abre já em cima do grupo. "Tudo" mostra o resto */
 chega(V,x,cs){this.abre=0;if(largo())return;const g=this.grupo({id:V.m}).filter(t=>this.mm||t.dono==C.EU.id),q=g.length?g:this.grupo({id:V.m});if(!q.length||!V.W)return;const m=q.map(t=>{const p=C.mpPos(t,x),r=(+t.t||1)*cs/2;return[p.x+r,p.y+r]}),k=i=>m.reduce((a,p)=>a+p[i],0)/m.length;V.s=Math.max(V.s,V.W/(cs*11));V.tx=V.W/2-k(0)*V.s;V.ty=V.H/2-k(1)*V.s;V.fit=true},
 recorta(g,W,H){const o=this.o;g.beginPath();for(let i=0;i<=120;i++){const t=i/120*6.2832,r=this.raio(t)-2;g.lineTo(W/2+Math.cos(t)*r,H/2+Math.sin(t)*r)}g.clip()},
 desenha(){const V=C.MV,cv=V&&V.cv;if(!cv||!cv.isConnected)return;const c=V.c,x=V.m&&C.MPS[c]&&C.MPS[c][V.m],g=cv.getContext('2d'),d=V.d||1;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(!x)return;const X={id:V.m,...x},cs=C.mpCel(x),ox=(+x.ox||0)*cs/10,oy=(+x.oy||0)*cs/10,im=C.mpImg(c,V.m);
  if(im&&this.abre)this.chega(V,x,cs);const s=V.s||1;g.save();g.setTransform(d,0,0,d,0,0);this.recorta(g,V.W,V.H);g.setTransform(d*s,0,0,d*s,d*V.tx,d*V.ty);g.imageSmoothingQuality='high';
  if(!im){g.setTransform(d,0,0,d,0,0);g.fillStyle='#f3e6f1';g.font='28px Rakkas';g.textAlign='center';g.fillText('Abrindo o mapa',V.W/2,V.H/2);g.restore();return}
  const poli=v=>{g.beginPath();v.forEach(([a,b],i)=>i?g.lineTo(a*cs,b*cs):g.moveTo(a*cs,b*cs));g.closePath()},som=x.som&&!MP.prep;
  if(som){this.calc(X);const esc=this.tinge(im,x);if(this.cego){if(this.lemK!=this.ch){this.lemK=this.ch;const l=this.lem||=document.createElement('canvas');l.width=esc.width;l.height=esc.height;const k=l.getContext('2d');k.drawImage(this.mem,0,0,l.width,l.height);k.globalCompositeOperation='source-in';k.drawImage(esc,0,0)}g.drawImage(this.lem,0,0,x.w,x.h)}else{g.drawImage(im,0,0,x.w,x.h);g.globalAlpha=.72;g.drawImage(esc,0,0,x.w,x.h);g.globalAlpha=1}
   for(const v of this.vis){g.save();poli(v);g.clip();g.drawImage(im,0,0,x.w,x.h);g.restore()}}
  else g.drawImage(im,0,0,x.w,x.h);
  /* grade */
  if(x.gr!==false||MP.prep){const linha=()=>{g.strokeStyle=MP.prep?'#19061f8c':'#19061f59';g.lineWidth=(MP.prep?1.4:1)/s;g.beginPath();for(let a=ox%cs;a<=x.w;a+=cs){g.moveTo(a,0);g.lineTo(a,x.h)}for(let b=oy%cs;b<=x.h;b+=cs){g.moveTo(0,b);g.lineTo(x.w,b)}g.stroke()};if(this.cego)for(const v of this.vis){g.save();poli(v);g.clip();linha();g.restore()}else linha()}
  /* onde a luz acaba: anéis de buril */
  if(som){const R=X.vr||12,luz=this.grupo(X).map(t=>this.casa(t,X));g.save();g.beginPath();for(const v of this.vis){v.forEach(([a,b],i)=>i?g.lineTo(a*cs,b*cs):g.moveTo(a*cs,b*cs));g.closePath()}g.clip();for(const[lx,ly]of luz){g.save();for(const m of luz)if(m[0]!=lx||m[1]!=ly){g.beginPath();g.rect(-9e4,-9e4,28e4,28e4);g.arc(m[0]*cs,m[1]*cs,R*.74*cs,0,7,true);g.clip()}for(let r=R*.74;r<R*1.03;r+=.2){g.lineWidth=cs*(.02+(r/R-.74)*.5);g.strokeStyle='#2c0b3a';g.beginPath();g.arc(lx*cs,ly*cs,r*cs,0,7);g.stroke()}g.restore()}g.restore();
   for(const q of this.por){const mx=(q[0]+q[2])/2,my=(q[1]+q[3])/2;if(this.cego&&!this.vis.some(v=>dentro(v,mx,my)))continue;g.save();g.translate(q[0]*cs,q[1]*cs);g.rotate(Math.atan2(q[3]-q[1],q[2]-q[0])+(q[4]?1.25:0));const l=Math.hypot(q[2]-q[0],q[3]-q[1])*cs,e=cs*.14;g.fillStyle=TI;g.fillRect(-e*.3,-e,l+e*.6,e*2);g.fillStyle='#f0b13c';g.fillRect(e*.3,-e*.5,l-e*.6,e);g.restore()}}
  if(MP.prep){V.vezP=null;this.riscos(g,cs,s,le(X),()=>this.doRisco());g.restore();return}
  /* peças */
  V.vezP=null;const cb=C.CB[c],vez=cb&&cb.on&&Array.isArray(cb.ord)?cb.ord.find(e=>e.k==cb.vez):null,mm=this.mm,z=mm&&C.mz(c).cb;
  for(const t of C.mpToks(c,V.m)){if(!this.aparece(t,X))continue;const p=C.mpPos(t,x),r=(+t.t||1)*cs/2,cx=p.x+r,cy=p.y+r,ev=!!(vez&&(t.cb?t.cb==vez.k:t.f&&t.f==vez.fid));if(ev)V.vezP={x:cx,y:cy,r,id:t.id};this.peca(g,t,cx,cy,r*.84,{ev,sel:t.id==V.sel,c,z,mm,s,cs,ar:V.drag&&V.drag.id==t.id})}
  if(V.rg&&V.rg.b){const{a,b}=V.rg,n=C.mpDist(x,a,b);g.lineCap='round';for(const[w,k]of[[9,CL],[5,RV]]){g.lineWidth=w/s;g.strokeStyle=k;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}g.fillStyle=RV;for(const q of[a,b]){g.beginPath();g.arc(q.x,q.y,7/s,0,7);g.fill()}g.setTransform(d,0,0,d,0,0);const tx=`${String(n*1.5).replace('.',',')} m`;g.font='30px Rakkas';g.textAlign='center';g.lineJoin='round';g.lineWidth=7;g.strokeStyle=CL;g.fillStyle=TI;const px=(a.x+b.x)/2*s+V.tx,py=(a.y+b.y)/2*s+V.ty-16;g.strokeText(tx,px,py);g.fillText(tx,px,py);g.font='800 15px "Alegreya Sans"';g.lineWidth=5;const t2=`${n} quadrado${n==1?'':'s'}`;g.strokeText(t2,px,py+36);g.fillText(t2,px,py+36)}
  g.restore()},
 /* cada peça é o olho de quem ela é; a arte do personagem, ou a imagem que o mestre deu à criatura, mora dentro da íris */
 peca(g,t,x,y,r,o){const f=t.f&&C.pegaF(t.f),en=C.mpEnt(o.c,t),b=!f&&o.mm&&en&&en.t=='m'&&C.achaCr(en),ro=f?olhoF(f):b?rostoCr(b):CINZA,ret=C.mpRet(f||{id:'tk-'+t.id,v:t}),cria=!f;let q=null;if(f)q=C.vidaF(f);else if(o.z&&t.cb){const e=o.z.ord.find(e=>e.k==t.cb);if(e)q={pv:+e.pv||0,mx:+e.pvm||0}}const caiu=q?q.mx>0&&q.pv<=0:!!(en&&en.fora);
  g.save();g.translate(x,y);g.globalAlpha=t.oc?.55:1;const u=r/20;g.save();g.scale(u,u);
  if(o.ar){g.beginPath();g.ellipse(5,9,24,23,0,0,7);g.fillStyle='#19061f66';g.fill()}
  if(o.ev||o.sel||cria){g.fillStyle=o.ev?'#ff6a4a':cria?RV:TI;for(let i=0;i<14;i++){g.save();g.rotate(i/14*6.283+.2);const h=o.ev||o.sel?13:8;g.beginPath();g.moveTo(-3.6,-21);g.quadraticCurveTo(1,-20-h*.55,2.5,-20-h);g.quadraticCurveTo(3,-20-h*.4,3.6,-21);g.fill();g.restore()}}
  g.beginPath();g.arc(0,0,23.4,0,7);g.fillStyle=TI;g.fill();
  if(q&&q.mx>0){g.lineWidth=3.2;g.strokeStyle='#e2375c';g.beginPath();g.arc(0,0,21.5,-Math.PI/2,-Math.PI/2+6.2832*Math.max(0,Math.min(1,q.pv/q.mx)));g.stroke()}
  if(t.oc)g.setLineDash([4,3]);g.beginPath();g.arc(0,0,19,0,7);g.fillStyle=ro.iris[0];g.fill();g.setLineDash([]);
  if(ret){const iw=ret.naturalWidth||ret.width,ih=ret.naturalHeight||ret.height,sd=Math.min(iw,ih);g.save();g.beginPath();g.arc(0,0,16.4,0,7);g.clip();g.drawImage(ret,(iw-sd)/2,ih>iw?(ih-sd)*.15:0,sd,sd,-16.4,-16.4,32.8,32.8);g.restore();g.strokeStyle=TI;g.lineWidth=1.6;g.beginPath();g.arc(0,0,16.4,0,7);g.stroke()}
  else{g.strokeStyle=ro.iris[1];g.lineWidth=1.8;for(let i=0;i<26;i++){const a=i/26*6.283;g.beginPath();g.moveTo(Math.cos(a)*(8+i*5%4),Math.sin(a)*(8+i*5%4));g.lineTo(Math.cos(a)*19,Math.sin(a)*19);g.stroke()}g.fillStyle=TI;g.fill(new Path2D(Olho.caminhoPup(ro.pup,24)),'evenodd');g.fillStyle='#fff';g.beginPath();g.arc(-7,-8,3,0,7);g.fill()}
  if(caiu){g.beginPath();g.arc(0,0,19,0,7);g.fillStyle='#3a1248';g.fill();g.strokeStyle='#dfabd5';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-14,1);g.quadraticCurveTo(0,10,14,1);for(const[a,b]of[[-9,6],[0,8],[9,6]]){g.moveTo(a,b-1);g.lineTo(a*1.2,b+6)}g.stroke()}
  const n=en&&Array.isArray(en.cond)?en.cond.length:0;if(n){g.beginPath();g.ellipse(-16,-16,9,7.4,0,0,7);g.fillStyle=TI;g.fill();g.fillStyle='#ffc19a';g.font='800 12px "Alegreya Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText(n,-16,-15.4)}
  const nu=t.cb&&/(\d+)$/.exec(String(t.n||''));if(nu){g.beginPath();g.ellipse(16,-16,9.6,8,0,0,7);g.fillStyle=CL;g.fill();g.strokeStyle=RV;g.lineWidth=2;g.stroke();g.fillStyle=TI;g.font='800 13px "Alegreya Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText(nu[1],16,-15.4)}
  g.restore();if(o.s*o.cs>26||o.sel||o.ev){const z=Math.max(14/o.s,Math.min(r*.62,20/o.s));g.font=`800 ${z}px "Alegreya Sans"`;g.textAlign='center';g.textBaseline='top';g.lineJoin='round';g.lineWidth=z*.3;g.strokeStyle=CL;g.fillStyle=TI;const tx=String(t.n||'').slice(0,24);g.strokeText(tx,0,r*1.24);g.fillText(tx,0,r*1.24)}g.restore()},

 /* ================= riscar ================= */
 get W(){const V=MP.zero?MP.zv:C.MV;return V},
 mundo(e){const V=this.W,x=this.x,r=$('.mp .mpbox').getBoundingClientRect(),cs=MP.zero?48:C.mpCel(x);return[(e.clientX-r.left-V.tx)/V.s/cs,(e.clientY-r.top-V.ty)/V.s/cs]},
 ima(m){const x=this.x,o=MP.zero?[0,0]:[(+x.ox||0)/10,(+x.oy||0)/10];return m.map((v,i)=>Math.round((v-o[i])*2)/2+o[i])},
 doRisco(){const r=MP.risco;if(!r||!r.b)return[];const f=v=>MP.zero&&MP.fer=='sala'?Math.round(v):v,[x,y]=r.a.map(f),[u,v]=r.b.map(f);if(x==u&&y==v)return[];return MP.fer=='sala'?x==u||y==v?[]:[[x,y,u,y],[u,y,u,v],[u,v,x,v],[x,v,x,y]]:[[x,y,u,v]]},
 riscos(g,cs,s,E,nv){const tr=(w,c,l)=>{g.lineWidth=w/s;g.strokeStyle=c;g.beginPath();for(const a of l){g.moveTo(a[0]*cs,a[1]*cs);g.lineTo(a[2]*cs,a[3]*cs)}g.stroke()};g.lineCap='round';const n=nv();tr(10,CL,E.par);tr(5.5,RV,E.par);tr(14,TI,E.por);tr(7.5,'#f0b13c',E.por);if(n.length){tr(10,CL,n);tr(5.5,'#ff6a4a',n)}},
 estado(){const x=this.x;return MP.zero?structuredClone([MP.zero.salas,MP.zero.ris,MP.zero.por]):[x.par||[],x.por||[]]},
 guarda(){MP.ant.push(this.estado());if(MP.ant.length>40)MP.ant.shift()},
 grava(o){const c=this.c,x=this.x;if(!x)return;Object.assign(C.MPS[c][x.id],o);C.grava('campanhas/'+c+'/mapas/'+x.id,'update',o).catch(()=>{C.V.mpmsg='Não consegui guardar a sombra. Confira a internet.';C.redes()});C.redes()},
 muda(f){const x=this.x,E=le(x);if(f(E)===false)return MP.ant.pop();this.grava({...escreve(x,+x.cols||20,E.par,E.por),som:true})},
 solta(){const n=this.doRisco();MP.risco=null;if(!n.length)return this.re1();this.guarda();if(MP.zero){const Z=MP.zero;if(MP.fer=='sala'){const xs=[n[0][0],n[0][2]],ys=[n[0][1],n[1][3]];Z.salas.push([Math.min(...xs),Math.min(...ys),Math.abs(xs[1]-xs[0]),Math.abs(ys[1]-ys[0])])}else Z.ris.push(...n);this.zmuda()}else this.muda(E=>{E.par.push(...n)})},
 toca(m){if(MP.zero){const Z=MP.zero,{par,tem}=cava(Z),po=perto(Z.por,m,.6),pa=perto(par,m,.6);if(MP.fer=='porta'){const v=this.passagem(m,tem,par);if(!po&&v){this.guarda();Z.por.push([...v,0]);return this.zmuda()}if(po||!pa)return;this.guarda();fazPorta([pa],Z.por,pa,m)}else{const pr=perto(Z.ris,m,.6),i=Z.salas.findLastIndex(([x,y,w,h])=>m[0]>=x&&m[0]<x+w&&m[1]>=y&&m[1]<y+h);if(!po&&!pr&&i<0)return;this.guarda();if(po)Z.por.splice(Z.por.indexOf(po),1);else if(pr)Z.ris.splice(Z.ris.indexOf(pr),1);else Z.salas.splice(i,1)}return this.zmuda()}
  this.guarda();this.muda(E=>{const po=perto(E.por,m,.6),pa=perto(E.par,m,.6);if(MP.fer=='porta'){if(po||!pa)return false;fazPorta(E.par,E.por,pa,m)}else if(po)E.por.splice(E.por.indexOf(po),1);else if(pa)E.par.splice(E.par.indexOf(pa),1);else return false})},
 /* a boca de um corredor também recebe porta, mesmo sem parede ali */
 passagem([x,y],tem,par){const i=Math.floor(x),j=Math.floor(y),X=Math.round(x),Y=Math.round(y),l=[];if(Math.abs(x-X)<.42&&tem(X-1,j)&&tem(X,j))l.push([Math.abs(x-X),[X,j,X,j+1]]);if(Math.abs(y-Y)<.42&&tem(i,Y-1)&&tem(i,Y))l.push([Math.abs(y-Y),[i,Y,i+1,Y]]);return l.sort((a,b)=>a[0]-b[0]).map(v=>v[1]).find(v=>perto(par,[v[0],v[1]],.05)&&perto(par,[v[2],v[3]],.05))},
 re1(){MP.zero?this.zdes():C.mpPinta()},
 /* ---- do zero: fica só aqui até "Guardar mapa", que usa o mesmo envio de imagem do site ---- */
 zmuda(){MP.zf=null;C.redes()},
 zlig(){const b=$('.zbox'),cv=$('.zc');if(!cv)return;const Z=MP.zero,d=Math.min(devicePixelRatio||1,2),W=b.clientWidth,H=b.clientHeight;cv.width=W*d;cv.height=H*d;const w=Z.COL*48,h=Z.LIN*48;if(!MP.zv||MP.zv.k!=[W,H,Z.COL].join()){const s=Math.min(W/w,H/h)*.97;MP.zv={k:[W,H,Z.COL].join(),s,tx:(W-w*s)/2,ty:(H-h*s)/2}}MP.zv.d=d;MP.zv.W=W;MP.zv.H=H;this.zdes();$('#zn').oninput=e=>Z.nome=e.target.value;cv.onwheel=e=>{e.preventDefault();const r=cv.getBoundingClientRect(),V=MP.zv,f=e.deltaY<0?1.15:1/1.15,sx=e.clientX-r.left,sy=e.clientY-r.top;V.tx=sx-(sx-V.tx)*f;V.ty=sy-(sy-V.ty)*f;V.s*=f;this.zdes()}},
 zdes(){const cv=$('.zc'),V=MP.zv,Z=MP.zero;if(!cv||!V||!Z)return;const k=cava(Z);MP.zf||=folha(Z,k.tem);const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.save();g.setTransform(V.d,0,0,V.d,0,0);this.recorta(g,V.W,V.H);g.setTransform(V.d*V.s,0,0,V.d*V.s,V.d*V.tx,V.d*V.ty);g.drawImage(MP.zf,0,0);g.strokeStyle='#19061f44';g.lineWidth=1/V.s;g.beginPath();for(let i=0;i<=Z.COL;i++){g.moveTo(i*48,0);g.lineTo(i*48,Z.LIN*48)}for(let j=0;j<=Z.LIN;j++){g.moveTo(0,j*48);g.lineTo(Z.COL*48,j*48)}g.stroke();this.riscos(g,48,V.s,{par:Z.ris,por:Z.por},()=>this.doRisco());g.restore()},
 zguarda(){const Z=MP.zero,c=this.c,antes=new Set(Object.keys(C.MPS[c]||{})),k=cava(Z);if(Z.indo)return;Z.indo=1;C.redes();folha(Z,k.tem).toBlob(b=>{Object.assign(C.V,{mparq:new File([b],'mapa.png',{type:'image/png'}),mpnome:Z.nome.trim()||'Mapa desenhado',mpcols:String(Z.COL)});C.clicaMapa('mpcria','',c);const t0=Date.now(),ve=()=>{const id=Object.keys(C.MPS[c]||{}).find(i=>!antes.has(i));if(id&&C.MV&&C.MV.m==id){MP.zero=null;MP.ant=[];this.grava({...escreve(null,Z.COL,k.par,Z.por),som:true});diz('Mapa guardado.')}else if(!C.V.mparq&&!id||Date.now()-t0>30000||/^(Não consegui|Esse arquivo)/.test(C.V.mpmsg||'')){Z.indo=0;C.redes()}else setTimeout(ve,150)};setTimeout(ve,150)},'image/png')},

 /* ================= eventos ================= */
 liga(){const b=$('.mp .mpbox');if(!b)return;if(MP.zero)this.zlig();if(b.dataset.lig)return;b.dataset.lig=1;const riscando=()=>MP.zero||MP.prep;let pan=null,ini=null;
  b.addEventListener('pointerdown',e=>{ini=[e.clientX,e.clientY];if(!riscando()||MP.prep&&MP.fer=='move'&&!MP.zero)return;e.stopPropagation();b.setPointerCapture(e.pointerId);const m=this.mundo(e);if(MP.fer=='move'){pan=[e.clientX-MP.zv.tx,e.clientY-MP.zv.ty];return}if(MP.fer=='sala'||MP.fer=='parede')MP.risco={a:this.ima(m),b:null};else this.toca(m)},true);
  b.addEventListener('pointermove',e=>{if(MP.risco){e.stopPropagation();MP.risco.b=this.ima(this.mundo(e));this.re1()}else if(pan){MP.zv.tx=e.clientX-pan[0];MP.zv.ty=e.clientY-pan[1];this.zdes()}},true);
  const fim=e=>{pan=null;if(MP.risco){e.stopPropagation();this.solta()}};b.addEventListener('pointerup',fim,true);b.addEventListener('pointercancel',fim,true);
  /* na mesa, o mestre abre e fecha porta com um toque (no soltar: o site redesenha a tela antes do clique chegar) */
  b.addEventListener('pointerup',e=>{const x=this.x;if(riscando()||!x||!x.som||!this.mm||C.MV.regua||!ini||Math.hypot(e.clientX-ini[0],e.clientY-ini[1])>6)return;const m=this.mundo(e),cs=C.mpCel(x);if(C.mpAcha({x:m[0]*cs,y:m[1]*cs}))return;const E=le(x),p=perto(E.por,m,.6);if(!p)return;ini=null;p[4]=p[4]?0:1;this.grava(escreve(x,+x.cols||20,E.par,E.por));diz(p[4]?'Porta aberta.':'Porta fechada.')},true);
  const cv=C.MV&&C.MV.cv;if(cv)cv.tabIndex=0},
 pinta(){this.o=this.lugar(innerWidth,innerHeight);C.redes()},
 clique(e){const b=e.target.closest('button');if(!b||!b.closest('.mp'))return;const D=b.dataset,x=this.x;
  if('prep' in D){MP.prep=MP.prep?0:1;MP.ant=[];MP.risco=null;if(C.MV)C.MV.dr='',C.MV.fit=false,this.abre=MP.prep?0:1;C.redes();$(MP.prep?'#fe-sala':'#mt-prep')?.focus({preventScroll:true})}
  else if(D.m=='mpdr'){if(MP.prep){MP.prep=0;C.redes()}}
  else if(D.fer){MP.fer=D.fer;C.redes()}
  else if('som' in D)this.grava({som:!x.som,...(x.som?{}:{vr:x.vr||12})});
  else if(D.vr){const i=ALC.findIndex(v=>v>=(x.vr||12));this.grava({vr:ALC[Math.max(0,Math.min(ALC.length-1,i+ +D.vr))]})}
  else if('zera' in D){this.guarda();this.grava({par:[],por:[]})}
  else if('solta' in D){const a=MP.ant.pop();if(!a)return;if(MP.zero){[MP.zero.salas,MP.zero.ris,MP.zero.por]=a;this.zmuda()}else this.grava({par:a[0],por:a[1]})}
  else if('mesa' in D){MP.mesa=MP.mesa?0:1;C.redes();diz(MP.mesa?'É assim que a mesa vê.':'Vendo tudo.')}
  else if('cheia' in D){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})}
  else if('zero' in D){Object.assign(MP,{zero:nova(),zv:null,zf:null,ant:[],fer:'sala',prep:0});C.V.mpmsg='';C.redes();$('#zn')?.focus({preventScroll:true})}
  else if('zfora' in D){if(!MP.zero.conf&&MP.ant.length){MP.zero.conf=1;b.textContent='Largar mesmo'}else{MP.zero=null;MP.ant=[];C.redes()}}
  else if(D.zc){const Z=MP.zero;this.guarda();Z.COL=Math.max(12,Math.min(50,Z.COL+ +D.zc));Z.LIN=Math.round(Z.COL/1.5);this.zmuda()}
  else if('zpronto' in D)this.zguarda()},
 /* setas andam com a peça escolhida, uma casa por vez, sem furar parede */
 tecla(e,cp){const k=e.key,V=C.MV,x=this.x;if(k=='Escape'){if(MP.prep){MP.prep=0;C.redes();return true}return}if(cp||!V||!x||MP.zero)return;if(k=='+'||k=='='){C.mpZoom(1.3);return true}if(k=='-'){C.mpZoom(1/1.3);return true}
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(!v)return;let t=C.mpToks(V.c,V.m).find(t=>t.id==V.sel);if(!t&&!this.mm)t=C.mpToks(V.c,V.m).find(t=>t.f&&t.dono==C.EU.id);if(!t||!(this.mm||t.dono==C.EU.id))return;const X=x,cs=C.mpCel(x),p=C.mpPos(t,x),r=(+t.t||1)*cs/2;if(X.som&&!this.mm){this.calc(X);const a=this.casa(t,X);if(cruza(this.seg,a,[a[0]+v[0],a[1]+v[1]])){diz('Tem parede aí.');return true}}
  C.mpSolta(t,{wx:p.x+r+v[0]*cs,wy:p.y+r+v[1]*cs});C.mpPinta();return true},
 sai(){Object.assign(MP,{prep:0,risco:null,zero:null,mesa:0});if(C.MV)C.MV.dr=''}
};
/* troca só o desenho, e só com esta tela aberta */
const des0=C.mpDesenha,acha0=C.mpAcha;const minha=()=>window.NOVO?.T===Mapa&&$('.mp #mapa-box');
C.mpDesenha=()=>minha()?Mapa.desenha():des0();
C.mpAcha=w=>{const t=acha0(w);return t&&minha()&&!Mapa.aparece(t,Mapa.x)?null:t};
