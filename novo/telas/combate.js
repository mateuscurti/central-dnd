/* Combate de quem joga. Os cílios de cima são a ordem da luta; os de baixo, as ações à mão.
   Tudo aqui é a barra de ações da ficha (barraH) e a vida da ficha (telaFicha) em outro lugar:
   os botões de verdade continuam existindo e são eles que gastam, rolam e gravam. */
import{C,$,$$,Olho,esc,largo,sg,olhoF,olhinho,coresIris,CINZA,PELE0,fio,lasca,diz}from'../base.js';
import{CONDTX}from'../condicoes.js';

const molde=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content},P=e=>e?e.outerHTML:'';
const CABE=6,SOME=120,CRESCE=430,chicote=t=>t<=0?0:t>=1?1:1-Math.exp(-6.5*t)*Math.cos(8.2*t)*(1-t*t*t);
const TIPO={a:['Ação','redonda','#ff6a4a'],b:['Bônus','Invocação','#f0b13c'],r:['Reação','Abjuração','#a895ff']};
const GR=[['fix','À mão'],['atk','Ataques'],['mag','Magias'],['b','Bônus'],['r','Reação'],['hab','Poderes'],['acao','Básicas']];
const MATS=[[/Ígneo|Fogo/i,1],[/Gélido|Frio/i,2],[/Elétrico|Trovejante/i,3],[/Radiante/i,6],[/Necrótico/i,7],[/Venenoso|Ácido/i,8],[/Cortante|Perfurante|Contundente/i,9],[/Psíquico/i,10],[/Energético/i,5]];
export const LU={on:0,ver:0,f:'',grp:'fix',lista:0,q:'',olha:'',ler:'',circ:'',alvo:'',cond:'',rc:null,pl:null,digita:0};
const FIXK=f=>'central-fix:'+f.id;

/* o jogador com ficha na luta age pela própria ficha: o site só deixa gastar e rolar com ela aberta */
export function arranja(){const S=C.S;if(S.q||C.W)return;
 if(S.tab=='campanhas'&&S.camp&&C.CP_[S.camp]&&S.cv=='comb'&&!C.ehM(S.camp)){const b=C.CB[S.camp];if(!b||!b.on||!Array.isArray(b.ord))return;const fs=C.naCamp(S.camp).filter(f=>C.FS[f.id]&&b.ord.some(e=>e.fid==f.id));if(!fs.length)return;const f=fs.find(f=>f.id==LU.f)||fs[0];Object.assign(LU,{on:1,f:f.id});S.tab='ficha';S.ficha=f.id}
 else if(S.tab=='ficha'&&LU.on&&!emLuta()){LU.on=0;const f=C.F(),c=f&&f.camp&&C.CP_[f.camp]&&f.camp;if(f&&f.id==LU.f&&c){S.tab='campanhas';S.camp=c;S.cv='comb'}}
 else if(S.tab!='ficha')LU.on=0}
export const emLuta=()=>{if(!LU.on||C.S.tab!='ficha'||C.W)return'';const f=C.F();if(!f||!C.FS[f.id]||f.id!=LU.f||!f.camp||!C.CP_[f.camp])return'';const b=C.CB[f.camp];return b&&b.on&&Array.isArray(b.ord)&&b.ord.some(e=>e.fid==f.id)&&!C.ehM(f.camp)?f.camp:''};

export const Combate={fixa:1,
 get camp(){return emLuta()||C.S.camp},get b(){const b=C.CB[this.camp];return b&&b.on&&Array.isArray(b.ord)?b:null},
 get f(){return emLuta()?C.F():null},
 pessoa(e){const f=e.t=='j'&&C.pegaF(e.fid);return f?{...olhoF(f),f,v:C.vidaF(f)}:{...CINZA,v:null}},
 get iris(){const f=this.f;return f?olhoF(f):{pup:'redonda',iris:['#ff6a4a','#a31f1c','#ffc19a']}},
 entra(){Object.assign(LU,{lista:0,q:'',olha:'',ler:'',cond:'',pl:null,digita:0,rc:C.RC});if(emLuta()&&C.BA.sel)C.BA.sel='';this.sel0='';this.k0=''},
 minha(){const b=this.b,f=this.f;if(!b||!b.rod)return true;const e=b.ord.find(x=>x.k==b.vez);return!!(f&&e&&e.fid==f.id)},

 html(l){const b=this.b;if(!b)return this.htVazio(l);const f=this.f,p=this.iris,o=f&&molde(l()),c=this.camp,vz=b.ord.find(e=>e.k==b.vez),log=C.rgV(c,C.RG[c]||[]).slice(0,2);
  const eu=f&&b.ord.find(e=>e.fid==f.id),cd=eu&&Array.isArray(eu.cond)?eu.cond:[];
  return`<section class="t cb${LU.lista?' escuro':''}${f?'':' so'}" style="--iris:${p.iris[0]};--iris-l:${p.iris[2]};--iris-e:${p.iris[1]}" aria-label="Combate"><svg class="colo" aria-hidden="true"><path/></svg><svg class="fios" aria-hidden="true"></svg>
  <div class="rod"><h1 class="disp">${b.rod?'Rodada '+(+b.rod||0):'Preparando'}</h1><ul aria-live="polite"><li>${C.vezT(c,b)}</li>${log.map(e=>`<li>${e.e?`${esc(e.n)} rolou escondido`:`${esc(e.n)}: ${esc(e.o)}${e.tot!==''&&e.tot!=null?`, <b>${esc(String(e.tot))}</b>`:''}`}</li>`).join('')}</ul>${f?'<button class="lk" data-minhaf>Ficha inteira</button>':''}</div>
  <ol class="ordem" aria-label="Ordem da luta">${b.ord.map(e=>this.cilio(e,b,f)).join('')}</ol>
  <div class="placa esq"></div><div class="placa dir"></div>
  ${f?this.htVida(f,o,cd,eu):`<div class="vida assiste"><p class="tx">${C.naCamp(c).some(x=>C.FS[x.id])?'Sua ficha não está nesta luta.':'Você está só assistindo.'}</p><button class="lk" data-m="aba" data-a="pers">Voltar à campanha</button></div>`}</section>`},
 cilio(e,b,f){const q=this.pessoa(e),eu=f&&e.fid==f.id,vz=e.k==b.vez,fora=e.fora||q.v&&q.v.pv<=0,cs=(Array.isArray(e.cond)?e.cond:[]),nm=C.nomeC(e),mira=this.mirado(e.k),v=q.v?`${q.v.pv} de ${q.v.mx} PV`:'';
  const s=mira?(eu?'em você':'seu alvo'):fora?'caiu':vz?'joga agora':cs.length?cs.join(', '):v;
  return`<li><button class="cilio${vz?' vez':''}${mira?' mira':''}${fora?' fora':''}" data-k="${esc(e.k)}" aria-pressed="${!!mira}" aria-label="${esc(nm)}, iniciativa ${esc(e.ini||'sem')}${v?', '+v:''}${vz?', jogando agora':''}${cs.length?', '+esc(cs.join(', ')):''}">${olhinho(q,{a:fora?0:q.v?Math.max(.14,q.v.pv/q.v.mx):1})}<span><b>${esc(nm)}</b><small>${esc(s)}</small></span></button></li>`},
 mirado(k){if(!this.f)return false;const it=this.item();if(it&&it.g=='mag'){const s=C.ALV[it.k.slice(4)];if(s&&s.size)return s.has(k);if(this.alvs(it)!=1)return false}return k==this.alvo()&&!!it},
 alvo(){const b=this.b;let e=b.ord.find(e=>e.k==LU.alvo&&!e.fora);if(!e)e=b.ord.find(e=>e.t=='m'&&!e.fora)||null;return e?e.k:''},
 htVida(f,o,cd,eu){const R=C.R,pv=$('#f-pv',o),qt=$('.pva',o),mor=$('.mor',o),v=C.vidaF(f),n=+(pv?.value||0),mx=R.pva||v.mx;if(pv){pv.remove();pv.className='pvn';pv.style.width=(String(n).length*.53+.08)+'em'}const tmp=+(f.v.pvtemp||0);
  const ef=C.EFL(f).filter(x=>x&&f.v['ef-'+x[0]]).map(([,t])=>t.replace(/ \(.*/,''));
  return`<div class="vida">${mor&&n<=0?P(mor):''}<div class="cds2">${cd.map(x=>`<button class="lk" data-cd="${esc(x)}" aria-expanded="${LU.cond==x}">${esc(x)}</button>`).join('')}${ef.length?`<span>${esc(ef.join(', '))}</span>`:''}</div>${LU.cond&&cd.includes(LU.cond)?`<p class="cdt">${CONDTX[LU.cond]||''}</p>`:''}
  <div class="pv" style="--f:${mx?Math.min(1,n/mx):0}">${P(pv)}<span>de ${mx} PV${tmp?`, +${tmp} temp.`:''}<br>CA ${R.ca?.v??''}</span></div>
  <div class="passos" role="group" aria-label="Pontos de vida">${[-10,-1,1,10].map(n=>`<button data-q="${n}" class="${n<0?'d':'m'}" aria-label="${n<0?'Perder':'Ganhar'} ${Math.abs(n)} PV">${sg(n)}</button>`).join('')}<button class="lk" data-digita aria-expanded="${!!LU.digita}">Outro valor</button></div><div class="dig"${LU.digita?'':' hidden'}>${P(qt)}</div></div>`},
 htVazio(l){const c=C.S.camp,o=molde(l()),t=$$('p.cnt',o).map(e=>e.textContent).find(t=>/combate/i.test(t))||'',f=C.naCamp(c).find(f=>C.FS[f.id]);
  return`<section class="t vz" aria-label="Sem combate"><h1 class="disp">Ninguém está brigando.</h1><p>${esc(t.replace(/^Nenhum combate agora\.\s*/,''))}</p><div class="bt">${f?`<button class="amendoa" data-m="abreF" data-a="${f.id}">Abrir minha ficha</button>`:''}<button class="lk" data-m="aba" data-a="pers">Voltar à campanha</button></div></section>`},

 /* ================= ações: mora dentro do #acb, que é onde o site escuta ================= */
 barra(b0){const f=this.f;if(!f||!this.b)return'';b0();this.its=C.baItens(f);const BA=C.BA,tu=C.turno(f),it=this.item();if(BA.sel&&!it)BA.sel='';
  if(BA.sel!=this.sel0){LU.circ='';LU.ler='';if(BA.sel){LU.pl=null;LU.lista=0}this.novoSel=1}
  const R=C.R,L=largo(),esp=(R.esp||[]).map((t,i)=>{if(!t)return'';const g=C.gasto(f,'eg'+i,t);return`<button data-bax="eg${i}" aria-label="Espaços de ${i}º círculo: ${t-g} de ${t} livres. Toque para gastar um"><span>${i}º</span>${Array.from({length:t},(_,j)=>lasca(j>=g)).join('')}</button>`}).join('');
  const us=esp?'':this.its.filter(x=>x.pts&&x.pts[1]<=8).slice(0,3).map(x=>`<button data-bas="${esc(x.k)}"><span>${esc(x.n)}</span>${Array.from({length:x.pts[1]},(_,j)=>lasca(j<x.pts[0])).join('')}</button>`).join('');
  const h=`<div class="cb cba${LU.lista||LU.ler?' escuro':''}${it&&!this.grupo(LU.grp).slice(0,CABE).includes(it)?' alheia':''}${it?' com':''}" style="--iris:${this.iris.iris[0]};--iris-l:${this.iris.iris[2]}"><ul class="acoes" aria-label="Ações à mão">${LU.lista||LU.ler?'':this.grupo(LU.grp).slice(0,CABE).map(x=>this.acao(x,tu)).join('')}</ul>
  <div class="esp2">${esp?`<p class="rot">Espaços de magia</p><div class="esps">${esp}</div>`:us?`<p class="rot">Poderes</p><div class="esps larga">${us}</div>`:''}</div>
  ${LU.ler?this.htLer():LU.lista?this.htLente(tu):''}<div class="carta${it?'':' vaz'}">${this.carta(it,tu)}</div>
  <div class="grupos" role="group" aria-label="Que tipo de ação">${GR.map(([g,n])=>this.grupo(g).length?`<button data-lg="${g}" aria-pressed="${LU.lista?g==LU.lg:g==LU.grp}">${n}</button>`:'').join('')}</div>
  <div class="fim"><p class="ainda">Neste turno você ainda tem</p><ul class="eco">${Object.entries(TIPO).map(([k,[t,pp,cc]])=>`<li><button data-bae="${k}" class="${tu[k]?'g':''}" aria-pressed="${!!tu[k]}" aria-label="${t} ${tu[k]?'gasta':'livre'}">${olhinho({iris:[k=='a'?this.iris.iris[0]:cc,'#5b2030','#fff'],pup:pp},{a:tu[k]?0:1})}<span>${t}</span></button></li>`).join('')}</ul><button class="liso" data-banova="1">Novo turno<svg viewBox="0 0 150 24" aria-hidden="true"><path d="M3 4Q75 22 147 2M28 10l-6 9M52 13l-3 9M76 14l1 9M100 13l4 9M123 9l7 8"/></svg></button></div></div>`;
  queueMicrotask(()=>this.depois());return h},
 item(){return(this.its||[]).find(x=>x.k==C.BA.sel)||null},
 mag(x){return x.g=='mag'?C.MAGIAS.find(m=>m.id==x.k.slice(4)):null},
 fixas(){const f=this.f;let l;try{l=JSON.parse(localStorage.getItem(FIXK(f)))}catch{}if(Array.isArray(l))return l;
  /* de saída: as armas, as magias mais fortes que ainda dão para lançar, um poder, uma reação */
  const I=this.its,o=[],p=(a,n=1)=>a.filter(x=>!o.includes(x.k)).slice(0,n).forEach(x=>o.push(x.k)),mg=I.filter(x=>x.g=='mag').map(x=>[x,this.mag(x)]),d=mg.filter(([x,m])=>m&&/\d+d\d/.test(m.dano||'')&&x.c&&!/^Cura/.test(m.dano)),conj=d.length>3;
  p(I.filter(x=>x.g=='atk'),conj?1:2);p(d.filter(([,m])=>m.c).sort((a,b)=>b[1].c-a[1].c).map(z=>z[0]),conj?2:1);p(d.filter(([,m])=>!m.c).map(z=>z[0]));p(I.filter(x=>x.c=='b'&&(x.g=='hab'||x.g=='mag')));p(I.filter(x=>x.c=='r'));p(I.filter(x=>x.g=='hab'&&x.pts),2);p(I.filter(x=>x.g=='acao'),6);return o.slice(0,CABE)},
 grupo(g){const I=this.its||[];return g=='fix'?this.fixas().map(k=>I.find(x=>x.k==k)).filter(Boolean):I.filter(x=>g=='b'||g=='r'?x.c==g:x.g==g)},
 curto(x){const m=this.mag(x);if(m)return[TIPO[x.c]?.[0]||esc(m.t.split(',')[0]),m.c?m.c+'º círculo':'truque'].join(', ');const t=TIPO[x.c]?.[0]||'De graça';if(x.pts)return`${t}, ${x.pts[0]} de ${x.pts[1]}`;if(x.g=='atk'){const h=/(?:^|· )([+−]\d+|CD \d+)/.exec(x.s);return t+(h?', '+h[1]:'')}return t},
 gasto(x,tu){return x.off?(x.g=='mag'?'Sem espaço':'Sem uso'):x.c&&tu[x.c]?{a:'Ação já foi',b:'Bônus já foi',r:'Reação já foi'}[x.c]:''},
 acao(x,tu){const g=this.gasto(x,tu),on=C.BA.sel==x.k;return`<li><button ${on?'data-lanca':`data-bas="${esc(x.k)}"`} data-ik="${esc(x.k)}" class="${on?'on':''}${g?' gasta':''}" aria-pressed="${on}"><span class="nome">${esc(x.n)}</span><span class="v">${g||this.curto(x)}</span></button></li>`},
 /* quantos alvos a magia escolhe na luta: 0 nenhum, 99 área */
 alvs(x){const m=this.mag(x);if(!m||!C.alvLista())return 0;try{return C.alvMax(m,C.cirM(m))}catch{return 0}},
 bom(m){return m&&/^Cura/.test(m.dano||'')},
 carta(x,tu){if(!x){if(LU.lista)return'<p class="tx dica">Toque para escolher. O que você escolhe volta para a pálpebra.</p>';return`<p class="tx dica">${this.minha()?'Escolha uma ação e toque no alvo.':'Ainda não é a sua vez. Guarde a reação.'}</p>`}
  const o=molde(x.det()),m=this.mag(x),alv=$('.alv',o),rl=$$('.rl',o),sp=$$('[data-bac]',o),cir=$('.cir',o);alv?.remove();
  const tx=$$('p.cnt',o).map(p=>p.innerHTML),op=$$('.bar .btn:not([data-bac]):not([data-ver-it])',o),cd=$('.cd',o);
  /* círculos que dá para gastar */
  let cs='';if(m&&sp.length){const vivos=sp.filter(b=>!b.disabled),pref='eg'+C.cirM(m);if(!sp.some(b=>b.dataset.bac==LU.circ&&!b.disabled))LU.circ=(vivos.find(b=>b.dataset.bac==pref)||vivos[0]||sp[0]).dataset.bac;
   if(sp.length>1)cs=`<span class="circs" role="group" aria-label="Que espaço gastar">${sp.map(b=>{const k=b.dataset.bac,n=/^eg(\d)/.exec(k);return`<button data-circ="${esc(k)}"${b.disabled?' disabled':''} aria-pressed="${k==LU.circ}">${n?n[1]+'º':esc(b.childNodes[0].textContent.trim())}</button>`}).join('')}</span>`}
  const mx=m?this.alvs(x):0,s=m&&C.ALV[m.id],nn=s?s.size:0,g=this.gasto(x,tu),ax=this.b.ord.find(e=>e.k==this.alvo()),nmA=ax?C.nomeC(ax):'';
  const quem=mx==1?(nn?C.nomeC(this.b.ord.find(e=>s.has(e.k))):this.bom(m)?'em você':m.teste||m.dano?'em '+nmA:''):mx>1?(nn?`${nn} alvo${nn>1?'s':''}`:mx>=99?'marque quem pegou':`até ${mx} alvos`):'';
  const esp=/^eg(\d)/.exec(LU.circ||''),acao=x.g=='atk'?['Atacar',nmA?'em '+nmA:'']:m?['Lançar',[quem,m.c&&esp&&!cs?`espaço de ${esp[1]}º`:''].filter(Boolean).join(', ')]:x.pts?['Usar',`${x.pts[0]} de ${x.pts[1]}`]:op.length==1?['Usar',TIPO[x.c]?.[0]||'']:null;
  const inf=[m&&m.a,m&&m.conc?'concentração':'',g].filter(Boolean).map(esc).join('. ');
  /* os botões do site: o que rola e gasta mais que o principal continua à vista */
  const extra=m&&rl.length==1&&acao?[]:x.g!='atk'&&!m?rl:x.g=='atk'?rl.filter((b,i)=>i&&b.dataset.r!='atk'):m?rl:[];
  const outros=op.filter(b=>!(acao&&op.length==1&&!x.pts)&&!b.dataset.bau);
  return`<div class="tx acd" data-tu="${x.c||''}"><h2 class="disp">${esc(x.n)}</h2><p class="inf">${inf||esc(x.s)}</p>${!m&&tx[0]?`<p class="rs">${tx.join(' ')}</p>`:''}<div class="op">${cs}${extra.map(P).join('')}${outros.map(b=>{b.className='lk';return P(b)}).join('')}<button class="lk" data-fixa="${esc(x.k)}">${this.fixas().includes(x.k)?'Desafixar':'Fixar'}</button>${m||(tx.join('').length>150)?'<button class="lk" data-ler>Ler tudo</button>':''}</div><div class="guarda" hidden>${sp.map(P).join('')}${op.length==1||x.pts?op.map(P).join(''):''}${extra.length?'':rl.map(P).join('')}${P(cd)}${P(alv)}${P(cir)}</div></div>
  ${LU.lista?'':acao&&!(x.off&&!m)?`<button class="amendoa${this.novoSel?' abre':''}" data-lanca>${acao[0]}<small>${esc(acao[1])}</small></button>`:''}`},

 /* a pupila abre até engolir o olho: a lista mora no escuro */
 htLente(tu){const I=this.its,q=C.norm(LU.q).trim(),fx=this.fixas(),it=x=>{const g=this.gasto(x,tu),m=this.mag(x),d=m&&m.dano?m.dano.split(/,|;| ou /)[0]:'',t=[g||(m?/^\d|^Cura|^\+/.test(d)?d:m.teste?m.teste.split(/[ ,]/)[0]==='Ataque'?'ataque':'salva '+m.teste.split(/[ ,]/)[0]:'':x.s.split(' · ').slice(0,2).join(', ')),m&&!x.c?m.t.split(',')[0]:x.c=='b'?'bônus':x.c=='r'?'reação':''].filter(Boolean).join(', ');return`<li><button data-bas="${esc(x.k)}" class="${g?'gasta':''}${fx.includes(x.k)?' fx':''}"><b>${esc(x.n)}</b><small>${esc(t)}</small></button></li>`};
  let c='';if(q){const r=x=>{const s=C.norm(x.n);return s.startsWith(q)?0:s.split(/[ -]/).some(w=>w.startsWith(q))?1:s.includes(q)?2:9},l=I.filter(x=>r(x)<9).sort((a,b)=>r(a)-r(b)).slice(0,largo()?6:14);this.li=l;c=`<div class="cols acho">${l.length?`<ul>${l.map(it).join('')}</ul>`:'<p class="disp">Você não tem essa à mão.</p>'}</div>`}
  else{const l=this.li=this.grupo(LU.lg);if(LU.lg!='mag')c=`<div class="cols um"><ul>${l.map(it).join('')}</ul></div>`;else{const f=this.f,tr=l.filter(x=>!this.mag(x)?.c),cs=[1,2,3,4,5,6,7,8,9].map(n=>[n,l.filter(x=>this.mag(x)?.c==n)]).filter(z=>z[1].length);
   c=`<div class="cols">${tr.length?`<section class="truq"><h3><b>Truques</b></h3><ul>${tr.map(it).join('')}</ul></section>`:''}<div class="circ">${cs.map(([n,q])=>{const t=C.R.esp?.[n]||0,g=t?C.gasto(f,'eg'+n,t):0;return`<section class="${t&&t-g<1?'seca':''}"><h3><b>${n}º</b><span aria-label="${t-g} de ${t} espaços">${Array.from({length:t},(_,j)=>lasca(j>=g)).join('')}</span></h3><ul>${q.map(it).join('')}</ul></section>`}).join('')}</div></div>`}}
  return`<div class="lente"><label class="acha"><span class="so-leitor">Achar ação pelo nome</span><input id="nv-aq" type="text" placeholder="Digite o nome" autocomplete="off" spellcheck="false" value="${esc(LU.q)}"></label><button class="fechal" data-fechal>Fechar</button>${c}</div>`},
 htLer(){const x=this.item(),m=x&&this.mag(x);let h='';if(m)try{h=C.limpo(m.id)}catch{}if(!h&&x)h=molde(x.det()).querySelectorAll?$$('p.cnt',molde(x.det())).map(P).join(''):'';return`<div class="lente"><button class="fechal" data-fechal>Fechar</button><div class="ler ve"><h2 class="disp">${esc(x?.n||'')}</h2>${h}</div></div>`},

 /* ================= cena ================= */
 cena(w,h){const L=largo(),p=this.iris;Olho.pele(0);Olho.aneis([]);Olho.plateia(null);Olho.cores({...PELE0,...coresIris(p.iris)});
  if(!this.b){Olho.materia(0);Olho.pupila('redonda');Olho.camera({cx:w*.5,cy:h*(L?.30:.25),s:L?Math.min(w*.2,h*.34):w*.245,tilt:.035,w:2,r:.6});Olho.vai({hu:-.52,hl:.54,calmo:0,brilho:1,vinco:.5,ps:1,sangue:0,gx:0,gy:0});return}
  if(LU.lista||LU.ler)return this.lenteCena(w,h);
  const s=L?Math.min(w*.205,h*(h<740?.285:.305)):Math.min(w*.36,h*.135);if(!this.item()){Olho.pupila(p.pup);Olho.materia(0)}
  Olho.camera({cx:L?w*.53:w*.5,cy:L?h*.462:52+62+s*.80,s,tilt:L?.05:.03,w:L?Math.min(2.5,Math.max(1.95,w*.375/s)):1.95,r:.6});
  Olho.vai({calmo:.3,brilho:1,vinco:.42,ps:this.item()?.8:1,sangue:this.sangue(),...this.palpebra()});this.olharAlvo()},
 sangue(){const f=this.f;if(!f)return 0;const v=C.vidaF(f);return Math.max(0,1-v.pv/(v.mx||1))*1.1},
 palpebra(){return!this.f||this.minha()?{hu:.80,hl:.68}:{hu:.46,hl:.60}},
 olharAlvo(){const b=this.b;if(!b||LU.lista||LU.ler||Olho.rolando)return;const it=this.item(),k=it?this.alvo():b.vez,mo=(b.ord.length-1)/2||1,i=b.ord.findIndex(e=>e.k==k);Olho.vai(i<0?{gx:0,gy:0}:{gx:(i-mo)/mo*.17,gy:.07})},
 lenteCena(w,h){const L=largo(),hu=.98,hl=.90,W=1.95,r=2.15;Olho.materia(0);if(!L){Olho.camera({cx:w/2,cy:h*.5,s:Math.max(w,h)/.9,tilt:0,w:6,r:.6});Olho.pupila('cheia');Olho.vai({hu:3,hl:3,ps:1.6,gx:0,gy:0,brilho:0,sangue:0,calmo:.5});return}
  const s=Math.min(w*.262,h*.405);Olho.camera({cx:w*.5,cy:h*.468,s,tilt:0,w:W,r});const dentro=(x,y)=>{const f=1.03-(x/W)**2;return f>0&&(y>0?y<hu*f+.06:-y<hl*f+.06)};
  Olho.pupila(Array.from({length:128},(_,i)=>{const t=i/128*Math.PI*2;let a=0,b=2.1;for(let k=0;k<20;k++){const m=(a+b)/2;dentro(m*Math.cos(t),m*Math.sin(t))?a=m:b=m}return Math.max(.02,a/r)}));Olho.vai({hu,hl,ps:1,gx:0,gy:0,brilho:0,sangue:0,calmo:0,vinco:.42})},
 liga(){if(!this.b){Olho.quieta($$('.vz>*'));return}this.placas();this.arruma()},
 pinta(){if(this.b){this.placas();this.arruma()}},
 /* a barra acabou de ser refeita: o olho reage ao que mudou */
 depois(){if(this!==window.NOVO?.T||!this.b||!$('.cba'))return;const it=this.item(),k=C.BA.sel||'',modo=LU.lista?'l':LU.ler?'e':'';
  if(k!=this.sel0||modo!=this.k0){const mudaModo=modo!=this.k0;this.sel0=k;this.k0=modo;$('#out .cb')?.classList.toggle('escuro',!!modo);if(mudaModo)this.cena(innerWidth,innerHeight);
   if(!modo){if(it){Olho.guarda();const m=this.mag(it),t=(m&&m.dano||'')+' '+it.s;Olho.pupila('cheia');Olho.vai({ps:.8});Olho.materia(m&&/^Cura/.test(m.dano||'')?6:(MATS.find(z=>z[0].test(t))||[0,m?(m.e=='Abjuração'?5:10):it.g=='atk'?9:8])[1],6)}else if(!Olho.dado)this.solta()}
   this.cilios()}
  this.novoSel=0;this.olharAlvo();this.placas();this.arruma();this.ouve()},
 cilios(){const b=this.b,f=this.f,o=$('#out .ordem');if(o)o.innerHTML=b.ord.map(e=>this.cilio(e,b,f)).join('')},
 solta(){if(LU.lista||LU.ler||this.item())return;Olho.materia(0);Olho.pupila(this.iris.pup);Olho.vai({ps:1,...this.palpebra()});this.olharAlvo()},
 ouve(){const q=$('#nv-aq');if(q)q.oninput=()=>{LU.q=q.value;const i=q.selectionStart;C.pintaBar();const n=$('#nv-aq');n?.focus({preventScroll:true});n?.setSelectionRange(i,i)}},
 placas(){const E=$('.placa.esq'),D=$('.placa.dir');if(!E||!D)return;let o={e:['',''],d:['','']};const it=this.item();
  if(LU.lista||LU.ler);else if(LU.pl)o=LU.pl;else if(it){const c=$('.carta .acd'),at=c&&$('.rl[data-r=atk],.rl[data-r=matk],.rl[data-atk]',c),cd=c&&$('.cd',c),dn=c&&$('.rl[data-r=dano],.rl[data-r=mdano]',c),t=dn?dn.textContent.replace(/^Dano /,'').trim():'',z=/^((?:Cura )?[\dd+−\- ]+)(.*)$/.exec(t);
   o={e:at?[(/[+−]\d+/.exec(at.textContent)||[''])[0],'para acertar']:cd?[cd.childNodes[0].textContent.trim()+' '+($('b',cd)?.textContent||''),cd.lastChild.textContent.trim()]:['',''],d:z?[z[1].trim(),z[2].trim()||(this.mag(it)?.dano||'').replace(/^[^A-ZÍÁÉ]*/,'').split(/[,;]/)[0]]:[t&&t.length<16?t:'','']}}
  else if(this.f)o={e:[this.minha()?'Sua vez':'',''],d:['','']};
  E.innerHTML=o.e[0]?`<span class="g">${esc(o.e[0])}</span><p>${esc(o.e[1])}</p>`:'';D.innerHTML=(!largo()&&o.e[0]&&o.e[1]?`<p class="soma"><b>${esc(o.e[0])}</b> ${esc(o.e[1])}</p>`:'')+(o.d[0]?`<span class="g">${esc(o.d[0])}</span><p>${esc(o.d[1])}</p>`:'')+(o.b||'');D.classList.toggle('longa',(o.d[0]||'').length>6);E.classList.toggle('longa',(o.e[0]||'').length>6)},

 /* o dado: quem sorteia é o site; o olho é lapidado e pousa no número que saiu */
 dado(){const c=C.RC;if(c===LU.rc||!this.b||!this.f){if(c&&c===LU.rc&&LU.pl&&LU.pl.rc===c)this.placar(c);return}LU.rc=c;if(!c||!C.RA)return;
  if(LU.lista||LU.ler){LU.lista=0;LU.ler='';C.pintaBar()}
  if(c.k=='x'){this.placar(c);Olho.onda(c.crit?1.6:.85);$$('.placa').forEach(x=>x.classList.add('bate'));return this.breve(1800)}
  const n=c.k=='m'?C.contaM(c)[0].nat:C.conta20(c).nat;LU.pl={rc:c,e:['',''],d:['','']};this.placas();Olho.materia(0);Olho.vai({hu:.92,hl:.78,gx:0,gy:0});
  Olho.rola(n,{pousa:()=>{if(this!==window.NOVO?.T||LU.rc!==c)return;this.placar(c);$$('.placa').forEach(x=>x.classList.add('bate'));Olho.vai(this.palpebra());if(n==20)Olho.onda(1.5);this.breve(2400)}})},
 breve(ms){clearTimeout(this.tm);this.tm=setTimeout(()=>{if(this!==window.NOVO?.T)return;Olho.guarda();if(this.item()){this.sel0='';this.depois()}else this.solta()},ms)},
 placar(c){const A=this.b.ord.find(e=>e.k==this.alvo()),al=A?C.nomeC(A):'';
  if(c.k=='x'){const v=C.contaD(c);LU.pl={rc:c,e:LU.ac||['',''],d:[String(v.tot),C.tpR(c)?'de dano '+C.tpR(c):/cura/i.test(c.n)?'de cura':c.n]}}
  else if(c.k=='m'){const r=C.contaM(c);LU.pl={rc:c,e:[r.map(x=>x.tot).join(' '),'veja a CA de '+(al||'cada um')],d:['','']}}
  else{const r=C.conta20(c);LU.ac=[String(r.tot),r.nat+' no dado'];LU.pl={rc:c,e:[String(r.tot),r.nat+' no dado'],d:[r.crit?'Crítico':r.erro?'Errou':'',r.crit?'dobra os dados':'']};if(c.dano&&!r.erro)LU.pl.b=`<div class="duas">${c.dano.map(([t],i)=>`<button data-dano="${i}">${i||c.dano.length>1?esc(t):'Rolar o dano'}</button>`).join('')}</div>`}
  this.placas();this.arruma()},

 /* ================= geometria (a mesma do protótipo) ================= */
 cabeNoCelular(a,c,h){for(const e of[a,c])e.classList.remove('aperta','semesp');const l=$('.acoes',a),k=$('.carta',a);if(!l||!k||!a.classList.contains('com')||a.classList.contains('alheia'))return;
  const passa=()=>Math.max(...$$('button',l).map(e=>e.getBoundingClientRect().bottom))>k.getBoundingClientRect().top-4;for(const q of['aperta','semesp']){if(!passa())break;for(const e of[a,c])e.classList.add(q)}},
 arruma(){const L=largo(),w=innerWidth,h=innerHeight,c=$('#out .cb'),a=$('.cba');if(!c)return;const S=Olho.alvo,B=Olho.borda,both=(k,v)=>{c.style.setProperty(k,v);a?.style.setProperty(k,v);if(k=='--vy')document.documentElement.style.setProperty(k,v)};
  if(LU.lista||LU.ler){this.colo();this.g=null;$('.cb .fios').innerHTML='';Olho.mexeu=null;const x=L?Math.max(w<1200?318:330,w*.27):16;both('--gx',x+'px');if(L){both('--cx',S.cx+'px');both('--cy',S.cy+'px');both('--s',S.s+'px')}Olho.quieta($$('.rod ul,.vida .pv,.vida .passos,.esps,.carta .tx,.grupos,.fim .eco,.fim .liso'));return}
  const op=this.op={...S,hu:.8,hl:.68},u=S.s/300,pos=(e,p)=>{e.style.setProperty('--x',p[0].toFixed(1)+'px');e.style.setProperty('--y',p[1].toFixed(1)+'px')};
  const reparte=(els,ini,fim,min)=>{const l=els.map(e=>e.offsetWidth),soma=l.reduce((a,b)=>a+b,0),g=Math.min(Math.max(min,(fim-ini-soma)/Math.max(1,els.length-1)),w*.09);let x=ini+Math.max(0,(fim-ini-soma-g*(els.length-1))/2);return l.map(v=>{const p=x;x+=v+g;return p})};
  const cil=$$('.cilio',c),n=cil.length,li=Math.max(S.cx-S.s*S.w*.83,w<1200?236:h<800?250:0),lf=Math.min(S.cx+S.s*S.w*.91,w-(w<1200?72:24)),or=$('.ordem',c);or.className='ordem';
  if(L){for(const k of['ap1','ap2']){if(cil.reduce((a,e)=>a+e.offsetWidth,0)+6*(n-1)<=lf-li)break;or.classList.add(k)}}else if(n>5)or.classList.add('ap2');
  const px0=L?reparte(cil,li,lf,w<1200?6:14):cil.map((e,i)=>S.cx+(n<2?0:-1+i*2/(n-1))*(w*.5-(n>5?26:46)));
  const G=this.g={L,u,xs:px0.map(v=>(v+(L?34:0)-S.cx)/S.s/1.07),cs:[],xa:[],as:[]};
  cil.forEach((e,i)=>{const x=G.xs[i],kt=(L?.21:.13)+(L&&x<-.9?.03:0);G.cs.push([e.classList.contains('mira'),e.classList.contains('vez'),kt]);pos(e,B(x+x*.07,kt+(L?(x<-.9?.1:.085):.16),true,op))});
  const AB=a?$$('.acoes button',a):[];
  if(!L)cil.forEach(e=>{const t=e.querySelector('span');t.style.translate='';const q=t.getBoundingClientRect();if(q.width){const d=q.left<8?8-q.left:q.right>w-8?w-8-q.right:0;if(d)t.style.translate=d+'px'}});
  if(L&&AB.length){const PP=S.s*S.w*.80,ini=Math.max(w<1200?262:300,S.cx-PP),ac=$('.acoes',a),fim=()=>Math.min(w-20,S.cx+PP+AB.at(-1).offsetWidth);let vao=30;ac.classList.remove('quebra');const soma=()=>AB.reduce((a,e)=>a+e.offsetWidth,0);if(soma()+vao*(AB.length-1)>fim()-ini)ac.classList.add('quebra');vao=Math.min(vao,Math.max(4,(fim()-ini-soma())/Math.max(1,AB.length-1)));
   G.xa=reparte(AB,ini,fim(),vao).map(v=>(v-13*u-S.cx)/S.s);AB.forEach((e,i)=>{const x=G.xa[i],b=B(x,.13,false,op),b2=B(x+.35,.13,false,op),an=Math.atan2(b2[1]-b[1],b2[0]-b[0])*.6;pos(e,[b[0]+13*u,b[1]+2]);e.style.setProperty('--a',an.toFixed(3)+'rad');G.as.push(e.classList.contains('on')?'on':e.classList.contains('gasta')?'':'c')})}
  this.colo();this.fios();Olho.mexeu=()=>this===window.NOVO?.T&&this.fios();
  const y=B(0,0,false,op)[1];both('--vy',Math.round(y+(h<800?50:60))+'px');
  both('--dy',(L?0:[...$$('.cds2,.cdt',c)].reduce((a,e)=>a+e.offsetHeight,0))+'px');both('--ey',(L?0:Math.max(0,Math.min(100,($('.esp2')?.offsetHeight||0)-66)))+'px');
  const E=$('.placa.esq',c),D=$('.placa.dir',c),g=Math.max(34,S.s*.2);E.style.setProperty('--g',g+'px');D.style.setProperty('--g',g+'px');pos(E,[S.cx-S.s*.9,S.cy+S.s*.05]);pos(D,L?[S.cx+S.s*.84,S.cy-S.s*.02]:[0,y+16]);
  const er=L?Math.max(0,...$$('.cb .esp2 button').map(e=>e.getBoundingClientRect().right)):0;both('--gx',L?Math.round(Math.max(w<1200?318:330,w*.27,er+22))+'px':'16px');
  if(!L&&a)this.cabeNoCelular(a,c,h);
  Olho.quieta($$('.rod ul,.cilio,.acoes button,.vida .pv,.vida .passos,.esps,.carta .tx,.grupos,.fim .eco,.fim .liso,.placa>*,#topo nav'))},
 colo(){const L=largo(),w=innerWidth,h=innerHeight,p=$('.cb .colo path');if(!p)return;if((LU.lista||LU.ler)&&!L){p.setAttribute('d','');return}const S=Olho.alvo,m=L?LU.lista||LU.ler?S.cy+S.s*1.02:S.cy+S.s*.93+58:Olho.borda(0,0,false,this.op||S)[1]+22,l=L?Math.min(h-300,S.cy+S.s*.42):m-26;p.setAttribute('d',L?`M0 ${l}C${w*.2} ${l} ${w*.24} ${m} ${w*.5} ${m}S${w*.8} ${l+30} ${w} ${l+30}V${h}H0Z`:`M0 ${l}Q${w/2} ${m+22} ${w} ${l}V${h}H0Z`)},
 fios(){const e=$('.cb .fios');if(!e||!this.g)return;const{L,u,xs,cs,xa,as}=this.g,op=this.op,st={...op,hu:Olho.E.hu,hl:Olho.E.hl},B=Olho.borda;let f='';
  for(let i=0;i<23;i++){const x=-1.62+i*.147,pt=Math.min(9,...xs.map(a=>Math.abs(a-x)));if(!L&&Math.abs(x)>1.3||pt<.05)continue;const v=((i*37)%10)/10,cp=(L?.13:.08)+(L?.08:.04)*v-(xs.some(a=>x>a-.1&&x<a+.5)?.06:0);f+=fio(B(x,-.015,true,st),B(x+x*.13+.03*(v-.5),cp,true,st),(7+3*v)*u,'',.16*Math.sign(x||1))}
  xs.forEach((x,i)=>{const[on,vz,kt]=cs[i];f+=fio(B(x,-.02,true,st),B(x+x*.06,kt,true,op),(on||vz?14:10)*u,on?'on':vz?'c':'',.10*Math.sign(x||1))});
  if(L){const br=this.br,t=br?performance.now()-br.t0:9e9,um=(x,cl,k)=>{if(k<=.02)return;f+=fio(B(x-.03,-.01,false,st),B(x-.055+x*.02+(1-k)*.16*(br?.dir||1),(cl=='on'?.40:.31)*k,false,op),(cl=='on'?15:9)*u*Math.min(1,.35+k*.65),cl,.07+(1-k)*.3)};
   const velho=(br?.xa||[]).map((x,i)=>{const p=Math.min(1,t/SOME);return[x,br.gi[i]*(1-p*p)]});this.gi=xa.map((x,i)=>br?chicote((t-br.at(i))/CRESCE):1);velho.forEach(([x,k],i)=>um(x,br.as[i],k));xa.forEach((x,i)=>um(x,as[i],this.gi[i]));
   const cobre=[...velho,...xa.map((x,i)=>[x,this.gi[i]])];for(let i=0;i<30;i++){const x=-1.5+i*.103,k=1-Math.min(1,Math.max(0,...cobre.map(([a,g])=>x>a-.09&&x<a+.02?g:0)));if(k<.05)continue;f+=fio(B(x,-.005,false,st),B(x*1.03,(.075+.03*((i*7)%4)/3)*k,false,st),3.6*u,'',.12*Math.sign(x||1))}}
  e.innerHTML=f},
 /* trocar de grupo: a pálpebra engole os cílios velhos e solta os novos em onda, do lado da aba clicada */
 brota(de,v){if(Olho.calmo)return;const L=largo(),ord=GR.map(x=>x[0]),dir=ord.indexOf(LU.grp)<ord.indexOf(de)?-1:1,ns=$$('.cba .acoes button'),N=ns.length,at=i=>70+(dir>0?i:N-1-i)*(L?34:22),br=this.br={t0:performance.now(),dir,at,xa:v?.xa||[],as:v?.as||[],gi:v?.gi||[]};
  if(v?.dom){const d=v.dom;d.classList.add('sai');d.setAttribute('aria-hidden','true');d.inert=true;$('.cba').append(d);$$('button',d).forEach(b=>b.animate({opacity:[1,0],translate:['0 0',L?'0 -26px':'0 -10px']},{duration:SOME,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}));setTimeout(()=>d.remove(),SOME)}
  ns.forEach((b,i)=>[...b.children].forEach((e,j)=>e.animate({clipPath:['inset(0 -20px 100% -20px)','inset(-12px -20px -12px -20px)'],translate:['0 -20px','0 0']},{duration:300,delay:at(i)+j*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})));
  Olho.vai({hl:.47,hu:.74,gx:dir*-.05,gy:-.10});clearTimeout(this.tb);this.tb=setTimeout(()=>{if(this!==window.NOVO?.T||LU.lista||LU.ler)return;Olho.vai(this.palpebra());this.olharAlvo()},SOME+10);
  const fim=70+N*34+CRESCE,anda=()=>{if(this.br!=br)return;if(this!==window.NOVO?.T||performance.now()-br.t0>fim)this.br=null;else requestAnimationFrame(anda);if(this===window.NOVO?.T)this.fios()};if(L)anda();else this.br=null},

 /* ================= mão ================= */
 vaiGrupo(g){if(this.grupo(g).length>CABE){if(LU.lista&&LU.lg==g)return this.fecha();Object.assign(LU,{lista:1,lg:g,q:'',ler:''});C.BA.sel='';LU.pl=null;Olho.guarda();C.pintaBar();if(largo())setTimeout(()=>$('#nv-aq')?.focus({preventScroll:true}),0);return}
  const era=LU.lista,de=LU.grp;let v=null;if(!era&&g!=de&&this.g)v={xa:this.g.xa,as:this.g.as,gi:this.gi||this.g.xa.map(()=>1),dom:$('.cba .acoes').cloneNode(true)};Object.assign(LU,{lista:0,grp:g,ler:'',pl:null});C.BA.sel='';C.pintaBar();if(era||g!=de)setTimeout(()=>this.brota(era?LU.lg:de,v),0);setTimeout(()=>$(`[data-lg=${g}]`)?.focus({preventScroll:true}),0)},
 fecha(){Object.assign(LU,{lista:0,ler:'',q:''});C.pintaBar()},
 aperta(s){const b=$('.cba '+s);if(b){b.click();return true}return false},
 lanca(){const x=this.item();if(!x)return;const m=this.mag(x);
  if(x.g=='atk'){if(!this.aperta('.rl[data-r=atk]')&&!this.aperta('.rl[data-atk]'))this.aperta('.rl');return}
  if(m){const mx=this.alvs(x),s=C.ALV[m.id];if(mx==1&&!(s&&s.size)&&(m.teste||m.dano)){const k=this.bom(m)?(this.b.ord.find(e=>e.fid==this.f.id)||{}).k:this.alvo();if(k)this.aperta(`[data-alv="${m.id}|${k}"]`)}
   if(!this.aperta(`[data-bac="${LU.circ}"]:not([disabled])`)&&m.c){diz('Sem espaço para essa.');return}
   if(!this.aperta('.rl[data-r=matk]')&&!this.aperta('.rl[data-r=mdano]')){LU.pl={e:['Lançada',''],d:[m.conc?'Concentre':'',m.conc?'até acabar':'']};C.BA.sel='';C.pintaBar();Olho.onda(.7)}return}
  if(this.aperta('[data-bau]:not([disabled])')||this.aperta('[data-baa]')){LU.pl={e:['Feito',''],d:['','']};C.BA.sel='';C.pintaBar();Olho.onda(.6)}},
 clique(e){const t=e.target,b=t.closest('button');if(!this.b)return;if(!b){if((LU.lista||LU.ler)&&t.closest('#out,#acb')&&!t.closest('.lente,.carta,.vida,input'))this.fecha();return}const D=b.dataset,f=this.f;if(!f)return;if(Olho.rolando&&!D.ra)Olho.apressa();
  if(D.lg)this.vaiGrupo(D.lg);else if('fechal' in D)this.fecha();else if('lanca' in D)this.lanca();else if('ler' in D){LU.ler=1;C.pintaBar()}
  else if(D.circ!=null){LU.circ=D.circ;const m=this.mag(this.item()||{g:''}),n=/^eg(\d)/.exec(D.circ);if(m&&n)C.cMg[m.id]=+n[1];C.pintaBar();$(`[data-circ="${D.circ}"]`)?.focus({preventScroll:true})}
  else if(D.fixa){let l=this.fixas();if(l.includes(D.fixa))l=l.filter(x=>x!=D.fixa);else{if(l.length>=CABE)l=l.slice(0,CABE-1);l=[...l,D.fixa]}try{localStorage.setItem(FIXK(f),JSON.stringify(l))}catch{}C.pintaBar();diz(l.includes(D.fixa)?'Fixada.':'Saiu das fixadas.')}
  else if(D.dano!=null){$$('#rol [data-ra=dano]')[+D.dano]?.click()}
  else if(D.q!=null&&b.closest('.passos')){const q=$('#qt'),n=+D.q;if(!q)return;q.value=Math.abs(n);$(n<0?'#out [data-pv=dano]':'#out [data-pv=cura]')?.click();if(n<0&&!Olho.calmo)Olho.pisca(40);$(`.passos [data-q="${n}"]`)?.focus({preventScroll:true})}
  else if('minhaf' in D){LU.on=0;C.S.deCamp=this.camp;scrollTo(0,0);C.draw()}
  else if('digita' in D){LU.digita=!LU.digita;$('.dig').hidden=!LU.digita;b.setAttribute('aria-expanded',LU.digita);if(LU.digita)$('#qt')?.focus()}
  else if(D.cd){LU.cond=LU.cond==D.cd?'':D.cd;C.redes()}
  else if(D.k){const x=this.item(),m=x&&this.mag(x),en=this.b.ord.find(e=>e.k==D.k);if(!en)return;
   if(m&&this.alvs(x)){const mx=this.alvs(x);if(en.t=='m')LU.alvo=D.k;const s=C.ALV[m.id];if(mx==1){if(!(s&&s.has(D.k)))this.aperta(`[data-alv="${m.id}|${D.k}"]`);this.lanca()}else{this.aperta(`[data-alv="${m.id}|${D.k}"]`);$(`.cilio[data-k="${D.k}"]`)?.focus({preventScroll:true})}return}
   if(en.t=='j'&&!x&&C.FS[en.fid]&&en.fid!=f.id){LU.f=en.fid;C.BA.sel='';C.S.ficha=en.fid;C.draw();if(!Olho.calmo)Olho.pisca(130);return}
   if(en.fid==f.id&&!x)return;LU.alvo=D.k;if(x&&x.g=='atk')return this.lanca();this.cilios();this.olharAlvo();C.pintaBar()}},
 tecla(e,cp){if(!this.b||!this.f)return;const inp=e.target.id=='nv-aq';
  if(e.key=='Escape'){if(C.RA)return;if(LU.lista||LU.ler){this.fecha();return true}if(C.BA.sel){C.BA.sel='';LU.pl=null;C.pintaBar();return true}return}
  if(LU.lista){const l=$$('.lente li button');if(e.key=='Enter'&&inp){l[0]?.click();return true}if(/^Arrow(Up|Down)$/.test(e.key)&&l.length){const i=l.indexOf(document.activeElement);(l[i+(e.key=='ArrowDown'?1:-1)]||(i<0?l[0]:$('#nv-aq')))?.focus();return true}return}
  if(cp)return;if(/^[1-6]$/.test(e.key)){$$('.cba .acoes button')[e.key-1]?.click();return true}
  if(e.key=='Enter'&&this.item()&&!e.target.closest('button')){this.lanca();return true}
  if(/^Arrow(Left|Right)$/.test(e.key)){const g=GR.map(x=>x[0]).filter(g=>{const n=this.grupo(g).length;return n&&n<=CABE}),i=g.indexOf(LU.grp);this.vaiGrupo(g[(i+(e.key=='ArrowRight'?1:-1)+g.length)%g.length]);return true}
  if(/^[a-zà-ú]$/i.test(e.key)){Object.assign(LU,{lista:1,lg:'mag',q:e.key,ler:''});C.BA.sel='';C.pintaBar();const q=$('#nv-aq');q?.focus({preventScroll:true});q?.setSelectionRange(9,9);return true}},
 sai(){clearTimeout(this.tm);if(Olho.dado)Olho.guarda();Object.assign(LU,{lista:0,ler:'',q:'',pl:null});if(C.BA.sel)C.BA.sel='';Olho.materia(0)}
};
/* sair da luta por um link do topo: o site volta para a campanha antes de trocar de aba */
document.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const c=emLuta(),m=b.dataset.m;if(m=='aba'&&c){LU.on=0;C.S.tab='campanhas';C.S.camp=c}else if(e.target.closest('[data-m=abreF],[data-abre]'))LU.on=0},true);
document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))LU.on=0},true);
new MutationObserver(()=>{if(window.NOVO?.T===Combate)Combate.dado()}).observe(document.getElementById('rol'),{childList:true});
