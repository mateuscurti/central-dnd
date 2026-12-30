/* ================= INÍCIO: a pálpebra ================= */
const CORES={cIris:'#ff6a4a',cIrisEsc:'#a31f1c',cIrisLuz:'#ffc19a'};
const Inicio={
 cena(w,h,de){const L=largo(),s=L?Math.min(w*.27,h*.45):Math.min(w*.52,h*.27);
  const o={cx:L?w*.5:w*.5,cy:L?h*.545:h*.225+30,s,tilt:L?.035:.05,w:2.02,r:.6};
  Olho.camera(o,{seco:!de});Olho.cores(CORES);Olho.pupila('fenda');Olho.materia(0);
  Olho.vai({calmo:0,brilho:1,vinco:L?.52:.36,ps:1,sangue:0,gx:.05,gy:L?.03:-.05,hu:L?.60:.52,hl:L?.54:.5});
  if(!de&&!Olho.calmo){Olho.E.hu=-.5;Olho.E.hl=.52}},
 html(){const l=[['combate','Combate'],['magias','Magias'],['ficha','Ficha'],['mapa','Mapa']];
  return`<section class="t in" aria-label="Início"><h1 class="so-leitor">Central de D&amp;D</h1><svg class="fios" aria-hidden="true"></svg><svg class="palavras" role="group" aria-label="Para onde você vai"><defs></defs>${l.map(([k,n])=>`<a href="#${k}" data-tela="${k}" class="pal"><text><textPath href="#c-${k}">${n}</textPath></text></a>`).join('')}</svg>
  <div class="recado"><p class="disp">A mesa volta quinta, às 20h.</p><p>Vocês pararam na sala do poço, no meio da briga, com o lampião pela metade.</p></div>
  <div class="grupo">${['nara','brann','tessa'].map(k=>`<button data-ir="${k}">${olhinho(GENTE[k],{a:GENTE[k].pv/GENTE[k].max})}<b>${GENTE[k].c}</b></button>`).join('')}</div>
  <button class="amendoa" data-tela="combate">Voltar para a luta<small>rodada ${C.rod}, ${C.minha?'sua vez':'vez '+de(ORDEM[C.vez][0])}</small></button></section>`},
 liga(){this.pinta()},
 pinta(){const L=largo(),S=Olho.alvo,w=innerWidth,sv=$('.in .palavras'),B=(x,k,c=true)=>Olho.borda(x,k,c,S);if(!sv)return;
  const curva=(k,cima,x0,x1)=>{let d='';for(let i=0;i<=40;i++){const p=B(x0+(x1-x0)*i/40,k,cima);d+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}return d};
  const ks=['combate','magias','ficha','mapa'];
  if(L){const f=Math.min(S.s*.262,w*.076);const mx=(w/2-44)/S.s;sv.style.setProperty('--f',f+'px');$('defs',sv).innerHTML=ks.map(k=>`<path id="c-${k}" d="${curva(.115,true,-mx*1.0,mx*1.0)}"/>`).join('');
   const t=$$('.palavras text',sv),tp=$$('textPath',sv),cp=t.map(e=>e.getComputedTextLength()),tot=$('defs path',sv).getTotalLength(),g=(tot-cp.reduce((a,b)=>a+b,0)-20)/3;let x=10;tp.forEach((e,i)=>{e.setAttribute('startOffset',x);x+=cp[i]+Math.min(g,S.s*.42);});const sobra=(tot-(x-Math.min(g,S.s*.42)))/2;x=sobra;tp.forEach((e,i)=>{e.setAttribute('startOffset',x);x+=cp[i]+Math.min(g,S.s*.42)})}
  else{const f=Math.min(84,innerHeight*.094),x0=-(w/2-14)/S.s;sv.style.setProperty('--f',f+'px');const u=f/S.s;$('defs',sv).innerHTML=ks.map((k,i)=>`<path id="c-${k}" d="${curva(.12+u*(.76+i*.84),false,x0,-x0*1.15)}"/>`).join('');$$('textPath',sv).forEach((e,i)=>e.setAttribute('startOffset',[0,.25,.06,.42][i]*w))}
  Olho.mexeu=()=>tela=='inicio'&&this.fios();this.fios();Olho.quieta($$('.pal,.recado,.grupo',$('.in')))},
 fios(){const e=$('.in .fios');if(!e)return;const L=largo(),st={...Olho.alvo,hu:Olho.E.hu,hl:Olho.E.hl},B=(x,k,c=true)=>Olho.borda(x,k,c,st),u=st.s/300;let f='';
  for(let i=0;i<27;i++){const x=-1.7+i*.131,v=((i*37)%10)/10;if(L)f+=fio(B(x,-.015),B(x+x*.09,.045+.05*v),(6+2*v)*u,'',.16*Math.sign(x||1));else f+=fio(B(x,-.015),B(x+x*.14,.13+.10*v),(7+3*v)*u,'',.16*Math.sign(x||1))}
  for(let i=0;i<30;i++){const x=-1.5+i*.103;f+=fio(B(x,-.005,false),B(x*1.03,.07+.03*((i*7)%4)/3,false),3.4*u,'',.12*Math.sign(x||1))}
  e.innerHTML=f},
 olha(e){if(Olho.calmo)return;const S=Olho.alvo,x=(e.clientX-S.cx)/innerWidth,y=(e.clientY-S.cy)/innerHeight;Olho.vai({gx:Math.max(-.34,Math.min(.34,x*.8)),gy:Math.max(-.13,Math.min(.13,-y*.35))})},
 aponta(k){const f={combate:['cheia',9],magias:['Evocação',1],ficha:['fenda',0],mapa:['bode',4]}[k];if(!f)return;Olho.pupila(f[0]);Olho.vai({ps:k=='magias'?1.05:k=='combate'?.72:1,hu:largo()?.70:.56});Olho.materia(f[1],4)},
 desaponta(){Olho.pupila('fenda');Olho.materia(0);Olho.vai({ps:1,hu:largo()?.60:.52})},
 clique(e){const b=e.target.closest('[data-ir]');if(b){F.q=b.dataset.ir;vai('ficha')}}
};

/* ================= MAGIAS: a esclera ================= */
const ESCOLAS={Abjuração:['#8f83f0','#2e2384','#d9d3ff'],Adivinhação:['#e3c64a','#7a5a10','#fff3b8'],Encantamento:['#f07fb0','#8a1f55','#ffd3e4'],Evocação:['#ff6a4a','#a31f1c','#ffc19a'],Ilusão:['#5cc3cf','#14596b','#cdf3ee'],Invocação:['#f0a13c','#8a4412','#ffdda6'],Necromancia:['#93b36c','#37521f','#e2efc0'],Transmutação:['#47bfa6','#0f5a55','#c9f2d6']};
const PQ={Abjuração:'proteger',Adivinhação:'descobrir',Encantamento:'mexer com a cabeça',Evocação:'causar estrago',Ilusão:'enganar',Invocação:'trazer ou levar',Necromancia:'vida e morte',Transmutação:'mudar as coisas'};
const semAc=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const acha=(q,l=MAGIAS)=>{q=semAc(q.trim());if(!q)return l;return l.map(m=>{const n=semAc(m.n);return[m,n.startsWith(q)?0:n.split(/[ /]/).some(p=>p.startsWith(q))?1:n.includes(q)?2:semAc(m.esc+' '+m.dano).includes(q)?3:9]}).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]).map(x=>x[0])};
const circ=c=>c?`${c}º círculo`:'truque';
const M={q:'',c:null,e:null,sel:'bola-de-fogo',aberta:false,rol:null};
const Magias={
 lista(){let l=MAGIAS;if(M.c!=null)l=l.filter(m=>m.c==M.c);if(M.e)l=l.filter(m=>m.esc==M.e);return acha(M.q,l)},
 cena(w,h){const L=largo();const E=L&&w<1300;this.R=E?Math.min(h*.37,w*.22):L?Math.min(h*.47,w*.30):M.aberta?Math.min(w*.36,150):Math.min(w*.37,150);const s=this.R/.6;
  this.cx=E?this.R*.1:L?this.R*.36:M.aberta?w*.5:w*1.03;this.cy=L?h*.545:M.aberta?52+this.R+10:206;
  Olho.camera({cx:this.cx,cy:this.cy,s,tilt:0,w:L?6:5,r:.6});Olho.vai({hu:L?1.7:M.aberta?1.4:1.5,hl:L?1.7:9,calmo:0,brilho:.9,sangue:0,vinco:.42,gx:0,gy:0});this.olho()},
 olho(){const m=MAGIAS.find(x=>x.id==M.sel);if(!m)return;const c=ESCOLAS[m.esc];Olho.cores({cIris:c[0],cIrisEsc:c[1],cIrisLuz:c[2]});Olho.pupila(m.esc);Olho.vai({ps:1.12});Olho.materia(m.mat,5);document.body.style.setProperty('--esc',c[0]);document.body.style.setProperty('--esc-e',c[1])},
 html(){const cs=[...new Set(MAGIAS.map(m=>m.c))].sort((a,b)=>a-b);return`<section class="t mg" aria-label="Magias"><h1 class="so-leitor">Consulta de magias</h1>
  <label class="campo"><span class="so-leitor">Procurar magia</span><input id="mq" type="search" placeholder="Qual magia?" autocomplete="off" spellcheck="false" value="${M.q}"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label>
  <div class="filtros"><div role="group" aria-label="Círculo">${cs.map(c=>`<button data-c="${c}" aria-pressed="${M.c==c}" aria-label="${c?c+'º círculo':'Truques'}">${c?c+'º':'<i>Truque</i>'}</button>`).join('')}</div><div role="group" aria-label="Escola" class="escs">${Object.keys(ESCOLAS).map(e=>`<button data-e="${e}" aria-pressed="${M.e==e}" aria-label="${e}, para ${PQ[e]}" title="${e}: ${PQ[e]}" style="--c:${ESCOLAS[e][0]}"><svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="31" fill="var(--c)"/><path d="${Olho.caminhoPup(e,44)}" fill="#19061f"/></svg></button>`).join('')}</div></div>
  <div class="rolo"><ul></ul></div><article class="mag" aria-live="polite"></article></section>`},
 liga(de){this.pintaLista();this.pintaMag();const i=$('#mq');i.addEventListener('input',()=>{M.q=i.value;const l=this.lista();if(l.length&&largo()&&!l.some(m=>m.id==M.sel)||M.q&&l.length&&largo())this.abre(l[0].id,1);this.pintaLista(1)});
  $('.mg .rolo').addEventListener('scroll',()=>this.curva(),{passive:true});if(largo()&&matchMedia('(hover:hover)').matches)i.focus({preventScroll:true})},
 pinta(){this.curva(1);$('.mg').classList.toggle('aberta',M.aberta)},
 pintaLista(topo){const l=this.lista(),u=$('.mg .rolo ul');u.innerHTML=l.length?l.map(m=>`<li><button data-m="${m.id}" aria-current="${m.id==M.sel}"><b>${m.n}</b><span>${m.c?m.c+'º':'truque'}</span></button></li>`).join(''):`<li class="nada"><p class="disp">Não achei essa.</p><p>Confira a escrita ou tire os filtros.</p><button data-limpa>Mostrar todas</button></li>`;if(topo)$('.mg .rolo').scrollTop=0;else $('.mg [aria-current=true]')?.scrollIntoView({block:'center'});this.curva(1);$('.mg').classList.toggle('aberta',M.aberta)},
 /* os nomes contornam a íris */
 curva(med){const r=$('.mg .rolo');if(!r)return;const L=largo();if(L){const b=r.getBoundingClientRect(),Rr=this.R+44,y0=b.top-this.cy;this.li=med||!this.li?$$('li',r).map(e=>[e,e.offsetTop,e.offsetHeight]):this.li;const st=r.scrollTop;r.style.left=Math.max(0,this.cx)+'px';for(const[e,t,h]of this.li){const y=y0+t+h/2-st;if(y<-this.R*1.3||y>this.R*1.4)continue;e.style.transform=`translateX(${Math.sqrt(Math.max(Rr*Rr-y*y,Rr*Rr*.22)).toFixed(1)}px)`}Olho.quieta(this.li.filter(([e,t,h])=>t+h>st-20&&t<st+b.height+20).map(x=>x[0].firstElementChild).concat($$('.mg .campo')))}else{Olho.quieta([$('.mg .campo'),$('.mg .filtros'),r]);r.style.left='';$$('li',r).forEach(e=>e.style.transform='')}},
 abre(id,quieto){if(M.sel!=id)M.rol=null;M.sel=id;if(!largo()&&!quieto){M.aberta=true;$('.mg').classList.add('aberta');this.cena(innerWidth,innerHeight)}else this.olho();$$('.mg [data-m]').forEach(b=>b.setAttribute('aria-current',b.dataset.m==id));this.pintaMag()},
 pintaMag(){const m=MAGIAS.find(x=>x.id==M.sel),a=$('.mg .mag');const conc=/^Concentra/.test(m.d),dd=(m.dano.match(/\d+d\d+/)||[])[0],gr=m.n.length;
  a.innerHTML=`<button class="volta" data-volta>Voltar para a lista</button><h2 class="disp" style="--n:${gr>17?.72:gr>12?.86:1}">${m.n}</h2><p class="de">${m.esc}, ${circ(m.c)}. ${m.cl.join(', ')}.</p>
  <dl><div><dt>Tempo</dt><dd>${m.t.split(',')[0]}</dd></div><div><dt>Alcance</dt><dd>${m.a}</dd></div><div><dt>Dura</dt><dd>${m.d.replace(/^Concentração, até /,'até ').replace('Instantânea','um instante')}</dd></div><div><dt>Pede</dt><dd>${m.comp}</dd></div></dl>
  ${conc?'<p class="conc">Exige concentração.</p>':''}${m.t.includes(',')?`<p class="conc">${m.t}.</p>`:''}<div class="txt">${m.fx.map(p=>`<p>${p}</p>`).join('')}${m.up?`<p class="up"><b>${m.c?'Em círculo maior':'Conforme você sobe de nível'}:</b> ${m.up}</p>`:''}</div>
  ${dd?`<div class="dano"><button class="amendoa" data-rola="${dd}">Rolar ${dd}<small>${m.dano.replace(dd,'').trim()||'dano'}</small></button><output>${M.rol?`<b class="disp">${M.rol.t}</b><span>${M.rol.l.join('  ')}</span>`:''}</output></div>`:''}<p class="fonte">Texto do SRD 5.2.1, © Wizards of the Coast, licença CC BY 4.0, traduzido e adaptado.</p>`;a.scrollTop=0},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.m)this.abre(D.m);
  else if(D.c!=null){M.c=M.c==+D.c?null:+D.c;this.filtra()}
  else if(D.e){M.e=M.e==D.e?null:D.e;this.filtra()}
  else if('limpa' in D){M.q='';M.c=M.e=null;$('#mq').value='';this.filtra()}
  else if('volta' in D){M.aberta=false;$('.mg').classList.remove('aberta');this.cena(innerWidth,innerHeight)}
  else if(D.rola){const[n,f]=D.rola.split('d').map(Number),l=Array.from({length:n},()=>d(f));M.rol={l,t:l.reduce((a,b)=>a+b,0)};const o=$('.mg output');o.innerHTML=`<b class="disp">${M.rol.t}</b><span>${l.join('  ')}</span>`;o.classList.remove('bate');void o.offsetWidth;o.classList.add('bate');Olho.materia(MAGIAS.find(x=>x.id==M.sel).mat,3)}},
 filtra(){$$('.mg [data-c]').forEach(b=>b.setAttribute('aria-pressed',M.c==+b.dataset.c));$$('.mg [data-e]').forEach(b=>b.setAttribute('aria-pressed',M.e==b.dataset.e));const l=this.lista();if(largo()&&l.length&&!l.some(m=>m.id==M.sel))this.abre(l[0].id,1);this.pintaLista(1)},
 tecla(e){if(e.key=='ArrowDown'||e.key=='ArrowUp'){const l=this.lista(),i=l.findIndex(m=>m.id==M.sel),n=l[Math.max(0,Math.min(l.length-1,i+(e.key=='ArrowDown'?1:-1)))];if(n){this.abre(n.id,1);const b=$(`.mg [data-m="${n.id}"]`);b.scrollIntoView({block:'nearest'});if(!e.target.matches('input'))b.focus({preventScroll:true})}return true}
  if(e.key=='Escape'&&M.aberta){$('[data-volta]').click();return true}},
 sai(){M.aberta=false}
};

/* ================= FICHA: a íris de quem joga ================= */
const F={q:'nara',res:null};
const Ficha={
 cena(w,h){const p=GENTE[F.q],L=largo();const o=this.o=L?{cx:w*.355,cy:h*.5+26,R:Math.max(980,Math.hypot(w*.66,h*.5)*1.2),a:Math.min(196,w*.135),b:h*.5-32}:{cx:w*.5,cy:372,R:1500,a:106,b:264};
  const st=!L&&$('.fc')?$('.fc').scrollTop:0;Olho.camera({cx:o.cx,cy:o.cy-st,s:o.R/.6,tilt:0,w:6,r:.6});
  Olho.vai({hu:3,hl:3,calmo:.86,brilho:0,sangue:0,gx:0,gy:0,ps:1});Olho.materia(0);Olho.pupila(this.pup(o,p));Olho.cores({cIris:p.iris[0],cIrisEsc:p.iris[1],cIrisLuz:p.iris[2]});document.body.style.setProperty('--dono',p.iris[0])},
 /* meia largura da pupila numa altura y (px) */
 meia(o,y,p){const t=y/o.b;if(Math.abs(t)>=1)return 0;return p.pup=='bode'?o.a*.92*Math.min(1,(1-t**8)**.5):p.pup=='Encantamento'?o.a*(1-t*t)**.7*(.90+.13*Math.cos(t*13)):o.a*(1-t*t)},
 pup(o,p){return Array.from({length:128},(_,i)=>{const t=i/128*Math.PI*2,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));let lo=0,hi=o.b*1.05;for(let k=0;k<24;k++){const r=(lo+hi)/2;r*c<this.meia(o,r*s,p)?lo=r:hi=r}return Math.max(.004,lo/o.R)})},
 html(){const p=GENTE[F.q];const sg=v=>(v<0?'−':'+')+Math.abs(v),[a,b]=p.n.split(' ');
  return`<section class="t fc" aria-label="Ficha de ${p.n}"><div class="quem" role="group" aria-label="Trocar de ficha">${['nara','brann','tessa'].map(k=>`<button data-f="${k}" aria-pressed="${k==F.q}">${olhinho(GENTE[k],{a:k==F.q?1:.45})}<span>${GENTE[k].c}</span></button>`).join('')}</div>
  <div class="fenda"><h1 class="disp">${a}<br>${b}</h1><p>${p.cl}</p><div class="miolo"><div class="pvs"><strong style="--f:${p.pv/p.max}">${p.pv}</strong><p>de ${p.max} PV</p><div class="passos" role="group" aria-label="Pontos de vida">${[-5,-1,1,5].map(v=>`<button data-pv="${v}" class="${v<0?'d':'m'}" aria-label="${v<0?'Perder':'Ganhar'} ${Math.abs(v)} PV">${v<0?'−':'+'}${Math.abs(v)}</button>`).join('')}</div></div><div class="res" role="status"></div></div>
   <dl><div><dd>${p.ca}</dd><dt>CA</dt></div><div><dd>${p.ini}</dd><dt>Iniciativa</dt></div><div><dd>${p.des}</dd><dt>Anda</dt></div></dl></div>
  <ul class="atrs" aria-label="Atributos">${p.at.map(([n,s,v,m])=>`<li><button data-r="${n}" data-b="${m}"><span class="nm">${n}<small>${v}</small></span><b style="--m:${m}">${sg(m)}</b></button><button class="sv${p.sv.includes(s)?' prof':''}" data-r="Salvaguarda de ${n}" data-b="${m+(p.sv.includes(s)?p.prof:0)}" aria-label="Salvaguarda de ${n}, ${sg(m+(p.sv.includes(s)?p.prof:0))}">salva ${sg(m+(p.sv.includes(s)?p.prof:0))}</button></li>`).join('')}</ul>
  <div class="lado"><section class="atq"><h2 class="disp">Ataques</h2>${p.atq.map(([n,v,dn])=>`<button data-r="${n}" data-b="${/^\+/.test(v)?+v:''}" data-d="${dn}"><b class="disp">${v}</b><span><strong>${n}</strong>${dn}</span></button>`).join('')}</section>
  <section class="per"><h2 class="disp">Perícias</h2><ul>${p.per.map(([n,s,v,t])=>`<li><button data-r="${n}" data-b="${v}" class="${t?'prof':''}"><b>${sg(v)}</b>${n}${t?'<span class="so-leitor">, treinada</span>':''}</button></li>`).join('')}</ul></section>
  <section class="usos">${p.mag.length?`<h2 class="disp">Magias</h2><p class="cds"><b>CD ${p.cd}</b> <b>ataque +${p.atm}</b></p><p class="mags">${p.mag.map(i=>{const m=MAGIAS.find(x=>x.id==i);return m?`<button data-mag="${m.id}">${m.n}</button>`:''}).join('')}</p>`:`<h2 class="disp">Técnicas</h2>`}
   ${p.usos.map(([n,q],i)=>`<div class="uso"><span>${n}</span>${Array.from({length:q},(_,j)=>`<button data-uso="${i},${j}" aria-pressed="false" aria-label="${n}, uso ${j+1}">${lasca2(1)}</button>`).join('')}</div>`).join('')}
   <h2 class="disp">Mochila</h2><p>${p.bolsa.join('. ')}.</p></section></div></section>`},
 liga(){const s=$('.fc');s.addEventListener('scroll',()=>{if(largo())return;const o=this.o;Olho.camera({cy:o.cy-s.scrollTop},{seco:true});Olho.quieta($$('.fc .lado section,.atrs li,#topo nav'))},{passive:true});this.arruma()},
 pinta(){this.arruma()},
 arruma(){const o=this.o,p=GENTE[F.q],L=largo(),c=$('.fc');if(!c)return;c.style.setProperty('--cx',o.cx+'px');c.style.setProperty('--cy',o.cy+'px');c.style.setProperty('--a',o.a+'px');
  const li=$$('.atrs li',c);li.forEach((e,i)=>{if(L){const y0=106,pa=(innerHeight-y0-34)/6,y=y0+pa*(i+.5),x=o.cx-this.meia(o,y-o.cy,p)-30;e.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-100%,-50%)`}else{const esq=i%2==0,y=198-52+(i>>1)*124;e.style.transform=`translate(${esq?14:innerWidth-14}px,${y}px) translate(${esq?0:-100}%,0)`;e.className=esq?'e':'d'}});
  $('.lado',c).style.left=L?o.cx+o.a+50+'px':'';Olho.quieta([...$$('.fc .quem,.fc .lado section,.atrs li'),...$$('#topo .marca,#topo nav,#topo .lupa')])},
 rola(n,b,dn){const L=largo(),o=this.o,v=+new URLSearchParams(location.search).get('dado')||d(20),r=(L?108:78)/(o.R/.6);const m=$('.fc .miolo');if(!L)$('.fc').scrollTo({top:0});const mb=m.getBoundingClientRect(),yc=mb.top+(L?84:58);const vai=()=>{m.parentNode.classList.add('rolando');$('.fc .res').innerHTML='';
   Olho.rola(v,{r,r0:r*.5,x:0,y:(o.cy-($('.fc').scrollTop||0)-yc)/(o.R/.6),some:true,pousa:()=>{const e=$('.fc .res');if(!e)return;const cr=v==20?'Crítico! ':v==1?'Falha feia. ':'';let ex='';if(dn){const q=dn.match(/(\d+)d(\d+)(?:\+(\d+))?/);if(q){let t=+(q[3]||0);for(let i=0;i<q[1]*(v==20?2:1);i++)t+=d(+q[2]);ex=`<span>${t} de dano se acertar</span>`}}e.innerHTML=`<p>${n}</p><b class="disp">${v+b}</b>${ex||`<span>${cr}${v} no dado</span>`}`;diz(`${n}: ${v+b}. ${v} no dado.`);clearTimeout(F.tm);F.tm=setTimeout(()=>this.fecha(),2600)}})};clearTimeout(F.tm);vai()},
 fecha(){Olho.guarda();$('.fc .fenda')?.classList.remove('rolando');const e=$('.fc .res');if(e)e.innerHTML=''},
 troca(k){if(k==F.q)return;clearTimeout(F.tm);Olho.guarda();F.q=k;const faz=()=>{$('#tela').classList.add('seco');$('#tela').innerHTML=this.html();this.cena(innerWidth,innerHeight);this.liga();$(`[data-f=${k}]`).focus({preventScroll:true})};if(Olho.calmo)return faz();Olho.alvo.hu=1.2;Olho.E.hu=Olho.alvo.hl=Olho.E.hl=.5;Olho.pisca(110);faz();diz('Ficha de '+GENTE[k].n)},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.f)this.troca(D.f);else if(D.mag){M.sel=D.mag;M.q='';M.c=M.e=null;vai('magias');if(!largo())Magias.abre(D.mag)}
  else if(D.r)D.b===''?this.rola('Teste contra você',0,D.d):this.rola(D.r,+D.b,D.d);
  else if(D.uso){const on=b.getAttribute('aria-pressed')=='true';b.setAttribute('aria-pressed',!on);b.innerHTML=lasca2(on)}
  else if(D.pv){const n=GENTE[F.q],v=+D.pv;n.pv=Math.max(0,Math.min(n.max,n.pv+v));const s=$('.fc .pvs strong');s.textContent=n.pv;s.style.setProperty('--f',n.pv/n.max);diz(`${n.pv} PV`)}},
 sai(){clearTimeout(F.tm);Olho.guarda()}
};
const lasca2=on=>on?'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M1 16C12 3 20 1 27 1S42 6 49 13C40 26 33 29 25 29S9 26 1 16Z" fill="#19061f"/><ellipse cx="25" cy="15" rx="4" ry="10" fill="var(--c1)"/></svg>':'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M2 12Q25 30 48 10" fill="none" stroke="#19061f" stroke-width="4" stroke-linecap="round"/></svg>';

/* ================= MAPA: dentro da pupila ================= */
const P={sel:'brann',luz:true,regua:false,tk:{nara:[15,9],brann:[19,12],tessa:[7,10],c1:[28,10],c2:[31,13]},z:1,x:0,y:0,vis:{},rota:null,arr:null,med:null,sabe:new Set()};
const Mapa={
 cena(w,h){const L=largo(),mx=L?58:10,mt=L?70:56,mb=L?76:150;const o=this.o={cx:w/2,cy:mt+(h-mt-mb)/2,a:w/2-mx,b:(h-mt-mb)/2,R:Math.max(1100,w*.86)};
  Olho.camera({cx:o.cx,cy:o.cy,s:o.R/.6,tilt:0,w:6,r:.6});Olho.cores(CORES);Olho.materia(0);Olho.vai({hu:3,hl:3,calmo:.35,brilho:0,sangue:0,gx:0,gy:0,ps:1});Olho.pupila(Array.from({length:128},(_,i)=>{const t=i/128*Math.PI*2;return this.raio(t)/o.R}))},
 raio(t){const o=this.o,n=3.4;return(Math.abs(Math.cos(t)/o.a)**n+Math.abs(Math.sin(t)/o.b)**n)**(-1/n)},
 html(){return`<section class="t mp" aria-label="Mapa"><canvas tabindex="0" role="application" aria-label="Mapa da masmorra. Setas movem quem está escolhido."></canvas>
  <h1 class="disp">Poço do Sino</h1><div class="turma" role="group" aria-label="Quem você move">${['nara','brann','tessa'].map(k=>`<button data-t="${k}" aria-pressed="${P.sel==k}">${olhinho(GENTE[k],{a:1})}<span>${GENTE[k].c}</span></button>`).join('')}</div>
  <p class="anda" role="status"></p><div class="ferr" role="group" aria-label="Ferramentas do mapa"><button data-z="1.35">Aproximar</button><button data-z=".74">Afastar</button><button data-tudo>Ver tudo</button><button data-regua aria-pressed="${P.regua}">Medir</button><button data-luz aria-pressed="${P.luz}">Lampião</button></div></section>`},
 liga(de){const c=this.cv=$('.mp canvas');this.g=c.getContext('2d');if(!this.claro){this.claro=Masmorra.folha(Masmorra.CLARO);this.escuro=Masmorra.folha(Masmorra.ESCURO);this.mem=document.createElement('canvas');this.mem.width=this.claro.width/2;this.mem.height=this.claro.height/2;this.lem=document.createElement('canvas');this.lem.width=this.claro.width;this.lem.height=this.claro.height}
  this.tam();this.ve();this.enquadra();this.texto();this.eventos(c);this.calma()},
 calma(){Olho.quieta($$('#topo .marca,#topo nav button,#topo .lupa,.mp .anda,.mp .ferr button'))},
 pinta(){this.tam();this.enquadra();this.desenha();this.calma()},
 tam(){const q=this.q=Math.min(devicePixelRatio||1,2);this.cv.width=innerWidth*q;this.cv.height=innerHeight*q},
 enquadra(){const K=Masmorra.K,L=largo();if(L){P.z=Math.min(this.o.a*2/(Masmorra.COL*K),this.o.b*2/(Masmorra.LIN*K))*1.12}else P.z=this.o.b*2/(13*K);const f=L?[17.5,11]:P.tk[P.sel];P.x=this.o.cx-(f[0]+.5*!L)*K*P.z;P.y=this.o.cy-(f[1]+.5*!L)*K*P.z;this.desenha()},
 ve(){const R=P.luz?9:3.2;P.vis={};for(const k of['nara','brann','tessa']){const t=P.arr&&P.arr.k==k?P.arr.p:P.tk[k];P.vis[k]=Masmorra.visao(t[0]+.5,t[1]+.5,R)}
  const m=this.mem.getContext('2d'),K=Masmorra.K/2;m.fillStyle='#fff';for(const k in P.vis){m.beginPath();P.vis[k].forEach(([x,y],i)=>i?m.lineTo(x*K,y*K):m.moveTo(x*K,y*K));m.fill()}
  const l=this.lem.getContext('2d');l.globalCompositeOperation='source-over';l.clearRect(0,0,this.lem.width,this.lem.height);l.drawImage(this.mem,0,0,this.lem.width,this.lem.height);l.globalCompositeOperation='source-in';l.drawImage(this.escuro,0,0);
  for(const k of['c1','c2'])if(!P.sabe.has(k)&&this.visto(k)){P.sabe.add(k);P.susto={k,t:performance.now()};diz(GENTE[k].n+' apareceu.');setTimeout(()=>this.texto(),0)}},
 visto(k){const[x,y]=P.tk[k];return Object.values(P.vis).some(v=>Masmorra.dentro(v,x+.5,y+.5))},
 desenha(){const g=this.g,o=this.o,K=Masmorra.K,q=this.q;if(!g||tela!='mapa')return;g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,innerWidth,innerHeight);g.save();g.beginPath();for(let i=0;i<=120;i++){const t=i/120*6.2832,r=this.raio(t)-3;g.lineTo(o.cx+Math.cos(t)*r,o.cy+Math.sin(t)*r)}g.clip();
  g.translate(P.x,P.y);g.scale(P.z,P.z);g.drawImage(this.lem,0,0);
  /* o que alguém enxerga agora */
  const R=P.luz?9:3.2;for(const k in P.vis){const t=P.arr&&P.arr.k==k?P.arr.p:P.tk[k],cx=(t[0]+.5)*K,cy=(t[1]+.5)*K;g.save();g.beginPath();P.vis[k].forEach(([x,y],i)=>i?g.lineTo(x*K,y*K):g.moveTo(x*K,y*K));g.closePath();g.clip();g.drawImage(this.claro,0,0);
   g.restore()}
  /* penumbra: anéis de buril ao redor de cada luz, só onde ninguém mais ilumina */
  g.save();const luz=['nara','brann','tessa'].map(k=>P.arr&&P.arr.k==k?P.arr.p:P.tk[k]);g.beginPath();for(const k in P.vis){P.vis[k].forEach(([x,y],i)=>i?g.lineTo(x*K,y*K):g.moveTo(x*K,y*K));g.closePath()}g.clip();for(const[lx,ly]of luz){const ou=luz.filter(l=>l[0]!=lx||l[1]!=ly);g.save();for(const m of ou){g.beginPath();g.rect(-9999,-9999,29999,29999);g.arc((m[0]+.5)*K,(m[1]+.5)*K,R*.62*K,0,7,true);g.clip()}for(let r=R*.62;r<R*1.03;r+=.17){g.lineWidth=1+(r/R-.62)*17;g.strokeStyle='#2c0b3a';g.beginPath();g.arc((lx+.5)*K,(ly+.5)*K,r*K,0,7);g.stroke()}g.restore()}g.restore();
  /* caminho */
  if(P.rota&&P.arr){g.strokeStyle='#a31f1c';g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.setLineDash([2,12]);g.beginPath();P.rota.forEach(([x,y],i)=>g[i?'lineTo':'moveTo']((x+.5)*K,(y+.5)*K));g.stroke();g.setLineDash([])}
  if(P.med&&P.med.b){const{a,b}=P.med;g.strokeStyle='#a31f1c';g.lineWidth=5;g.beginPath();g.moveTo(...a.map(v=>v*K));g.lineTo(...b.map(v=>v*K));g.stroke();[a,b].forEach(p=>{g.beginPath();g.arc(p[0]*K,p[1]*K,8,0,7);g.fillStyle='#a31f1c';g.fill()})}
  for(const k of['c1','c2','tessa','brann','nara']){if(GENTE[k].mau&&!this.visto(k))continue;const t=P.arr&&P.arr.k==k?P.arr.p:P.tk[k];this.peca(g,k,(t[0]+.5)*K,(t[1]+.5)*K,P.arr&&P.arr.k==k)}
  g.restore()},
 peca(g,k,x,y,ar){const p=GENTE[k],r=20*(ar?1.16:1);g.save();g.translate(x,y);if(ar){g.beginPath();g.ellipse(7,11,r+3,r,0,0,7);g.fillStyle='#19061f66';g.fill();g.translate(0,-4)}
  let ab=1;if(P.susto&&P.susto.k==k){const t=(performance.now()-P.susto.t)/420;if(t<1&&!Olho.calmo){ab=Math.max(.06,1-(1-t)**4);requestAnimationFrame(()=>this.desenha())}else P.susto=null}
  if(P.sel==k||p.mau){g.fillStyle=p.mau?'#a31f1c':'#19061f';for(let i=0;i<14;i++){g.save();g.rotate(i/14*6.283+.2);g.beginPath();g.moveTo(-3.6,-r-1);g.quadraticCurveTo(1,-r-6,2.5,-r-(p.mau?9:12));g.quadraticCurveTo(3,-r-5,3.6,-r-1);g.fill();g.restore()}}
  g.beginPath();g.arc(0,0,r+3,0,7);g.fillStyle='#19061f';g.fill();g.scale(1,ab);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=p.iris[0];g.fill();g.strokeStyle=p.iris[1];g.lineWidth=1.8;for(let i=0;i<26;i++){const a=i/26*6.283;g.beginPath();g.moveTo(Math.cos(a)*(8+i*5%4),Math.sin(a)*(8+i*5%4));g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.stroke()}
  g.scale(r/20,r/20);g.fillStyle='#19061f';g.fill(new Path2D(Olho.caminhoPup(p.pup,24)));g.fillStyle='#fff';g.beginPath();g.arc(-7,-8,3.2,0,7);g.fill();g.restore();
  if(P.z>.55){g.font='800 17px "Alegreya Sans"';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#f3e6f1';g.fillStyle='#19061f';g.strokeText(p.c,x,y+42);g.fillText(p.c,x,y+42)}},
 texto(){const e=$('.mp .anda');if(!e)return;const m=v=>String(v).replace('.',',')+' m';if(P.med)e.innerHTML=P.med.b?`<b class="disp">${m((Math.round(Math.hypot(P.med.b[0]-P.med.a[0],P.med.b[1]-P.med.a[1])*3)/2))}</b> em linha reta`:'Arraste de um ponto a outro';else if(P.arr&&P.rota){const v=(P.rota.length-1)*1.5;e.innerHTML=`<b class="disp">${m(v)}</b> ${v>9?`passa dos 9 m d${de(P.arr.k).slice(1)}`:'de 9 m'}`}else if(P.arr)e.innerHTML='Aí não dá para pisar';else{const v=['c1','c2'].filter(k=>this.visto(k)).map(k=>GENTE[k].c);e.innerHTML=v.length?`Vocês enxergam: <b>${v.join(' e ')}</b>`:'Arraste alguém para olhar mais longe'}},
 eventos(c){const K=Masmorra.K,cel=e=>[(e.clientX-P.x)/P.z/K,(e.clientY-P.y)/P.z/K],pt=new Map();let pan=null,pin=0;
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==2){const[a,b]=[...pt.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1]);pan=null;P.arr=null;P.rota=null;return}const m=cel(e);if(P.regua){P.med={a:m,b:null};return}
   const k=['nara','brann','tessa'].find(k=>Math.hypot(P.tk[k][0]+.5-m[0],P.tk[k][1]+.5-m[1])<Math.max(.62,24/P.z/K));if(k){P.sel=k;P.arr={k,p:[...P.tk[k]],de:[...P.tk[k]]};P.rota=[P.tk[k]];this.marca();this.desenha()}else pan=[e.clientX-P.x,e.clientY-P.y]});
  c.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==2){const[a,b]=[...pt.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);this.zoom(n/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=n;return}const m=cel(e);
   if(P.med){P.med.b=m;this.texto();this.desenha()}else if(P.arr){const al=[Math.floor(m[0]),Math.floor(m[1])];if(al+''!=P.arr.al+''){P.arr.al=al;P.rota=Masmorra.rota(P.arr.de,al)}/* a visão anda pela casa, não atravessa parede */P.arr.p=P.rota?[m[0]-.5,m[1]-.5]:P.arr.p;this.pede()}else if(pan){P.x=e.clientX-pan[0];P.y=e.clientY-pan[1];this.pede(1)}});
  const fim=e=>{pt.delete(e.pointerId);pan=null;if(P.med&&P.med.b){this.texto();return}if(P.arr){const a=P.arr;if(P.rota&&a.al)P.tk[a.k]=a.al;P.arr=null;P.rota=null;this.ve();this.texto();this.desenha()}};c.addEventListener('pointerup',fim);c.addEventListener('pointercancel',fim);
  c.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0014),e.clientX,e.clientY)},{passive:false})},
 pede(so){if(this.rf)return;this.rf=requestAnimationFrame(()=>{this.rf=0;if(tela!='mapa')return;if(!so){this.ve();this.texto()}this.desenha()})},
 zoom(f,x=this.o.cx,y=this.o.cy){const n=Math.max(.3,Math.min(3,P.z*f)),k=n/P.z;P.x=x-(x-P.x)*k;P.y=y-(y-P.y)*k;P.z=n;this.pede(1)},
 marca(){$$('.mp [data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==P.sel))},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.t){P.sel=D.t;this.marca();const[x,y]=P.tk[D.t],K=Masmorra.K,px=P.x+(x+.5)*K*P.z,py=P.y+(y+.5)*K*P.z;if(!largo()||px<120||px>innerWidth-120||py<100||py>innerHeight-120){P.x+=this.o.cx-px;P.y+=this.o.cy-py}this.desenha()}
  else if(D.z)this.zoom(+D.z);else if('tudo' in D){if(largo())this.enquadra();else{P.z=this.o.a*2/(Masmorra.COL*Masmorra.K);P.x=this.o.cx-17.5*Masmorra.K*P.z;P.y=this.o.cy-11*Masmorra.K*P.z;this.desenha()}}
  else if('regua' in D){P.regua=!P.regua;P.med=null;b.setAttribute('aria-pressed',P.regua);if(P.regua)$('.mp .anda').textContent='Arraste de um ponto a outro';else this.texto();this.desenha()}
  else if('luz' in D){P.luz=!P.luz;b.setAttribute('aria-pressed',P.luz);this.ve();this.texto();this.desenha()}},
 tecla(e){const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(v){const t=P.tk[P.sel],n=[t[0]+v[0],t[1]+v[1]];if(Masmorra.pisa(...n)){P.tk[P.sel]=n;this.ve();this.texto();this.desenha()}return true}if(e.key=='+'||e.key=='='){this.zoom(1.35);return true}if(e.key=='-'){this.zoom(.74);return true}},
 sai(){P.arr=P.med=null;P.regua=false}
};

/* ================= CONSULTA RÁPIDA: vale em qualquer tela ================= */
const Busca={
 abre(tecla){const b=$('#busca');b.className=tecla?'seco':'';b.innerHTML=`<div class="bx"><label class="campo"><span class="so-leitor">Procurar magia</span><input id="bq" type="search" placeholder="Qual magia?" autocomplete="off" spellcheck="false"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label><button class="fecha" data-fecha>Fechar</button><ul></ul><article></article></div>`;this.i=0;b.showModal();$('#bq').addEventListener('input',()=>{this.i=0;this.pinta()});this.pinta();$('#bq').focus()},
 pinta(){this.l=acha($('#bq').value).slice(0,largo()?6:4);const m=this.l[this.i];$('#busca ul').innerHTML=this.l.map((x,i)=>`<li><button data-i="${i}" aria-current="${i==this.i}"><b>${x.n}</b> <span>${x.c?x.c+'º':'truque'}</span></button></li>`).join('');
  $('#busca article').innerHTML=m?`<h2 class="disp">${m.n}</h2><p class="de">${circ(m.c)[0].toUpperCase()+circ(m.c).slice(1)}. ${m.t.split(',')[0]}, ${m.a}. ${m.d}.${m.dano?` <b>${m.dano.replace(/\.$/,'')}${m.teste?', '+m.teste.toLowerCase():''}.</b>`:''}</p>${m.fx.map(p=>`<p>${p}</p>`).join('')}${m.up?`<p><b>Mais forte:</b> ${m.up}</p>`:''}<button class="ver" data-ver="${m.id}">Abrir na tela de magias</button>`:'<p class="disp">Não achei essa.</p><p>Confira a escrita.</p>'},
 liga(){const b=$('#busca');b.addEventListener('click',e=>{e.stopPropagation();const t=e.target.closest('button');if(e.target==b||t&&'fecha' in t.dataset)return b.close();if(!t)return;if(t.dataset.i){this.i=+t.dataset.i;this.pinta();$(`#busca [data-i="${this.i}"]`).focus()}else if(t.dataset.ver){b.close();M.sel=t.dataset.ver;M.q='';M.c=M.e=null;if(tela=='magias'){$('#mq').value='';Magias.filtra();Magias.abre(M.sel)}else{vai('magias');if(!largo())Magias.abre(M.sel)}}});
  b.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape'){e.preventDefault();b.close();return}if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();this.i=Math.max(0,Math.min(this.l.length-1,this.i+(e.key=='ArrowDown'?1:-1)));this.pinta();$('#bq').focus()}else if(e.key=='Enter'&&e.target.id=='bq'){e.preventDefault();$('#busca [data-ver]')?.click()}})}
};
