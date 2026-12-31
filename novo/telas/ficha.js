/* Fichas: cada personagem é um olho; o olho grande vira o de quem você aponta.
   Ficha: a íris da pessoa toma a tela, a vida mora na pupila e as partes ficam escritas na íris.
   O conteúdo é o mesmo telaFicha() do site, só que as peças mudam de lugar. Por isso conta, gravação e desfazer são os de sempre. */
import{C,$,$$,Olho,esc,largo,sg,olhoF,olhinho,coresIris,PELE0,RUBRO,FORMAS,TINTAS,chaveF,irisDe,tons}from'../base.js';

const molde=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content};
const P=e=>e?e.outerHTML:'';
const vidaDe=f=>{try{const v=C.vidaF(f);return v.mx?Math.max(0,Math.min(1,v.pv/v.mx)):1}catch{return 1}};
export const FI={olhar:false,sub:'forma',meta:0,nivel:1,ap:null};

/* ================= lista ================= */
export const Fichas={fixa:()=>largo(),
 html(l){const o=molde(l()),fs=C.vivas(),col=$('#colar',o);
  return`<section class="t fs2" aria-label="Fichas"><div class="lista" data-rola="fs"><h2>Suas fichas</h2>${fs.length?`<ul>${fs.map(f=>`<li><button data-abre="${f.id}">${olhinho(olhoF(f),{a:Math.max(.12,vidaDe(f))})}<span><b class="disp">${esc(C.nomeF(f))}</b><small>${esc(C.desc1(f))}${f.camp&&C.CP_[f.camp]?'. '+esc(C.CP_[f.camp].nome):''}</small></span></button></li>`).join('')}</ul>`:'<p class="cnt">Nenhuma ainda. Escolha classe, espécie e nível, e a ficha faz as contas. Ela salva sozinha.</p>'}
  <div class="criar"><button class="btn hot" id="novap">Criar passo a passo</button><label>Começar no nível<select class="fi" id="nv-niv">${Array.from({length:20},(_,i)=>`<option${i+1==FI.nivel?' selected':''}>${i+1}</option>`).join('')}</select></label><button class="btn" id="novaf">Ficha em branco</button></div>${P(col)}</div></section>`},
 cena(w,h,de){const L=largo(),fs=C.vivas(),f=fs.find(f=>f.id==C.S.ult)||fs[0];Olho.pele(0);Olho.materia(0);Olho.aneis([]);Olho.camera({cx:L?w*.71:w*.5,cy:L?h*.52:168,s:L?Math.min(w*.245,h*.42):Math.min(w*.42,170),tilt:.045,w:2.02,r:.6});this.mira(f);if(!f)Olho.vai({hu:-.02,hl:.42})},
 mira(f){const p=f?olhoF(f):{pup:'fenda',iris:[RUBRO.cIris,RUBRO.cIrisEsc,RUBRO.cIrisLuz]},a=f?vidaDe(f):1;Olho.cores({...PELE0,...coresIris(p.iris)});Olho.pupila(p.pup);Olho.vai({calmo:.1,brilho:1,vinco:.46,ps:1,sangue:a<.34?.5:0,hu:f?.16+.46*a:.1,hl:.5,gx:largo()?-.14:0,gy:.02})},
 aponta(e){const b=e.target.closest?.('.fs2 [data-abre]');if(!b||b.dataset.abre==FI.ap)return;FI.ap=b.dataset.abre;const f=C.FS[FI.ap];f&&this.mira(f)},
 sai(){FI.ap=null},
 clique(e){if(e.target.closest('#novap')&&FI.nivel>1){const n=FI.nivel;setTimeout(()=>{const W=C.W;if(!W||W.modo!='cria')return;W.l=n;W.f.v.nivel=String(n);C.salva(W.f);C.wiz()},0)}},
 liga(){$('#nv-niv')?.addEventListener('change',e=>FI.nivel=+e.target.value)}
};

/* ================= ficha ================= */
const NOMES={comb:'Frente',per:'Treinos',mag:'Magias',eq:'Mochila',car:'Características',pers:'Perfil',ed:'Editar'};
export const Ficha={fixa:()=>largo()||FI.olhar,
 entra(){FI.olhar=false},
 get f(){return C.F()},
 cheia(){return C.FA!='comb'},
 geo(w,h){const L=largo(),ch=this.cheia();return L?ch?{cx:Math.max(150,w*.125),cy:h*.5+26,R:Math.max(980,Math.hypot(w*.88,h*.5)*1.3),a:Math.min(158,w*.112),b:h*.5-32}:{cx:Math.max(340,w*.335),cy:h*.5+26,R:Math.max(980,Math.hypot(w*.66,h*.5)*1.2),a:Math.min(186,w*.135),b:h*.5-32}:{cx:w*.5,cy:ch?-420:326,R:1500,a:106,b:262}},
 /* meia largura da pupila numa altura y (px) */
 meia(o,y,p){const t=y/o.b;if(Math.abs(t)>=1)return 0;return p.pup=='redonda'||p.pup=='Abjuração'?o.a*.95*(1-Math.abs(t)**2.8)**.62:p.pup=='Gota'?o.a*1.02*(1-t*t)**.8*(1+.34*t)/1.12:p.pup=='bode'?o.a*.92*Math.min(1,(1-t**8)**.5):p.pup=='Encantamento'?o.a*(1-t*t)**.7*(.90+.13*Math.cos(t*13)):o.a*(1-t*t)},
 fenda(o,p){return Array.from({length:128},(_,i)=>{const t=i/128*Math.PI*2,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));let lo=0,hi=o.b*1.05;for(let k=0;k<24;k++){const r=(lo+hi)/2;r*c<this.meia(o,r*s,p)?lo=r:hi=r}return Math.max(.004,lo/o.R)})},
 corte(p){const o={a:46,b:49},l=[],r=[];for(let i=0;i<=40;i++){const y=-49+98*i/40,x=Math.max(0,this.meia(o,y,p)-1);l.push(`${(50-x).toFixed(1)}% ${(50+y).toFixed(1)}%`);r.unshift(`${(50+x).toFixed(1)}% ${(50+y).toFixed(1)}%`)}return`polygon(${[...l,...r].join(',')})`},

 html(l){const o=molde(l()),f=this.f;if(FI.olhar&&C.FS[f.id])return this.htOlhar(f);
  const p=olhoF(f),R=C.R,c=R.c,q=(s,e=o)=>$(s,e),tira=s=>{const e=q(s);e?.remove();return P(e)},v=c?{mx:R.pv?R.pva:0,pv:+(q('#f-pv')?.value||0),t:C.vidaF(f).t}:null;
  const topo=tira('.fxc')+tira('.ftop'),pend=tira('#s-pend'),avs=tira('details.avs'),sub=q('#s-sub'),meta=q('#subir',o);
  if(meta&&R.L<19&&!/^Continuar/.test(meta.textContent)){const s=document.createElement('label');s.className='ate';s.innerHTML=`até o nível<select class="fi" id="nv-meta">${Array.from({length:20-R.L},(_,i)=>`<option${i+R.L+1==FI.meta?' selected':''}>${i+R.L+1}</option>`).join('')}</select>`;meta.after(s)}
  sub?.remove();
  /* a vida: o mesmo campo #f-pv, agora grande dentro da pupila */
  const pvi=q('#f-pv'),pvd=q('.pvn .lk'),pvn=q('.pvn');pvi?.remove();const temp=v&&v.t;
  /* atributos: do painel Perícias para a beira da pupila, com a salvaguarda junto */
  const at=$$('.atc',o),sv=$$('.skg>section:first-child .sk',o),ed=C.FA=='ed';
  const atrs=at.map((e,i)=>{const nm=q('.tn',e),r=q('.rl',e),t=q('small',e),s=sv[i],sr=s&&q('.rl',s),sb=s&&q('button',s),m=parseInt(r.textContent.replace('−','-'))||0;r.style.setProperty('--m',m);
   if(sr)sr.insertAdjacentHTML('afterbegin',`<span>${s.classList.contains('on')?'treinada ':'salva '}</span>`);
   return`<li${s?.classList.contains('on')?' class="on"':''}><span class="nm">${P(nm)}<small>${t.textContent}</small></span>${P(r)}<span class="sv">${P(sr)}${sb?`<button class="conta" data-conta="sv${i}" aria-label="Ver a conta da salvaguarda de ${esc(nm.textContent)}">?</button>`:''}${P(sb&&q('.vt',sb))}</span></li>`}).join('');
  q('.atg')?.remove();q('.skg>section:first-child')?.remove();
  const pc=q('[data-pn=comb]'),per=q('.skg');
  const tiles=q('.fht'),tl=tiles?[...tiles.children].map(P).join(''):'';
  /* frente: ataques, perícias, usos e o corpo, cada um no seu canto */
  if(c){const h=$$('h2',pc),b=s=>{const d=document.createElement('section');d.className=s;return d},A=b('atq'),B=b('per'),U=b('usos'),K=b('corpo'),E=b('estado');let onde=K;
   for(const n of[...pc.childNodes]){if(n==h[0])onde=A;else if(n.id=='s-rec')onde=U;else if(n.nodeName=='H2'&&n.textContent=='Estado')onde=E;onde.append(n)}
   if(per){const h3=q('h3',per);h3&&(h3.outerHTML='<h2>Perícias</h2>');B.append(per)}
   const hk=document.createElement('h2');hk.textContent='Vida e descanso';K.prepend(hk);if(pvn){pvn.remove()}
   pc.append(A,B,U,K,E);
   const mor=q('.mor',pc);if(mor)pc.prepend(mor)}
  const pp=q('[data-pn=per]');if(pp){const s=q('p.cnt',pp);s?.remove()}
  const perf=q('[data-pn=pers]');if(perf&&C.FS[f.id])perf.insertAdjacentHTML('afterbegin','<div class="bar"><button class="btn hot" data-olhar>Mudar o olho</button></div>');
  const pe=q('[data-pn=ed]');if(pe&&C.FS[f.id]){pe.insertAdjacentHTML('afterbegin',`<div class="bar edt0"><button class="btn" data-olhar>Mudar o olho</button><button class="btn" data-img="ver">Imagem e cartão</button></div>`)}
  if(pe&&sub)pe.insertAdjacentHTML('afterbegin',P(sub));
  const abas=q('.fab2');$$('button',abas).forEach(b=>b.textContent=NOMES[b.dataset.fa]||b.textContent);
  const img=f.v.img&&C.IMGOK(f.v.img),nome=C.nomeF(f),pal=Math.max(...nome.split(' ').map(x=>x.length)),meu=!!C.FS[f.id];
  const h2=q('.fhn h2'),ds=q('.fhn>div>p:last-of-type'),tit=C.titF(f),outras=C.vivas();
  return`<section class="t fc claro${this.cheia()?' cheia':''}${img?' comarte':''}${meu?'':' alheia'}" style="--iris:${p.iris[0]};--iris-l:${p.iris[2]};--iris-e:${p.iris[1]}" aria-label="Ficha de ${esc(nome)}">
  <div class="cima">${topo}</div>${meu&&outras.length>1?`<div class="quem" role="group" aria-label="Trocar de ficha">${outras.slice(0,5).map(x=>`<button data-abre="${x.id}"${x.id==f.id?' aria-current="true"':''}>${olhinho(olhoF(x),{a:Math.max(.15,vidaDe(x))})}<span>${esc(C.nomeF(x).split(' ')[0])}</span></button>`).join('')}</div>`:''}
  ${img?`<div class="arte" style="clip-path:${this.corte(p)}" aria-hidden="true"><img src="${f.v.img}" alt=""></div>`:''}
  <div class="fenda escuro">${img?`<button class="vearte" data-img="ver" aria-label="Ver a arte de ${esc(nome)}"></button>`:''}<h1 class="disp" style="--nm:${Math.min(1,7.6/pal).toFixed(2)}">${esc(nome).replace(' ',' <br>')}</h1>${tit?`<p class="tit">${esc(tit)}</p>`:''}<p class="cls">${ds?ds.innerHTML:''}</p>
  ${v?`<div class="pvs" style="--f:${v.mx?v.pv/v.mx:0}">${P(pvi)}<p>de ${P(pvd)} PV${temp?`<b> +${temp} temp.</b>`:''}</p>${meu?`<div class="passos" role="group" aria-label="Pontos de vida">${[-10,-1,1,10].map(n=>`<button data-q="${n}" class="${n<0?'d':'m'}" aria-label="${n<0?'Perder':'Ganhar'} ${Math.abs(n)} PV">${sg(n)}</button>`).join('')}</div>`:''}</div><div class="fht">${tl}</div>`:'<p class="cls">Falta a classe.</p>'}
  ${C.soVer(f)?'<button class="amendoa" data-pavolta="1">Voltar ao Painel</button>':`<button class="amendoa ed1" data-fa="${ed?'comb':'ed'}">${ed?'Pronto':'Editar ficha'}</button>`}</div>
  ${c?`<ul class="atrs" aria-label="Atributos">${atrs}</ul>`:''}
  <div class="partes">${P(abas)}</div><div class="lado" data-rola="lado">${pend}${avs}${P(q('.fpn'))}</div></section>`},

 cena(w,h,de){if(FI.olhar)return this.cenaOlhar(w,h);const f=this.f,p=olhoF(f),o=this.o=this.geo(w,h),L=largo(),ch=this.cheia(),y=!L&&!ch?scrollY:0;
  Olho.pele(0);Olho.aneis([]);Olho.camera({cx:o.cx,cy:o.cy-y,s:o.R/.6,tilt:0,w:6,r:.6},{seco:de===''&&!this.muda});this.muda=0;
  Olho.vai({hu:3,hl:3,calmo:!L&&ch?1:.86,brilho:0,sangue:0,gx:0,gy:0,ps:1,vinco:.4});Olho.materia(0);Olho.pupila(this.fenda(o,p));Olho.cores({...PELE0,...coresIris(p.iris)});document.body.style.setProperty('--dono',p.iris[0])},
 liga(de){if(FI.olhar)return this.ligaOlhar();this.pinta()},
 pinta(){const c=$('.fc'),o=this.o,L=largo();if(!c||!o)return;const p=olhoF(this.f),s=c.style;for(const k of['cx','cy','a','b'])s.setProperty('--'+k,o[k]+'px');
  $$('.atrs li',c).forEach((e,i)=>{if(L){const y0=112,fim=innerHeight-(parseFloat(getComputedStyle(document.body).getPropertyValue('--acb'))||0)-14,pa=(fim-y0)/6,y=y0+pa*(i+.5),x=o.cx-this.meia(o,y-o.cy,p)-26;e.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-100%,-50%)`}else{const esq=i%2==0,y=130+(i>>1)*128;e.style.transform=`translate(${esq?14:innerWidth-14}px,${y}px) translate(${esq?0:-100}%,0)`;e.classList.toggle('e',esq)}});
  Olho.quieta([...$$('.fc .cima .ftop,.fc .cima .fxc,.fc .quem,.fc .lado,.fc .partes,.fc .atrs li'),...$$('#topo .marca,#topo nav,#topo .lupa')])},
 rolou(){if(largo()||FI.olhar||!this.o||this.cheia())return;Olho.camera({cy:this.o.cy-scrollY},{seco:true})},
 sai(){document.body.style.removeProperty('--dono')},
 clique(e){const t=e.target,b=t.closest('button');if(!b)return;const D=b.dataset;
  if(D.q!=null&&b.closest('.passos')){const q=$('#qt');if(!q)return;const n=+D.q;q.value=Math.abs(n);$(n<0?'[data-pv=dano]':'[data-pv=cura]')?.click();$(`.passos [data-q="${n}"]`)?.focus({preventScroll:true});return}
  if(D.fa&&b.closest('.fc')){const c=$('.fc'),ch=this.cheia();if(!c)return;if(c.classList.contains('cheia')!=ch){c.classList.toggle('cheia',ch);this.muda=1;this.cena(innerWidth,innerHeight,'aba')}const E=$('.ed1');if(E){const ed=C.FA=='ed';E.textContent=ed?'Pronto':'Editar ficha';E.dataset.fa=ed?'comb':'ed'}$('.lado').scrollTop=0;this.pinta();return}
  if('olhar' in D){FI.olhar=true;FI.sub='forma';C.draw();return}
  if(D.wa=='fim'&&this.fimW)return;
 },
 aponta(){},
 tecla(e,cp){if(FI.olhar&&e.key=='Escape'){FI.olhar=false;C.draw();return 1}},

 /* ---- mudar o olho: ele bem aberto, e a escolha vale na hora ---- */
 htOlhar(f){const p=olhoF(f),v=f.v,img=v.img&&C.IMGOK(v.img),hex=/^[0-9a-f]{6}$/i.test(v.iris||'')?'#'+v.iris:p.iris[0];
  return`<section class="t ol2" aria-label="O olho de ${esc(C.nomeF(f))}"><div class="esc"><h2>O olho de ${esc(C.nomeF(f).split(' ')[0])}</h2>
  <h3>Pupila</h3><div class="formas" role="group" aria-label="Forma da pupila">${FORMAS.map(([k,n])=>`<button data-pup="${chaveF(k)}" aria-pressed="${k==p.pup}"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="${p.iris[0]}"/><path d="${Olho.caminhoPup(k,60)}" fill="#19061f"/></svg><span>${n}</span></button>`).join('')}</div>
  <h3>Cor</h3><div class="tintas" role="group" aria-label="Cor da íris">${TINTAS.map(([n,c])=>`<button data-tinta="${chaveF(n)}" style="--c:${c}" aria-pressed="${p.iris[0]==c}"><i></i><span>${n}</span></button>`).join('')}<label class="livre" style="--c:${hex}"><input type="color" id="nv-cor" value="${hex}"><i></i><span>Outra cor</span></label></div>
  <h3>Arte do personagem</h3><div class="bar"><button class="btn" data-img="ver">${img?'Trocar a arte':'Pôr uma arte'}</button><span class="cnt">Ela aparece dentro da pupila da ficha.</span></div>
  <div class="bar"><button class="btn hot" data-volta-olho>Pronto</button></div></div></section>`},
 cenaOlhar(w,h){const L=largo(),p=olhoF(this.f);Olho.pele(0);Olho.aneis([]);Olho.materia(0);Olho.cores({...PELE0,...coresIris(p.iris)});Olho.pupila(p.pup);Olho.camera({cx:L?w*.3:w*.5,cy:L?h*.52:178,s:L?Math.min(w*.24,h*.42):w*.38,tilt:.04,w:2.02,r:.6});Olho.vai({hu:.66,hl:.56,calmo:.1,brilho:1,vinco:.5,ps:1,sangue:0,gx:0,gy:0})},
 ligaOlhar(){const f=this.f,poe=(k,v)=>{f.v[k]=v;C.salva(f);const y=$('.ol2 .esc')?.scrollTop||0;C.draw();const e=$('.ol2 .esc');if(e)e.scrollTop=y};
  $('.ol2').onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.pup){poe('pup',D.pup);$(`[data-pup="${D.pup}"]`)?.focus({preventScroll:true});Olho.calmo||Olho.pisca(70)}else if(D.tinta){poe('iris',D.tinta);$(`[data-tinta="${D.tinta}"]`)?.focus({preventScroll:true})}else if('voltaOlho' in D){FI.olhar=false;C.draw()}};
  const c=$('#nv-cor');c.oninput=()=>{Olho.cores(coresIris(tons(c.value)))};c.onchange=()=>poe('iris',c.value.slice(1))}
};
/* subir vários níveis: o passo a passo de sempre, um nível atrás do outro, até o escolhido. Terminou de criar: escolhe o olho */
document.addEventListener('click',e=>{const b=e.target.closest('[data-wa]');if(b){const a=b.dataset.wa;if(a=='cancela')FI.meta=0;if(a!='fim'||!C.W)return;const modo=C.W.modo,id=C.W.id;setTimeout(()=>{if(C.W)return;const f=C.F();if(!f||f.id!=id)return;if(modo=='cria'){if(!f.v.pup&&C.S.tab=='ficha'){FI.olhar=true;C.draw()}return}const L=+f.v.nivel||1;if(FI.meta>L)C.wAbre('sobe');else FI.meta=0},60)}
 else if(e.target.closest('#subir')){const s=$('#nv-meta');FI.meta=s?+s.value:0}},true);
