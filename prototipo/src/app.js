const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const largo=()=>innerWidth>=1024;
const d=n=>1+Math.floor(Math.random()*n),espera=ms=>new Promise(r=>setTimeout(r,ms));
const diz=t=>{$('#vozes').textContent=t};
/* olhinho: cada pessoa é um olho. Pálpebra = quanto de vida resta. */
function olhinho(p,{a=1,cls='olhinho',mira=0}={}){
 const[c,e,l]=p.iris,h=a<=0?-7:4+15*a,y=20;const cima=`M2 ${y+1}Q50 ${y-2*h} 98 ${y-3}`,baixo=`Q50 ${y+30} 2 ${y+1}Z`;const id='o'+Math.random().toString(36).slice(2,8);
 let f='';for(let i=0;i<22;i++){const t=i/22*6.283,r1=8+(i*7%5),r2=16.2;f+=`M${(50+Math.cos(t)*r1).toFixed(1)} ${(y+Math.sin(t)*r1).toFixed(1)}L${(50+Math.cos(t)*r2).toFixed(1)} ${(y+Math.sin(t)*r2).toFixed(1)}`}
 return`<svg class="${cls}" viewBox="0 0 100 44" aria-hidden="true">${a<=0?`<path d="M2 ${y}Q50 ${y+17} 98 ${y-3}" fill="none" stroke="#dcbfdc" stroke-width="3"/><path d="M20 ${y+7}l-4 9M38 ${y+11}l-2 10M57 ${y+11}l2 10M76 ${y+6}l5 9" stroke="#dcbfdc" stroke-width="2.6" stroke-linecap="round"/>`:`<clipPath id="${id}"><path d="${cima}${baixo}"/></clipPath><path d="M2 ${y+1}Q50 ${y-40} 98 ${y-3}${baixo}" fill="#d391bf"/><g clip-path="url(#${id})"><path fill="#f3e6f1" d="M0-20h100v90H0z"/><g transform="translate(${mira*8} 0)"><circle cx="50" cy="${y}" r="18" fill="#19061f"/><circle cx="50" cy="${y}" r="16.4" fill="${c}"/><path d="${f}" stroke="${e}" stroke-width="1.7"/><path d="${Olho.caminhoPup(p.pup,20)}" transform="translate(50 ${y})" fill="#19061f"/><circle cx="43" cy="${y-7}" r="3" fill="#fff"/></g></g><path d="${cima}" fill="none" stroke="#19061f" stroke-width="4.5" stroke-linecap="round"/>`}</svg>`}
const marca=t=>{const[,p,c]=TIPO[t];return`<svg class="marca-t" viewBox="-13 -13 26 26" aria-hidden="true"><circle r="12" fill="${c}"/><path d="${Olho.caminhoPup(p,16)}" fill="#19061f"/></svg>`};
const lasca=on=>on?'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M1 16C12 3 20 1 27 1S42 6 49 13C40 26 33 29 25 29S9 26 1 16Z" fill="var(--iris)"/><ellipse cx="25" cy="15" rx="3.6" ry="11" fill="var(--tinta)"/></svg>':'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M2 14Q25 30 48 12" fill="none" stroke="#b793bd" stroke-width="3.5" stroke-linecap="round"/></svg>';
/* fio: cílio afilado entre dois pontos */
const fio=(a,b,w,cls,curva=.12)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(a[0]+b[0])/2+nx*l*curva,my=(a[1]+b[1])/2+ny*l*curva;return`<path class="fio ${cls}" d="M${a[0]+nx*w} ${a[1]+ny*w}Q${mx+nx*w*.6} ${my+ny*w*.6} ${b[0]} ${b[1]}Q${mx-nx*w*.6} ${my-ny*w*.6} ${a[0]-nx*w} ${a[1]-ny*w}Z"/>`};

/* rodada contada no risco, como no caderno do mestre */
const riscos=n=>{let o='',x=0;for(let i=1;i<=n;i++){if(i%5){o+=`<path d="M${x+3} 3Q${x+7} 24 ${x+1} 52Q${x-2} 26 ${x+3} 3Z"/>`;x+=15}else{o+=`<path d="M${x-68} 40Q${x-30} 22 ${x+2} 10Q${x-28} 30 ${x-68} 40Z"/>`;x+=16}}return`<svg class="risco" viewBox="-3 0 ${Math.max(x,15)+6} 56" style="width:${Math.max(x,15)+6}px" aria-hidden="true">${o}</svg>`};

/* ================= COMBATE ================= */
const C={rod:2,vez:0,alvo:'c1',sel:null,eco:{a:1,b:1,r:1},esp:[[1,1,1,0],[1,1,1],[1,1]],log:['Brann acertou a Criatura 1: 9 de dano.','Tessa curou Brann em 7.'],placa:null,minha:true,ca:15,desf:null,pula:0};
GENTE.c1.pv=35;
const de=k=>(k=='brann'?'do ':'da ')+GENTE[k].c;
const vidaTxt=p=>p.pv<=0?'caiu':p.mau?(p.pv/p.max>.99?'inteira':p.pv/p.max>.5?'machucada':'por um fio'):`${p.pv} de ${p.max} PV`;
const semEsp=a=>a.esp&&!C.esp[a.esp-1].some(Boolean);
const Combate={
 cena(w,h){const L=largo(),s=L?Math.min(w*.215,h*.33):Math.min(w*.39,h*.18);
  const f=GENTE.nara.pv/GENTE.nara.max;
  Olho.cores(CORES);if(!C.sel){Olho.pupila('fenda');Olho.materia(0)}
  Olho.camera({cx:L?w*.53:w*.5,cy:L?h*.485:52+66+s*.80,s,tilt:L?.05:.03,w:1.95,r:.6});
  Olho.vai({calmo:0,brilho:1,vinco:.42,ps:C.sel?.8:1,sangue:Math.max(0,1-f)*1.1,...this.palpebra()});this.mira()},
 palpebra:()=>C.minha?{hu:.80,hl:.68}:{hu:.40,hl:.58},
 mira(){if(tela!='combate')return;const i=ORDEM.findIndex(o=>o[0]==(C.minha?C.alvo:ORDEM[C.vez][0]));const x=(i-2)/2;const s=C.sel&&!ACOES.find(a=>a.id==C.sel).alv;Olho.vai(s?{gx:0,gy:0}:{gx:x*.17,gy:.07})},
 html(){return`<section class="t cb" aria-label="Combate"><svg class="fios" aria-hidden="true"></svg>
  <div class="rod"></div><ol class="ordem" aria-label="Ordem de iniciativa"></ol>
  <div class="placa esq"></div><div class="placa dir"></div>
  <ul class="acoes" aria-label="Suas ações"></ul><div class="vida"></div><div class="carta"></div><div class="fim"></div></section>`},
 liga(){this.pinta()},
 pinta(){const L=largo(),n=GENTE.nara;
  $('.cb .rod').innerHTML=`<h1 class="disp">Rodada <span class="so-leitor">${C.rod}</span></h1>${riscos(C.rod)}<ul>${C.log.slice(0,3).map(x=>`<li>${x}</li>`).join('')}</ul>`;
  $('.cb .ordem').innerHTML=ORDEM.map(([k,i],j)=>{const p=GENTE[k],al=p.mau&&k==C.alvo;return`<li><button class="cilio${j==C.vez?' vez':''}${al?' mira':''}${p.pv<=0?' fora':''}" data-q="${k}" ${p.mau?`aria-pressed="${al}"`:''} aria-label="${p.n}, iniciativa ${i}, ${vidaTxt(p)}${j==C.vez?', jogando agora':''}${al?', seu alvo':''}"><span class="ini">${i}</span>${olhinho(p,{a:p.pv/p.max})}<span><b>${p.c}</b><small>${j==C.vez?'joga agora':al?'seu alvo':vidaTxt(p)}</small></span></button></li>`}).join('');
  $('.cb .acoes').innerHTML=ACOES.map((a,i)=>{const g=!C.eco[a.t]||semEsp(a);return`<li><button data-ac="${a.id}" class="${C.sel==a.id?'on':''}${g?' gasta':''}" aria-pressed="${C.sel==a.id}"${g?' aria-disabled="true"':''}><span class="nome">${a.n}</span><span class="v">${marca(a.t)}<span class="so-leitor">${TIPO[a.t][0]}, </span>${a.v||'defesa'}${a.esp?` <i>${a.esp}º</i>`:''}</span></button></li>`}).join('');
  $('.cb .vida').innerHTML=`<div class="pv"><strong style="--f:${n.pv/n.max}">${n.pv}</strong><span>de ${n.max} PV<br>CA ${C.ca}</span></div><div class="passos" role="group" aria-label="Pontos de vida">${[-5,-1,1,5].map(v=>`<button data-pv="${v}" class="${v<0?'d':'m'}" aria-label="${v<0?'Perder':'Ganhar'} ${Math.abs(v)} PV">${v<0?'−':'+'}${Math.abs(v)}</button>`).join('')}</div><div class="esps">${C.esp.map((e,i)=>`<div><span>${i+1}º${L?' círculo':''}</span>${e.map((o,j)=>`<button data-esp="${i},${j}" aria-pressed="${!o}" aria-label="Espaço de ${i+1}º círculo, ${o?'livre':'gasto'}">${lasca(o)}</button>`).join('')}</div>`).join('')}</div>`;
  this.carta();this.placas();
  $('.cb .fim').innerHTML=`<ul class="eco">${Object.entries(TIPO).map(([k,[t,p,c]])=>`<li class="${C.eco[k]?'':'g'}">${olhinho({iris:[c,'#5b2030','#fff'],pup:p},{a:C.eco[k]?1:0})}<span>${t}</span>${C.eco[k]?'':'<span class="so-leitor"> gasta</span>'}</li>`).join('')}</ul><button class="liso" data-fim>${C.minha?'Encerrar turno':'Pular para mim'}<svg viewBox="0 0 150 24" aria-hidden="true"><path d="M3 4Q75 22 147 2M28 10l-6 9M52 13l-3 9M76 14l1 9M100 13l4 9M123 9l7 8"/></svg></button>`;
  this.arruma()},
 carta(){const a=ACOES.find(x=>x.id==C.sel),al=GENTE[C.alvo];const e=$('.cb .carta');
  e.innerHTML=C.resp&&!largo()?`<button class="deixa" data-reage="0">Deixa bater</button><button class="amendoa" data-reage="1">Escudo Arcano<small>sua CA vai a 20</small></button>`:!C.minha?`<p><b>Vez ${de(ORDEM[C.vez][0])}</b>Você só age se for reagir.</p>`:!a?`<p class="dica">${C.eco.a?'Escolha uma ação e toque no alvo.':C.eco.b?'A ação já foi. Ainda sobra o bônus.':'Já fez tudo. Pode passar a vez.'}</p><svg class="dorme" viewBox="0 0 290 40" aria-hidden="true"><path d="M4 8Q150 44 286 4"/><path class="cc" d="M50 18l-9 13M92 24l-5 14M138 26l-1 13M184 24l5 14M228 17l9 13"/></svg>`:`<p><b>${a.det}</b>${a.x}</p>${a.reac?`<p class="dica">Guarde para o turno deles. Se acertarem você, eu pergunto.</p>`:`<button class="amendoa${C.abre?' abre':''}" data-lanca>${a.alv?(a.esp||a.s=='Truque'?'Lançar':'Atacar'):a.n}${a.alv?`<small>na ${al.c}</small>`:''}</button>`}`;C.abre=0},
 placas(){const a=ACOES.find(x=>x.id==C.sel),E=$('.cb .placa.esq'),D=$('.cb .placa.dir'),p=C.placa;
  const o=p?p:C.minha?(a?{e:[a.v||'Já',a.atk?'para acertar':a.sv?'de '+a.sv:a.s],d:[a.alc||'','de alcance']}:{e:['Sua vez',''],d:['','']}):{e:['','' ],d:['','']};
  E.innerHTML=o.e[0]?`<span class="g">${o.e[0]}</span><p>${o.e[1]}</p>`:'';D.innerHTML=(!largo()&&o.e[0]&&o.e[1]?`<p class="soma"><b>${o.e[0]}</b> ${o.e[1]}</p>`:'')+(o.d[0]?`<span class="g">${o.d[0]}</span><p>${o.d[1]}</p>${o.b||''}`:o.b||'')},
 arruma(){const L=largo(),w=innerWidth,h=innerHeight,c=$('.cb');if(!c)return;const S=Olho.alvo,op=this.op={...S,hu:.8,hl:.68},u=S.s/300,B=Olho.borda;
  const pos=(e,p)=>{e.style.setProperty('--x',p[0].toFixed(1)+'px');e.style.setProperty('--y',p[1].toFixed(1)+'px')};
  /* cada rótulo ocupa a largura que tem; a sobra vira respiro */
  const reparte=(els,ini,fim,min)=>{const l=els.map(e=>e.offsetWidth),soma=l.reduce((a,b)=>a+b,0),g=Math.max(min,(fim-ini-soma)/(els.length-1));let x=ini;return l.map(v=>{const p=x;x+=v+g;return p})};
  const cil=$$('.cilio',c),px0=L?reparte(cil,Math.max(S.cx-S.s*1.62,w<1200?236:0),Math.min(S.cx+S.s*1.78,w-(w<1200?72:24)),w<1200?6:14):cil.map((e,i)=>S.cx+(-1+i*.5)*(w*.5-46));
  const G=this.g={L,u,xs:px0.map((v,i)=>(v+(L?34:0)-S.cx)/S.s/1.07),cs:[],xa:[],as:[]};
  cil.forEach((e,i)=>{const x=G.xs[i],kt=(L?.21:.13)+(L&&x<-.9?.03:0);G.cs.push([e.classList.contains('mira'),e.classList.contains('vez'),kt]);pos(e,B(x+x*.07,kt+(L?(x<-.9?.1:.085):.16),true,op))});
  const AB=$$('.acoes button',c);
  if(L){G.xa=reparte(AB,Math.max(w<1200?262:300,S.cx-S.s*1.5),Math.min(w-(w<1200?22:60),S.cx+S.s*2.02),w<1200?8:30).map(v=>(v-13*u-S.cx)/S.s);AB.forEach((e,i)=>{const x=G.xa[i],b=B(x,.13,false,op),b2=B(x+.35,.13,false,op),an=Math.atan2(b2[1]-b[1],b2[0]-b[0])*.6;pos(e,[b[0]+13*u,b[1]+2]);e.style.setProperty('--a',an.toFixed(3)+'rad');G.as.push(e.classList.contains('on')?'on':e.classList.contains('gasta')?'':'c')})}
  this.fios();Olho.mexeu=()=>tela=='combate'&&this.fios();
  const y=B(0,0,false,op)[1];c.style.setProperty('--vy',Math.round(y+(h<800?56:66))+'px');
  const E=$('.placa.esq',c),D=$('.placa.dir',c),g=Math.max(34,S.s*.2);E.style.setProperty('--g',g+'px');D.style.setProperty('--g',g+'px');
  pos(E,[S.cx-S.s*.86,S.cy+S.s*.05]);pos(D,L?[S.cx+S.s*.86,S.cy-S.s*.02]:[0,y+16]);
  $('.cb .carta').style.setProperty('--x',L?Math.max(400,S.cx-S.s*1.05)+'px':'16px');
  Olho.quieta($$('.rod ul,.cilio,.acoes button,.vida .pv,.vida .passos,.esps,.carta p,.fim .eco,.fim .liso',c).concat($$('.placa>*',c),$$('.cb .risco')))},
 /* cílios: os grandes seguram quem está na luta, os outros são só cílio. A raiz acompanha a pálpebra. */
 fios(){const e=$('.cb .fios');if(!e||!this.g)return;const{L,u,xs,cs,xa,as}=this.g,op=this.op,st={...op,hu:Olho.E.hu,hl:Olho.E.hl},B=Olho.borda;let f='';
  for(let i=0;i<23;i++){const x=-1.62+i*.147,pt=Math.min(...xs.map(a=>Math.abs(a-x)));if(!L&&Math.abs(x)>1.3||pt<.05)continue;const v=((i*37)%10)/10,cp=(L?.13:.08)+(L?.08:.04)*v-(xs.some(a=>x>a-.1&&x<a+.5)?.06:0);f+=fio(B(x,-.015,true,st),B(x+x*.13+.03*(v-.5),cp,true,st),(7+3*v)*u,'',.16*Math.sign(x||1))}
  xs.forEach((x,i)=>{const[on,vz,kt]=cs[i];f+=fio(B(x,-.02,true,st),B(x+x*.06,kt,true,op),(on||vz?14:10)*u,on?'on':vz?'c':'',.10*Math.sign(x||1))});
  if(L){xa.forEach((x,i)=>{f+=fio(B(x-.03,-.01,false,st),B(x-.055+x*.02,as[i]=='on'?.40:.31,false,op),(as[i]=='on'?15:9)*u,as[i],.07)});
   for(let i=0;i<30;i++){const x=-1.5+i*.103;if(xa.some(a=>x>a-.09&&x<a+.02))continue;f+=fio(B(x,-.005,false,st),B(x*1.03,.075+.03*((i*7)%4)/3,false,st),3.6*u,'',.12*Math.sign(x||1))}}
  e.innerHTML=f},
 escolhe(id,tecla){const a=ACOES.find(x=>x.id==id);if(!a||!C.minha)return;if(C.sel==id&&!Olho.dado)return a.reac?0:this.lanca();
  if(!C.eco[a.t]){diz(`${TIPO[a.t][0]} já foi neste turno.`);C.placa={e:['Já foi',`${TIPO[a.t][0]} gasta`],d:['','']};this.placas();return}
  if(semEsp(a)){diz(`Acabaram os espaços de ${a.esp}º círculo.`);C.placa={e:['Acabou',`sem ${a.esp}º círculo`],d:['','']};this.placas();return}
  Olho.guarda();C.sel=id;C.placa=null;C.abre=1;Olho.pupila('cheia');Olho.vai({ps:.8});Olho.materia(a.mat,6);this.mira();this.pinta();diz(`${a.n}. ${a.det}.`);if(!tecla)$(`[data-ac=${id}]`)?.focus({preventScroll:true})},
 solta(){if(tela!='combate')return;Olho.materia(0);Olho.pupila('fenda');Olho.vai({ps:1});this.mira()},
 lanca(){const a=ACOES.find(x=>x.id==C.sel);if(!a||a.reac||!C.minha)return;const al=GENTE[C.alvo],antes={pv:al.pv,eco:{...C.eco},esp:structuredClone(C.esp),log:[...C.log]};
  C.eco[a.t]=0;if(a.esp){const i=C.esp[a.esp-1].indexOf(1);C.esp[a.esp-1][i]=0}C.sel=null;C.desf=()=>{al.pv=antes.pv;C.eco=antes.eco;C.esp=antes.esp;C.log=antes.log;C.placa=null;C.desf=null;Olho.guarda();this.solta();this.pinta();diz('Desfeito.')};
  const DESF='<div class="duas"><button data-desf>Desfazer</button></div>';
  if(!a.alv){C.placa={e:[a.feito,''],d:[a.det.replace(/ de .*/,''),a.s],b:DESF};C.log.unshift(a.log);Olho.onda(.6);Olho.materia(a.mat,2);setTimeout(()=>this.solta(),1100);this.pinta();diz(a.log);return}
  const n=+new URLSearchParams(location.search).get('dado')||d(20);const soma=[...Array(a.d[0])].reduce(t=>t+d(a.d[1]),0),crit=a.atk&&n==20;
  let dano=soma+a.d[2]+(crit?[...Array(a.d[0])].reduce(t=>t+d(a.d[1]),0):0),ok,E;
  if(a.atk){ok=n==20||n>1&&n+a.atk>=al.ca;E=[String(n+a.atk),`${n} no dado, contra CA ${al.ca}`]}else{ok=n+1<a.cd;E=[String(n+1),`${a.sv} da ${al.c}, CD ${a.cd}`];if(!ok)dano=Math.floor(dano/2)}
  C.placa={e:['',''],d:['','']};Olho.materia(0);Olho.vai({hu:.92,hl:.78,gx:0,gy:0});this.pinta();
  Olho.rola(n,{pousa:()=>{const dn=a.atk&&!ok?0:dano;al.pv=Math.max(0,al.pv-dn);
    C.placa={e:E,d:dn?[String(dn),`${a.tipo}${crit?', crítico':a.cd&&!ok?', metade':''}`]:[n==1?'Nem perto':'Errou',''],b:DESF};
    C.log.unshift(dn?`${a.n} na ${al.c}: ${dn} ${a.tipo}.`:`${a.n} na ${al.c}: errou.`);
    Olho.vai(this.palpebra());if(dn)Olho.onda(crit?1.7:.85);if(tela=='combate'){this.pinta();$$('.cb .placa').forEach(x=>x.classList.add('bate'));if(dn)$(`[data-q=${C.alvo}]`)?.classList.add('leva')}
    diz(`${C.log[0]} ${E[0]}, ${E[1]}.`);if(al.pv<=0){const o=ORDEM.find(o=>GENTE[o[0]].mau&&GENTE[o[0]].pv>0);if(o)C.alvo=o[0]}
    clearTimeout(C.tm);C.tm=setTimeout(()=>{Olho.guarda();this.solta()},2400)}})},
 async fim(){if(!C.minha){C.pula=1;C.resp&&C.resp(0);return}
  clearTimeout(C.tm);Olho.guarda();C.minha=false;C.sel=null;C.placa=null;C.desf=null;C.pula=0;this.solta();
  const rot=C.rot=(C.rot||0)+1,vale=()=>C.rot==rot;const T=ms=>C.pula||Olho.calmo?espera(C.pula?0:500):espera(ms);
  for(let i=1;i<ORDEM.length;i++){const[k]=ORDEM[i],p=GENTE[k];if(p.pv<=0)continue;C.vez=i;C.placa=null;if(tela=='combate')Olho.vai(this.palpebra());this.mira();if(tela=='combate')this.pinta();await T(650);if(!vale())return;
   if(k=='brann'){const v=ORDEM.map(o=>GENTE[o[0]]).find(x=>x.mau&&x.pv>0);if(v){v.pv=Math.max(0,v.pv-11);C.log.unshift(`Brann acertou a ${v.c}: 11 de dano.`)}}
   else if(k=='tessa'){C.log.unshift('Tessa rezou baixinho e ficou de olho.')}
   else if(k=='c1'){const usa=C.eco.r&&C.esp[0].some(Boolean)&&!C.pula?await new Promise(r=>{C.resp=r;C.placa={e:['17','contra sua CA 15'],d:['Acertou',''],b:'<div class="duas"><button data-reage="1">Escudo Arcano</button><button data-reage="0">Deixa bater</button></div>'};if(tela=='combate'){Olho.vai({hu:.86,hl:.7});Olho.pupila('Abjuração');this.pinta()}diz('A Criatura 1 tirou 17 contra sua CA 15. Usar Escudo Arcano?')}):0;C.resp=null;if(!vale())return;
     if(usa){C.eco.r=0;C.esp[0][C.esp[0].indexOf(1)]=0;C.placa={e:['20','sua CA agora'],d:['Segurou','']};C.log.unshift('Escudo Arcano segurou o golpe.');if(tela=='combate'){Olho.materia(5,2);Olho.onda(1)}}
     else{GENTE.nara.pv=Math.max(0,GENTE.nara.pv-8);C.placa={e:['−8','você levou'],d:['Doeu','']};C.log.unshift('A Criatura 1 acertou você: 8 de dano.');if(tela=='combate'){Olho.vai({sangue:(1-GENTE.nara.pv/GENTE.nara.max)*1.1});Olho.onda(1.2);Olho.pisca(60)}}}
   else C.log.unshift(`A ${p.c} errou o Brann.`);
   if(tela=='combate')this.pinta();diz(C.log[0]);await T(1000);if(!vale())return;if(k=='c1')this.solta()}
  C.vez=0;C.rod++;C.minha=true;C.eco={a:1,b:1,r:1};C.placa=null;if(tela=='combate'){Olho.vai(this.palpebra());Olho.onda(.5)}this.solta();if(tela=='combate')this.pinta();diz(`Rodada ${C.rod}. Sua vez.`)},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(Olho.rolando){Olho.apressa()}
  if(D.ac)this.escolhe(D.ac);else if('lanca' in D)this.lanca();else if('fim' in D)this.fim();else if('desf' in D)C.desf&&C.desf();
  else if(D.reage)C.resp&&C.resp(+D.reage);
  else if(D.q){const p=GENTE[D.q];if(!p.mau||p.pv<=0)return;C.alvo=D.q;const a=ACOES.find(x=>x.id==C.sel);if(a&&a.alv&&C.minha)return this.lanca();this.mira();this.pinta();$(`[data-q=${D.q}]`).focus({preventScroll:true})}
  else if(D.pv){const n=GENTE.nara,v=+D.pv;n.pv=Math.max(0,Math.min(n.max,n.pv+v));Olho.vai({sangue:(1-n.pv/n.max)*1.1});if(v<0)Olho.pisca(40);this.pinta();$(`[data-pv="${v}"]`).focus({preventScroll:true});diz(`${n.pv} PV`)}
  else if(D.esp){const[i,j]=D.esp.split(',');C.esp[i][j]=C.esp[i][j]?0:1;this.pinta();$(`[data-esp="${D.esp}"]`).focus({preventScroll:true})}},
 sai(){clearTimeout(C.tm);if(Olho.dado)Olho.guarda();if(C.sel){C.sel=null}C.placa=C.resp?C.placa:null},
 tecla(e){if(/^[1-6]$/.test(e.key)){this.escolhe(ACOES[e.key-1].id,1);return true}
  if(e.key=='Enter'&&C.sel&&!e.target.closest('button')){this.lanca();return true}
  if(e.key=='Escape'&&C.sel){C.sel=null;this.solta();this.pinta();return true}}
};

