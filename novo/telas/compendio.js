/* Compêndio: mil olhos num só. Cada coisa do jogo é uma faceta, cada parte uma faixa de cor.
   Procurar fecha as facetas que não servem; abrir uma é chegar tão perto que a pupila dela vira a página.
   Filtros, busca e textos são os do site: a lista sai do HTML que lista() já montava. */
import{C,$,$$,Olho,esc,largo,diz,ESCOLAS}from'../base.js';
import{Facetas as F}from'../facetas.js';
const P={magias:['Magias','Evocação',['#ff6a4a','#a31f1c','#ffc19a']],classe:['Classes','bode',['#f0a13c','#8a4412','#ffdda6']],subclasses:['Subclasses','Invocação',['#e3c64a','#7a5a10','#fff3b8']],especies:['Espécies','fenda',['#9cc24a','#3f6419','#e6f5b8']],antecedentes:['Antecedentes','Adivinhação',['#47bfa6','#0f5a55','#c9f2d6']],talentos:['Talentos','Transmutação',['#6fa6ee','#214a8e','#d5e6ff']],equipamento:['Equipamento','Abjuração',['#b08cf0','#4a2a8e','#e6dbff']],invocacoes:['Invocações','Encantamento',['#f07fb0','#8a1f55','#ffd3e4']],salvos:['Salvos','redonda',['#fff4f3','#6a5570','#fff']]};
const UMA={magias:'Magia',classe:'Classe',subclasses:'Subclasse',especies:'Espécie',antecedentes:'Antecedente',talentos:'Talento',equipamento:'Equipamento',invocacoes:'Invocação',cls:'De classe'};
let TUDO=null,POR=null,indice=false,filt=false,aba='f',foi=[],ult='',lst=[];
function junta(){if(TUDO)return;TUDO=[];
 for(const[,a,,p]of C.SEC){const l=p=='magias'?[...a].sort((x,y)=>x.esc.localeCompare(y.esc,'pt')||x.c-y.c||x.n.localeCompare(y.n,'pt')):a;
  for(const x of l)TUDO.push({id:x.id,p,x,n:x.n,k:p=='magias'?x.esc:p,c:p=='magias'?[,,x.esc,ESCOLAS[x.esc]]:[,,P[p][1],P[p][2]]})}
 TUDO.push(...C.CLASSES.map(x=>({id:'classe-'+x.id,p:'classe',x,n:x.n,k:'classe',c:[,,P.classe[1],P.classe[2]]})));
 const o=['magias','classe','subclasses','especies','antecedentes','talentos','equipamento','invocacoes'];TUDO.sort((a,b)=>o.indexOf(a.p)-o.indexOf(b.p));POR=new Map(TUDO.map(e=>[e.id,e]));F.monta(TUDO)}
const hcls=()=>location.hash.startsWith('#classe-')?location.hash.slice(1):'';
/* o que está aberto: a última coisa que o site marcou como aberta, ou a classe do endereço */
const sel=()=>{const S=C.S;if(S.tab=='classe'&&!S.q)return hcls();const i=S.open.at(-1)||hcls();return POR.has(i)?i:''};
/* características viram linhas que abrem uma por vez */
const dobra=(h,n='fx')=>{let i=0;return h.replace(/<div class="ft"><span class="num">([\s\S]*?)<\/span><div><b>([\s\S]*?)<\/b> <span class="en">([\s\S]*?)<\/span><p>([\s\S]*?)<\/p><\/div><\/div>(?=<div class="ft">|<h\d|<\/div>|<p|<ul|$)/g,(_,l,b,en,t)=>`<details class="fs" name="${n}"${i++?'':' open'}><summary><span class="nv">${l}</span><b>${b}</b><i>${en}</i></summary><div class="fst"><p>${t}</p></div></details>`)};
export const Compendio={fixa:1,
 entra(de){junta();const S=C.S;indice=!S.q&&!!de&&!S.open.length&&!hcls()&&!Compendio.direto;Compendio.direto=0;filt=false;foi=[];aba='f';ult='';F.tem=i=>C.fav.includes(i)},
 sai(){F.desliga();F.cur=null;Olho.plateia(null);document.body.classList.remove('indice','lendo')},
 /* lê o HTML do site: quem passou no filtro, em que ordem e sob que título */
 le(l0){const S=C.S;if(S.tab=='classe'&&!S.q)return{l:[...C.CLASSES].sort((a,b)=>a.n.localeCompare(b.n,'pt')).map(c=>({e:POR.get('classe-'+c.id),k:c.tr[0][1]})),cnt:'',ex:''};
  const t=document.createElement('template');t.innerHTML=l0();const l=[];let g='';for(const n of t.content.querySelectorAll('h2,details[id]')){if(n.tagName=='H2'){g=n.textContent;continue}const e=POR.get(n.id);if(!e)continue;const k=[...n.querySelectorAll('.k>span')].map(x=>x.textContent);l.push({e,k:k[0]||'',s:k[1]||'',g})}
  if(!S.q&&S.tab=='magias')for(const x of l)x.g=x.e.x.c?x.e.x.c+'º círculo':'Truques';
  const kc=[...t.content.querySelectorAll('a[href^="#classe-"]')].map(a=>POR.get(a.getAttribute('href').slice(1))).filter(Boolean).map(e=>({e,k:'Classe',g:'Classes'}));
  const cl=S.q?C.CL.filter(C.hit).slice(0,40).map(x=>({e:POR.get('classe-'+C.CLASSES.find(c=>c.n==x.c).id),n:x.f[1],k:`${x.c} ${x.f[0]}`,g:'Características de classe',f:x.f[1]})):[];
  const ex=[...t.content.querySelectorAll('details.it[data-it=circ],#guia-armas')].map(d=>{d.className='it';d.querySelector('summary').removeAttribute('style');return d.outerHTML}).join('');
  return{l:[...kc,...l,...cl],cnt:S.q||S.tab=='salvos'?'':(t.content.querySelector('.cnt')?.innerHTML||'').replace(/ O número é[^.]*\./,''),ex}},
 html(l0){junta();const S=C.S,q=S.q;if(q)indice=false;const s=sel(),p=S.tab,r=indice?{l:[]}:this.le(l0);lst=r.l;document.body.classList.toggle('indice',indice);document.body.classList.toggle('lendo',!!s);
  const ch=['c','cl','esc','src','tipo','teste','conc','rit'],nf=p=='magias'&&!q?ch.filter(k=>S[k]!==''&&S[k]!==false&&S[k]!=null).length:0,temF=!q&&!indice&&!['classe','salvos'].includes(p);
  return`<section class="t co${indice?' indice':''}${q?' busca':''}${s?' lendo':''}" aria-label="Compêndio"><canvas aria-hidden="true"></canvas><p class="rot disp" aria-hidden="true"></p><div class="col">${indice?`<h2 class="so-leitor">Compêndio</h2><div class="vaga"></div><ul class="pts">${Object.entries(P).map(([k,[n,,c]])=>`<li style="--c:${c[0]}"><button data-pt="${k}"><b class="disp">${n}</b><span>${k=='salvos'?C.fav.length||'':TUDO.filter(e=>e.p==k).length}</span></button></li>`).join('')}</ul>`
   :`<div class="cab">${q?'':'<button class="lk" data-pt="">Compêndio</button>'}<h2 class="disp">${q?'Na busca':P[p]?.[0]||''}</h2></div><div class="vaga"></div>${temF?`<button class="lk filb" data-filt aria-expanded="${filt||!largo()&&false}">${filt?'Esconder filtros':'Filtrar'}${nf?` (${nf})`:''}</button><div class="filt"${filt?'':' hidden'}></div>`:''}<div class="rl2" data-rola="co-${p}${q?'q':''}">${r.cnt?`<p class="cnt">${r.cnt}</p>`:''}${r.ex}<ul>${this.itens(s)}</ul></div>`}</div>${s?this.pagina(s):''}</section>`},
 itens(s){if(!lst.length)return`<li class="nada"><p class="disp">${C.S.tab=='salvos'&&!C.S.q?'Nada salvo ainda.':'Não achei.'}</p><p>${C.S.tab=='salvos'&&!C.S.q?'Abra qualquer coisa e toque em Salvar. A lista fica só neste aparelho.':C.S.q?'Tente o nome em inglês ou uma palavra mais curta.':'Nada passa por esses filtros.'}</p></li>`;
  let g='';return lst.map(x=>{const h=x.g&&x.g!=g?`<li class="gp">${g=x.g}</li>`:'';return h+`<li style="--c:${x.e.c[3][0]}"><button data-e="${x.e.id}"${x.f?` data-ft="${esc(x.f)}"`:''} aria-current="${!x.f&&x.e.id==s}"><b class="disp">${x.n||x.e.n}${C.t5(x.e.x)}</b><span>${x.k}</span>${x.s?`<small>${x.s}</small>`:''}</button></li>`}).join('')},
 pagina(id){const e=POR.get(id),x=e.x,cor=e.c[3];let kk=UMA[e.p],c;
  if(e.p=='classe')c=this.classe(x);
  else{C.limpo(id);c=C.CP[id]();if(e.p=='magias')kk=`${x.esc}, ${C.circ(x.c).toLowerCase()}`;else if(e.p=='subclasses')kk=`Subclasse de <a href="#classe-${C.CLASSES.find(k=>k.n==x.cl).id}">${x.cl}</a>`;c=dobra(c)}
  const n=e.n.length;return`<article class="pg" aria-label="${esc(e.n)}" tabindex="-1" data-rola="pg-${id}" style="--c:${cor[0]}"><p class="kk">${kk}. <span>${esc(x.en||'')}</span></p><h2 class="disp" style="--n:${n>24?.62:n>15?.78:1}">${e.n}${C.t5(x)}</h2>${x.tag?`<p class="tg">${x.tag}</p>`:''}${c}<p class="pe2">${foi.length?'<button class="lk" data-antes>Voltar</button>':''}<button class="lk" data-fecha2>Fechar</button></p></article>`},
 classe(c){const s=C.SUBS.filter(x=>x.cl==c.n),t=document.createElement('template');t.innerHTML=C.classe();const tab=t.content.querySelector('.scroll')?.outerHTML||'',bar=t.content.querySelector('.bar')?.outerHTML||'',dl=c.tr,A=[['f','Características'],['i','Para começar'],['t','Tabela'],['s','Subclasses']];
  const k=A.some(a=>a[0]==aba)?aba:'f';return`<nav aria-label="Partes">${A.map(([i,n])=>`<button data-ab="${i}" aria-pressed="${i==k}">${n}</button>`).join('')}</nav><div class="body">${k=='f'?dobra(c.f.map(C.ft).join('')+'<p>','fc').replace(/<p>$/,''):k=='i'?`<dl class="ini">${dl.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:k=='t'?tab:s.map(x=>`<a class="gb" href="#${x.id}"><b class="disp">${x.n}${C.t5(x)}</b><span>${x.tag}</span></a>`).join('')}${bar}</div>`},
 cena(w,h){Olho.plateia({olhos:[],passo:()=>false});const cv=$('.co canvas');if(!cv)return;if(F.cv!=cv){const c=F.cur,ja=!!c;F.liga(cv);if(ja){F.cur=c;for(const x of F.cel){x.ab=x.al;x.t0=0}}}else F.tam();this.mira(!F.cur)},
 mira(seco){const w=innerWidth,h=innerHeight,L=largo(),s=sel(),p=C.S.tab,q=C.S.q;let a;
  if(s){const c=F.por.get(s);a=L?{cx:400+(w-400)*.5,cy:h*.565,Z:1,R:Math.max((w-400)*1.08,h*1.17)*F.S,ox:c.x,oy:c.y}:{cx:w*.5,cy:112+Math.max(h*1.22,w*1.5)*.402,Z:1,R:Math.max(h*1.22,w*1.5)*F.S,ox:c.x,oy:c.y}}
  else{const R=L?Math.min(h*.58,w*.37):!indice?Math.min(w*.53,h*.27):Math.min(w*.5,h*.232),ps=!indice&&!q&&F.meio[p]||[0,0];a=L?{cx:w*.685,cy:h*.545,R,Z:indice||q?1:1.3,ox:ps[0],oy:ps[1]}:{cx:w*.5,cy:indice?h*.232+34:150,R,Z:indice?1:1.2,ox:ps[0],oy:ps[1]}}
  a.Z*=a.R;a.R=1;F.sel=s;F.pag=!!s;F.vai(a,seco)},
 filtra(){const s=indice?null:new Set(lst.filter(x=>!x.f).map(x=>x.e.id)),a=sel();for(const c of F.cel)c.al=!s||s.has(c.e.id)||c.e.id==a?1:0;F.acorda()},
 liga(de){const cv=$('.co canvas'),s=$('.co');this.filtra();this.lupa();if($('.co .filt'))$('.co .filt').append($('#flt'));
  const a=$('.co .col [aria-current=true]'),i=sel();if(a&&i!=ult)a.scrollIntoView({block:'nearest'});if(i&&i!=ult){diz(POR.get(i).n);if(!largo()||foi.length)$('.co .pg').focus({preventScroll:true})}ult=i;
  if(cv.dataset.on)return;cv.dataset.on=1;cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')this.passa(e.clientX,e.clientY)});cv.addEventListener('pointerleave',()=>this.passa(-1e4,-1e4));cv.addEventListener('click',e=>{const c=F.acha(e.clientX,e.clientY);if(c)this.abre(c.e.id)});
  if(de&&de!='nada'&&largo()&&matchMedia('(hover:hover)').matches&&!i&&document.activeElement.id!='q')$('#q').focus({preventScroll:true})},
 /* o campo de busca do topo desce para dentro da coluna */
 lupa(){const v=$('.co .vaga');if(v&&largo()){const r=v.getBoundingClientRect();document.body.style.setProperty('--qt',r.top+'px')}},
 pinta(){this.lupa()},
 passa(x,y){F.mx=x;F.my=y;const c=F.acha(x,y),r=$('.co .rot');if(!r)return;F.cv.style.cursor=c?'pointer':'';if(c&&!sel()){r.textContent=c.e.n;r.style.transform=`translate(${Math.min(innerWidth-r.offsetWidth-16,Math.max(8,c.o.x-r.offsetWidth/2))}px,${c.o.y-Math.min(120,F.cur.Z/F.S*.62)-34}px)`;r.classList.add('ve')}else r.classList.remove('ve');F.acorda()},
 aponta(e){const D=e.target.closest?.('.co .col [data-e],.co .col [data-pt]')?.dataset;if(!D||sel())return;if(D.pt&&indice){for(const c of F.cel)c.al=D.pt=='salvos'?+C.fav.includes(c.e.id):+(c.e.p==D.pt);F.acorda();this.ap=1}else if(D.e){const c=F.por.get(D.e);if(c?.o){F.mx=c.o.x;F.my=c.o.y;F.acorda()}}},
 desaponta(e){if(this.ap&&e.target.closest?.('[data-pt]')){this.ap=0;this.filtra()}},
 hash(h){history.replaceState(null,'',h?'#'+h:location.pathname+location.search)},
 parte(p){const S=C.S;indice=!p;foi=[];filt=false;aba='f';S.q='';$('#q').value='';S.open=[];if(p){S.tab=p}this.hash(S.tab);C.draw();if(largo())$('#q').focus({preventScroll:true});diz(p?P[p][0]:'Compêndio')},
 abre(id,volta){const e=POR.get(id),S=C.S,ja=sel();if(!e||id==ja)return;if(ja&&!volta)foi.push(ja);aba='f';indice=false;if(e.p=='classe'){S.kl=e.x.id;S.open=[];if(!S.q)S.tab='classe'}else{S.open=[id];if(!S.q&&S.tab!='salvos'&&S.tab!=e.p){S.tab=e.p;if(e.x.gr)S.eg=e.x.gr}}this.hash(id);C.draw()},
 fecha(){const s=sel();foi=[];C.S.open=[];this.hash(C.S.tab);C.draw();$(`.co .col [data-e="${s}"]`)?.focus({preventScroll:largo()})},
 clique(e){const b=e.target.closest('button,summary');if(!b)return;const D=b.dataset;
  if('pt'in D)this.parte(D.pt);else if('filt'in D){filt=!filt;C.draw();$('.co [data-filt]')?.focus()}
  else if(D.e&&b.closest('.co')){this.abre(D.e);if(D.ft)for(const x of $$('.co .pg .fs')){const t=x.querySelector('b').textContent==D.ft;if(t){x.open=true;x.scrollIntoView({block:'start'})}}}
  else if(D.ab){aba=D.ab;C.draw();$(`.co [data-ab=${D.ab}]`)?.focus({preventScroll:true})}
  else if(D.ver){indice=false;foi=[];filt=true;C.draw()}
  else if(D.fav){F.acorda();if(C.S.tab=='salvos')C.draw()}
  else if('antes'in D)this.abre(foi.pop(),1);else if('fecha2'in D)this.fecha()},
 tecla(e,cp){const k=e.key;if(cp&&e.target.id!='q')return;
  if(k=='Escape'){if(sel())this.fecha();else if(!indice)this.parte('');return true}
  if(k=='Enter'&&e.target.id=='q'){const x=lst[0];if(x&&!indice){this.abre(x.e.id);return true}return}
  if(k=='ArrowDown'||k=='ArrowUp'){if(e.target.closest?.('.pg'))return;const v=k=='ArrowDown'?1:-1,s=sel();if(s&&!cp){const l=lst.filter(x=>!x.f),i=l.findIndex(x=>x.e.id==s),n=l[Math.max(0,Math.min(l.length-1,i+v))];if(n&&n.e.id!=s){foi=[];this.abre(n.e.id,1);foi=[]}return true}
   const l=$$('.co .col '+(indice?'[data-pt]':'li [data-e]')),i=l.indexOf(document.activeElement),n=l[i+v];if(n)n.focus();else if(i==0)$('#q').focus();return true}}
};
