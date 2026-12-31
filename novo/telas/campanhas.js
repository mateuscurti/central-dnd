/* Campanhas: olhos entreabertos no escuro, um por mesa. Campanha: a íris em anéis, uma volta por sessão jogada.
   Os textos, os códigos e os cadernos são os do telaCamp() do site; aqui eles só mudam de lugar. */
import{C,$,$$,Olho,esc,largo,olhinho,olhoF,fio,tons,PELE0,CORES0,diz}from'../base.js';
import{minhasC}from'./inicio.js';

const molde=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content},P=e=>e?e.outerHTML:'',tira=(o,s)=>{const e=$(s,o);e?.remove();return P(e)};
const nn=(n,a,b)=>`${n} ${n==1?a:b}`;
/* cor da campanha vira a íris. Sem cor escolhida, cada mesa ganha uma sempre igual */
const SORT=['#ff6a4a','#f0b13c','#47bfa6','#7fb2f5','#c88af0','#ee7fae','#8fbf3f','#5cc3cf'];
export const irisC=c=>{const x=C.CP_[c]||{};let h=0;for(const l of c)h=(h*31+l.charCodeAt(0))>>>0;return tons(x.cor?C.corCp(c):SORT[h%8])};
const iris3=c=>{const[a,b,l]=irisC(c);return{cIris:a,cIrisEsc:b,cIrisLuz:l}};
const sess=c=>{try{return C.nsOrd(c).map(([s,x],i)=>({s,t:x.t||'Sessão '+(i+1),n:C.npDe(c,s).map(([q,p])=>p)}))}catch{return[]}};
const aneisDe=(l,ri=.33,luz=()=>0)=>{const w=l.map(s=>1+.62*Math.min(4,s.n.length)),T=w.reduce((a,b)=>a+b,0)||1,u=Math.min(.052,(.93-ri)/T);let r=ri;return[[ri,0],...w.map((x,i)=>[r+=x*u,luz(i)])]};
export const lutaTx=c=>{const b=C.CB[c];if(!b||!b.on)return'';return`Rodada ${b.rod||1}, ${C.vezT(c,b).replace(/^./,x=>x.toLowerCase())}`};
const K={rol:false,q:'',mira:-1,nova:false,ap:null,mx:0,my:0,ptr:0,c:''};

/* ================= a lista ================= */
export const Campanhas={
 estado(c){return lutaTx(c)||'Sem luta agora'},
 html(l){const o=molde(l()),ids=Object.keys(C.CP_).sort((a,b)=>(C.CP_[b].at||0)-(C.CP_[a].at||0)),fe=$('[data-form=entraC]',o),fc=$('[data-form=cria]',o),er=$$('.er',o).map(P).join(''),msg=$('[role=status]',o),falta=ids.length?'':P([...$$('p.cnt',o)].find(p=>/campanha/i.test(p.textContent)&&!/código para o mestre/.test(p.textContent)));
  const nova=K.nova||!fe;
  return`<section class="t cs" aria-label="Campanhas" data-rola="cs"><h1 class="so-leitor">Campanhas</h1><ul>${ids.map((c,i)=>{const x=C.CP_[c],s=sess(c).length,g=C.naCamp(c).length,capa=C.CAPOK(x.capa);return`<li class="${i%2?'inv':''}${capa?' capa':''}" style="--ac:${irisC(c)[0]}"><button data-m="camp" data-a="${c}">${capa?`<img src="${x.capa}" alt="">`:''}<span class="fresta" data-k="${c}"></span><span class="dz"><b class="disp">${esc(x.nome)}</b><em>${esc(this.estado(c))}</em><small>${C.ehM(c)?'Você é o mestre':x.mestre?'Mestre: '+esc(C.nomeJ(x.mestre)):'Sem mestre ainda'}. ${nn(g,'personagem','personagens')}${s?`, ${nn(s,'sessão','sessões')}`:''}.</small></span></button></li>`}).join('')}
  <li class="tranca"><span class="fresta" data-k="cod"></span><div class="dz">${er}${falta}${nova&&fc?`<h2>Nova campanha</h2>${P(fc)}${fe?'<button class="lk" data-porta="0">Tenho um código</button>':''}`:fe?`<h2>Tem um código?</h2><p>O mestre da mesa passa para você.</p>${P(fe)}${msg?P(msg):''}${fc?'<button class="lk" data-porta="1">Criar uma campanha</button>':''}`:o.textContent.trim()?`<p class="cnt">${esc(o.textContent.replace('Campanhas','').trim().slice(0,220))}</p>`:''}</div></li></ul></section>`},
 cena(){},
 liga(){const s=$('.cs');s.addEventListener('scroll',()=>this.monta(),{passive:true});s.addEventListener('input',()=>Olho.acorda());
  for(const t of['pointerover','focusin'])s.addEventListener(t,e=>{const b=e.target.closest('[data-m=camp]');if(this.ap==b?.dataset.a)return;this.ap=b?.dataset.a;Olho.acorda()});this.monta()},
 rolou(){this.monta()},pinta(){this.monta()},
 olha(e){K.mx=e.clientX;K.my=e.clientY;K.ptr=1;Olho.acorda()},
 sai(t){if(t!='campanha'||!this.ol)Olho.plateia(null);else{const o=this.ol[C.S.camp]||this.ol.cod;Olho.plateia(null);if(o)Olho.entra(o)}this.ol=null;Olho.vai({breu:0});K.nova=false;K.ptr=0},
 /* cada fresta do layout vira um olho desenhado no mesmo lugar */
 monta(){const s=$('.cs');if(!s)return;const ve=this.ol||{};this.ol={};
  for(const e of $$('.fresta',s)){const k=e.dataset.k,b=e.getBoundingClientRect(),c=k!='cod'&&k,h=Math.max(20,b.height),S=h/1.12,g={cx:b.x+b.width/2,cy:b.y+h*.56,s:S,w:b.width/2/S,tilt:c?.012:0};let o=ve[k];
   if(!o){o=Olho.olho('cheia',{...g,hu:-.42,hl:c?.44:.42,r:1.22,ps:.5,vinco:.5},{...PELE0,...(c?iris3(c):CORES0)});o.an=c?aneisDe(sess(c),.36):[];o.de=performance.now()+(c?120+Object.keys(this.ol).length*110:0);if(Olho.calmo)o.hu=this.alvo(k)}else{Object.assign(o,g);if(c)o.an=aneisDe(sess(c),.36)}this.ol[k]=o}
  Olho.plateia({olhos:Object.values(this.ol),passo:dt=>this.vive(dt)})},
 alvo(k){if(k!='cod')return this.ap==k?.66:C.CB[k]?.on?.46:.24;const a=$('#u-ccod')?.value.replace(/[^\w]/g,'')||'',b=$('#u-cnome')?.value.trim()||'',n=Math.min(1,Math.max(a.length/6,b.length/8));return-.40+.92*n*n*(3-2*n)*.9},
 vive(dt){let a=false;const t=performance.now();for(const k in this.ol||{}){const o=this.ol[k],h=this.alvo(k);if(t<o.de){a=true;continue}const q=h-o.hu;if(Math.abs(q)>.002){o.hu=Olho.calmo?h:o.hu+q*(1-Math.exp(-dt*(q<0?20:9)));a=true}else o.hu=h;
   if(K.ptr&&!Olho.lento&&!Olho.calmo){const gx=Math.max(-.5,Math.min(.5,(K.mx-o.cx)/innerWidth*1.1)),gy=Math.max(-.07,Math.min(.07,-(K.my-o.cy)/innerHeight*.2));for(const[n,v]of[['gx',gx],['gy',gy]]){const z=v-o[n];if(Math.abs(z)>.003){o[n]+=z*(1-Math.exp(-dt*7));a=true}}}}return a},
 clique(e){const b=e.target.closest('[data-porta]');if(b){K.nova=b.dataset.porta=='1';C.redes();$('.cs .tranca input')?.focus({preventScroll:true});return}if(e.target.closest('.cs span.fresta[data-k=cod]'))$('.cs .tranca input')?.focus()},
 tecla(e,cp){if(cp)return;const l=$$('.cs [data-m=camp]'),i=l.indexOf(document.activeElement);if(l.length&&(e.key=='ArrowDown'||e.key=='ArrowUp')){(l[(i+(e.key=='ArrowDown'?1:-1)+l.length)%l.length]||l[0]).focus();return true}}
};

/* ================= dentro de uma campanha ================= */
export const Campanha={
 get c(){return C.S.camp},get aba(){return C.S.cv=='nota'?'cad':K.rol?'rol':'gente'},
 fixa:1,
 entra(de){if(K.c!=this.c){K.q='';K.c=this.c}K.mira=-1},
 raio(){return{cad:.27,rol:largo()?.46:.40,gente:.385}[this.aba]},
 aberta(){const i=this.ses.findIndex(x=>x.s==C.NSV[this.c]);return i},
 html(l){const c=this.c,x=C.CP_[c],m=C.ehM(c);this.ses=sess(c);const a=this.aba,o=molde(l());const L=lutaTx(c),mp=this.mapaTx(c,m),rg=$('details.rg',o);
  rg?.remove();const cod=$('.ccod',o),ct=cod?.nextElementSibling;ct?.remove();cod?.remove();const er=$$('.er',o).filter(e=>!e.closest('details')).map(P).join('');
  const mestreP=[...o.children].find(e=>e.matches('p.cnt'));mestreP?.remove();tira(o,'.abas');tira(o,'.chd');[...o.children].find(e=>e.matches('.bar')&&$('[data-m=camps]',e))?.remove();
  let corpo='';
  if(a=='rol')corpo=this.htRol(c,rg);
  else if(a=='cad'){const nb=$('.nbk',o),na=this.aberta();if(nb){const cab=$('p.cnt',nb);if(na<0&&cab&&this.ses.length)cab.remove();const nss=$('.nss',nb);if(nss){const q=C.norm(K.q).trim();$$('.nsc',nss).forEach((b,i)=>{const s=this.ses[i];b.insertAdjacentHTML('afterbegin',`<i>${i+1}</i>`);if(q&&!this.fala(s,q))b.hidden=true})}}corpo=[...o.children].map(P).join('')}
  else corpo=`<h2>${esc(x.nome)}</h2>${mestreP?P(mestreP):''}${this.gente(o)}`;
  const ab=(k,n)=>`<button ${k=='rol'?'data-rolagens':`data-m="aba" data-a="${k=='cad'?'nota':'pers'}"`} data-ab="${k}" aria-pressed="${a==k}">${n}</button>`;
  return`<section class="t cp" data-aba="${a}" aria-label="${esc(x.nome)}" style="--ac:${irisC(c)[0]};--al:${irisC(c)[2]};--iris:${irisC(c)[0]};--iris-l:${irisC(c)[2]}">${C.CAPOK(x.capa)?`<img class="capa" src="${x.capa}" alt="">`:''}<div class="disco" aria-hidden="true"></div><svg class="arco" aria-hidden="true"><path id="arco" fill="none"/><text><textPath href="#arco"></textPath></text></svg><svg class="tufo" aria-hidden="true"></svg><ol class="raia" aria-label="Sessões"></ol><div class="pu">${this.pupila(c,x,m,L,cod)}</div>
  <div class="col"><div class="duo"><button data-m="aba" data-a="comb" class="${L?'':'vazio'}"><b class="disp">Combate</b><span>${esc(L||(m?C.naCamp(c).length?'Montar uma luta':'Falta gente na mesa':'Ninguém brigando'))}</span></button><button data-m="aba" data-a="mapa" class="${mp[1]?'':'vazio'}"><b class="disp">Mapa</b><span>${esc(mp[0])}</span></button></div>
  <nav aria-label="Partes da campanha">${ab('cad','Caderno')}${ab('rol','Rolagens')}${ab('gente','Quem está')}</nav><div class="corpo ve" data-rola="cp${a}">${er}${corpo}</div>
  <div class="pes">${a=='cad'&&this.ses.length>2&&this.aberta()<0?`<label class="busq"><span class="so-leitor">Procurar no caderno</span><input class="fi" id="nv-cq" type="text" placeholder="Procurar no caderno" autocomplete="off" value="${esc(K.q)}"></label>`:''}<p>${m?'<button class="lk" data-m="aba" data-a="mons">Monstros</button><button class="lk" data-m="aba" data-a="itens">Itens</button>':''}<button class="lk" data-m="camps">Outras campanhas</button></p></div></div></section>`},
 mapaTx(c,m){try{const l=C.mpLista(c);if(l.length)return[l.length>1?nn(l.length,'mapa','mapas'):l[0].n||'Aberto',1]}catch{}return[m?'Criar o mapa':'Ainda não tem',0]},
 fala(s,q){return C.norm(s.t+' '+s.n.map(p=>(p.t||'')+' '+(p.x||'')).join(' ')).includes(q)},
 /* cada personagem da mesa entra com o olho dele, na abertura da vida que tem */
 gente(o){$$('.cp[data-it^="p-"]',o).forEach(d=>{const f=C.pegaF(d.dataset.it.slice(2)),s=$('summary',d);if(!f||!s)return;const v=C.vidaF(f);d.classList.replace('cp','gtp');s.insertAdjacentHTML('afterbegin',olhinho(olhoF(f),{a:v.mx?Math.max(v.pv>0?.12:0,v.pv/v.mx):1}));$('.fo',s)?.remove();$('.bv',s)?.remove()});return[...o.children].map(P).join('')},
 htRol(c,rg){const l=C.rgV(c,C.RG[c]||[]);const pe=rg?[...$$('.itb>.cnt,.itb>.bar',rg)].map(P).join(''):'';
  return l.length?`<ol class="rl2">${l.slice(0,30).map(e=>{const n=/dado (\d+)/.exec(e.det||''),v=n&&+n[1];return e.e?`<li><b class="disp">?</b><p><strong>${esc(e.n||'')}</strong> rolou escondido<small>${C.hR(e.t)}</small></p></li>`:`<li class="${v==20?'vinte':v==1?'um':''}"><b class="disp">${esc(String(e.tot??''))}</b><p><strong>${esc(e.n||'')}</strong>, ${esc(e.o||'')}${e.tp?` (${esc(e.tp)})`:''}<small>${esc(e.det||'')}, ${C.hR(e.t)}</small></p></li>`}).join('')}</ol>${pe}`:`<h2>Ninguém rolou nada.</h2>${pe}`},
 pupila(c,x,m,L,cod){const a=this.aba,i=this.aberta();
  if(a=='rol'){const u=C.rgV(c,C.RG[c]||[])[0];return u?`<p><b class="disp n">${u.e?'?':esc(String(u.tot??'').split(' · ')[0])}</b><span>${esc((u.n||'').split(' ')[0])}, ${esc(u.e?'escondido':u.o||'')}</span></p>`:'<p><b class="disp">Nada ainda</b><span>role alguma coisa</span></p>'}
  if(a=='gente'&&cod){const b=$('b',cod),bt=$$('button',cod);bt.forEach(e=>e.className='lk');return`<div>${b?`<small>Código</small><b class="disp cd" translate="no">${b.innerHTML}</b>`:'<span>Sem código ainda</span>'}<p class="cbt">${bt.map(P).join('')}</p></div>`}
  if(a=='cad'&&i>=0)return`<p><small>Sessão</small><b class="disp n">${i+1}</b></p>`;
  if(L)return`<button data-m="aba" data-a="comb"><b class="disp">Rodada ${C.CB[c].rod||1}</b><span>${esc(L.replace(/^Rodada \d+, /,''))}</span><em>Ir para a luta</em></button>`;
  if(a=='gente')return`<p><small>Quem mestra</small><b class="disp">${x.mestre?esc(C.nomeJ(x.mestre).split(' ')[0]):'Ninguém'}</b></p>`;
  return`<p><b class="disp n">${this.ses.length}</b><span>${this.ses.length==1?'sessão':'sessões'}</span></p>`},
 cena(w,h){const L=largo(),o=this.o=L?{cx:w*.742,cy:h*.56,R:Math.min(h*.6,w*.352)}:{cx:w*.71,cy:180,R:Math.min(280,w*.69)};
  Olho.pele(0);Olho.materia(0);Olho.camera({cx:o.cx,cy:o.cy,s:o.R/.6,tilt:0,w:6,r:.6});Olho.cores({...PELE0,...iris3(this.c),cEscl:'#260c33',cEsclLinha:'#331341'});Olho.pupila('cheia');Olho.vai({hu:3,hl:3,calmo:0,brilho:0,sangue:0,gx:0,gy:0,ps:this.raio()/.62,breu:0})},
 sai(){Olho.aneis([]);Olho.cores(PELE0)},
 bate(){const q=C.norm(K.q).trim();return q?this.ses.map((s,i)=>[i,this.fala(s,q)]).filter(x=>x[1]).map(x=>x[0]):null},
 luz(i){if(this.aba!='cad')return 0;return i==this.aberta()?1:i==K.mira?.5:this.ach?.includes(i)?.62:0},
 anel(seco){this.an=aneisDe(this.ses,this.raio()+.055,i=>this.luz(i));Olho.aneis(this.an,seco)},
 geo(){const o=this.o,st=$('.cp')?.style;if(!st)return;for(const[k,v]of Object.entries({cx:o.cx,cy:o.cy,R:o.R,rp:o.R*this.raio()}))st.setProperty('--'+k,v.toFixed(1)+'px');const r=o.R+16;$('#arco').setAttribute('d',`M${o.cx-r*Math.cos(.10)} ${o.cy-r*Math.sin(.10)}A${r} ${r} 0 0 1 ${o.cx+r*.3} ${o.cy-r*.954}`)},
 liga(de){this.pinta(de);const D=$('.cp .disco'),em=e=>{const o=this.o,r=Math.hypot(e.clientX-o.cx,e.clientY-o.cy)/o.R,a=this.an;for(let i=1;i<a.length;i++)if(r>=a[i-1][0]&&r<a[i][0])return i-1;return-1};
  D.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')this.mira(em(e))});D.addEventListener('pointerleave',()=>this.mira(-1));D.addEventListener('click',e=>{const i=em(e);if(i>=0)this.abre(i)});
  $('#nv-cq')?.addEventListener('input',e=>{K.q=e.target.value;this.ach=this.bate();this.anel();this.raia();const q=C.norm(K.q).trim();$$('.cp .nsc').forEach((b,i)=>b.hidden=!!q&&!this.fala(this.ses[i],q));diz(this.ach?nn(this.ach.length,'sessão fala disso','sessões falam disso')+'.':'')})},
 pinta(){this.ach=this.bate();this.geo();this.anel();this.raia();if(this.aba=='rol')this.tufo()},
 raia(){const e=$('.cp .raia'),o=this.o,n=this.ses.length,ab=this.aberta();if(!e)return;if(this.aba!='cad'||!n)e.innerHTML='';else{const a=this.an,f=(a[n][0]-a[0][0])*o.R/n,p=Math.max(1,Math.ceil((largo()?21:19)/f));
  e.innerHTML=this.ses.map((s,i)=>{const on=i==ab,ve=on||(n-1-i)%p==0&&(p==1||ab<0||Math.abs(i-ab)>=p);return ve?`<li style="left:${(o.cx-(a[i][0]+a[i+1][0])/2*o.R).toFixed(1)}px;top:${o.cy}px"><button data-s="${i}" class="${on?'on':this.ach?.includes(i)?'ach':''}"${on?' aria-current="true"':''} aria-label="Sessão ${i+1}: ${esc(s.t)}">${i+1}</button></li>`:''}).join('')}
  Olho.quieta($$('#topo nav button,#topo .marca,#topo .lupa,#topo .camp').concat($$('.cp .raia button.on')))},
 mira(i){if(this.aba!='cad'&&i>=0)i=this.ses.length?i:-1;if(K.mira===i)return;K.mira=i;const s=i>=0&&this.ses[i];$('.cp .disco').style.cursor=i>=0?'pointer':'';$('.cp .arco textPath').textContent=s?`${i+1}. ${s.t}`:'';this.anel()},
 abre(i){const s=this.ses[i];if(!s)return;C.S.cv='nota';K.rol=false;C.NSV[this.c]=s.s;K.mira=-1;C.draw();diz(`Sessão ${i+1}. ${s.t}.`)},
 /* cada d20 é um cílio para dentro: comprido é alto, toco é falha */
 tufo(){const e=$('.cp .tufo'),o=this.o,r=o.R*this.raio(),l=C.rgV(this.c,C.RG[this.c]||[]).map(x=>/dado (\d+)/.exec(x.det||'')).filter(Boolean).map(x=>+x[1]).slice(0,24),N=24;if(e)e.innerHTML=l.map((d,i)=>{const a=-Math.PI/2+(i/N)*Math.PI*2,q=r-3,f=r-3-r*(.05+.36*Math.min(20,d)/20),p=z=>[o.cx+Math.cos(a)*z,o.cy+Math.sin(a)*z];return fio(p(q),p(f),r*.026*(i?1:1.5),d==20?'vinte':i?'':'nova',.1)}).join('')},
 clique(e){const t=e.target,b=t.closest('button');if(!b)return;if('rolagens' in b.dataset){K.rol=true;C.S.cv='pers';C.draw();$('[data-ab=rol]')?.focus({preventScroll:true})}else if(b.dataset.s!=null&&b.closest('.raia')){this.abre(+b.dataset.s);$('.raia .on')?.focus({preventScroll:true})}},
 tecla(e,cp){if(cp||this.aba!='cad'||!this.ses.length)return;const i=this.aberta();if(e.key=='Escape'&&i>=0){$('[data-nb=volta]')?.click();return true}const v={ArrowLeft:1,ArrowRight:-1}[e.key];if(v){const n=this.ses.length;this.abre(((i<0?(v>0?-1:0):i)+v+n)%n);return true}}
};
/* sair de Rolagens por qualquer outra aba: antes do site redesenhar */
document.addEventListener('click',e=>{if(e.target.closest('[data-m=aba]'))K.rol=false},true);
