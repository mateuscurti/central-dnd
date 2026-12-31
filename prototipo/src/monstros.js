/* ================= LIVRO DOS MONSTROS: os olhos no escuro =================
   Cada tipo de criatura é um par de pálpebras, uma pele e uma pupila. Você abre o livro e eles te olham.
   Abrir um tipo é chegar perto: o escuro recua e o olho toma a tela. */
const B={q:'',tipo:null,id:null,aba:'atq',novo:null,posto:{},ptr:null,vim:null};
const NOMES=Object.keys(TIPOS);
const ATR=['Força','Destreza','Constituição','Inteligência','Sabedoria','Carisma'];
const limpo=t=>t.replace(/[<>&"]/g,'').trim();
const MODELO='Bicho do Poço\nMonstruosidade Grande, ND 5\nCA 15, PV 90\nMordida +7, 2d10+4 perfurante\nGrito CD 14 Sabedoria, 4d8 psíquico';
/* lê o texto colado: nome, tipo, números e ataques. O que não entender, avisa */
function leMonstro(txt){
 const L=txt.split('\n').map(limpo).filter(Boolean),tudo=L.join('\n'),pega=r=>+(r.exec(tudo)||[])[1]||0,falta=[];
 const lt=semAc(L.slice(1).join('\n')),t=NOMES.find(x=>lt.includes(semAc(x)))||NOMES.find(x=>semAc(tudo).includes(semAc(x)));
 const tam=(/\b(Miúd[oa]|Pequen[oa]|Médi[oa]|Grande|Enorme|Imens[oa])\b/i.exec(tudo)||[])[1]||'Médio';
 const ac=[];for(const l of L.slice(1)){const at=/^(.+?)[:,]?\s*\+(\d+)\b/.exec(l),cd=/^(.+?)[:,]?\s*CD\s*(\d+)/i.exec(l);if(!at&&!cd||/^(CA|PV|ND)\b/i.test(l))continue;
  const d=/(\d+)d(\d+)(?:\s*\+\s*(\d+))?\s*(?:de\s+)?([a-zà-ú]+)?/i.exec(l),sv=ATR.find(a=>semAc(l).includes(semAc(a)));
  const a={n:(at||cd)[1].replace(/[:,.]$/,'').trim(),tp:d?.[4]||'',alc:(/\d+(?:,\d+)? ?m\b/.exec(l)||['1,5 m'])[0]};if(at&&!d)continue;if(at)a.at=+at[2];else{a.cd=+cd[2];a.sv=sv||'Destreza';a.meia=1}if(d)a.d=[+d[1],+d[2],+(d[3]||0)];ac.push(a)}
 const b={n:L[0]||'',tipo:(t||'Humanoide')+' '+tam,nd:(/ND\s*([\d\/]+)/i.exec(tudo)||[])[1]||'',ca:pega(/CA\s*(\d+)/i),pv:pega(/PV\s*(\d+)/i),ac};
 if(!b.n)falta.push('o nome');if(!t)falta.push('o tipo');if(!b.ca)falta.push('a CA');if(!b.pv)falta.push('os PV');if(!b.nd)falta.push('o ND');if(!ac.length)falta.push('um ataque');
 return{b,falta,t}}
const XPND={'0':10,'1/8':25,'1/4':50,'1/2':100,1:200,2:450,3:700,4:1100,5:1800,6:2300,7:2900,8:3900,9:5000,10:5900,11:7200,12:8400,13:10000,14:11500,15:13000,16:15000,17:18000,18:20000,19:22000,20:25000};
const Monstros={
 html(){return`<section class="t bx" aria-label="Livro dos monstros"><h1 class="so-leitor">Livro dos monstros</h1>
  <div class="indice"><label class="campo"><span class="so-leitor">Procurar criatura</span><input id="bq" type="search" placeholder="Qual criatura?" autocomplete="off" spellcheck="false" value="${limpo(B.q)}"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label>
  <p class="ir2"><button class="lk" data-novo>Escrever um monstro</button><button class="lk" data-tela="mestre">Voltar ao painel</button></p>
  <p class="nada2" role="status" hidden></p>
  <ul class="olhos">${NOMES.map(t=>{const[x,y,s]=TIPOS[t].lug;return`<li data-li="${t}" style="--x:${x};--y:${y};--s:${s}"><button data-t="${t}"><span class="vulto">${Olho.morto?olhinho({pup:t,iris:TIPOS[t].iris}):''}</span><b>${TIPOS[t].pl}</b></button><div class="ach"></div></li>`}).join('')}</ul></div>
  <svg class="tinta" aria-hidden="true"><path/></svg><div class="olhar" hidden></div></section>`},
 liga(){const i=$('#bq');i.addEventListener('input',()=>{B.q=i.value;this.filtra()});$('.bx .indice').addEventListener('scroll',()=>{this.mede();Olho.acorda()},{passive:true});
  this.pin=e=>{if(e.pointerType!='mouse')return;B.ptr=[e.clientX,e.clientY];if(!B.id&&!B.novo)Olho.acorda()};addEventListener('pointermove',this.pin,{passive:true});
  if(!B.id&&largo()&&matchMedia('(hover:hover)').matches)i.focus({preventScroll:true})},
 sai(){removeEventListener('pointermove',this.pin);this.gente=null;Olho.plateia(null);Olho.vai({breu:0});Olho.pele(0);Olho.cores(PELE0);B.novo=null;B.id=null},
 cena(w,h){this.w=w;this.h=h;const on=B.id||B.novo;$('.bx').classList.toggle('perto',!!on);if(on)this.perto(w,h);else this.escuro();this.pinta()},
 /* ---- de longe: todos os olhos ---- */
 bate(t){const f=semAc(B.q.trim());if(!f)return null;const l=BICHOS.filter(b=>TIPO_DE(b)==t);return semAc(t).startsWith(f)||semAc(TIPOS[t].pl).startsWith(f)?l:l.filter(b=>semAc(b.n).split(' ').some(p=>p.startsWith(f))||semAc(b.n).includes(f)&&f.length>2)},
 escuro(){const nova=!this.gente;if(nova)this.gente=NOMES.map((t,i)=>{const T=TIPOS[t],o=Olho.olho(t,{...formaDe(t),w:1.95,vinco:.4,ps:1.24,calmo:.12,mat:T.mat||0,matA:T.mat?1:0,sangue:T.sg||0},coresDe(t));return{t,o,hu:T.hu,a:B.vim==t||Olho.calmo?1:0,at:B.vim==t?0:60+(i*5%14)*34,v:0}});
  this.mede();this.t0=performance.now();Olho.plateia({olhos:this.gente.map(g=>g.o),passo:dt=>this.vive(dt)});this.abertos()},
 mede(){if(!this.gente)return;for(const g of this.gente){const r=$(`.bx [data-t="${g.t}"] .vulto`)?.getBoundingClientRect();if(!r)continue;g.o.cx=r.x+r.width/2;g.o.cy=r.y+r.height/2;g.o.s=r.width/3.9}},
 abertos(){for(const g of this.gente||[]){const l=this.bate(g.t);g.quer=l&&!l.length?0:g.t==this.sob?1.22:1}Olho.acorda()},
 /* mola curta na pálpebra; o olhar segue o ponteiro */
 vive(dt){const t=performance.now()-this.t0,calmo=Olho.calmo;let anda=false;const p=B.ptr&&!Olho.lento?B.ptr:[this.w*.5,this.h*.52];
  for(const g of this.gente){if(calmo){g.a=g.quer}else if(t<g.at){anda=true;g.a=0}else{for(let r=dt;r>0;r-=.016){const h=Math.min(r,.016);g.v+=((g.quer-g.a)*210-g.v*21)*h;g.a+=g.v*h}if(Math.abs(g.quer-g.a)+Math.abs(g.v)*.05>.002)anda=true;else{g.a=g.quer;g.v=0}}
   const o=g.o;o.hu=-o.hl*.97+(g.hu+o.hl*.97)*Math.max(0,g.a);const dx=p[0]-o.cx,dy=o.cy-p[1],m=Math.hypot(dx,dy)+260,gx=B.ptr?dx/m*.40:.05,gy=B.ptr?dy/m*.18:-.02,k=calmo?1:1-Math.exp(-dt*9);
   if(Math.abs(gx-o.gx)+Math.abs(gy-o.gy)>.003){o.gx+=(gx-o.gx)*k;o.gy+=(gy-o.gy)*k;anda=!calmo||anda}}
  return anda},
 filtra(){const f=B.q.trim();let n=0;for(const t of NOMES){const l=this.bate(t),li=$(`.bx [data-li="${t}"]`);li.classList.toggle('fecha',!!l&&!l.length);li.classList.toggle('achou',!!l&&!!l.length);$('.ach',li).innerHTML=l?l.slice(0,4).map(b=>`<button data-b="${b.id}">${b.n}</button>`).join(''):'';n+=l?l.length:0}
  const v=$('.bx .nada2');v.hidden=!f||n>0;v.textContent=f&&!n?'Ninguém com esse nome.':'';this.mede();this.abertos();if(f)diz(n?`${n} criatura${n>1?'s':''}.`:'Ninguém com esse nome.')},
 primeiro(){for(const t of NOMES){const l=this.bate(t);if(l?.length)return l[0].id}},
 /* ---- de perto ---- */
 get b(){return B.novo?B.novo.b:BICHO(B.id)},
 perto(w,h){const b=this.b,L=largo(),T=veste(b),f=formaDe(TIPO_DE(b));Olho.camera({...ENCARA(w,h,L),tilt:f.tilt*.6,w:1.95,r:f.r});Olho.vai({hu:f.hu,hl:f.hl,ps:1,gx:.13,gy:-.02,brilho:1,sangue:T.sg||0,calmo:.12,vinco:.42,breu:0});Olho.quieta($$('#topo nav button,#topo .marca').concat(L?[]:$$('#topo .lupa')))},
 abre(id,aba){const b=BICHO(id),t=TIPO_DE(b),g=this.gente?.find(x=>x.t==t);if(g&&!B.id&&!B.novo){Olho.entra(g.o);this.gente=null}B.id=id;B.tipo=t;if(aba)B.aba=aba;this.cena(innerWidth,innerHeight);diz(`${b.n}. ${b.tipo}, ND ${b.nd}.`)},
 fecha(){B.vim=this.b?TIPO_DE(this.b):null;B.id=null;B.novo=null;this.gente=null;Olho.pele(0);Olho.materia(0);this.cena(innerWidth,innerHeight);this.filtra();$(`.bx [data-t="${B.vim}"]`)?.focus({preventScroll:true})},
 pinta(){const on=!!(B.id||B.novo),e=$('.bx .olhar'),{w,h}=this;$('.bx .indice').inert=on;e.hidden=!on;if(!on){e.innerHTML='';this.filtra();return}
  $('.bx .tinta path').setAttribute('d',TINTA(w,h,largo()));if(B.novo)return this.htNovo(e);
  const b=this.b,t=TIPO_DE(b),T=TIPOS[t],ir=b.iris||T.iris,irmaos=BICHOS.filter(x=>TIPO_DE(x)==t);e.style.setProperty('--ac',T.ac||ir[0]);e.style.setProperty('--al',ir[2]);
  if(B.aba=='irm'&&irmaos.length<2)B.aba='atq';
  const abas=[['atq','Ataques'],['corpo','Corpo'],...(irmaos.length>1?[['irm',T.pl]]:[])],ps=B.posto[b.id];
  e.innerHTML=`<header><h2 class="disp" style="--nm:${b.n.length>17?.62:b.n.length>12?.76:1}">${b.n}</h2><p>${b.tipo}</p></header><dl class="nums"><div><dd>${b.pv}</dd><dt>PV</dt></div><div><dd>${b.ca}</dd><dt>CA</dt></div><div><dd>${b.nd}</dd><dt>ND</dt></div></dl>
   <div class="poe"><button class="amendoa" data-luta>${ps?'Pôr mais uma':'Pôr na luta'}<small>${ps?`${ps} já no painel`:CP().luta?'entra escondida':'fica separada para a próxima'}</small></button></div>
   <nav aria-label="Partes da ficha">${abas.map(([a,n])=>`<button data-aba="${a}" aria-pressed="${B.aba==a}">${n}</button>`).join('')}<button class="lk" data-fora>Voltar</button></nav><div class="corpo ${B.aba}">${B.aba=='corpo'?this.htCorpo(b):B.aba=='irm'?`<ul class="irm">${irmaos.map(x=>`<li><button data-b="${x.id}" aria-current="${x.id==b.id}">${olhinho({pup:t,iris:x.iris||T.iris})}<b>${x.n}</b><span>ND ${x.nd}</span></button></li>`).join('')}</ul>`:this.htAtq(b)}</div>`},
 htAtq(b){return`<ul class="gp2">${b.ac.map(a=>`<li><div class="lin"><span class="nu${a.at?'':' cd'}">${a.at?'+'+a.at:a.cd?`<small>CD</small>${a.cd}`:''}</span><span class="tx"><b>${a.n}</b>${a.d?`<em>${Mestre.dd(a)} ${a.tp}</em>`:a.cond?`<em>${a.cond}</em>`:a.cria?`<em>surge ${BICHO(a.cria).n}</em>`:''}<small>${Mestre.miudo(a)}</small></span></div></li>`).join('')}</ul>${(b.re||[]).map(([n,t])=>`<p class="rea"><b>${n}</b>${t}<small>Reação</small></p>`).join('')}`},
 htCorpo(b){const def=[['Resiste',b.res],['Imune',b.imu],['Fraco',b.vul]].filter(x=>x[1]?.length);
  return`${b.at?`<ul class="atr2">${b.at.map((v,i)=>{const m=Math.floor((v-10)/2);return`<li><b>${m<0?'−'+-m:'+'+m}</b><span>${ATR[i]}</span></li>`}).join('')}</ul>`:'<p class="sem">Você não escreveu os atributos.</p>'}${(b.tr||[]).map(([n,t])=>`<p class="tra"><b>${n}</b>${t}</p>`).join('')}<dl class="def">${[...def.map(([n,l])=>[n,l.join(', ')]),b.desl&&['Anda',b.desl],b.sen&&['Percebe',b.sen]].filter(Boolean).map(([n,t])=>`<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>`},
 /* ---- escrever um: o olho vai virando enquanto você digita ---- */
 novo(){const t=B.novo?.t||'Humanoide',g=this.gente?.find(x=>x.t==t);if(g){Olho.entra(g.o);this.gente=null}B.novo={txt:'',b:{n:'',tipo:'Humanoide Médio',ac:[]},falta:[],t:null};this.cena(innerWidth,innerHeight);$('#bn').focus({preventScroll:true})},
 htNovo(e){const N=B.novo;e.innerHTML=`<header><h2 class="disp"></h2><p></p></header><dl class="nums"></dl><nav><span class="tit">Escreva ou cole</span><button class="lk" data-fora>Voltar</button></nav>
   <div class="corpo escreve"><label><span class="so-leitor">Texto do monstro</span><textarea id="bn" rows="9" spellcheck="false" placeholder="${MODELO}">${limpo(N.txt)}</textarea></label><p class="lido" role="status"></p><button class="amendoa" data-guarda>Guardar no livro</button></div>`;
  $('#bn').addEventListener('input',ev=>{const a=TIPO_DE(N.b);N.txt=ev.target.value;Object.assign(N,leMonstro(N.txt));if(TIPO_DE(N.b)!=a){Olho.pisca(70);this.perto(this.w,this.h)}this.leitura()});this.leitura()},
 leitura(){const N=B.novo,b=N.b,T=TIPOS[TIPO_DE(b)],e=$('.bx .olhar'),vz=!N.txt.trim();e.style.setProperty('--ac',T.iris[0]);e.style.setProperty('--al',T.iris[2]);$('h2',e).textContent=b.n||'Sem nome';$('h2',e).style.setProperty('--nm',b.n.length>17?.62:b.n.length>12?.76:1);$('header p',e).textContent=N.t?b.tipo:'O tipo muda o olho';
  $('.nums',e).innerHTML=[['PV',b.pv],['CA',b.ca],['ND',b.nd]].map(([n,v])=>`<div><dd>${v||'?'}</dd><dt>${n}</dt></div>`).join('');$('.lido',e).innerHTML=vz?'Siga o exemplo, uma coisa por linha.':N.falta.length?`Falta ${N.falta.join(', ').replace(/, ([^,]*)$/,' e $1')}.`:`Li ${b.ac.length} ataque${b.ac.length>1?'s':''}: ${b.ac.map(a=>a.n).join(', ')}.`;$('[data-guarda]',e).disabled=vz||!b.n||!N.t||!b.ca||!b.pv||!b.ac.length},
 guarda(){const b=B.novo.b;Object.assign(b,{id:'meu'+Date.now().toString(36),xp:XPND[b.nd]||0,nd:b.nd||'?',ini:0,res:[],imu:[],vul:[],re:[],pup:TIPO_DE(b),iris:TIPOS[TIPO_DE(b)].iris,meu:1});BICHOS.push(b);B.novo=null;B.aba='atq';this.abre(b.id);$('.bx [data-luta]').focus({preventScroll:true});diz(`${b.n} guardado no livro.`)},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.t){const l=this.bate(D.t)||BICHOS.filter(x=>TIPO_DE(x)==D.t);this.abre((l[0]||BICHOS.find(x=>TIPO_DE(x)==D.t)).id,l.length>1&&!B.q?'irm':'atq');$('.bx .olhar [aria-pressed=true]').focus({preventScroll:true})}
  else if(D.b){const de=B.id;this.abre(D.b,'atq');if(de)Olho.pisca(80);$('.bx .olhar [aria-pressed=true]').focus({preventScroll:true})}
  else if(D.aba){B.aba=D.aba;this.pinta();$(`.bx [data-aba="${D.aba}"]`).focus({preventScroll:true})}
  else if('fora' in D)this.fecha();else if('novo' in D)this.novo();else if('guarda' in D)this.guarda();
  else if('luta' in D&&!CP().luta){MZ.enc[B.id]=(MZ.enc[B.id]||0)+1;B.posto[B.id]=(B.posto[B.id]||0)+1;this.pinta();Olho.pisca(110);$('.bx [data-luta]').focus({preventScroll:true});diz(`${this.b.n} separada para a próxima luta.`)}
  else if('luta' in D){Mestre.foto();const n=Mestre.nasce(B.id,1);Mestre.nota(`${n} entrou na luta, escondida.`);B.posto[B.id]=(B.posto[B.id]||0)+1;this.pinta();Olho.pisca(110);$('.bx [data-luta]').focus({preventScroll:true});diz(`${n} entrou na luta, escondida.`)}},
 tecla(e){const k=e.key,inp=e.target.matches('input,textarea');
  if(k=='Escape'){if(B.id||B.novo){this.fecha();return true}if(B.q){B.q='';$('#bq').value='';this.filtra();return true}return}
  if(B.novo)return;
  if(B.id){if(/^Arrow/.test(k)){const o=NOMES.flatMap(t=>BICHOS.filter(b=>TIPO_DE(b)==t)),i=o.findIndex(b=>b.id==B.id),n=o[(i+(/Down|Right/.test(k)?1:-1)+o.length)%o.length];this.abre(n.id);$('.bx .olhar [aria-pressed=true]').focus({preventScroll:true});return true}return}
  if(k=='Enter'&&inp){const id=B.q.trim()&&this.primeiro();if(id){this.abre(id,'atq');$('.bx .olhar [aria-pressed=true]').focus({preventScroll:true})}return true}
  if(/^Arrow/.test(k)&&(!inp||k=='ArrowDown')){const a=document.activeElement.closest?.('[data-t]'),g=this.gente;if(!a){$('.bx [data-t]').focus();return true}const o=g.find(x=>x.t==a.dataset.t).o,h=/Left|Right/.test(k),s=/Right|Down/.test(k)?1:-1;
   const n=g.filter(x=>((h?x.o.cx-o.cx:x.o.cy-o.cy)*s)>12).sort((p,q)=>{const m=x=>Math.abs(h?x.o.cx-o.cx:x.o.cy-o.cy)+2.2*Math.abs(h?x.o.cy-o.cy:x.o.cx-o.cx);return m(p)-m(q)})[0];if(n)$(`.bx [data-t="${n.t}"]`).focus();return true}
  if(k.length==1&&/[a-zà-ú]/i.test(k)&&!inp){$('#bq').focus({preventScroll:true})}},
 aponta(t){if(this.sob==t)return;this.sob=t;this.abertos()}
};
for(const t of['pointerover','focusin','pointerout','focusout'])document.addEventListener(t,e=>{if(tela!='monstros'||!Monstros.gente)return;const b=e.target.closest?.('.bx [data-t]');if(b)Monstros.aponta(/over|in$/.test(t)?b.dataset.t:null)});
