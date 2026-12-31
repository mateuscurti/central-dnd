/* ================= CAMPANHAS: a íris em anéis =================
   Como tronco de árvore: cada sessão jogada deixa um anel, e quanto mais a mesa anotou, mais grosso ele fica.
   Tocar no anel abre o que foi escrito naquela noite. A pupila guarda o que importa agora: a luta, a última jogada ou o código. */
const aneisDe=(c,ri=.33,luz=()=>0)=>{const w=c.ses.map(s=>1+.62*Math.min(4,s.n.length)),T=w.reduce((a,b)=>a+b,0)||1,u=Math.min(.052,(.93-ri)/T);let r=ri;return[[ri,0],...w.map((x,i)=>[r+=x*u,luz(i)])]};
const iris3=c=>{const[a,b,l]=CORC[c.cor];return{cIris:a,cIrisEsc:b,cIrisLuz:l}};
const fmtC=k=>k.slice(0,3)+'-'+k.slice(3),novoCod=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[d(32)-1]).join('');
const hoje=()=>new Date().toLocaleDateString('pt-BR',{day:'numeric',month:'long'}).replace(/^1 /,'1º ');
const nn=(n,a,b)=>`${n} ${n==1?a:b}`;

/* ---- a lista: olhos entreabertos no escuro, e um fechado que só abre com o código ---- */
const V={modo:'cod',cod:'',nome:'',eu:1,msg:'',volta:null,mx:0,my:0};
const Campanhas={
 estado(c){const L=lutaDe(c);return L?`Luta na rodada ${L.rod}, ${L.tx}`:c.ses.length?'Sem luta agora':'Ainda não jogaram'},
 html(){const l=minhas();return`<section class="t cs" aria-label="Campanhas"><h1 class="so-leitor">Campanhas</h1><ul>${l.map((c,i)=>`<li class="${i%2?'inv':''}" style="--ac:${CORC[c.cor][0]}"><button data-abre="${c.id}"><span class="fresta" data-k="${c.id}"></span><span class="dz"><b class="disp">${limpo(c.n)}</b><em>${this.estado(c)}</em><small>${souM(c)?'Você é o mestre':c.mestre?quemE(c,c.mestre).n+' mestra':'Sem mestre ainda'}. ${nn(c.ses.length,'sessão','sessões')}.</small></span></button></li>`).join('')}
  <li class="porta">${this.htPorta()}</li></ul>${V.volta?'<button class="lk desf" data-desf>Desfazer</button>':''}</section>`},
 htPorta(){return V.modo=='cod'?`<label class="fresta" data-k="cod"><span class="so-leitor">Código da campanha, 6 letras e números</span><input id="cc" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="7" value="${V.cod}">${Array.from({length:6},(_,i)=>`<i aria-hidden="true">${V.cod[i]||''}</i>`).join('')}</label>
   <div class="dz"><h2 class="disp">Tem um código?</h2><p role="status" class="${V.msg?'er':''}">${V.msg||'O olho abre com as seis letras que o mestre passou. Para testar: R4T-9WB.'}</p><button class="lk" data-modo="nova">Criar uma campanha</button></div>`
  :`<span class="fresta" data-k="cod"></span><form class="dz" autocomplete="off"><h2><label for="cn" class="so-leitor">Nome da campanha</label><input id="cn" class="disp" maxlength="34" placeholder="Nome da campanha" spellcheck="false" value="${limpo(V.nome)}"></h2><p class="ops" role="group" aria-label="Quem mestra"><button type="button" data-eu="1" aria-pressed="${!!V.eu}">Eu mestro</button><button type="button" data-eu="0" aria-pressed="${!V.eu}">Outra pessoa mestra</button></p><p><button class="amendoa">Criar</button><button type="button" class="lk" data-modo="cod">Tenho um código</button></p></form>`},
 cena(){this.monta(true)},
 liga(){$('.cs').addEventListener('scroll',()=>this.monta(),{passive:true});this.pin=e=>{V.mx=e.clientX;V.my=e.clientY;V.ptr=1;Olho.acorda()};if(!Olho.calmo&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',this.pin,{passive:true});
  const s=$('.cs');s.addEventListener('input',e=>{if(e.target.id=='cc')this.letra(e.target);else{V.nome=e.target.value;this.abreCod()}});s.addEventListener('submit',e=>{e.preventDefault();this.cria()});
  for(const t of['pointerover','focusin'])s.addEventListener(t,e=>{const b=e.target.closest('[data-abre]');this.aponta(b?.dataset.abre)});s.addEventListener('pointerleave',()=>this.aponta());this.monta(true)},
 sai(){removeEventListener('pointermove',this.pin);this.ol=null;Olho.plateia(null);Olho.aneis([]);Olho.vai({breu:0});Olho.cores(PELE0);V.msg='';V.cod='';V.nome='';V.modo='cod';V.ptr=0;V.volta=null},
 /* cada fresta do layout vira um olho desenhado no mesmo lugar */
 monta(novo){const s=$('.cs');if(!s)return;const f=$$('.fresta',s);if(!f.length)return;const ve=this.ol||{};this.ol={};
  for(const e of f){const k=e.dataset.k,b=e.getBoundingClientRect(),c=CAMPS[k],h=Math.max(20,b.height),S=h/1.12,g={cx:b.x+b.width/2,cy:b.y+h*.56,s:S,w:b.width/2/S,tilt:c?.012:0};
   let o=ve[k];if(!o){o=Olho.olho('cheia',{...g,hu:k=='cod'?-.4:-.42,hl:c?.44:.42,r:1.22,ps:.5,vinco:.5},{...PELE0,...(c?iris3(c):CORES)});o.an=c?aneisDe(c,.36):[];o.de=performance.now()+(k=='cod'?0:120+Object.keys(this.ol).length*140);if(Olho.calmo)o.hu=this.alvo(k)}else Object.assign(o,g);this.ol[k]=o}
  this.letras();Olho.plateia({olhos:Object.values(this.ol),passo:dt=>this.vive(dt)})},
 alvo(k){const c=CAMPS[k];if(c)return this.ap==k?.66:c.luta?.46:.24;const n=V.modo=='cod'?V.cod.length/6:Math.min(1,V.nome.trim().length/8);return V.bate?-.42:-.40+.92*n*n*(3-2*n)*.9},
 vive(dt){let a=false;const t=performance.now();for(const k in this.ol){const o=this.ol[k],h=this.alvo(k);if(t<o.de){a=true;continue}const q=h-o.hu;if(Math.abs(q)>.002){o.hu=Olho.calmo?h:o.hu+q*(1-Math.exp(-dt*(q<0?20:9)));a=true}else o.hu=h;
   if(V.ptr&&!Olho.lento){const gx=Math.max(-.5,Math.min(.5,(V.mx-o.cx)/innerWidth*1.1)),gy=Math.max(-.07,Math.min(.07,-(V.my-o.cy)/innerHeight*.2));for(const[n,v]of[['gx',gx],['gy',gy]]){const z=v-o[n];if(Math.abs(z)>.003){o[n]+=z*(1-Math.exp(-dt*7));a=true}}}}return a},
 aponta(k){if(this.ap==k)return;this.ap=k;Olho.acorda()},
 /* as seis letras pendem da pálpebra de baixo, como cílios */
 letras(){const o=this.ol?.cod,e=$('.cs label.fresta');if(!o||!e)return;const b=e.getBoundingClientRect();$$('i',e).forEach((x,i)=>{const u=(i-2.5)*o.w*.235,p=Olho.borda(u,-.02,false,o);x.style.cssText=`left:${(p[0]-b.x).toFixed(1)}px;top:${(p[1]-b.y).toFixed(1)}px;--g:${(-u/o.w*26).toFixed(1)}deg`;x.className=i==V.cod.length?'pr':V.cod[i]?'tem':''})},
 abreCod(){V.bate=0;Olho.acorda()},
 letra(i){const c=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);i.value=c;V.cod=c;$$('.cs label.fresta i').forEach((x,j)=>x.textContent=c[j]||'');this.letras();this.abreCod();if(V.msg)this.fala('');if(c.length==6)this.tenta(c)},
 fala(m){V.msg=m;const p=$('.cs .porta p');p.textContent=m||'O olho abre com as seis letras que o mestre passou.';p.className=m?'er':''},
 tenta(k){const c=Object.values(CAMPS).find(c=>c.cod==k);if(!c){V.bate=1;V.cod='';Olho.acorda();this.fala('Não achei essa. Confira o código com o mestre.');$('#cc').value='';$$('.cs label.fresta i').forEach(x=>x.textContent='');this.letras();if(!Olho.calmo)$('.cs label.fresta').animate([{transform:'none'},{transform:'translateX(-9px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'none'}],{duration:300,easing:'ease-out'});return}
  const nova=c.fora;delete c.fora;if(nova){K.aba='cad';diz(`Você entrou em ${c.n}.`)}this.vaiPara(c.id,'cod')},
 cria(){const n=V.nome.trim();if(!n){$('#cn').focus();return}const id='n'+Date.now().toString(36),us=minhas().map(c=>c.cor);CAMPS[id]={id,n,cu:n.split(' ').pop().slice(0,9),cor:Object.keys(CORC).find(x=>!us.includes(x))||'verm',cod:novoCod(),mestre:V.eu?'eu':'',quando:'',pj:[],mau:[],gente:[{id:'eu',n:'Você'}],ses:[],rol:[]};this.vaiPara(id,'cod','gente')},
 vaiPara(id,k=id,aba){const o=this.ol?.[k];if(o){if(k=='cod')Object.assign(o,{an:aneisDe(CAMPS[id],.36)});Olho.entra(o);removeEventListener('pointermove',this.pin);this.ol=null}K.zera(aba);vai('campanha',{c:id})},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.abre)this.vaiPara(D.abre);else if(D.modo){V.modo=D.modo;V.msg='';V.cod='';const p=$('.cs .porta');p.innerHTML=this.htPorta();this.monta();$('input',p).focus({preventScroll:true})}else if(D.eu){V.eu=+D.eu;$$('.cs [data-eu]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.eu==V.eu))}
  else if('desf' in D){V.volta();V.volta=null;$('#tela').innerHTML=this.html();this.ol=null;this.liga();diz('Desfeito.')}},
 tecla(e){if(e.target.id=='cn'||e.target.id=='cc')return;const l=$$('.cs [data-abre]'),i=l.indexOf(document.activeElement);if(e.key=='ArrowDown'||e.key=='ArrowUp'){(l[(i+(e.key=='ArrowDown'?1:-1)+l.length)%l.length]||l[0]).focus();return true}}
};

/* ---- dentro de uma campanha ---- */
const K={aba:'cad',s:null,ab:0,q:'',ed:null,nome:false,conf:'',volta:null,zera(aba){Object.assign(K,{aba:aba||'cad',s:null,ab:0,q:'',ed:null,nome:false,conf:'',volta:null})}};
const Campanha={
 get c(){return CP()},
 get s(){const n=this.c.ses.length;return K.s==null||K.s>=n?n-1:K.s},
 raio(){return{cad:.27,rol:largo()?.46:.40,gente:.385}[K.aba]},
 cena(w,h){const L=largo(),o=this.o=L?{cx:w*.742,cy:h*.625,R:Math.min(h*.555,w*.352)}:{cx:w*.71,cy:180,R:Math.min(280,w*.69)};
  Olho.pele(0);Olho.materia(0);Olho.camera({cx:o.cx,cy:o.cy,s:o.R/.6,tilt:0,w:6,r:.6});Olho.cores({...PELE0,...iris3(this.c),cEscl:'#260c33',cEsclLinha:'#331341'});Olho.pupila('cheia');Olho.vai({hu:3,hl:3,calmo:0,brilho:0,sangue:0,gx:0,gy:0,ps:this.raio()/.62,breu:0});this.geo()},
 geo(){const o=this.o,st=$('.cp')?.style;if(!st)return;for(const[k,v]of Object.entries({cx:o.cx,cy:o.cy,R:o.R,rp:o.R*this.raio()}))st.setProperty('--'+k,v.toFixed(1)+'px');st.setProperty('--ac',CORC[this.c.cor][0]);st.setProperty('--al',CORC[this.c.cor][2])},
 /* quais sessões falam disso */
 bate(){const q=semAc(K.q.trim());if(!q)return null;return this.c.ses.map((s,i)=>[i,semAc(s.t+' '+s.n.map(n=>n[0]+' '+n[1]).join(' ')).includes(q)]).filter(x=>x[1]).map(x=>x[0])},
 luz(i){if(K.aba!='cad')return 0;const a=this.ach;return i==this.s?1:i==K.mira?.5:a?.includes(i)?.62:0},
 anel(seco){this.an=aneisDe(this.c,this.raio()+.055,i=>this.luz(i));Olho.aneis(this.an,seco)},
 html(){return`<section class="t cp" aria-label="${limpo(this.c.n)}"><div class="disco" aria-hidden="true"></div><svg class="arco" aria-hidden="true"><path id="arco" fill="none"/><text><textPath href="#arco"></textPath></text></svg><svg class="tufo" aria-hidden="true"></svg><ol class="raia" aria-label="Sessões"></ol><div class="pu"></div><div class="col"><div class="duo"></div><nav aria-label="Partes da campanha"></nav><div class="corpo"></div><div class="pes"></div></div></section>`},
 liga(){this.geo();this.pinta(1);const D=$('.cp .disco');let arr=0;const em=e=>{const o=this.o,r=Math.hypot(e.clientX-o.cx,e.clientY-o.cy)/o.R,a=this.an;for(let i=1;i<a.length;i++)if(r>=a[i-1][0]&&r<a[i][0])return i-1;return-1};
  D.addEventListener('pointermove',e=>{if(K.aba!='cad')return;const i=em(e);if(arr&&i>=0)return this.vaiS(i);if(e.pointerType=='mouse')this.mira(i)});D.addEventListener('pointerleave',()=>this.mira(-1));
  D.addEventListener('pointerdown',e=>{const i=em(e);if(i<0||K.aba!='cad')return;D.setPointerCapture(e.pointerId);arr=1;this.vaiS(i)});for(const t of['pointerup','pointercancel'])D.addEventListener(t,()=>arr=0);
  $('.cp').addEventListener('input',e=>{const t=e.target,S=this.c.ses[this.s];if(t.id=='kq'){K.q=t.value;const a=this.ach=this.bate();if(a?.length&&!a.includes(this.s))K.s=a.at(-1);K.ab=null;this.anel();this.raia();this.corpo();diz(a?nn(a.length,'sessão fala disso','sessões falam disso')+'.':'')}
   else if(t.id=='kt'){S.t=t.value}else if(t.id=='k0')S.n[K.ed][0]=t.value;else if(t.id=='k1')S.n[K.ed][1]=t.value})},
 sai(){this.ach=null;K.mira=-1;K.q='';K.ed=null;K.nome=false;K.conf='';K.volta=null;Olho.aneis([]);Olho.cores(PELE0)},
 pinta(seco){const o=this.o;this.ach=this.bate();if(seco)K.mira=-1;Olho.vai({ps:this.raio()/.62});this.anel();this.geo();this.nav();this.corpo();this.pe();this.pupila();this.raia();this.mira(-1);
  $('.cp').dataset.aba=K.aba;const r=o.R+16;$('#arco').setAttribute('d',`M${o.cx-r*Math.cos(.10)} ${o.cy-r*Math.sin(.10)}A${r} ${r} 0 0 1 ${o.cx+r*.3} ${o.cy-r*.954}`)},
 calma(){Olho.quieta($$('#topo nav button,#topo .marca,#topo .lupa,#topo .camp').concat($$('.cp .raia button.on')))},
 /* a luta e o mapa desta mesa, sempre à vista */
 duo(){const c=this.c,L=lutaDe(c),m=souM(c),sem=!c.pj.length;$('.cp .duo').innerHTML=[['combate','Combate',L?`Rodada ${L.rod}, ${L.tx}`:m?sem?'Falta gente na mesa':'Montar uma luta':'Ninguém brigando',L],['mapa','Mapa',c.mapa?(c.id==atual?Masmorra.nome:''):m?'Criar o mapa':'Ainda não tem',c.mapa]].map(([k,n,t,on])=>`<button data-tela="${k}" class="${on?'':'vazio'}"><b class="disp">${n}</b><span>${limpo(t)}</span></button>`).join('')},
 nav(){this.duo();$('.cp nav').innerHTML=[['cad','Caderno'],['rol','Rolagens'],['gente','Quem está']].map(([k,n])=>`<button data-aba="${k}" aria-pressed="${K.aba==k}">${n}</button>`).join('')},
 /* os números ficam no raio que vai da pupila até a beirada */
 raia(){const e=$('.cp .raia'),o=this.o,L=largo(),n=this.c.ses.length;if(K.aba!='cad'||!n){e.innerHTML='';this.calma();return}const a=this.an,f=(a[n][0]-a[0][0])*o.R/n,p=Math.max(1,Math.ceil((L?21:19)/f));
  e.innerHTML=this.c.ses.map((s,i)=>{const on=i==this.s,ve=on||(n-1-i)%p==0&&(p==1||Math.abs(i-this.s)>=p);return ve?`<li style="left:${(o.cx-(a[i][0]+a[i+1][0])/2*o.R).toFixed(1)}px;top:${o.cy}px"><button data-s="${i}" class="${on?'on':this.ach?.includes(i)?'ach':''}" aria-current="${on}" aria-label="Sessão ${i+1}: ${limpo(s.t)}">${i+1}</button></li>`:''}).join('');this.calma()},
 mira(i){if(K.mira===i)return;K.mira=i;const s=i>=0&&i!=this.s&&this.c.ses[i];$('.cp .disco').style.cursor=i>=0?'pointer':'';$('.cp .arco textPath').textContent=s?`${i+1}. ${s.t}`:'';this.anel()},
 vaiS(i){if(i==this.s&&K.s!=null)return;K.s=i;K.ab=this.ach?null:0;K.ed=null;K.nome=false;K.conf='';K.mira=-1;$('.cp .arco textPath').textContent='';this.anel();this.raia();this.corpo();if(K.conf!==''||!$('#kq'))this.pe();const s=this.c.ses[i];diz(`Sessão ${i+1}. ${s.t}.`)},
 /* ---- pupila ---- */
 pupila(){const e=$('.cp .pu'),c=this.c,L=lutaDe(c),r=this.o.R*this.raio(),tf=$('.cp .tufo');tf.innerHTML='';
  if(K.aba=='cad')e.innerHTML=L?`<button data-tela="combate"><b class="disp">Rodada ${L.rod}</b><span>${L.tx}</span><em>Ir para a luta</em></button>`:`<p><b class="disp">${c.quando?'Próxima':'Sem data'}</b><span>${c.quando||'combinem o dia'}</span></p>`;
  else if(K.aba=='rol'){const u=c.rol[0];e.innerHTML=u?`<p><b class="disp n">${u.t}</b><span>${GENTE[u.q]?.c||'Alguém'}, ${limpo(u.o)}</span></p>`:'<p><b class="disp">Nada ainda</b><span>role alguma coisa</span></p>';this.tufo(tf,r)}
  else e.innerHTML=souM(c)?`<button data-copia><small>Código</small><b class="disp cd" translate="no">${fmtC(c.cod)}</b><em>${K.cop?'Copiado':'Copiar'}</em></button>`:`<p><small>Quem mestra</small><b class="disp">${c.mestre?quemE(c,c.mestre).n:'Ninguém'}</b>${c.mestre?'':'<button class="lk" data-soum>Eu mestro</button>'}</p>`},
 /* cada d20 é um cílio para dentro: comprido é alto, toco é falha */
 tufo(e,r){const o=this.o,l=this.c.rol.filter(x=>x.d).slice(0,24),N=24;e.innerHTML=l.map((x,i)=>{const a=-Math.PI/2+(i/N)*Math.PI*2,q=r-3,f=r-3-r*(.05+.36*x.d/20),p=z=>[o.cx+Math.cos(a)*z,o.cy+Math.sin(a)*z];return fio(p(q),p(f),r*.026*(i?1:1.5),x.d==20?'vinte':i?'':'nova',.1)}).join('')},
 /* ---- coluna de leitura ---- */
 pode(n){return souM()||n[2]=='eu'},
 marcaQ(t){t=limpo(t);const q=K.q.trim();if(!q)return t;const b=semAc(t),z=semAc(q);if(b.length!=t.length)return t;let o='',i=0,j;while((j=b.indexOf(z,i))>=0){o+=t.slice(i,j)+`<mark>${t.slice(j,j+z.length)}</mark>`;i=j+z.length}return o+t.slice(i)},
 corpo(){const e=$('.cp .corpo'),top=e.scrollTop,k=K.aba+this.s;e.innerHTML=this[{cad:'htCad',rol:'htRol',gente:'htGente'}[K.aba]]();e.scrollTop=this.kk==k?top:0;this.kk=k},
 autor(id){const c=this.c,g=quemE(c,id),p=g.pj&&GENTE[g.pj];return`<span class="au">${p?olhinho(p,{a:1}):''}${g.id=='eu'?'você':g.n}</span>`},
 vePj(k){return souM()||meu(k)},
 htCad(){const c=this.c,i=this.s,s=c.ses[i];if(!s)return`<h2 class="disp">Nenhuma sessão ainda.</h2><p class="lead">O primeiro anel nasce na primeira noite de jogo.</p>`;
  const q=this.ach,ab=n=>q?semAc(s.n[n].slice(0,2).join(' ')).includes(semAc(K.q.trim())):K.ab==n,ed=souM(c);
  return`<p class="qd">${q?q.length?`${nn(q.length,'sessão fala','sessões falam')} disso. `:'Ninguém escreveu sobre isso. ':''}Sessão ${i+1}, ${s.d}</p><p class="anda2"><button data-passo="-1"${i?'':' disabled'}>Anterior</button><button data-passo="1"${i<c.ses.length-1?'':' disabled'}>Próxima</button></p>${K.nome?`<input id="kt" class="disp h2" maxlength="60" placeholder="Nome da sessão" aria-label="Nome da sessão" spellcheck="false" value="${limpo(s.t)}"><p class="lks"><button class="lk" data-prontot>Pronto</button><button class="lk" data-apagas>${K.conf=='s'?'Apagar mesmo':'Apagar sessão'}</button></p>`:`<h2 class="disp" style="--nm:${s.t.length>26?.86:1}">${this.marcaQ(s.t||'Sem nome')}</h2>`}
  <ol class="nt">${s.n.map((n,j)=>K.ed==j?`<li class="ed"><input id="k0" class="disp" maxlength="60" placeholder="Título" aria-label="Título da nota" value="${limpo(n[0])}"><textarea id="k1" rows="4" placeholder="O que a mesa precisa lembrar?" aria-label="Texto da nota">${limpo(n[1])}</textarea><p class="lks"><button class="lk" data-pronto>Pronto</button><button class="lk" data-apagan="${j}">Apagar nota</button></p></li>`
   :`<li><button data-n="${j}" aria-expanded="${!!ab(j)}"><b class="disp">${this.marcaQ(n[0]||'Sem título')}</b>${this.autor(n[2])}</button>${ab(j)?`<p>${this.marcaQ(n[1])}</p>${this.pode(n)?`<button class="lk" data-muda="${j}">Mudar</button>`:''}`:''}</li>`).join('')}</ol>
  ${K.nome||K.ed!=null?'':`<p class="lks"><button class="lk" data-nova>Escrever nota</button>${ed?'<button class="lk" data-nome>Mudar o nome</button>':''}</p>`}`},
 htRol(){const c=this.c;return c.rol.length?`<ol class="rl">${c.rol.map(x=>`<li class="${x.d==20?'vinte':x.d==1?'um':''}"><b class="disp">${x.t}</b><p><strong>${GENTE[x.q]?.c||'Alguém'}</strong>, ${limpo(x.o)}<small>${[x.d==20?'20 no dado, crítico':x.d==1?'1 no dado, falha feia':x.d?x.d+' no dado':'',x.x.replace(/^crítico, /,''),faz(x.h)].filter(Boolean).join(', ')}</small></p></li>`).join('')}</ol><p class="nota">As jogadas do mestre não aparecem aqui.</p>`:`<h2 class="disp">Ninguém rolou nada.</h2><p class="lead">Toda jogada feita na ficha ou no combate cai aqui.</p>`},
 htGente(){const c=this.c,m=souM(c);return`<h2 class="disp">${limpo(c.n)}</h2><ul class="gt">${c.gente.map(g=>{const p=g.pj&&GENTE[g.pj],me=g.id==c.mestre;const ab=p&&this.vePj(g.pj),T=ab?'button':'div',ch=g.pj||g.id;return`<li>${p?`<${T}${ab?` data-ficha="${g.pj}"`:''}>${olhinho(p,{a:p.pv/p.max})}<b class="disp">${p.c}</b><small>${g.n}. ${p.clt}<i> de nível</i> ${p.nv}, ${p.pv} de ${p.max} PV</small></${T}>`:`<div>${olhinho(GENTE.nara,{a:0})}<b class="disp">${g.n}</b><small>${me?'mestre da mesa':'sem personagem ainda'}</small></div>`}${m&&g.id!='eu'||g.id=='eu'&&p?`<button class="lk" data-tira="${ch}">${K.conf==ch?'Tirar mesmo':'Tirar'}</button>`:''}</li>`}).join('')}</ul>${this.htEntra()}
  ${m?`<div class="cr" role="group" aria-label="Cor da íris"><span>Cor da íris</span>${Object.keys(CORC).map((k,i)=>`<button data-cor="${k}" aria-pressed="${c.cor==k}" aria-label="Cor ${i+1}" style="--c:${CORC[k][0]}"></button>`).join('')}</div>`:''}
  <p class="lks">${m?`<button class="lk" data-troca>${K.conf=='cod'?'Trocar mesmo':'Trocar o código'}</button>`:''}<button class="lk" data-larga>${K.conf=='larga'?(m?'Apagar mesmo':'Sair mesmo'):m?'Apagar campanha':'Sair da campanha'}</button></p>${K.conf=='cod'?'<p class="nota">O código antigo para de funcionar. Quem já entrou continua.</p>':K.conf=='larga'?`<p class="nota">${m?'As fichas voltam para cada jogador.':'Seu personagem volta com você.'}</p>`:''}`},
 /* quem ainda pode sentar nesta mesa */
 htEntra(){const c=this.c,m=souM(c),l=livres(),jogo=c.pj.some(meu);if(!m&&jogo&&!l.length)return'';return`<p class="lks">${l.map(k=>`<button class="lk" data-senta="${k}">Entrar com ${GENTE[k].c}</button>`).join('')}<button class="lk" data-tela="olhar">Criar personagem</button>${m&&!c.gente.some(g=>g.id=='iara')&&c.id[0]=='n'?'<button class="lk" data-chama>Chamar 3 jogadores de teste</button>':''}</p>`},
 pe(){const c=this.c,e=$('.cp .pes'),D=K.volta?'<button class="lk" data-desf>Desfazer</button>':'';e.innerHTML=K.aba=='cad'?`${c.ses.length?`<label class="campo"><span class="so-leitor">Procurar no caderno</span><input id="kq" type="search" placeholder="Procurar no caderno" autocomplete="off" spellcheck="false" value="${limpo(K.q)}"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label>`:''}<p>${D}<button class="lk" data-sessao>Abrir a sessão ${c.ses.length+1}</button><button class="lk" data-tela="campanhas">Outras campanhas</button></p>`:`<p>${D}${K.aba=='rol'&&souM(c)&&c.rol.length?`<button class="lk" data-limpar>${K.conf=='rol'?'Limpar mesmo':'Limpar rolagens'}</button>`:''}<button class="lk" data-tela="campanhas">Outras campanhas</button></p>`},
 aba(k){if(K.aba==k)return;Object.assign(K,{aba:k,conf:'',ed:null,nome:false,mira:-1});this.pinta();$(`.cp [data-aba=${k}]`).focus({preventScroll:true})},
 conf(k,f){if(K.conf!=k){K.conf=k;this.corpo();this.pe();return}K.conf='';f()},
 guarda(){const c=this.c,g=structuredClone({ses:c.ses,rol:c.rol,gente:c.gente,pj:c.pj,luta:c.luta,ORDEM:[...ORDEM],ord:MZ.ord,gr:MZ.grupo,eu:C.eu,vez:C.vez,mz:MZ.vez,cod:c.cod}),s=K.s;K.volta=()=>{const{ORDEM:o,ord,gr,eu,vez,mz,...r}=g;Object.assign(c,r);ORDEM.splice(0,ORDEM.length,...o);Object.assign(MZ,{ord,grupo:gr,vez:mz});Object.assign(C,{eu,vez});K.s=s;K.volta=null;this.pinta();diz('Desfeito.')}},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset,c=this.c,S=c.ses[this.s],foco=q=>{const x=$('.cp '+q);if(x){x.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})}};
  if(D.aba)this.aba(D.aba);else if(D.s){this.vaiS(+D.s);foco('.raia .on')}
  else if(D.passo){this.vaiS(this.s+ +D.passo);const x=$(`.cp [data-passo="${D.passo}"]`);(x.disabled?$('.cp [data-passo]:not(:disabled)'):x)?.focus({preventScroll:true})}
  else if(D.n){K.ab=K.ab==+D.n?null:+D.n;if(this.ach){K.q='';this.ach=null;K.ab=+D.n;this.anel();this.raia();this.pe()}this.corpo();foco(`[data-n="${D.n}"]`)}
  else if(D.muda){K.ed=+D.muda;this.corpo();foco('#k1')}
  else if('pronto' in D){const n=S.n[K.ed],j=K.ed;K.ed=null;if(!n[0].trim()&&!n[1].trim()){S.n.splice(j,1);this.anel();this.raia()}else K.ab=j;this.corpo();foco('[data-nova]')}
  else if(D.apagan){this.guarda();S.n.splice(+D.apagan,1);K.ed=null;K.ab=0;this.anel();this.raia();this.corpo();this.pe();foco('[data-desf]')}
  else if('nova' in D){S.n.push(['','','eu']);K.ed=S.n.length-1;K.q='';this.ach=null;this.anel();this.raia();this.pe();this.corpo();foco('#k0')}
  else if('nome' in D){K.nome=true;this.corpo();foco('#kt')}
  else if('prontot' in D){K.nome=false;K.conf='';S.t=S.t.trim()||'Sessão '+(this.s+1);this.corpo();this.raia();foco('[data-nova]')}
  else if('apagas' in D)this.conf('s',()=>{this.guarda();c.ses.splice(this.s,1);K.s=null;K.nome=false;this.pinta();foco('[data-desf]')});
  else if('sessao' in D){K.q='';this.ach=null;c.ses.push({d:hoje(),t:'',n:[]});K.s=c.ses.length-1;K.nome=true;K.ed=null;this.anel();this.raia();this.corpo();this.pe();Olho.onda(1);foco('#kt');diz(`Sessão ${c.ses.length} aberta.`)}
  else if('limpar' in D)this.conf('rol',()=>{this.guarda();c.rol=[];this.pinta();foco('[data-desf]')});
  else if('copia' in D){const f=()=>{K.cop=1;this.pupila();foco('[data-copia]');diz('Código copiado.');clearTimeout(this.tc);this.tc=setTimeout(()=>{K.cop=0;if(tela=='campanha'&&K.aba=='gente')this.pupila()},2200)};navigator.clipboard?.writeText(fmtC(c.cod)).then(f,()=>diz('Não consegui copiar.'))}
  else if('soum' in D){c.mestre='eu';topo();this.pinta()}
  else if('troca' in D)this.conf('cod',()=>{this.guarda();c.cod=novoCod();this.pinta()});
  else if(D.cor){c.cor=D.cor;Olho.cores(iris3(c));this.geo();this.corpo();topo();foco(`[data-cor=${D.cor}]`)}
  else if(D.ficha){F.q=D.ficha;F.parte='frente';vai('ficha')}
  else if(D.senta){this.guarda();senta(D.senta);this.pinta();diz(`${GENTE[D.senta].c} entrou na mesa.`);foco(`[data-ficha="${D.senta}"]`)}
  else if('chama' in D){this.guarda();chamaTeste();this.pinta();diz('Três jogadores de teste entraram.');foco('.gt button')}
  else if(D.tira)this.conf(D.tira,()=>{const g=c.gente.find(g=>(g.pj||g.id)==D.tira),k=g.pj;this.guarda();if(g.id=='eu'&&c.gente.filter(x=>x.id=='eu').length<2)c.gente=c.gente.map(x=>x==g?{id:'eu',n:'Você'}:x);else c.gente=c.gente.filter(x=>x!=g);if(k){c.pj=c.pj.filter(x=>x!=k);const vz=ORDEM[C.vez]?.[0];ORDEM.splice(0,ORDEM.length,...ORDEM.filter(o=>o[0]!=k));MZ.ord=MZ.ord.filter(o=>o[0]!=k);if(MZ.grupo[k])delete MZ.grupo[k];if(MZ.vez==k)MZ.vez=MZ.ord[0]?.[0];if(MZ.sel==k)MZ.sel=null;if(C.eu==k){C.eu=c.pj[0]||'';C.sel=null;Combate.bar=null}C.vez=Math.max(0,ORDEM.findIndex(o=>o[0]==(C.minha?C.eu:vz)));if(P.sel==k)P.sel=c.pj[0]||'';if(!c.pj.length)c.luta=0}this.pinta();diz(`${k?GENTE[k].c:g.n} saiu da mesa.`);foco('[data-desf]')});
  else if('larga' in D)this.conf('larga',()=>{c.fora=1;const o=minhas()[0];vai('campanhas');if(o)abreMesa(o.id);V.volta=()=>{delete c.fora};$('.cs').insertAdjacentHTML('beforeend','<button class="lk desf" data-desf>Desfazer</button>')});
  else if('desf' in D)K.volta?.()},
 tecla(e){const campo=e.target.matches('input,textarea');if(e.key=='Escape'){if(K.ed!=null){$('.cp [data-pronto]').click();return true}if(K.nome){$('.cp [data-prontot]').click();return true}if(K.conf){K.conf='';this.corpo();this.pe();return true}if(K.q){K.q='';$('#kq').value='';this.pinta();return true}return}
  if(e.target.id=='kt'&&e.key=='Enter'){$('.cp [data-prontot]').click();return true}if(campo&&e.target.id!='kq')return;if(K.aba!='cad')return;const a=this.ach?.length?this.ach:this.c.ses.map((_,i)=>i),i=a.indexOf(this.s);
  const v=e.key=='Enter'&&campo?-1:{ArrowUp:-1,ArrowDown:1,...(campo?{}:{ArrowLeft:1,ArrowRight:-1})}[e.key];if(v&&a.length){this.vaiS(a[(i+v+a.length)%a.length]);if(!campo&&e.target.closest?.('.raia'))$('.cp .raia .on')?.focus({preventScroll:true});return true}}
};

/* ---- a mesa ainda não tem isso: o olho fica fechado, e quem mestra abre por aqui ---- */
const Vazio={
 cena(w,h){const L=largo();Olho.pele(0);Olho.cores({...PELE0,...iris3(CP())});Olho.materia(0);Olho.pupila('redonda');Olho.camera({cx:w*.5,cy:h*(L?.30:.25),s:L?Math.min(w*.2,h*.34):w*.245,tilt:.035,w:2,r:.6});Olho.vai({hu:-.52,hl:.54,calmo:0,brilho:1,vinco:.5,ps:1,sangue:0,gx:0,gy:0,breu:0});Olho.quieta($$('.vz>*'))},
 html(){const c=CP(),m=souM(c),sem=!c.pj.length,q=c.mestre?quemE(c,c.mestre).n:'',l=livres(),bt=(t,s,x='')=>`<button class="amendoa" ${s}>${t}${x?`<small>${x}</small>`:''}</button>`,lk=(t,s)=>`<button class="lk" ${s}>${t}</button>`;let a,b,f;
  if(tela=='mapa'){a='Ainda não tem mapa.';b=m?'Cave as salas aqui mesmo ou use uma imagem sua. A sombra vem junto: a mesa só vê o que alguém enxerga.':`Quando ${q||'o mestre'} fizer o mapa, ele aparece aqui.`;f=m?bt('Desenhar do zero','data-zero')+lk('Usar uma imagem','data-img')+'<input type="file" id="varq" accept="image/*" hidden>':''}
  else if(m&&sem){a='Falta gente na mesa.';b=`Passe o código <b translate="no">${fmtC(c.cod)}</b> para os jogadores. Para testar agora, crie um personagem ou chame gente de mentira.`;f=bt('Criar personagem','data-tela="olhar"')+l.map(k=>lk(`Entrar com ${GENTE[k].c}`,`data-senta="${k}"`)).join('')+lk('Chamar 3 jogadores de teste','data-chama')}
  else{a='Ninguém está brigando.';b=m?'Escolha as criaturas. Quando começar, todo mundo já entra com a iniciativa rolada.':`Quando ${q||'o mestre'} abrir uma luta, ela aparece aqui.`;f=m?bt('Montar a luta','data-tela="mestre"'):''}
  return`<section class="t vz" style="--iris:${iris3(c).cIris};--iris-l:${iris3(c).cIrisLuz}" aria-label="${a}"><h1 class="disp">${a}</h1><p>${b}</p><div class="bt">${f}${lk('Voltar à campanha','data-tela="campanha"')}</div><p class="erro" role="alert"></p></section>`},
 liga(){Olho.quieta($$('.vz>*'));$('#varq')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const im=await createImageBitmap(f);if(tela!='mapa')return;Mapa.zero();Masmorra.imagem(im,f.name.replace(/\.\w+$/,'').slice(0,28));this.pronto('mapa')}catch(_){$('.vz .erro').textContent='Não consegui abrir essa imagem. Tente PNG ou JPG.'}})},
 pronto(t){tela='vazio';vai(t,{c:atual})},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset;if('img' in D)$('#varq').click();else if('zero' in D){Mapa.zero();this.pronto('mapa')}else if('chama' in D){chamaTeste();this.pronto(tela)}else if(D.senta){senta(D.senta);this.pronto(tela)}}
};
