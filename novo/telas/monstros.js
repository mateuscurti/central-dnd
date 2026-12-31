/* Livro dos monstros: os olhos no escuro. Cada tipo de criatura é um par de pálpebras, uma pele e uma pupila.
   Você abre o livro e eles te olham; escolher um é chegar perto.
   Ler, guardar, conferir, editar e apagar são os botões mo* do site; separar para a luta é o encM do encontro. */
import{C,$,$$,esc,largo,diz,olhinho,Olho,PELE0}from'../base.js';
import{TIPOS,TIPO_DE,formaDe,coresDe,veste}from'../tipos.js';
import{criaDe,Mestre,MZ,ENCARA,TINTA}from'./mestre.js';
const molde=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content},P=e=>e?e.outerHTML:'',nu=t=>C.norm(String(t||'')).trim();
const B={q:'',tipo:null,id:null,aba:'atq',add:0,ptr:null,vim:null},NOMES=Object.keys(TIPOS),ATR=['Força','Destreza','Constituição','Inteligência','Sabedoria','Carisma'];
const ndN=s=>{const[a,b]=String(s||0).split('/');return b?a/b:+a||0},foco=s=>$(s)?.focus({preventScroll:true}),nome=n=>n.length>24?.5:n.length>17?.62:n.length>12?.76:1;
const tipoTx=()=>{const m=/^[\s*#-]*Tipo[^:\n]*:\s*(.+)$/im.exec(C.V.mt||'');return m&&m[1].trim()?m[1].replace(/\*/g,'').trim():''},nomeTx=()=>{const m=/^[\s*#-]*Nome[^:\n]*:\s*(.+)$/im.exec(C.V.mt||'');return m?m[1].replace(/\*/g,'').trim():''};

export const Monstros={fixa:1,
 entra(){Object.assign(B,{id:null,tipo:null,add:0,q:'',vim:null});this.gente=null},
 sai(){this.gente=null;Olho.plateia(null);Olho.vai({breu:0});Olho.pele(0);Olho.materia(0);Olho.cores(PELE0)},
 get add(){return!!(B.add||C.V.ed||C.V.imp)},get perto1(){return this.add||!!(B.id||B.tipo)},
 get b(){const r=this.tudo.find(r=>r.x.id==B.id);return r?criaDe(r.x):null},
 get tp(){if(this.add){const i=C.V.imp;return TIPO_DE({tipo:i?i.l[0]?.tipo:tipoTx()})}return this.b?TIPO_DE(this.b):TIPOS[B.tipo]?B.tipo:'Aberração'},
 conferir(){return this.tudo.filter(r=>C.MO[r.x.id]&&!C.MO[r.x.id].ok)},
 /* ================= HTML ================= */
 html(l){C.V.bm='';if(B.id&&C.MO[B.id])C.FO.add('mo-'+B.id);const o=this.velho=molde(l());this.tudo=C.criats().map(x=>({x,t:TIPO_DE({tipo:x.sub}),nd:(/ND\s*([\d\/]+)/.exec(x.sub||'')||[])[1]||'',s:nu(x.n)}));if(B.id&&!this.tudo.some(r=>r.x.id==B.id))B.id=null;
  const on=this.perto1,nc=this.conferir().length,lv=$$('h3',o).find(h=>/^Livro dos Monstros/.test(h.textContent)),ls=lv&&lv.nextElementSibling?.getAttribute('role')=='status'?lv.nextElementSibling.textContent:'',av=C.V.gd||ls;
  return`<section class="t lm${on?' perto':''}" aria-label="Livro dos monstros"><h1 class="so-leitor">Livro dos monstros</h1>
  <div class="indice"${on?' inert':''} data-rola="lm"><label class="campo"><span class="so-leitor">Procurar criatura</span><input id="bq" type="search" placeholder="Qual criatura?" autocomplete="off" spellcheck="false" value="${esc(B.q)}"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label>
  <p class="ir2"><button class="lk" id="lm-add" data-add>Adicionar monstros</button><button class="lk" data-enc>Montar encontro</button>${nc?`<button class="lk" data-aconf>${nc} para conferir</button>`:''}</p>
  <p class="nada2" role="status" hidden></p>${av?`<p class="avs" role="status">${av}</p>`:''}
  <ul class="olhos">${NOMES.map(t=>{const[x,y,s]=TIPOS[t].lug,n=this.tudo.filter(r=>r.t==t).length;return`<li data-li="${t}" class="${n?'':'zz'}" style="--x:${x};--y:${y};--s:${s}"><button data-t="${t}" aria-label="${TIPOS[t].pl}, ${n||'nenhuma'}"><span class="vulto">${Olho.morto?olhinho({pup:t,iris:TIPOS[t].iris}):''}</span><b>${TIPOS[t].pl}</b></button><div class="ach"></div></li>`}).join('')}</ul></div>
  <svg class="tinta" aria-hidden="true"${on?'':' hidden'}><path d="${TINTA(innerWidth,innerHeight,largo())}"/></svg>${on?this.htPerto(o):''}</section>`},
 htPerto(o){const t=this.tp,T=TIPOS[t],b=!this.add&&this.b,ac=T.ac||T.iris[0],al=T.iris[2],cx=(h,p,x,nv,co,cl='')=>`<div class="olhar" style="--ac:${ac};--al:${al};--nm:${nome(h)}"><header><h2 class="disp">${esc(h)}</h2><p>${esc(p)}</p></header>${x}<div class="nv" role="group" aria-label="Partes">${nv}<button class="lk" data-fora>Voltar</button></div><div class="corpo ${cl}" data-rola="lmc">${co}</div></div>`;
  if(this.add){const im=C.V.imp,p=$('#prev',o),f=$('[data-it=moi]>.itb',o),n1=im&&im.l[0];return cx(n1?im.l.length>1?im.l.length+' fichas':n1.n||'Sem nome':nomeTx()||(C.V.ed?'Sem nome':'Novo monstro'),n1?im.l.length>1?'Confira antes de guardar':n1.tipo||'':tipoTx()||'O tipo muda o olho','',`<span class="tit">${im?'Lidas':C.V.ed?'Mudar':'Adicionar'}</span>`,im?P(p):f?f.innerHTML:'','ve cola')}
  if(!b){const cf=B.tipo=='?',l=(cf?this.conferir():this.bate(B.tipo)||this.tudo.filter(r=>r.t==B.tipo)).sort((a,b)=>ndN(a.nd)-ndN(b.nd)||a.x.n.localeCompare(b.x.n,'pt')),pq=l.length<=30;
   return cx(cf?'Para conferir':T.pl,cf?'Compare com o livro e marque':l.length?`${l.length} ${l.length>1?'criaturas':'criatura'}`:'Ninguém acordado','',`<span class="tit">Quem?</span>`,l.length?`<ul class="irm${pq?'':' muitos'}">${l.map(r=>`<li><button data-b="${esc(r.x.id)}">${pq?olhinho({pup:r.t,iris:TIPOS[r.t].iris}):''}<b>${esc(r.x.n)}</b><span>${r.nd?'ND '+esc(r.nd):''}</span></button></li>`).join('')}</ul>`:`<p class="tx">Nenhuma criatura desse tipo ainda.</p><p class="bt"><button class="lk" data-add>Adicionar monstros</button></p>`)}
  const x=b.x,k=b.k||{},meu=C.MO[x.id],c=C.S.camp,z=C.mz(c),se=(z.enc||[]).find(e=>e[0]==x.id),q=se?se[1]:0,av=meu&&x.k.av?.length,abas=[['atq','Ataques'],['corpo','Corpo'],['toda','Ficha']];
  const luta=z.cb?`<button class="amendoa" data-luta>Pôr na luta<small>depois diga quantas</small></button>`:`<button class="amendoa" id="lm-sep" data-mx="encM" data-a="${esc(x.id)},1">${q?'Separar mais uma':'Separar para a luta'}<small>${q?`${q} no encontro`:'vai para Montar encontro'}</small></button>`;
  return cx(x.n,b.tipo,`<dl class="nums"><div><dd>${esc(x.pv)||'?'}</dd><dt>PV</dt></div><div><dd>${esc(x.ca)||'?'}</dd><dt>CA</dt></div><div><dd>${esc(b.nd)||'?'}</dd><dt>ND</dt></div></dl><div class="poe">${luta}</div>`,abas.map(([a,n])=>`<button id="la-${a}" data-aba="${a}" aria-pressed="${B.aba==a}">${n}${a=='toda'&&meu&&(av||!meu.ok)?'<i>'+(av||'!')+'</i>':''}</button>`).join(''),B.aba=='corpo'?this.htCorpo(k):B.aba=='toda'?this.htToda(x,o):this.htAtq(b),B.aba)},
 htAtq(b){const us=b.ac.filter(a=>a.usa),ou=b.ac.filter(a=>!a.usa);return(us.length?`<ul class="gp2">${us.map(a=>`<li><div class="lin"><span class="nu${a.at?'':' cd'}">${a.at?'+'+a.at:`<small>CD</small>${a.cd}`}</span><span class="tx"><b>${esc(a.n)}</b>${a.d.length?`<em>${esc(Mestre.dd(a))} ${esc(Mestre.tp(a))}</em>`:a.cond?`<em>${a.cond}</em>`:''}<small>${esc(Mestre.miudo(a))}</small></span></div></li>`).join('')}</ul>`:'')+ou.map(a=>`<p class="rea"><b>${esc(a.n)}</b>${esc(a.t)}${a.g?`<small>${a.g[0].toUpperCase()+a.g.slice(1)}</small>`:''}</p>`).join('')||'<p class="tx">Não tem nenhuma ação escrita.</p>'},
 htCorpo(k){const at=k.at||[],def=[['Resiste',k.res],['Imune',k.imu],['Fraco',k.vul],['Salva',k.sg&&typeof k.sg=='string'?k.sg:''],['Perícias',k.per],['Anda',k.des],['Percebe',k.sen],['Fala',k.idi],['Carrega',k.eqp]].filter(x=>x[1]);
  return`${at.some(v=>v!=null)?`<ul class="atr2">${ATR.map((n,i)=>{const v=at[i],m=Math.floor((v-10)/2);return`<li><b>${v==null?'?':m<0?'−'+-m:'+'+m}</b><span>${n}</span></li>`}).join('')}</ul>`:''}${(k.tr||[]).map(([n,t])=>`<p class="tra"><b>${esc(n)}</b>${esc(t)}</p>`).join('')}<dl class="def">${def.map(([n,t])=>`<div><dt>${n}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>`},
 htToda(x,o){const m=C.MO[x.id]&&$(`[data-it="mo-${CSS.escape(x.id)}"]`,o),bar=m&&$('.bar',m);bar?.querySelector('[data-m=moCb]')?.remove();return`<div class="ve">${m?P($('.pend',m))+P(bar):''}${x.h()}</div>`},

 /* ================= olho ================= */
 cena(w,h){this.w=w;this.h=h;if(this.perto1)this.chega(w,h);else this.escuro();if(!this.perto1)this.filtra(1)},
 bate(t){const f=nu(B.q);if(!f)return null;const l=this.tudo.filter(r=>r.t==t);return nu(t).startsWith(f)||nu(TIPOS[t].pl).startsWith(f)?l:l.filter(r=>r.s.split(' ').some(p=>p.startsWith(f))||r.s.includes(f)&&f.length>2)},
 escuro(){const nova=!this.gente;if(nova){this.gente=NOMES.map((t,i)=>{const T=TIPOS[t],o=Olho.olho(t,{...formaDe(t),w:1.95,vinco:.4,ps:1.24,calmo:.12,mat:T.mat||0,matA:T.mat?1:0,sangue:T.sg||0},coresDe(t));return{t,o,hu:T.hu,a:B.vim==t||Olho.calmo?1:0,at:B.vim==t?0:60+(i*5%14)*34,v:0}});this.t0=performance.now()}
  this.mede();Olho.plateia({olhos:this.gente.map(g=>g.o),passo:dt=>this.vive(dt)});this.abertos()},
 mede(){if(!this.gente)return;for(const g of this.gente){const r=$(`.lm [data-t="${g.t}"] .vulto`)?.getBoundingClientRect();if(!r)continue;g.o.cx=r.x+r.width/2;g.o.cy=r.y+r.height/2;g.o.s=r.width/3.9}},
 /* tipo sem ninguém dorme de olho quase fechado */
 abertos(){for(const g of this.gente||[]){const l=this.bate(g.t);g.quer=l&&!l.length?0:(g.t==this.sob?1.22:1)*(this.tudo.some(r=>r.t==g.t)?1:.3)}Olho.acorda()},
 vive(dt){const t=performance.now()-this.t0,calmo=Olho.calmo;let anda=false;const p=B.ptr&&!Olho.lento?B.ptr:[this.w*.5,this.h*.52];
  for(const g of this.gente||[]){if(calmo){g.a=g.quer}else if(t<g.at){anda=true;g.a=0}else{for(let r=dt;r>0;r-=.016){const h=Math.min(r,.016);g.v+=((g.quer-g.a)*210-g.v*21)*h;g.a+=g.v*h}if(Math.abs(g.quer-g.a)+Math.abs(g.v)*.05>.002)anda=true;else{g.a=g.quer;g.v=0}}
   const o=g.o;o.hu=-o.hl*.97+(g.hu+o.hl*.97)*Math.max(0,g.a);const dx=p[0]-o.cx,dy=o.cy-p[1],m=Math.hypot(dx,dy)+260,gx=B.ptr?dx/m*.40:.05,gy=B.ptr?dy/m*.18:-.02,k=calmo?1:1-Math.exp(-dt*9);
   if(Math.abs(gx-o.gx)+Math.abs(gy-o.gy)>.003){o.gx+=(gx-o.gx)*k;o.gy+=(gy-o.gy)*k;anda=!calmo||anda}}
  return anda},
 filtra(quieto){const f=B.q.trim();let n=0;for(const t of NOMES){const l=this.bate(t),li=$(`.lm [data-li="${t}"]`);if(!li)return;li.classList.toggle('fecha',!!l&&!l.length);li.classList.toggle('achou',!!l&&!!l.length);const h=l?l.slice(0,4).map(r=>`<button data-b="${esc(r.x.id)}">${esc(r.x.n)}</button>`).join('')+(l.length>4?`<button class="lk" data-t2="${t}">mais ${l.length-4}</button>`:''):'',a=$('.ach',li);if(a._h!==h)a.innerHTML=a._h=h;n+=l?l.length:0}
  const v=$('.lm .nada2');v.hidden=!f||n>0;v.textContent=f&&!n?'Ninguém com esse nome.':'';this.mede();this.abertos();if(f&&!quieto)diz(n?`${n} criatura${n>1?'s':''}.`:'Ninguém com esse nome.')},
 primeiro(){for(const t of NOMES){const l=this.bate(t);if(l?.length)return l[0].x.id}},
 chega(w,h){const t=this.tp,f=formaDe(t),T=TIPOS[t],L=largo(),g=this.gente?.find(g=>g.t==t);if(this.gente){if(g)Olho.entra(g.o);else Olho.plateia(null);this.gente=null}veste({tipo:t});Olho.camera({...ENCARA(w,h,L),tilt:f.tilt*.6,w:1.95,r:f.r});const vz=!this.add&&!B.id&&B.tipo&&B.tipo!='?'&&!this.tudo.some(r=>r.t==B.tipo);
  Olho.vai({hu:vz?-f.hl*.9:f.hu,hl:f.hl,ps:1,gx:.13,gy:-.02,brilho:1,sangue:T.sg||0,calmo:.12,vinco:.42,breu:0});Olho.quieta($$('#topo nav button,#topo .marca').concat(L?[]:$$('#topo .lupa')))},

 /* ================= eventos ================= */
 liga(){const i=$('#bq');i.oninput=()=>{B.q=i.value;this.filtra()};$('.lm .indice').addEventListener('scroll',()=>{if(!this.perto1){this.mede();Olho.acorda()}},{passive:true});
  const t=$('#u-mt');if(t&&this.add&&!C.V.imp)t.addEventListener('input',()=>setTimeout(()=>{const n=nomeTx()||'Novo monstro',h=$('.lm .olhar h2');h.textContent=n;$('.lm .olhar').style.setProperty('--nm',nome(n));$('.lm .olhar header p').textContent=tipoTx()||'O tipo muda o olho';const tp=this.tp;if(tp!=this.tpA){this.tpA=tp;const T=TIPOS[tp];$('.lm .olhar').style.setProperty('--ac',T.iris[0]);$('.lm .olhar').style.setProperty('--al',T.iris[2]);Olho.pisca(70);this.chega(this.w,this.h)}}));this.tpA=this.perto1?this.tp:''},
 olha(e){B.ptr=[e.clientX,e.clientY];if(this.gente)Olho.acorda()},
 pinta(){C.redes()},
 aponta(e){this.sobe(e.target.closest?.('.lm [data-t]')?.dataset.t)},desaponta(){this.sobe(null)},
 sobe(t){if(!this.gente||this.sob==t)return;this.sob=t;this.abertos()},
 abre(id,aba){const de=B.id;B.id=id;if(aba)B.aba=aba;C.redes();if(de&&de!=id)Olho.pisca(80);foco('.lm .olhar [aria-pressed=true]');const b=this.b;if(b)diz(`${b.x.n}. ${b.tipo}.`)},
 estante(t){const l=this.tudo.filter(r=>r.t==t);if(l.length==1&&t!='?'){B.tipo=t;B.so=1;return this.abre(l[0].x.id,'atq')}B.so=0;B.tipo=t;B.id=null;C.redes();foco('.lm .olhar .irm button, .lm .olhar [data-fora]')},
 fora(){if(this.add){B.add=0;if(C.V.imp){C.clicaMesa({dataset:{m:'moV'}});B.add=1;return}if(C.V.ed)C.clicaMesa({dataset:{m:'moC'}});else C.redes();return foco('#lm-add')}
  if(B.id&&B.tipo&&!B.so){B.id=null;C.redes();return foco('.lm .olhar .irm button')}const t=this.tp;B.vim=B.tipo=='?'?null:t;Object.assign(B,{id:null,tipo:null,so:0});Olho.pele(0);Olho.materia(0);C.redes();foco(`.lm [data-t="${t}"]`)},
 novo(){B.add=1;C.redes();foco('#u-mt')},
 clique(e){const b=e.target.closest('button');if(!b||!b.closest('.lm'))return;const D=b.dataset;
  if(D.t){B.q&&this.bate(D.t)?.length==1?this.abre(this.bate(D.t)[0].x.id,'atq'):this.estante(D.t)}else if(D.t2)this.estante(D.t2);
  else if(D.b)this.abre(D.b,B.tipo=='?'?'toda':'atq');else if(D.aba){B.aba=D.aba;C.redes()}
  else if('fora' in D)this.fora();else if('add' in D)this.novo();else if('aconf' in D)this.estante('?');
  else if('enc' in D){MZ.querEnc=1;C.clicaMesa({dataset:{m:'aba',a:'comb'}})}
  else if('luta' in D){MZ.querNova=1;C.clicaMesa({dataset:{m:'moCb',a:B.id}})}
  else if(D.mx=='encM'){Olho.pisca(110);foco('#lm-sep');diz('Separada para a luta.')}
  else if(D.m=='moG'||D.m=='moC'){B.add=0;if(D.m=='moG')Object.assign(B,{id:null,tipo:null});C.redes()}},
 tecla(e,cp){const k=e.key,inp=cp;if(k=='Escape'){if(this.perto1){this.fora();return true}if(B.q){B.q='';$('#bq').value='';this.filtra();return true}return}
  if(this.add)return;if(this.perto1){if(B.id&&/^Arrow(Left|Right)$/.test(k)&&!inp){const o=this.tudo.filter(r=>B.tipo=='?'?C.MO[r.x.id]:r.t==this.tp),i=o.findIndex(r=>r.x.id==B.id),n=o[(i+(k=='ArrowRight'?1:-1)+o.length)%o.length];if(n&&n.x.id!=B.id)this.abre(n.x.id);return true}if(/^Arrow(Up|Down)$/.test(k)&&!B.id){const l=$$('.lm .irm button'),i=l.indexOf(document.activeElement);l[(i+(k=='ArrowDown'?1:-1)+l.length)%l.length]?.focus();return true}return}
  if(k=='Enter'&&inp){const id=B.q.trim()&&this.primeiro();if(id)this.abre(id,'atq');return true}
  if(/^Arrow/.test(k)&&(!inp||k=='ArrowDown')){const a=document.activeElement.closest?.('[data-t]'),g=this.gente;if(!a||!g){$('.lm [data-t]').focus();return true}const o=g.find(x=>x.t==a.dataset.t).o,h=/Left|Right/.test(k),s=/Right|Down/.test(k)?1:-1,m=x=>Math.abs(h?x.o.cx-o.cx:x.o.cy-o.cy)+2.2*Math.abs(h?x.o.cy-o.cy:x.o.cx-o.cx);
   const n=g.filter(x=>((h?x.o.cx-o.cx:x.o.cy-o.cy)*s)>12).sort((p,q)=>m(p)-m(q))[0];if(n)$(`.lm [data-t="${n.t}"]`).focus();return true}
  if(k.length==1&&/[a-zà-ú]/i.test(k)&&!inp)$('#bq').focus({preventScroll:true})}
};
