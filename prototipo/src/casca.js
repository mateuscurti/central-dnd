/* ================= CASCA ================= */
const TELAS={inicio:['Início',Inicio],campanhas:['Campanhas',Campanhas],campanha:['Campanha',Campanha,'campanhas'],combate:['Combate',Combate],mapa:['Mapa',Mapa],ficha:['Fichas',Ficha],olhar:['Ficha nova',Nascer,'ficha'],compendio:['Compêndio',Compendio],magias:['Magias',Magias,'compendio'],painel:['Painel',Painel],cofre:['Itens mágicos',Cofre,'inicio'],mestre:['Mestre',Mestre],monstros:['Livro dos monstros',Monstros,'mestre'],itens:['Itens',Itens,'mestre']};
/* combate, mapa e painel só existem dentro de uma campanha. Fichas e magias acompanham quem está dentro ou fora */
const DENTRO=new Set(['campanha','combate','mapa','mestre','monstros','itens']);
let tela='',dentro=false,TS=Inicio;
function topo(){const l=dentro?['combate','mapa','ficha','compendio',...(souM()?['mestre']:[])]:['inicio','campanhas','ficha','compendio',...(DONO?['painel']:[])],ol='<svg viewBox="0 0 26 13" aria-hidden="true"><path class="fech" d="M3 6Q13 12 23 6"/><path class="ab" d="M1 7Q13-3 25 6Q13 15 1 7Z"/><circle class="pu" cx="13" cy="6.3" r="2.6"/></svg>',c=CP();
 $('#topo').className=dentro?'dentro':'';$('#topo').innerHTML=`<a class="marca" href="#inicio" data-tela="inicio">Central<span> de D&amp;D</span></a>${dentro?`<button class="camp" data-tela="campanha" title="${limpo(c.n)}"${tela=='campanha'?' aria-current="page"':''}><b>${limpo(c.n)}</b><i>${limpo(c.cu)}</i></button>`:''}<nav aria-label="${dentro?'Nesta campanha':'Telas'}">${l.map(k=>`<button data-tela="${k}"${k==tela||k==TELAS[tela][2]?' aria-current="page"':''}>${ol}${TELAS[k][0]}</button>`).join('')}</nav><button class="lupa" data-busca aria-label="Procurar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 10Q10 1 18 10Q10 19 2 10ZM17 15l5 6"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/></svg><span>Procurar</span><kbd>/</kbd></button>`}
const falta=t=>{const c=CP();return t=='combate'?!c.luta:t=='mapa'?!c.mapa:t=='mestre'?!c.pj.length:false};
const ende=t=>t=='cofre'?'#inicio':'#'+(dentro?atual+'/':'')+t,daBarra=()=>{const h=location.hash.slice(1).split('/');return h.length>1?[h[1],{c:h[0]}]:[h[0]||'inicio',{}]};
function vai(t,{seco=false,c}={}){if(!TELAS[t]||t=='painel'&&!DONO||t=='cofre'&&!tela)t='inicio';if(c&&(!CAMPS[c]||CAMPS[c].fora))c=0;const den=DENTRO.has(t)||!!c||dentro&&(t=='ficha'||t=='olhar'||t=='magias'||t=='compendio'),de=tela;
 if(de==t&&den==dentro&&(!c||c==atual))return;if(de)TS.sai?.();if(c)abreMesa(c);if((t=='mestre'||TELAS[t][2]=='mestre')&&!souM())t='campanha';
 Olho.mexeu=null;dentro=den;tela=t;TS=falta(t)?Vazio:TELAS[t][1];TS.entra?.();document.body.dataset.tela=TS==Vazio?'vazio':t;
 $('#tela').classList.toggle('seco',seco);$('#tela').innerHTML=TS.html();topo();TS.cena(innerWidth,innerHeight,de);TS.liga?.(de);if(!de){Olho.camera({cx:Olho.alvo.cx,cy:Olho.alvo.cy,s:Olho.alvo.s,w:Olho.alvo.w,tilt:Olho.alvo.tilt},{seco:true});if(t!='inicio')Olho.ja()}if(location.hash!=ende(t))history.replaceState(null,'',ende(t));document.title=(t=='campanha'?CP().n:TELAS[t][0]+(dentro?', '+CP().n:''))+', Central de D&D';if(de&&!$('#tela').contains(document.activeElement)||document.activeElement==$('#tela'))$('#tela').focus({preventScroll:true})}
document.addEventListener('click',e=>{if(e.target.closest('[data-busca]')){Busca.abre();return}const b=e.target.closest('[data-tela]');if(b&&b!=document.body){e.preventDefault();if(b.dataset.tela==tela&&tela=='compendio')return Compendio.parte(null);vai(b.dataset.tela,{c:b.dataset.camp});return}TS.clique?.(e)});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('#busca').open)return;if(e.target.matches('input,textarea')){if(/^(Arrow(Up|Down)|Enter|Escape)$/.test(e.key)&&TS.tecla?.(e))e.preventDefault();return}
 if(e.key=='/'){e.preventDefault();if(tela=='magias'&&largo())$('#mq').select();else if(tela=='compendio'&&largo())$('#kq2').select();else Busca.abre(1);return}if(Olho.rolando)Olho.apressa();if(TS.tecla?.(e))e.preventDefault()});
let rz;addEventListener('resize',()=>{const T=TS;T.cena(innerWidth,innerHeight,tela);T==Compendio||(T.pinta||T.arruma)?.call(T)});
document.fonts.load('40px Rakkas').then(()=>{Olho.morto||Olho.numeros();Olho.acorda()});
addEventListener('hashchange',()=>tela=='cofre'&&location.hash=='#inicio'||vai(...daBarra()));
addEventListener('pointermove',e=>{if(tela=='inicio'&&e.pointerType=='mouse')Inicio.olha(e)},{passive:true});
for(const t of['pointerover','focusin'])document.addEventListener(t,e=>{const a=e.target.closest?.('.pal');if(a)Inicio.aponta(a.dataset.tela)});
for(const t of['pointerout','focusout'])document.addEventListener(t,e=>{if(e.target.closest?.('.pal')&&tela=='inicio')Inicio.desaponta()});
Busca.liga();
document.fonts.load('800 17px "Alegreya Sans"');
{const[t,o]=daBarra();vai(t,{...o,seco:true})};
document.fonts.ready.then(()=>{const T=TS;T==Compendio||T==Cofre||(T.pinta||T.arruma)?.call(T)});
