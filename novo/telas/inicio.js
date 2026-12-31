/* Entrar: olho fechado que abre conforme a pessoa se identifica. Início: os caminhos escritos na pálpebra. */
import{C,$,$$,Olho,esc,largo,fio,RUBRO,PELE0}from'../base.js';

export const Entrar={fixa:()=>largo(),
 html:l=>`<section class="t en" aria-label="Entrar"><div class="ve" data-rola="en">${l()}</div></section>`,
 cena(w,h,de){const L=largo();Olho.pele(0);Olho.materia(0);Olho.aneis([]);Olho.cores({...PELE0,...RUBRO});Olho.pupila('fenda');
  Olho.camera({cx:L?w*.72:w*.5,cy:L?h*.5:150,s:L?Math.min(w*.25,h*.44):Math.min(w*.4,150),tilt:.04,w:2.02,r:.6},{seco:!de});Olho.vai({calmo:0,brilho:1,vinco:.5,ps:1,sangue:0,gx:L?-.12:0,gy:L?0:-.1});this.abre()},
 /* cada campo preenchido abre um pouco; o resto abre quando a conta entra */
 abre(){const a=$('#u-nome')?.value,b=$('#u-csn')?.value,n=(a?1:0)+Math.min(1,(b||'').length/6);Olho.vai({hu:C.NV=='busca'?.08:.03+n*.17,hl:.3+n*.08})},
 liga(){Olho.mexeu=null;for(const i of $$('.en .fi'))i.addEventListener('input',()=>this.abre())}
};

const ONDE=[['campanhas','Campanhas'],['compendio','Compêndio'],['ficha','Fichas']];
export const minhasC=()=>Object.keys(C.CP_).filter(c=>C.ehM(c)||C.naCamp(c).some(f=>C.FS[f.id]));
export const vezDe=c=>{const cb=C.CB[c];if(!cb||!cb.on)return'';const o=C.ordem(cb),e=o.find(x=>x.k==cb.vez)||o[cb.vez]||null;return e?C.nomeC(e):''};
export const Inicio={fixa:1,
 html(){const cs=minhasC(),lt=cs.filter(c=>C.CB[c]&&C.CB[c].on),fs=C.vivas(),ult=fs.find(f=>f.id==C.S.ult)||fs[0],c0=lt[0],V=C.V,
   cont=[...lt.slice(0,2).map(c=>({n:C.CP_[c].nome,a:`data-m="camp" data-a="${c}" data-luta="${c}"`,t:`Rodada ${C.CB[c].rod||1}, luta aberta`,c:C.corCp(c)})),...fs.slice(0,largo()?3:2).map(f=>({n:C.nomeF(f),a:`data-abre="${f.id}"`,t:C.desc1(f),c:''}))].slice(0,largo()?4:3);
  return`<section class="t in" aria-label="Início"><h2 class="so-leitor">Oi, ${esc(C.EU.nome)}. Para onde você vai?</h2><svg class="fios" aria-hidden="true"></svg><button class="oi" id="nv-iris" aria-label="Olho"></button>
  <svg class="palavras" role="group" aria-label="Para onde você vai"><defs></defs>${ONDE.map(([k,n])=>`<a href="#" data-ir="${k}" class="pal"><text><textPath href="#c-${k}">${n}</textPath></text></a>`).join('')}</svg>
  <div class="eu"><b>${esc(C.EU.nome)}</b>${C.menu().some(m=>m[0]=='painel')?'<button class="lk" data-tab="painel">Painel</button>':''}${window.CONTA?C.bt('tsenha',V.ts?'Deixar a senha como está':'Trocar senha'):C.bt('trocanome','Trocar nome')}${C.bt('sair','Sair')}</div>
  ${V.okS?`<p class="oks" role="status">${V.okS}</p>`:''}
  <ul class="cont" aria-label="Continuar">${cont.map(x=>`<li><button ${x.a}><b class="disp">${esc(x.n)}</b><small>${esc(x.t)}</small></button></li>`).join('')}</ul>
  ${c0?`<button class="amendoa" data-luta="${c0}">Voltar para a luta<small>${esc(C.CP_[c0].nome)}</small></button>`:ult?`<button class="amendoa" data-abre="${ult.id}">Abrir ${esc(C.nomeF(ult).split(' ')[0])}<small>${esc(C.desc1(ult))}</small></button>`:!C.cpOk&&(C.NV=='busca'||C.NV=='ok')?'<p class="espera" role="status">Buscando seus personagens</p>':'<button class="amendoa" id="novap2" data-ir="ficha">Criar personagem</button>'}
  ${window.CONTA&&V.ts?`<div class="ve senha">${this.senha()}</div>`:''}</section>`},
 senha(){const V=C.V,c=(i,t,k,a)=>`<label>${t}<input class="fi" type="password" id="u-${k}" data-u="${k}" autocomplete="${a}-password" value="${esc(V[k]||'')}"></label>`;return`<h2>Trocar senha</h2><form class="lin" data-form="senha"><input type="text" autocomplete="username" value="${esc(C.EU.nome||'')}" hidden>${c(0,'Senha atual','sa','current')}${c(1,'Nova senha','sn','new')}${c(2,'Repita a nova senha','sn2','new')}${V.erroS?`<p class="er" role="alert">${V.erroS}</p>`:''}<button class="btn hot"${V.sw?' disabled':''}>${V.sw?'Trocando…':'Salvar nova senha'}</button></form>`},
 cena(w,h,de){const L=largo(),s=L?Math.min(w*.27,h*.45):Math.min(w*.52,h*.27),calmo=Olho.calmo;
  Olho.pele(0);Olho.cores({...PELE0,...RUBRO});Olho.pupila('fenda');Olho.materia(0);Olho.camera({cx:w*.5,cy:L?h*.545:h*.225+30,s,tilt:L?.035:.05,w:2.02,r:.6},{seco:de=='nada'});
  Olho.vai({calmo:0,brilho:1,vinco:L?.52:.36,ps:1,sangue:0,gx:.05,gy:L?.03:-.05,hu:L?.60:.52,hl:L?.54:.5});
  if(de=='nada'&&!calmo){Olho.E.hu=-.5;Olho.E.hl=.52}},
 liga(){this.pinta()},
 pinta(){const L=largo(),S=Olho.alvo,w=innerWidth,sv=$('.in .palavras'),B=(x,k,c=true)=>Olho.borda(x,k,c,S);if(!sv)return;
  const curva=(k,cima,x0,x1)=>{let d='';for(let i=0;i<=40;i++){const p=B(x0+(x1-x0)*i/40,k,cima);d+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}return d};
  const ks=ONDE.map(o=>o[0]),nk=ks.length;
  if(L){const f=Math.min(S.s*.265,w*.0755),mx=(w/2-44)/S.s;sv.style.setProperty('--f',f+'px');$('defs',sv).innerHTML=ks.map(k=>`<path id="c-${k}" d="${curva(.115,true,-mx,mx)}"/>`).join('');
   const t=$$('text',sv),tp=$$('textPath',sv),cp=t.map(e=>e.getComputedTextLength()),tot=$('defs path',sv).getTotalLength(),g=Math.min((tot-cp.reduce((a,b)=>a+b,0)-20)/(nk-1),S.s*.42);let x=(tot-cp.reduce((a,b)=>a+b,0)-g*(nk-1))/2;tp.forEach((e,i)=>{e.setAttribute('startOffset',x);x+=cp[i]+g})}
  else{const f=Math.min(w*.178,innerHeight*.086),x0=-(w/2-14)/S.s,u=f/S.s;sv.style.setProperty('--f',f+'px');$('defs',sv).innerHTML=ks.map((k,i)=>`<path id="c-${k}" d="${curva(.12+u*(.76+i*.84),false,x0,-x0*1.15)}"/>`).join('');$$('textPath',sv).forEach((e,i)=>e.setAttribute('startOffset',[0,.10,.05][i]*w))}
  const o=$('.in .oi').style,q=S.s*.62;o.left=S.cx-q+'px';o.top=S.cy-S.s*.5+'px';o.width=2*q+'px';o.height=S.s*.95+'px';Olho.mexeu=()=>this.fios();this.fios();Olho.quieta($$('.pal,.cont button',$('.in')))},
 fios(){const e=$('.in .fios');if(!e)return;const L=largo(),st={...Olho.alvo,hu:Olho.E.hu,hl:Olho.E.hl},B=(x,k,c=true)=>Olho.borda(x,k,c,st),u=st.s/300;let f='';
  for(let i=0;i<27;i++){const x=-1.7+i*.131,v=((i*37)%10)/10;f+=L?fio(B(x,-.015),B(x+x*.09,.045+.05*v),(6+2*v)*u,'',.16*Math.sign(x||1)):fio(B(x,-.015),B(x+x*.14,.13+.10*v),(7+3*v)*u,'',.16*Math.sign(x||1))}
  for(let i=0;i<30;i++){const x=-1.5+i*.103;f+=fio(B(x,-.005,false),B(x*1.03,.07+.03*((i*7)%4)/3,false),3.4*u,'',.12*Math.sign(x||1))}e.innerHTML=f},
 olha(e){if(Olho.calmo||Olho.lento)return;const S=Olho.alvo,x=(e.clientX-S.cx)/innerWidth,y=(e.clientY-S.cy)/innerHeight;Olho.vai({gx:Math.max(-.34,Math.min(.34,x*.8)),gy:Math.max(-.13,Math.min(.13,-y*.35))})},
 aponta(e){const p=e.target.closest?.('.pal'),f=p&&{campanhas:['redonda',0],compendio:['Evocação',1],ficha:['bode',0]}[p.dataset.ir];if(!f)return;Olho.pupila(f[0]);Olho.vai({ps:p.dataset.ir=='compendio'?1.05:1,hu:largo()?.70:.56});Olho.materia(f[1],4)},
 desaponta(e){if(!e.target.closest?.('.pal'))return;Olho.pupila('fenda');Olho.materia(0);Olho.vai({ps:1,hu:largo()?.60:.52})},
 clique(e){const l=e.target.closest('[data-luta]');if(l){const c=l.dataset.luta;C.S.tab='campanhas';C.S.camp=c;C.S.cv='comb';C.draw();return}
  const i=e.target.closest('[data-ir]');if(i){e.preventDefault();C.vaiT(i.dataset.ir);return}
  if(e.target.closest('#nv-iris')){Olho.vai({hu:-.06});C.iris()}}
};
