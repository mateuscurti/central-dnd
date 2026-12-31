/* ================= CASCA ================= */
const TELAS={inicio:['Início',Inicio],combate:['Combate',Combate],magias:['Magias',Magias],ficha:['Ficha',Ficha],mapa:['Mapa',Mapa],mestre:['Mestre',Mestre],monstros:['Livro dos monstros',Monstros,'mestre'],itens:['Itens',Itens,'mestre']};
let tela='';
function topo(){$('#topo').innerHTML=`<a class="marca" href="#inicio" data-tela="inicio">Central de D&amp;D</a><nav aria-label="Telas">${Object.entries(TELAS).filter(([,v])=>!v[2]).map(([k,[n]])=>`<button data-tela="${k}"${k==tela||k==TELAS[tela][2]?' aria-current="page"':''}><svg viewBox="0 0 26 13" aria-hidden="true"><path class="fech" d="M3 6Q13 12 23 6"/><path class="ab" d="M1 7Q13-3 25 6Q13 15 1 7Z"/><circle class="pu" cx="13" cy="6.3" r="2.6"/></svg>${n}</button>`).join('')}</nav><button class="lupa" data-busca><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 10Q10 1 18 10Q10 19 2 10ZM17 15l5 6"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/></svg><span>Procurar magia</span><kbd>/</kbd></button>`}
function vai(t,{seco=false}={}){if(!TELAS[t])t='inicio';const T=TELAS[t][1],de=tela;if(de==t)return;if(de&&TELAS[de][1].sai)TELAS[de][1].sai();Olho.mexeu=null;tela=t;document.body.dataset.tela=t;
 $('#tela').classList.toggle('seco',seco);$('#tela').innerHTML=T.html();topo();T.cena(innerWidth,innerHeight,de);T.liga&&T.liga(de);if(!de){Olho.camera({cx:Olho.alvo.cx,cy:Olho.alvo.cy,s:Olho.alvo.s,w:Olho.alvo.w,tilt:Olho.alvo.tilt},{seco:true});if(t!='inicio')Olho.ja()}if(location.hash.slice(1)!=t)history.replaceState(null,'','#'+t);document.title=TELAS[t][0]+', Central de D&D';if(de)$('#tela').focus({preventScroll:true})}
document.addEventListener('click',e=>{if(e.target.closest('[data-busca]')){Busca.abre();return}const b=e.target.closest('[data-tela]');if(b&&b!=document.body){e.preventDefault();vai(b.dataset.tela);return}TELAS[tela][1].clique?.(e)});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('#busca').open)return;if(e.target.matches('input,textarea')){if(/^(Arrow(Up|Down)|Enter|Escape)$/.test(e.key)&&TELAS[tela][1].tecla?.(e))e.preventDefault();return}
 if(e.key=='/'){e.preventDefault();if(tela=='magias'&&largo())$('#mq').select();else Busca.abre(1);return}if(Olho.rolando)Olho.apressa();if(TELAS[tela][1].tecla?.(e))e.preventDefault()});
let rz;addEventListener('resize',()=>{const T=TELAS[tela][1];T.cena(innerWidth,innerHeight,tela);(T.pinta||T.arruma)?.call(T)});
document.fonts.load('40px Rakkas').then(()=>{Olho.morto||Olho.numeros();Olho.acorda()});
addEventListener('hashchange',()=>vai(location.hash.slice(1)||'inicio'));
addEventListener('pointermove',e=>{if(tela=='inicio'&&e.pointerType=='mouse')Inicio.olha(e)},{passive:true});
for(const t of['pointerover','focusin'])document.addEventListener(t,e=>{const a=e.target.closest?.('.pal');if(a)Inicio.aponta(a.dataset.tela)});
for(const t of['pointerout','focusout'])document.addEventListener(t,e=>{if(e.target.closest?.('.pal')&&tela=='inicio')Inicio.desaponta()});
Busca.liga();
document.fonts.load('800 17px "Alegreya Sans"');
vai(location.hash.slice(1)||'inicio',{seco:true});
document.fonts.ready.then(()=>{const T=TELAS[tela][1];(T.pinta||T.arruma)?.call(T)});
