const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const largo=()=>innerWidth>=1024;
const d=n=>1+Math.floor(Math.random()*n),espera=ms=>new Promise(r=>setTimeout(r,ms));
const diz=t=>{$('#vozes').textContent=t};
/* olhinho: cada pessoa é um olho. Pálpebra = quanto de vida resta. */
function olhinho(p,{a=1,cls='olhinho',mira=0,sg=0}={}){
 const[c,e,l]=p.iris,h=a<=0?-7:4+15*a,y=20;const cima=`M2 ${y+1}Q50 ${y-2*h} 98 ${y-3}`,baixo=`Q50 ${y+30} 2 ${y+1}Z`;const id='o'+Math.random().toString(36).slice(2,8);
 let f='';for(let i=0;i<22;i++){const t=i/22*6.283,r1=8+(i*7%5),r2=16.2;f+=`M${(50+Math.cos(t)*r1).toFixed(1)} ${(y+Math.sin(t)*r1).toFixed(1)}L${(50+Math.cos(t)*r2).toFixed(1)} ${(y+Math.sin(t)*r2).toFixed(1)}`}
 return`<svg class="${cls}" viewBox="0 0 100 44" aria-hidden="true">${a<=0?`<path d="M2 ${y}Q50 ${y+17} 98 ${y-3}" fill="none" stroke="#dcbfdc" stroke-width="3"/><path d="M20 ${y+7}l-4 9M38 ${y+11}l-2 10M57 ${y+11}l2 10M76 ${y+6}l5 9" stroke="#dcbfdc" stroke-width="2.6" stroke-linecap="round"/>`:`<clipPath id="${id}"><path d="${cima}${baixo}"/></clipPath><path d="M2 ${y+1}Q50 ${y-40} 98 ${y-3}${baixo}" fill="#d391bf"/><g clip-path="url(#${id})"><path fill="#f3e6f1" d="M0-20h100v90H0z"/>${sg?`<path d="M4 22Q14 17 20 21T33 19M9 21Q16 27 24 26M96 18Q86 15 80 20T67 21M90 18Q84 25 76 26${sg>1?'M12 18Q20 11 30 13M88 16Q78 9 70 13M30 32Q38 27 40 33M62 33Q66 27 72 31':''}" fill="none" stroke="#d1274b" stroke-width="2.4" stroke-linecap="round"/>`:''}<g transform="translate(${mira*8} 0)"><circle cx="50" cy="${y}" r="18" fill="#19061f"/><circle cx="50" cy="${y}" r="16.4" fill="${c}"/><path d="${f}" stroke="${e}" stroke-width="1.7"/><path d="${Olho.caminhoPup(p.pup,20)}" transform="translate(50 ${y})" fill="#19061f"/><circle cx="43" cy="${y-7}" r="3" fill="#fff"/></g></g><path d="${cima}" fill="none" stroke="#19061f" stroke-width="4.5" stroke-linecap="round"/>`}</svg>`}
const marca=t=>{const[,p,c]=TIPO[t];return`<svg class="marca-t" viewBox="-13 -13 26 26" aria-hidden="true"><circle r="12" fill="${c}"/><path d="${Olho.caminhoPup(p,16)}" fill="#19061f"/></svg>`};
const lasca=on=>on?'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M1 16C12 3 20 1 27 1S42 6 49 13C40 26 33 29 25 29S9 26 1 16Z" fill="var(--iris)"/><ellipse cx="25" cy="15" rx="3.6" ry="11" fill="var(--tinta)"/></svg>':'<svg viewBox="0 0 50 30" aria-hidden="true"><path d="M2 14Q25 30 48 12" fill="none" stroke="#b793bd" stroke-width="3.5" stroke-linecap="round"/></svg>';
/* fio: cílio afilado entre dois pontos */
const SOME=120,CRESCE=430,chicote=t=>t<=0?0:t>=1?1:1-Math.exp(-6.5*t)*Math.cos(8.2*t)*(1-t*t*t);
const fio=(a,b,w,cls,curva=.12)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(a[0]+b[0])/2+nx*l*curva,my=(a[1]+b[1])/2+ny*l*curva;return`<path class="fio ${cls}" d="M${a[0]+nx*w} ${a[1]+ny*w}Q${mx+nx*w*.6} ${my+ny*w*.6} ${b[0]} ${b[1]}Q${mx-nx*w*.6} ${my-ny*w*.6} ${a[0]-nx*w} ${a[1]-ny*w}Z"/>`};

/* rodada contada no risco, como no caderno do mestre */
const riscos=n=>{let o='',x=0;for(let i=1;i<=n;i++){if(i%5){o+=`<path d="M${x+3} 3Q${x+7} 24 ${x+1} 52Q${x-2} 26 ${x+3} 3Z"/>`;x+=15}else{o+=`<path d="M${x-68} 40Q${x-30} 22 ${x+2} 10Q${x-28} 30 ${x-68} 40Z"/>`;x+=16}}return`<svg class="risco" viewBox="-3 0 ${Math.max(x,15)+6} 56" style="width:${Math.max(x,15)+6}px" aria-hidden="true">${o}</svg>`};

/* ================= COMBATE ================= */
const C={eu:'nara',rod:2,vez:0,alvo:'c1',ali:null,sel:null,circ:0,olha:null,grp:'fix',lista:false,q:'',eco:{a:1,b:1,r:1},resta:null,conc:{},testa:0,log:['Brann acertou a Criatura 1: 31 de dano.','Tessa curou Nara em 12.'],placa:null,minha:true,desf:null,pula:0};
/* criatura com nome revelado vai sem artigo: “Sineiro acertou”, não “A Sineiro” */
const artigo=(k,m,f,s)=>{const p=GENTE[k];return(p.mau&&!/^Criatura/.test(p.c)?s:p.masc?m:f)+p.c},de=k=>artigo(k,'do ','da ','de '),no=k=>artigo(k,'no ','na ','em '),oa=k=>artigo(k,'o ','a ',''),AO=k=>{const t=oa(k);return t[0].toUpperCase()+t.slice(1)};
const vidaTxt=p=>p.pv<=0?'caiu':p.mau?(p.pv/p.max>.99?'inteira':p.pv/p.max>.5?'machucada':'por um fio'):`${p.pv} de ${p.max} PV`;
const GRUPOS=[['fix','Fixadas'],['atq','Ataques'],['mag','Magias'],['bon','Bônus'],['rea','Reação'],['com','Básicas'],['uso','Poderes']],CABE=6;
const livre=(p,c)=>(p.esp_[c-1]||0)-p.gasto[c-1];
const circs=(p,a)=>a.c?p.esp_.map((_,i)=>i+1).filter(c=>c>=a.c&&livre(p,c)>0):[];
const Combate={
 get p(){return GENTE[C.eu]},
 monta(){this.bar=baralho(C.eu)},
 acha(id){return this.bar.find(a=>a.id==id)},
 itens(g){return g=='fix'?this.p.fix.map(i=>this.acha(i)).filter(Boolean).slice(0,CABE):this.bar.filter(a=>a.g.includes(g))},
 /* por que não dá para usar agora; vazio = dá */
 trava(a){const p=this.p;if(C.resta?.id==a.id)return'';if(a.t=='a'&&!C.eco.a&&!(a.arma&&C.resta?.arma))return'Ação já foi';if(a.t=='b'&&!C.eco.b)return'Bônus já foi';if(a.t=='r'&&!C.eco.r)return'Reação já foi';if(a.c&&!circs(p,a).length)return`Sem espaço de ${a.c}º`;if(a.uso&&usosDe(p,a.uso)<1)return'Sem uso';if(a.poc&&a.poc[3]<1)return'Acabou';return''},
 cores(){const i=this.p.iris;Olho.cores({cIris:i[0],cIrisEsc:i[1],cIrisLuz:i[2]});document.body.style.setProperty('--iris-c',i[0])},
 cena(w,h){if(!this.bar)this.monta();const L=largo();this.cores();
  if(C.lista){this.lente(w,h);return}
  const s=L?Math.min(w*.205,h*(h<740?.285:.305)):Math.min(w*.36,h*.135);
  if(!C.sel){Olho.pupila(this.p.pup);Olho.materia(0)}
  Olho.camera({cx:L?w*.53:w*.5,cy:L?h*.462:52+62+s*.80,s,tilt:L?.05:.03,w:L?Math.min(2.5,Math.max(1.95,w*.375/s)):1.95,r:.6});
  Olho.vai({calmo:.3,brilho:1,vinco:.42,ps:C.sel?.8:1,sangue:this.sangue(),...this.palpebra()});this.mira()},
 sangue(){return Math.max(0,1-this.p.pv/this.p.max)*1.1},
 /* a pupila abre até engolir o olho: a lista mora no escuro */
 lente(w,h){const L=largo(),hu=.98,hl=.90,W=1.95,r=2.15;Olho.materia(0);
  if(!L){Olho.camera({cx:w/2,cy:h*.5,s:Math.max(w,h)/.9,tilt:0,w:6,r:.6});Olho.pupila('cheia');Olho.vai({hu:3,hl:3,ps:1.6,gx:0,gy:0,brilho:0,sangue:0,calmo:.5});return}
  const s=Math.min(w*.262,h*.405);Olho.camera({cx:w*.5,cy:h*.468,s,tilt:0,w:W,r});
  const dentro=(x,y)=>{const f=1.03-(x/W)**2;return f>0&&(y>0?y<hu*f+.06:-y<hl*f+.06)};
  Olho.pupila(Array.from({length:128},(_,i)=>{const t=i/128*Math.PI*2;let a=0,b=2.1;for(let k=0;k<20;k++){const m=(a+b)/2;dentro(m*Math.cos(t),m*Math.sin(t))?a=m:b=m}return Math.max(.02,a/r)}));
  Olho.vai({hu,hl,ps:1,gx:0,gy:0,brilho:0,sangue:0,calmo:0,vinco:.42})},
 palpebra:()=>C.minha?{hu:.80,hl:.68}:{hu:.40,hl:.58},
 mira(){if(tela!='combate'||C.lista)return;const a=C.sel&&this.acha(C.sel),k=!C.minha?ORDEM[C.vez][0]:a?.alv=='bom'?C.ali||C.eu:C.alvo;const mo=(ORDEM.length-1)/2||1,x=(ORDEM.findIndex(o=>o[0]==k)-mo)/mo;Olho.vai(a&&!a.alv?{gx:0,gy:0}:{gx:x*.17,gy:.07})},
 html(){this.monta();return`<section class="t cb" aria-label="Combate"><svg class="colo" aria-hidden="true"><path/></svg><svg class="fios" aria-hidden="true"></svg>
  <div class="rod"></div><ol class="ordem" aria-label="Ordem de iniciativa"></ol>
  <div class="placa esq"></div><div class="placa dir"></div>
  <ul class="acoes" aria-label="Ações à mão"></ul><div class="lente" hidden></div><div class="vida"></div><div class="carta"></div>
  <div class="grupos" role="group" aria-label="Que tipo de ação"></div><div class="fim"></div></section>`},
 liga(){this.pinta()},
 pinta(){const c=$('.cb');if(!c)return;$('.cb .acoes.sai')?.remove();const L=largo(),p=this.p;c.classList.toggle('escuro',C.lista);c.style.setProperty('--iris',p.iris[0]);c.style.setProperty('--iris-l',p.iris[2]);
  $('.cb .rod').innerHTML=`<h1 class="disp">Rodada ${C.rod}</h1><ul>${C.log.slice(0,2).map(x=>`<li>${x}</li>`).join('')}</ul>`;
  const A=C.sel&&this.acha(C.sel),bom=A?.alv=='bom';
  $('.cb .ordem').innerHTML=ORDEM.map(([k,i],j)=>{const q=GENTE[k],al=bom?k==(C.ali||C.eu):q.mau&&k==C.alvo,eu=k==C.eu;return`<li><button class="cilio${j==C.vez?' vez':''}${al?' mira':''}${q.pv<=0?' fora':''}" data-q="${k}" ${q.mau||bom?`aria-pressed="${al}"`:''} aria-label="${q.n}, iniciativa ${i}, ${vidaTxt(q)}${j==C.vez?', jogando agora':''}${al?', seu alvo':''}${!q.mau&&!bom&&!eu&&mexe(k)?'. Jogar com '+q.c:''}">${olhinho(q,{a:q.pv/q.max})}<span><b>${q.c}</b><small>${al?bom&&eu?'em você':'seu alvo':j==C.vez?'joga agora':vidaTxt(q)}</small></span></button></li>`}).join('');
  this.acoes();this.vida();this.carta();this.placas();this.grupos();this.lenteHtml();
  $('.cb .fim').innerHTML=`<p class="ainda">${C.minha?'Neste turno você ainda tem':'Você ainda tem'}</p><ul class="eco">${Object.entries(TIPO).map(([k,[t,pp,cc]])=>{const r=k=='a'&&!C.eco.a&&C.resta?.arma?C.resta.n:0,on=C.eco[k]||r;return`<li class="${on?'':'g'}">${olhinho({iris:[k=='a'?p.iris[0]:cc,'#5b2030','#fff'],pup:pp},{a:r?.35:on?1:0})}<span>${r?`falta${r>1?'m':''} ${r}`:t}</span>${on?'':'<span class="so-leitor"> gasta</span>'}</li>`}).join('')}</ul><button class="liso" data-fim>${C.minha?'Encerrar turno':'Pular para mim'}<svg viewBox="0 0 150 24" aria-hidden="true"><path d="M3 4Q75 22 147 2M28 10l-6 9M52 13l-3 9M76 14l1 9M100 13l4 9M123 9l7 8"/></svg></button>`;
  this.arruma()},
 acoes(){const l=C.lista?[]:this.itens(C.grp);$('.cb .acoes').innerHTML=l.map((a,i)=>{const g=this.trava(a);return`<li><button data-ac="${a.id}" class="${C.sel==a.id?'on':''}${g?' gasta':''}" aria-pressed="${C.sel==a.id}"${g?' aria-disabled="true"':''}><span class="nome">${a.n}</span><span class="v">${g||(TIPO[a.t]?.[0]||'De graça')+(a.c?`, ${a.c}º círculo`:a.uso?`, ${usosDe(this.p,a.uso)} de ${this.p.usos.find(u=>u[0]==a.uso)[1]}`:'')}</span></button></li>`}).join('')},
 vida(){const p=this.p,L=largo(),e=p.esp_,cc=C.conc[C.eu];
  const fila=e.length?e.map((t,i)=>!t?'':`<div><span>${i+1}º</span>${Array.from({length:t},(_,j)=>{const on=j>=p.gasto[i];return`<button data-esp="${i},${on?1:0}" aria-pressed="${!on}" aria-label="Espaço de ${i+1}º círculo, ${on?'livre':'gasto'}">${lasca(on)}</button>`}).join('')}</div>`).join(''):p.usos.filter(u=>u[0]!='Conhecimento de Pedras').map(([n,q])=>`<div class="lg"><span>${n}</span>${contaUso(p,n,q,lasca)}</div>`).join('');
  $('.cb .vida').innerHTML=`${cc?`<p class="conc">Concentração em <b>${cc}</b> ${C.testa?`<button data-testa>Testar CD ${C.testa}</button>`:'<button data-larga>Largar</button>'}</p>`:''}<div class="pv"><strong style="--f:${p.pv/p.max}">${p.pv}</strong><span>de ${p.max} PV<br>CA ${p.ca+(C.escudo?5:0)}</span></div><div class="passos" role="group" aria-label="Pontos de vida">${[-10,-1,1,10].map(v=>`<button data-pv="${v}" class="${v<0?'d':'m'}" aria-label="${v<0?'Perder':'Ganhar'} ${Math.abs(v)} PV">${v<0?'−':'+'}${Math.abs(v)}</button>`).join('')}</div><p class="rot">${e.length?'Espaços de magia':'Poderes'}</p><div class="esps${e.length?'':' larga'}">${fila}</div>`},
 resumo:a=>a.x||'',
 carta(){const p=this.p,id=C.lista?C.olha:C.sel,a0=id&&this.acha(id),e=$('.cb .carta');e.classList.toggle('vaz',!a0);
  if(C.resp&&!largo()){e.innerHTML=C.resps.map(([v,t,s],i)=>i?`<button class="deixa" data-reage="${v}">${t}</button>`:`<button class="amendoa" data-reage="${v}">${t}<small>${s}</small></button>`).reverse().join('');e.classList.remove('vaz');return}
  if(!C.minha){e.innerHTML=`<p class="tx"><b>Vez ${de(ORDEM[C.vez][0])}</b>Você só age se for reagir.</p>`;return}
  if(!a0){const fora=C.lista?p.mags.map(MAG).filter(m=>!/^(Ação|Rea)/.test(m.t)).length:0;e.innerHTML=`<p class="tx dica">${C.lista?`Aponte para ver, clique para escolher.${fora?` ${fora} magias demoram demais para o combate.`:''}`:C.resta?`Falta${C.resta.n>1?'m':''} ${C.resta.n}. Toque no alvo.`:!C.eco.a&&!C.eco.b?'Já fez tudo. Pode passar a vez.':!C.eco.a?'A ação já foi. Ainda sobra o bônus.':C.viu?'Escolha uma ação e toque no alvo.':`Escolha uma ação e toque no alvo. ${(o=>`Para jogar com ${oa(o)}, toque no olho ${GENTE[o].masc?'dele':'dela'}.`)(PJS().find(k=>GENTE[k].cla!=p.cla))}`}</p>`;return}
  const cs=circs(p,a0),ci=C.sel==id&&C.circ||cs[0]||a0.c,a=noCirc(a0,p,ci),tr=this.trava(a0),al=a.alv=='bom'?(C.ali||C.eu):C.alvo,fx=p.fix.includes(id);
  const inf=[a.det,a.alc&&a.alc!=a.v?a.alc:'',a.conc?'concentração':'',tr].filter(Boolean).join('. ');
  e.innerHTML=`<div class="tx"><h2 class="disp">${a.n}</h2><p class="inf">${inf}</p><p class="rs">${this.resumo(a)}</p><div class="op">${!C.lista&&cs.length>1?`<span class="cs" role="group" aria-label="Círculo do espaço">${cs.map(c=>`<button data-circ="${c}" aria-pressed="${c==ci}" aria-label="Usar espaço de ${c}º círculo">${c}º</button>`).join('')}</span>`:''}${id!='oportunidade'?`<button class="lk" data-fixa="${id}">${fx?'Desafixar':'Fixar'}</button>`:''}${a.m?`<button class="lk" data-le="${id}">Ler tudo</button>`:''}</div></div>${C.lista?'':a.t=='r'?`<p class="tx dica gd">Guarde para o turno deles. Na hora eu pergunto.</p>`:`<button class="amendoa${C.abre?' abre':''}" data-lanca${tr?' disabled':''}>${a.alv?(a.m?'Lançar':a.uso?'Usar':'Atacar'):a.poc?'Beber':a.m?'Lançar':'Usar'}<small>${a.alv?(al==C.eu?'em você':no(al)):a.c?'espaço de '+ci+'º':a.eu?'em você':a.t=='b'?'ação bônus':a.t=='-'?'não gasta nada':'gasta a ação'}</small></button>`}`;C.abre=0},
 placas(){const a0=C.sel&&!C.lista&&this.acha(C.sel),a=a0&&noCirc(a0,this.p,C.circ),E=$('.cb .placa.esq'),D=$('.cb .placa.dir'),q=C.placa;
  const o=q?q:C.minha&&!C.lista?(a?{e:[a.atk?sg(a.atk):a.cd?'CD '+a.cd:a.d?'':a.v&&a.v.length<8?a.v:'',a.atk?'para acertar':a.sv?'de '+a.sv:''],d:[a.d?txD(a.d).replace(/([+−])/,'\u200b$1'):'',a.rep>1?`${a.tipo}, ${a.rep} vezes`:a.tipo]}:{e:['Sua vez',''],d:['','']}):{e:['',''],d:['','']};
  E.innerHTML=o.e[0]?`<span class="g">${o.e[0]}</span><p>${o.e[1]}</p>`:'';D.innerHTML=(!largo()&&o.e[0]&&o.e[1]?`<p class="soma"><b>${o.e[0]}</b> ${o.e[1]}</p>`:'')+(o.d[0]?`<span class="g">${o.d[0]}</span><p>${o.d[1]}</p>${o.b||''}`:o.b||'');D.classList.toggle('longa',(o.d[0]||'').length>6)},
 grupos(){$('.cb .grupos').innerHTML=GRUPOS.map(([g,n])=>{const q=this.itens(g).length;return q?`<button data-g="${g}" aria-pressed="${C.lista?g==C.lg:g==C.grp}">${n}</button>`:''}).join('')},
 /* ---- a lista dentro da pupila ---- */
 lenteHtml(){const e=$('.cb .lente');e.hidden=!C.lista;if(!C.lista){e.innerHTML='';return}
  if(!$('#cq'))e.innerHTML=`<label class="acha"><span class="so-leitor">Achar ação pelo nome</span><input id="cq" type="search" placeholder="Digite o nome" aria-label="Achar ação pelo nome" autocomplete="off" spellcheck="false"></label><button class="fechal" data-fechal>Fechar</button><div class="cols"></div>`,$('#cq').value=C.q,$('#cq').addEventListener('input',ev=>{C.q=ev.target.value;C.olha=null;this.cols();this.carta()}),$('.cb .cols').addEventListener('pointerover',ev=>{const b=ev.target.closest('[data-ac]');if(b&&ev.pointerType=='mouse'&&C.olha!=b.dataset.ac){C.olha=b.dataset.ac;this.carta()}}),$('.cb .cols').addEventListener('focusin',ev=>{const b=ev.target.closest('[data-ac]');if(b){C.olha=b.dataset.ac;this.carta()}});
  this.cols()},
 filtra(){const q=semAc(C.q.trim()),n=a=>{const s=semAc(a.n);return s.startsWith(q)?0:s.split(/[ -]/).some(x=>x.startsWith(q))?1:s.includes(q)?2:9};return this.bar.filter(a=>a.id!='oportunidade'&&n(a)<9).sort((a,b)=>n(a)-n(b)||!!this.trava(a)-!!this.trava(b))},
 cols(){const p=this.p,u=$('.cb .cols'),it=a=>{const g=this.trava(a);return`<li><button data-ac="${a.id}" class="${g?'gasta':''}${p.fix.includes(a.id)?' fx':''}${C.olha==a.id?' ol':''}"><b>${a.n}</b><small>${[g||(a.atk?'acerta '+sg(a.atk):a.cd?a.sv+' '+a.cd:a.cura?'cura '+a.v:a.id in VALE?a.v:a.uso?`${usosDe(p,a.uso)} de ${p.usos.find(u=>u[0]==a.uso)[1]}`:''),a.t=='b'?'bônus':a.t=='r'?'reação':''].filter(Boolean).join(', ')}</small></button></li>`};
  if(C.q.trim()){const l=this.filtra().slice(0,largo()?5:12);if(!C.olha&&l[0]){C.olha=l[0].id}u.className='cols acho';u.innerHTML=l.length?`<ul>${l.map(it).join('')}</ul>`:'<p class="disp">Você não tem essa preparada.</p>';this.li=l;return}
  const l=this.itens(C.lg);u.className='cols'+(C.lg=='mag'?'':' um');this.li=l;
  if(C.lg!='mag'){u.innerHTML=`<ul>${l.map(it).join('')}</ul>`;return}
  const tr=l.filter(a=>!a.c);u.innerHTML=`<section class="truq"><h3><b>Truques</b></h3><ul>${tr.map(it).join('')}</ul></section><div class="circ">`+[1,2,3,4,5,6,7,8,9].map(c=>{const q=l.filter(a=>a.c==c);if(!q.length)return'';const t=p.esp_[c-1]||0;return`<section class="${livre(p,c)?'':'seca'}"><h3><b>${c}º</b><span aria-label="${livre(p,c)} de ${t} espaços">${Array.from({length:t},(_,j)=>lasca(j>=p.gasto[c-1])).join('')}</span></h3><ul>${q.map(it).join('')}</ul></section>`}).join('')+'</div>'},
 abreLista(g='mag',q=''){if(!C.minha)return;clearTimeout(C.tm);Olho.guarda();C.lista=true;C.lg=g;C.q=q;C.olha=null;C.sel=null;C.placa=null;this.cena(innerWidth,innerHeight);this.pinta();if(largo()||q){const i=$('#cq');i.focus({preventScroll:true});i.setSelectionRange(9,9)}},
 fechaLista(){C.lista=false;C.q='';C.olha=null;$('.cb .lente').innerHTML='';this.cena(innerWidth,innerHeight)},
 arruma(){const L=largo(),w=innerWidth,h=innerHeight,c=$('.cb');if(!c)return;const S=Olho.alvo,B=Olho.borda;
  if(C.lista){this.colo();this.g=null;$('.cb .fios').innerHTML='';Olho.mexeu=null;const x=L?Math.max(w<1200?318:330,w*.27):16;c.style.setProperty('--gx',x+'px');const e=c;if(L){e.style.setProperty('--cx',S.cx+'px');e.style.setProperty('--cy',S.cy+'px');e.style.setProperty('--s',S.s+'px')}Olho.quieta($$('.rod ul,.vida .pv,.vida .passos,.esps,.carta .tx,.grupos,.fim .eco,.fim .liso',c));return}
  const op=this.op={...S,hu:.8,hl:.68},u=S.s/300;
  const pos=(e,p)=>{e.style.setProperty('--x',p[0].toFixed(1)+'px');e.style.setProperty('--y',p[1].toFixed(1)+'px')};
  /* cada rótulo ocupa a largura que tem; a sobra vira respiro */
  const reparte=(els,ini,fim,min)=>{const l=els.map(e=>e.offsetWidth),soma=l.reduce((a,b)=>a+b,0),g=Math.min(Math.max(min,(fim-ini-soma)/Math.max(1,els.length-1)),w*.09);let x=ini+Math.max(0,(fim-ini-soma-g*(els.length-1))/2);return l.map(v=>{const p=x;x+=v+g;return p})};
  const cil=$$('.cilio',c),px0=L?reparte(cil,Math.max(S.cx-S.s*S.w*.83,w<1200?236:h<800?250:0),Math.min(S.cx+S.s*S.w*.91,w-(w<1200?72:24)),w<1200?6:14):cil.map((e,i)=>S.cx+(-1+i*.5)*(w*.5-46));
  const G=this.g={L,u,xs:px0.map((v,i)=>(v+(L?34:0)-S.cx)/S.s/1.07),cs:[],xa:[],as:[]};
  cil.forEach((e,i)=>{const x=G.xs[i],kt=(L?.21:.13)+(L&&x<-.9?.03:0);G.cs.push([e.classList.contains('mira'),e.classList.contains('vez'),kt]);pos(e,B(x+x*.07,kt+(L?(x<-.9?.1:.085):.16),true,op))});
  const AB=$$('.acoes button',c);
  if(L&&AB.length){/* todo cílio nasce na pálpebra: o último rótulo pode sair do olho, a raiz dele não. Se não couber, os nomes quebram em duas linhas */
   const P=S.s*S.w*.80,ini=Math.max(w<1200?262:300,S.cx-P),ac=$('.acoes',c),fim=()=>Math.min(w-20,S.cx+P+AB.at(-1).offsetWidth);let vao=30;
   ac.classList.remove('quebra');const soma=()=>AB.reduce((a,e)=>a+e.offsetWidth,0);if(soma()+vao*(AB.length-1)>fim()-ini)ac.classList.add('quebra');vao=Math.min(vao,Math.max(4,(fim()-ini-soma())/Math.max(1,AB.length-1)));
   G.xa=reparte(AB,ini,fim(),vao).map(v=>(v-13*u-S.cx)/S.s);AB.forEach((e,i)=>{const x=G.xa[i],b=B(x,.13,false,op),b2=B(x+.35,.13,false,op),an=Math.atan2(b2[1]-b[1],b2[0]-b[0])*.6;pos(e,[b[0]+13*u,b[1]+2]);e.style.setProperty('--a',an.toFixed(3)+'rad');G.as.push(e.classList.contains('on')?'on':e.classList.contains('gasta')?'':'c')})}
  this.colo();this.fios();Olho.mexeu=()=>tela=='combate'&&this.fios();
  const y=B(0,0,false,op)[1];c.style.setProperty('--vy',Math.round(y+(h<800?50:60))+'px');
  const E=$('.placa.esq',c),D=$('.placa.dir',c),g=Math.max(34,S.s*.2);E.style.setProperty('--g',g+'px');D.style.setProperty('--g',g+'px');
  pos(E,[S.cx-S.s*.9,S.cy+S.s*.05]);pos(D,L?[S.cx+S.s*.84,S.cy-S.s*.02]:[0,y+16]);
  c.style.setProperty('--gx',L?Math.max(w<1200?318:330,w*.27)+'px':'16px');
  Olho.quieta($$('.rod ul,.cilio,.acoes button,.vida .pv,.vida .passos,.esps,.carta .tx,.grupos,.fim .eco,.fim .liso',c).concat($$('.placa>*',c),$$('.cb .risco')))},
 /* a sombra debaixo do olho: tudo que se lê e se mexe mora nela */
 colo(){const L=largo(),w=innerWidth,h=innerHeight,p=$('.cb .colo path');if(C.lista&&!L){p.setAttribute('d','');return}const S=Olho.alvo,m=L?C.lista?S.cy+S.s*1.02:S.cy+S.s*.93+58:Olho.borda(0,0,false,this.op||S)[1]+22,l=L?Math.min(h-300,S.cy+S.s*.42):m-26;p.setAttribute('d',L?`M0 ${l}C${w*.2} ${l} ${w*.24} ${m} ${w*.5} ${m}S${w*.8} ${l+30} ${w} ${l+30}V${h}H0Z`:`M0 ${l}Q${w/2} ${m+22} ${w} ${l}V${h}H0Z`)},
 /* cílios: os grandes seguram quem está na luta, os outros são só cílio. A raiz acompanha a pálpebra. */
 fios(){const e=$('.cb .fios');if(!e||!this.g)return;const{L,u,xs,cs,xa,as}=this.g,op=this.op,st={...op,hu:Olho.E.hu,hl:Olho.E.hl},B=Olho.borda;let f='';
  for(let i=0;i<23;i++){const x=-1.62+i*.147,pt=Math.min(...xs.map(a=>Math.abs(a-x)));if(!L&&Math.abs(x)>1.3||pt<.05)continue;const v=((i*37)%10)/10,cp=(L?.13:.08)+(L?.08:.04)*v-(xs.some(a=>x>a-.1&&x<a+.5)?.06:0);f+=fio(B(x,-.015,true,st),B(x+x*.13+.03*(v-.5),cp,true,st),(7+3*v)*u,'',.16*Math.sign(x||1))}
  xs.forEach((x,i)=>{const[on,vz,kt]=cs[i];f+=fio(B(x,-.02,true,st),B(x+x*.06,kt,true,op),(on||vz?14:10)*u,on?'on':vz?'c':'',.10*Math.sign(x||1))});
  if(L){const br=this.br,t=br?performance.now()-br.t0:9e9,
    /* k: quanto do cílio já saiu da pálpebra. Passa de 1 e volta, como chicote */
    um=(x,cl,k)=>{if(k<=.02)return;f+=fio(B(x-.03,-.01,false,st),B(x-.055+x*.02+(1-k)*.16*(br?.dir||1),(cl=='on'?.40:.31)*k,false,op),(cl=='on'?15:9)*u*Math.min(1,.35+k*.65),cl,.07+(1-k)*.3)};
   const velho=(br?.xa||[]).map((x,i)=>{const p=Math.min(1,t/SOME);return[x,br.gi[i]*(1-p*p)]});
   this.gi=xa.map((x,i)=>br?chicote((t-br.at(i))/CRESCE):1);
   velho.forEach(([x,k],i)=>um(x,br.as[i],k));xa.forEach((x,i)=>um(x,as[i],this.gi[i]));
   const cobre=[...velho,...xa.map((x,i)=>[x,this.gi[i]])];
   for(let i=0;i<30;i++){const x=-1.5+i*.103;const k=1-Math.min(1,Math.max(0,...cobre.map(([a,g])=>x>a-.09&&x<a+.02?g:0)));if(k<.05)continue;f+=fio(B(x,-.005,false,st),B(x*1.03,(.075+.03*((i*7)%4)/3)*k,false,st),3.6*u,'',.12*Math.sign(x||1))}}
  e.innerHTML=f},

 /* trocar de grupo: a pálpebra aperta e engole os cílios velhos, depois solta os novos em onda,
    do lado da aba clicada. Os botões já valem no primeiro quadro; só o desenho chega depois. */
 brota(de,velhos){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const L=largo(),ord=GRUPOS.map(x=>x[0]),dir=ord.indexOf(C.grp)<ord.indexOf(de)?-1:1,ns=$$('.cb .acoes button'),N=ns.length,at=i=>70+(dir>0?i:N-1-i)*(L?34:22);
  const br=this.br={t0:performance.now(),dir,at,xa:velhos?.xa||[],as:velhos?.as||[],gi:velhos?.gi||[]};
  if(velhos?.dom){const v=velhos.dom;v.classList.add('sai');v.setAttribute('aria-hidden','true');v.inert=true;$('.cb').append(v);[...v.querySelectorAll('button')].forEach(b=>b.animate({opacity:[1,0],translate:['0 0',L?'0 -26px':'0 -10px']},{duration:SOME,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}));setTimeout(()=>v.remove(),SOME)}
  ns.forEach((b,i)=>[...b.children].forEach((e,j)=>e.animate({clipPath:['inset(0 -20px 100% -20px)','inset(-12px -20px -12px -20px)'],translate:['0 -20px','0 0']},{duration:300,delay:at(i)+j*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})));
  Olho.vai({hl:.47,hu:.74,gx:dir*-.05,gy:-.10});clearTimeout(this.tb);this.tb=setTimeout(()=>{if(tela!='combate'||C.lista||!C.minha)return;Olho.vai(this.palpebra());this.mira()},SOME+10);
  const fim=70+N*34+CRESCE,anda=()=>{if(this.br!=br)return;if(tela!='combate'||performance.now()-br.t0>fim)this.br=null;else requestAnimationFrame(anda);if(tela=='combate')this.fios()};if(L)anda();else this.br=null},
 escolhe(id,tecla){const a=this.acha(id);if(!a||!C.minha)return;if(C.sel==id&&!C.lista&&!Olho.dado)return a.t=='r'?0:this.lanca();
  const tr=this.trava(a);if(tr){diz(tr);if(C.lista){C.olha=id;this.carta();return}C.placa={e:[tr.replace(/ .*/,''),tr.replace(/^\S+ /,'')],d:['','']};this.placas();return}
  Olho.guarda();if(C.resta&&!(a.arma&&C.resta.arma))C.resta=null;const daLista=C.lista;if(daLista){C.lista=false;C.q='';C.olha=null;$('.cb .lente').innerHTML='';C.grp=this.itens(C.grp).length>CABE?'fix':C.grp}
  C.sel=id;C.circ=circs(this.p,a)[0]||0;C.ali=null;C.placa=null;C.abre=1;if(daLista)this.cena(innerWidth,innerHeight);Olho.pupila('cheia');Olho.vai({ps:.8});Olho.materia(a.mat,6);this.mira();this.pinta();diz(`${a.n}. ${a.det||''}`);if(!tecla)($(`.acoes [data-ac="${id}"]`)||$('[data-lanca]'))?.focus({preventScroll:true})},
 solta(){if(tela!='combate'||C.lista)return;if(C.sel&&C.minha)return;Olho.materia(0);Olho.pupila(this.p.pup);Olho.vai({ps:1});this.mira()},
 foto(){const g={};for(const k in GENTE)g[k]=[GENTE[k].pv,GENTE[k].gasto&&[...GENTE[k].gasto],GENTE[k].uso&&{...GENTE[k].uso}];const po=this.p.bolsa.map(b=>b[3]),s=structuredClone({eco:C.eco,resta:C.resta,conc:C.conc,log:C.log,testa:C.testa});return()=>{for(const k in g){GENTE[k].pv=g[k][0];if(g[k][1]){GENTE[k].gasto=g[k][1];GENTE[k].uso=g[k][2]}}this.p.bolsa.forEach((b,i)=>b[3]=po[i]??b[3]);Object.assign(C,s,{sel:null,placa:null,desf:null});Olho.guarda();this.solta();Olho.vai({sangue:this.sangue()});this.pinta();diz('Desfeito.')}},
 lanca(){const a0=this.acha(C.sel);if(!a0||a0.t=='r'||!C.minha||this.trava(a0))return;const p=this.p,cont=C.resta&&(C.resta.id==a0.id||C.resta.arma&&a0.arma);const ci=C.circ||0,a=noCirc(a0,p,ci);
  let alvo=a.alv=='bom'?C.ali||C.eu:a.alv?C.alvo:C.eu;const al=GENTE[alvo];C.desf=this.foto();
  /* quem tem vários ataques ou raios continua com a mão armada */
  if(cont){if(--C.resta.n<1)C.resta=null}else{if(a.t=='a')C.eco.a=0;if(a.t=='b')C.eco.b=0;if(a.c)p.gasto[ci-1]++;if(a.uso)p.uso[a.uso]=(p.uso[a.uso]||0)+1;if(a.poc)a.poc[3]--;const n=a.arma?p.nAtq:a.rep||1;C.resta=n>1?{n:n-1,arma:a.arma,id:a.id}:null}
  const seg=C.resta;if(!seg){C.sel=null}
  if(a.conc){if(C.conc[C.eu]&&C.conc[C.eu]!=a.n)C.log.unshift(`${p.c} largou ${C.conc[C.eu]}.`);C.conc[C.eu]=a.n;C.testa=0}
  const DESF='<div class="duas"><button data-desf>Desfazer</button></div>',fim=(e,d2,log)=>{C.placa={e,d:d2,b:DESF};C.log.unshift(log);Olho.onda(.6);if(!C.sel)Olho.materia(a.mat,2);clearTimeout(C.tm);C.tm=setTimeout(()=>this.solta(),1300);this.pinta();diz(log)};
  if(a.surto){C.eco.a=1;C.resta=null;return fim(['De novo',''],['+1','ação neste turno'],`${p.c} usou Surto de Ação.`)}
  const rolaD=(d0,v=1)=>{let t=d0[2]*1;for(let i=0;i<d0[0]*v;i++)t+=d(d0[1]);return t};
  if(a.cura){const v=rolaD(a.d),q=Math.min(v,al.max-al.pv);al.pv+=q;Olho.vai({sangue:this.sangue()});return fim(['+'+v,'PV'],[al.pv+'',alvo==C.eu?'você agora':al.c+' agora'],`${a.n} ${alvo==C.eu&&a.eu?'':no(alvo)+' '}curou ${v}.`.replace('  ',' '))}
  if(a.alv!='mau')return fim([a.feito||(a.alv?'Feito':'Pronto'),a.alv?(alvo==C.eu?'em você':no(alvo)):''],[a.det&&a.det.length<14?a.det:'',''],a.alv?`${a.n} ${no(alvo)}.`:`${p.c}: ${a.n}.`);
  const n=+new URLSearchParams(location.search).get('dado')||d(20),crit=a.atk&&n>=(a.arma?p.crit:20);
  let dano=a.d?rolaD(a.d,crit?2:1)+(!cont&&a.um?a.um:0):0,ok,E;
  if(a.atk){ok=crit||n>1&&n+a.atk>=al.ca;E=[String(n+a.atk),`${n} no dado, contra CA ${al.ca}`]}else{const b=5;ok=n+b<a.cd;E=[String(n+b),`${a.sv} da ${al.c}, CD ${a.cd}`];if(!ok)dano=a.c?(/metade/.test(a.m?.fx.join(' ')||'')?Math.floor(dano/2):0):p.sub=='evocador'?Math.floor(dano/2):0}
  C.placa={e:['',''],d:['','']};Olho.materia(0);Olho.vai({hu:.92,hl:.78,gx:0,gy:0});this.pinta();
  if(a.atk)rolou(C.eu,a.n,n,n+a.atk,dano&&ok?dano+' de dano':'');Olho.rola(n,{pousa:()=>{const dn=a.atk&&!ok?0:dano;al.pv=Math.max(0,al.pv-dn);const so=!a.d;
    C.placa={e:E,d:so?[ok?'Pegou':'Resistiu',ok?a.n:'']:dn?[String(dn),`${a.tipo}${crit?', crítico':a.cd&&!ok?', metade':''}`]:[n==1?'Nem perto':a.atk?'Errou':'Escapou',''],b:DESF};
    C.log.unshift(so?`${a.n} na ${al.c}: ${ok?'pegou':'resistiu'}.`:dn?`${a.n} na ${al.c}: ${dn} ${a.tipo}.`:`${a.n} na ${al.c}: errou.`);
    Olho.vai(this.palpebra());if(dn||so&&ok)Olho.onda(crit?1.7:.85);if(al.pv<=0){const o=ORDEM.find(o=>GENTE[o[0]].mau&&GENTE[o[0]].pv>0);if(o)C.alvo=o[0]}
    if(tela=='combate'){this.pinta();$$('.cb .placa').forEach(x=>x.classList.add('bate'));if(dn)$(`[data-q=${alvo}]`)?.classList.add('leva')}
    diz(`${C.log[0]} ${E[0]}, ${E[1]}.`);
    clearTimeout(C.tm);C.tm=setTimeout(()=>{Olho.guarda();this.solta()},seg?900:2400)}})},
 leva(k,dn,quem){const q=GENTE[k];q.pv=Math.max(0,q.pv-dn);if(C.conc[k]&&dn){if(k==C.eu)C.testa=Math.max(10,Math.floor(dn/2));}},
 /* troca de pessoa: o olho pisca e abre sendo outro */
 vira(k){if(k==C.eu)return;if(!mexe(k)){const t=`Só ${CP().gente.find(g=>g.pj==k)?.n||'outra pessoa'} joga com ${oa(k)}.`;if(C.log[0]!=t)C.log.unshift(t);this.pinta();return diz(t)}clearTimeout(C.tm);Olho.guarda();C.rot=(C.rot||0)+1;C.resp=null;Object.assign(C,{eu:k,viu:1,vez:ORDEM.findIndex(o=>o[0]==k),minha:true,sel:null,placa:null,resta:null,desf:null,lista:false,grp:'fix',q:'',eco:{a:1,b:1,r:1},testa:0,escudo:0,ali:null});this.monta();$('.cb .lente').innerHTML='';this.cena(innerWidth,innerHeight);Olho.pisca(130);this.pinta();diz(`Agora você joga com ${GENTE[k].n}.`)},
 async fim(){if(!C.minha){C.pula=1;C.resp&&C.resp(0);return}
  clearTimeout(C.tm);Olho.guarda();if(C.lista)this.fechaLista();Object.assign(C,{minha:false,sel:null,placa:null,desf:null,resta:null,pula:0,escudo:0});this.solta();
  const rot=C.rot=(C.rot||0)+1,vale=()=>C.rot==rot,ini=ORDEM.findIndex(o=>o[0]==C.eu),eu=C.eu,E=GENTE[eu];const T=ms=>C.pula||Olho.calmo?espera(C.pula?0:500):espera(ms);
  const pergunta=async(placa,resps)=>{C.resps=resps;const r=await new Promise(r=>{C.resp=r;C.placa={...placa,b:`<div class="duas">${resps.map(([v,t])=>`<button data-reage="${v}">${t}</button>`).join('')}</div>`};if(tela=='combate'){Olho.vai({hu:.86,hl:.7});Olho.pupila('Abjuração');this.pinta()}diz(`${placa.e.join(' ')}. ${placa.d.join(' ')}. ${resps[0][1]}?`)});C.resp=null;return r};
  const vivo=()=>ORDEM.map(o=>GENTE[o[0]]).find(x=>x.mau&&x.pv>0),bate=(n,dn,tx)=>{const v=vivo();if(v){v.pv=Math.max(0,v.pv-dn);C.log.unshift(`${n} ${tx} ${oa(ORDEM.find(o=>GENTE[o[0]]==v)[0])}: ${dn} de dano.`)}};
  for(let j=1;j<ORDEM.length;j++){const i=(ini+j)%ORDEM.length,[k]=ORDEM[i],p=GENTE[k];if(i==0)C.rod++;if(p.pv<=0)continue;C.vez=i;C.placa=null;if(tela=='combate')Olho.vai(this.palpebra());this.mira();if(tela=='combate')this.pinta();await T(650);if(!vale())return;
   const fr=Math.max(.2,p.nv<11?p.nv/10:1),ou=GENTE[PJS().filter(x=>x!=eu).sort((a,b)=>(GENTE[b].cla=='mago')-(GENTE[a].cla=='mago'))[0]];if(p.cla=='mago')bate(p.c,24*fr|0,'queimou');else if(p.cla=='guerreiro')bate(p.c,31*fr|0,'acertou');
   else if(p.cla=='clerigo'){const f=PJS().filter(x=>x!=k).map(x=>GENTE[x]).sort((a,b)=>a.pv/a.max-b.pv/b.max)[0];if(f.pv<f.max){const v=14*fr|0;f.pv=Math.min(f.max,f.pv+v);C.log.unshift(`${p.c} curou ${f.c} em ${v}.`)}else C.log.unshift(p.c+' rezou baixinho e ficou de olho.')}
   else if(!p.mau)bate(p.c,26*fr|0,'acertou');
   else if(k==MAUS()[0]&&ou&&E.tal.some(t=>t.n=='Sentinela')){const r=C.eco.r&&!C.pula?await pergunta({e:['Sentinela',`ela bateu ${ou.masc?'no':'na'} ${ou.c} do seu lado`],d:['Revida?','']},[[1,'Bater de volta','gasta a reação'],[0,'Deixar']]):0;if(!vale())return;ou.pv=Math.max(0,ou.pv-13);
     if(r){C.eco.r=0;const w=E.armas[0],D=danoArma(E,w);let t=D[2];for(let z=0;z<D[0];z++)t+=d(D[1]);p.pv=Math.max(0,p.pv-t);C.placa={e:['Parou','ela não anda mais'],d:[t+'','de dano cortante']};C.log.unshift(`Sentinela: ${E.c} revidou, ${t} de dano.`);Olho.onda(1)}else C.log.unshift(`${AO(k)} acertou ${ou.c}: 13 de dano.`)}
   else if(k==MAUS()[0]){const gd=E.nv<3?3:E.nv<5?5:E.nv<11?9:17,ca=E.ca,cs=E.preps.has('escudo-arcano')?circs(E,{c:1}):[];const r=C.eco.r&&cs.length&&!C.pula?await pergunta({e:[ca+2+'','contra sua CA '+ca],d:['Acertou','']},[[1,'Escudo Arcano',`CA ${ca+5}, espaço de ${cs[0]}º`],[0,'Deixa bater']]):0;if(!vale())return;
     if(r){C.eco.r=0;E.gasto[cs[0]-1]++;C.escudo=1;C.placa={e:[ca+5+'','sua CA agora'],d:['Segurou','']};C.log.unshift('Escudo Arcano segurou o golpe.');if(tela=='combate'){Olho.materia(5,2);Olho.onda(1)}}
     else{this.leva(eu,gd);C.placa={e:['−'+gd,'você levou'],d:['Doeu',C.testa?'Teste a concentração':'']};C.log.unshift(`${AO(k)} acertou você: ${gd} de dano.`);if(tela=='combate'){Olho.vai({sangue:this.sangue()});Olho.onda(1.2);Olho.pisca(60)}}}
   else C.log.unshift(`${AO(k)} errou ${oa(PJS().find(x=>x!=eu&&GENTE[x].cla!='mago')||eu)}.`);
   if(tela=='combate')this.pinta();diz(C.log[0]);await T(1000);if(!vale())return;if(p.mau)this.solta()}
  if(ini==0)C.rod++;Object.assign(C,{vez:ini,minha:true,eco:{a:1,b:1,r:1},placa:null,escudo:0,grp:'fix'});if(tela=='combate'){Olho.vai(this.palpebra());Olho.onda(.5)}this.solta();if(tela=='combate')this.pinta();diz(`Rodada ${C.rod}. Sua vez.`)},
 fixa(id){const f=this.p.fix,i=f.indexOf(id);if(i>=0)f.splice(i,1);else if(f.length>=CABE){C.aviso=1;$('.cb .carta .op').innerHTML=`<span>Já tem ${CABE}. Trocar por qual?</span>${f.map(x=>`<button class="lk" data-troca="${x}|${id}">${this.acha(x)?.n||x}</button>`).join('')}`;return}else f.push(id);diz(i>=0?'Saiu das fixadas.':'Fixada.');this.pinta();$(`[data-fixa="${id}"]`)?.focus({preventScroll:true})},
 grupo(g){if(!C.minha)return;if(C.resta&&!C.resta.arma)C.resta=null;if(this.itens(g).length>CABE){if(C.lista&&C.lg==g)return this.fecha();return this.abreLista(g)}const v=C.lista,de=C.grp,muda=v||g!=de;let ve=null;if(muda&&!v&&this.g)ve={xa:this.g.xa,as:this.g.as,gi:this.gi||this.g.xa.map(()=>1),dom:$('.cb .acoes').cloneNode(true)};if(v)this.fechaLista();C.grp=g;C.sel=null;C.placa=null;this.solta();this.pinta();if(muda)this.brota(v?C.lg:de,ve);$(`[data-g=${g}]`)?.focus({preventScroll:true})},
 fecha(){this.fechaLista();this.pinta()},
 clique(e){const b=e.target.closest('button');if(!b){if(C.lista&&!e.target.closest('.lente,.carta,.vida,input'))this.fecha();return}const D=b.dataset,p=this.p;
  if(Olho.rolando){Olho.apressa()}
  if(D.ac)this.escolhe(D.ac);else if(D.g)this.grupo(D.g);else if('fechal' in D)this.fecha();else if('lanca' in D)this.lanca();else if('fim' in D)this.fim();else if('desf' in D)C.desf&&C.desf();
  else if(D.reage)C.resp&&C.resp(+D.reage);
  else if(D.circ){C.circ=+D.circ;this.pinta();$(`[data-circ="${D.circ}"]`)?.focus({preventScroll:true})}
  else if(D.fixa)this.fixa(D.fixa);else if(D.troca){const[a,n]=D.troca.split('|');p.fix[p.fix.indexOf(a)]=n;this.pinta()}
  else if(D.le){Busca.abre(1);$('#bq').value=MAG(D.le).n;Busca.pinta()}
  else if('larga' in D){C.log.unshift(`${p.c} largou ${C.conc[C.eu]}.`);delete C.conc[C.eu];this.pinta()}
  else if('testa' in D){const n=+new URLSearchParams(location.search).get('dado')||Math.max(d(20),p.tal.some(t=>t.n=='Conjurador Bélico')?d(20):0),t=n+p.sv.CON,ok=t>=C.testa,cd=C.testa,nm=C.conc[C.eu];Olho.rola(n,{pousa:()=>{C.testa=0;if(!ok)delete C.conc[C.eu];C.placa={e:[t+'',`${n} no dado, CD ${cd}`],d:[ok?'Segurou':'Perdeu',nm]};C.log.unshift(`Concentração em ${nm}: ${ok?'segurou':'perdeu'}.`);if(tela=='combate')this.pinta();clearTimeout(C.tm);C.tm=setTimeout(()=>{Olho.guarda();this.solta()},1800)}})}
  else if(D.q){const q=GENTE[D.q],a=C.sel&&this.acha(C.sel);if(q.pv<=0&&q.mau)return;
   if(a?.alv=='bom'&&C.minha){if(q.mau){if(a.id!='centelha')return diz('Essa é para aliado.');return}C.ali=D.q;return this.lanca()}
   if(!q.mau){if(!C.resp)this.vira(D.q);return}
   C.alvo=D.q;if(a&&a.alv&&C.minha)return this.lanca();this.mira();this.pinta();$(`[data-q=${D.q}]`).focus({preventScroll:true})}
  else if(D.pv){const v=+D.pv;if(v<0)this.leva(C.eu,-v);else p.pv=Math.min(p.max,p.pv+v);Olho.vai({sangue:this.sangue()});if(v<0)Olho.pisca(40);this.pinta();$(`[data-pv="${v}"]`).focus({preventScroll:true});diz(`${p.pv} PV`)}
  else if(D.esp){const[i,on]=D.esp.split(',').map(Number);p.gasto[i]+=on?1:-1;this.pinta()}
  else if(D.us){const[n,on]=D.us.split('|');p.uso[n]=(p.uso[n]||0)+(+on?1:-1);this.pinta()}},
 sai(){clearTimeout(C.tm);if(Olho.dado)Olho.guarda();if(C.lista){C.lista=false;C.q=''}C.sel=null;C.resta=C.resta?.arma?C.resta:null;C.placa=C.resp?C.placa:null},
 tecla(e){const inp=e.target.id=='cq';
  if(e.key=='Escape'){if(C.lista){this.fecha();return true}if(C.sel){C.sel=null;if(!C.resta?.arma)C.resta=null;this.solta();this.pinta();return true}return}
  if(C.lista){const l=this.li||[];if(e.key=='Enter'&&inp){const a=l.find(x=>x.id==C.olha)||C.q.trim()&&l[0];if(a)this.escolhe(a.id,1);return true}
   if(/^Arrow(Up|Down)$/.test(e.key)&&l.length){const i=l.findIndex(x=>x.id==C.olha),n=l[Math.max(0,Math.min(l.length-1,i+(e.key=='ArrowDown'?1:-1)))];C.olha=n.id;$$('.cb .cols .ol').forEach(x=>x.classList.remove('ol'));const b=$(`.cb .cols [data-ac="${n.id}"]`);b?.classList.add('ol');b?.scrollIntoView({block:'nearest'});this.carta();return true}return}
  if(/^[1-6]$/.test(e.key)){const a=this.itens(C.grp)[e.key-1];if(a)this.escolhe(a.id,1);return true}
  if(e.key=='Enter'&&C.sel&&!e.target.closest('button')){this.lanca();return true}
  if(/^Arrow(Left|Right)$/.test(e.key)&&!C.lista){const g=GRUPOS.map(x=>x[0]).filter(g=>{const n=this.itens(g).length;return n&&n<=CABE}),i=g.indexOf(C.grp);this.grupo(g[(i+(e.key=='ArrowRight'?1:-1)+g.length)%g.length]);return true}
  if(/^[a-zà-ú]$/i.test(e.key)&&C.minha){this.abreLista('mag',e.key);return true}}
};
