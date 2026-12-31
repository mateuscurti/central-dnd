/* Visual novo da Central. Só desenha: conta, gravação e sincronia continuam no index.html.
   O site chama draw(); aqui a tela da vez monta o HTML no mesmo #out, com os mesmos ids e data-*, e por isso os cliques caem nas funções de sempre. */
import{C,$,$$,Olho,largo,esc,olhinho}from'./base.js';
import{Entrar,Inicio}from'./telas/inicio.js';
import{Compendio}from'./telas/compendio.js';
import{Cofre}from'./telas/cofre.js';
import{Fichas,Ficha}from'./telas/ficha.js';
import{Campanhas,Campanha}from'./telas/campanhas.js';
import{Combate,arranja,emLuta}from'./telas/combate.js';
import{Mestre}from'./telas/mestre.js';
import{Mapa}from'./telas/mapa.js';
import{Monstros}from'./telas/monstros.js';
import{Itens}from'./telas/itens.js';
import{Painel}from'./telas/painel.js';
import{geral}from'./telas/geral.js';
import{ligaCartao}from'./telas/cartao.js';
import{TIPOS,TIPO_DE}from'./tipos.js';

const TELAS={entrar:Entrar,inicio:Inicio,compendio:Compendio,cofre:Cofre,fichas:Fichas,ficha:Ficha,campanhas:Campanhas,campanha:Campanha,combate:Combate,mestre:Mestre,mapa:Mapa,monstros:Monstros,itens:Itens,painel:Painel};
const TIT={entrar:'Entrar',inicio:'Início',compendio:'Compêndio',cofre:'Itens mágicos',fichas:'Fichas',ficha:'Ficha',campanhas:'Campanhas',campanha:'Campanha',combate:'Combate',mestre:'Mestre',mapa:'Mapa',monstros:'Monstros',itens:'Itens',painel:'Painel'};
const TELA_CV={pers:'campanha',nota:'campanha',rol:'campanha',mapa:'mapa',mons:'monstros',itens:'itens'};

/* que tela é esta, olhando só para onde o site está */
export function qual(){const S=C.S;
 if(S.q)return'compendio';if(S.tab=='cofre')return'cofre';if(C.ehComp())return'compendio';
 if(!C.logado())return'entrar';
 if(S.tab=='ficha')return emLuta()?'combate':C.F()?'ficha':'fichas';
 if(S.tab=='campanhas'){if(!S.camp||!C.CP_[S.camp])return'campanhas';if(S.cv=='comb')return C.ehM(S.camp)?'mestre':'combate';return TELA_CV[S.cv]||'campanha'}
 return S.tab}
let tela='',chave='',T=null,rol={},vindo='';
/* troca de tela = outra composição; redesenho da mesma tela não anima nada e guarda a rolagem de cada painel */
const chaveDe=t=>[t,C.S.tab=='campanhas'?C.S.camp:'',t=='ficha'?C.S.ficha:''].join('|');

/* ---------- topo ---------- */
const PALP='<svg viewBox="0 0 26 13" aria-hidden="true"><path class="fech" d="M3 6Q13 12 23 6"/><path class="ab" d="M1 7Q13-3 25 6Q13 15 1 7Z"/><circle class="pu" cx="13" cy="6.3" r="2.6"/></svg>';
const LUPA='<svg class="lup" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 10Q10 1 18 10Q10 19 2 10ZM17 15l5 6"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/></svg>';
function casca(){const h=$('header');h.id='topo';
 $('h1',h).innerHTML='<button class="marca" data-tab="inicio" aria-label="Central de D&amp;D, início">Central<span> de D&amp;D</span></button>';
 const b=document.createElement('button');b.className='camp';b.id='nv-camp';b.hidden=true;b.dataset.m='aba';b.dataset.a='pers';$('h1',h).after(b);
 const nc=document.createElement('nav');nc.id='nvc';nc.hidden=true;nc.setAttribute('aria-label','Nesta campanha');b.after(nc);
 const q=$('#q'),l=document.createElement('label');l.className='lupa';q.before(l);l.append(q);l.insertAdjacentHTML('afterbegin',LUPA);l.insertAdjacentHTML('beforeend','<kbd aria-hidden="true">/</kbd>');q.placeholder='Procurar';h.querySelector('.w').append(l);
 const p=document.createElement('a');p.className='pula';p.href='#out';p.textContent='Pular para o conteúdo';document.body.prepend(p);p.onclick=e=>{e.preventDefault();const o=$('#out');o.tabIndex=-1;o.focus()};
 const v=document.createElement('div');v.id='vozes';v.className='so-leitor';v.setAttribute('aria-live','polite');document.body.append(v)}
const CVN=c=>[['comb','Combate'],['mapa','Mapa'],['pers','Mesa'],...(C.ehM(c)?[['mons','Monstros'],['itens','Itens']]:[])];
function topo(){const S=C.S,lu=emLuta(),c=S.q?'':lu||(S.tab=='campanhas'&&S.camp&&C.CP_[S.camp]?S.camp:''),cv=lu?'comb':S.cv||'pers';
 $$('#nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',PALP));
 $('#topo').classList.toggle('dentro',!!c);const b=$('#nv-camp'),nc=$('#nvc');b.hidden=nc.hidden=!c;$('#nav').style.setProperty('display',c?'none':'flex','important');nc.style.setProperty('display',c?'flex':'none','important');
 if(c){const n=C.CP_[c].nome||'Campanha';b.textContent=n;b.title=n;nc.innerHTML=CVN(c).map(([k,t])=>`<button data-m="aba" data-a="${k}"${cv==k||k=='pers'&&['nota','rol'].includes(cv)?' aria-current="page"':''}>${PALP}${t}</button>`).join('')}}

/* ---------- gancho no draw() do site ---------- */
const gancho={
 lista(l0){arranja();const fl=$('#flt');if($('#out').contains(fl))$('#out').before(fl);const t=qual(),k=chaveDe(t),troca=k!=chave,de=tela;
  if(!troca)$$('#out [data-rola]').forEach(e=>rol[e.dataset.rola]=[e.scrollTop,e.scrollLeft]);else rol={};
  if(troca){T?.sai?.(t);T=TELAS[t]||geral;Olho.mexeu=null;tela=t;chave=k;T.entra?.(de)}
  vindo=troca?de||'nada':'';const D=document.body;D.dataset.tela=t;D.classList.toggle('chegou',troca);
  let h;try{h=T.html(l0)}catch(e){console.error(e);T=geral;h=T.html(l0)}
  D.classList.toggle('fixa',!!(typeof T.fixa=='function'?T.fixa():T.fixa));return h},
 depois(){if(!T)return;topo();olhoCri();$$('#out [data-rola]').forEach(e=>{const r=rol[e.dataset.rola];if(r){e.scrollTop=r[0];e.scrollLeft=r[1]}});
  const de=vindo;try{T.cena(innerWidth,innerHeight,de);T.liga?.(de);
   if(de=='nada'){const a=Olho.alvo;Olho.camera({cx:a.cx,cy:a.cy,s:a.s,w:a.w,tilt:a.tilt},{seco:true});if(tela!='inicio')Olho.ja()}}catch(e){console.error(e)}
  document.title=(tela=='campanha'?C.CP_[C.S.camp].nome||'Campanha':tela=='ficha'?C.nomeF(C.F()):TIT[tela]||'Central')+', Central de D&D'},
 barra:b0=>T&&T.barra?T.barra(b0):b0()
};

/* criatura que a magia chama: a ficha dela, onde aparecer, abre com o olho do tipo */
const olhoCri=()=>$$('#out .cri h4').forEach(h=>{if($('.olhinho',h))return;const t=TIPO_DE({tipo:h.nextElementSibling?.textContent});h.insertAdjacentHTML('afterbegin',olhinho({pup:t,iris:TIPOS[t].iris}))});
document.addEventListener('change',e=>{if(e.target.closest?.('.cri'))setTimeout(olhoCri)});

/* ---------- toque, teclado e tamanho ---------- */
document.addEventListener('click',e=>T?.clique?.(e));
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||$('#dlg')?.open)return;const cp=e.target.matches?.('input,textarea,select');
 if(e.key=='/'&&!cp){e.preventDefault();$('#q').focus();$('#q').select();return}
 if(e.key=='Escape'&&e.target.id=='q'&&C.S.q){e.target.value='';e.target.dispatchEvent(new Event('input',{bubbles:true}));e.target.blur();return}
 if(Olho.rolando)Olho.apressa();if((!cp||/^(Arrow(Up|Down)|Enter|Escape)$/.test(e.key))&&T?.tecla?.(e,cp))e.preventDefault()});
let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(!T)return;T.cena(innerWidth,innerHeight,tela);(T.pinta||T.liga)?.call(T,'')})});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')T?.olha?.(e)},{passive:true});
addEventListener('scroll',()=>T?.rolou?.(),{passive:true});
for(const t of['pointerover','focusin'])document.addEventListener(t,e=>T?.aponta?.(e));
for(const t of['pointerout','focusout'])document.addEventListener(t,e=>T?.desaponta?.(e));

/* ---------- liga ---------- */
if(!Olho.morto){$('#visual').insertAdjacentHTML('afterend',`<label class="graf">Gráficos <select id="graf">${[['','Automático'],['alto','Alto'],['baixo','Baixo']].map(([v,n])=>`<option value="${v}"${v==Olho.grafico?' selected':''}>${n}</option>`).join('')}</select></label>`);
 $('#graf').onchange=e=>Olho.grafico=e.target.value}
/* o CSS antigo desce para uma camada: tudo que a pele nova não disser continua valendo */
const camada=s=>{if(!s.textContent.startsWith('@layer'))s.textContent='@layer velho{'+s.textContent+'}'};
$('#nv-pele').media='all';document.documentElement.classList.add('nv');
casca();$$('style').forEach(camada);
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.tagName=='STYLE')camada(n)}).observe(document.head,{childList:true});
document.documentElement.classList.add('pronto');
ligaCartao();
C.usa(gancho);
document.fonts.load('40px Rakkas').then(()=>{Olho.morto||Olho.numeros();Olho.acorda()});
document.fonts.ready.then(()=>{(T?.pinta||T?.arruma)?.call(T,'')});
window.NOVO={get tela(){return tela},get T(){return T},Olho};
