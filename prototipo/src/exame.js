/* ================= PAINEL: exame de vista =================
   Só o dono do site vê. Cada ficha é um olho na consulta: o que está fora da regra irrita, e cada alerta é uma veia que desce até o texto.
   Alertas e mudanças são de exemplo; no site eles saem da conferência que a central já faz sozinha. */
let DONO=true;
const EXAME={
 brann:{q:'Caio',al:[['Gastou pontos demais','A compra de pontos soma 29. O limite é 27.'],['Espada Grande com +1','O bônus foi posto à mão. O item não veio do mestre.'],['Item escrito à mão','“Amuleto do avô, +1 na CA”. Não existe no livro.']],info:['Falta escolher uma maestria de arma.'],mud:[['hoje, 14h20','Item adicionado','','Amuleto do avô',1],['hoje, 14h18','Força, valor base','15','17',1],['ontem, 22h05','Item adicionado','','Corda, 15 m']]},
 tonho:{q:'Rafa',al:[['Vida alta demais','Os dados somam 44. Em 4 dados de d10, o máximo é 40.']],info:['Atributos jogados nos dados. Confira com o que saiu na mesa.'],mud:[['ontem, 21h40','Nível','4','5',1],['ontem, 21h40','Vida, soma dos dados','31','44',1]]},
 nara:{q:'Lia',al:[],info:['Tem um item que veio do mestre.'],mud:[['27/12, 20h12','Magia adicionada','','Desintegrar'],['27/12, 20h10','Magia tirada','Voo','']]},
 tessa:{q:'Bento',al:[],info:[],mud:[['20/12, 19h30','Nível','10','11',1]],ok:1},
 jurema:{q:'eu',al:[],info:[],mud:[['20/12, 18h02','Começou o registro','','Clériga de nível 5']],ok:1}
};
const CONF=['Atributos','Vida','Magias','Itens','Nível'],FORA={brann:['Atributos','Itens'],tonho:['Vida']};
const X={aba:'fichas',s:null,mestres:{Duda:1,Nina:0,Lia:0,Caio:0,Bento:0},marcas:0};
const Painel={
 ord(){return Object.keys(EXAME).sort((a,b)=>EXAME[b].al.length-EXAME[a].al.length||!!EXAME[a].ok-!!EXAME[b].ok)},
 entra(){X.s||=this.ord()[0]},
 get d(){return EXAME[X.s]},
 nq:k=>EXAME[k].q=='eu'?'você':EXAME[k].q,
 cena(w,h){const L=largo(),p=GENTE[X.s],n=X.aba=='fichas'?this.d.al.length:0,[a,b,c]=p.iris,o=L?{cx:300+(w-300)*.5,cy:h*.285,s:Math.min((w-300)*.262,h*.40)}:{cx:w*.5,cy:176,s:w*.29};
  Olho.pele(0);Olho.materia(0);Olho.cores({...PELE0,cIris:a,cIrisEsc:b,cIrisLuz:c});Olho.pupila(p.pup);Olho.camera({...o,tilt:.02,w:1.95,r:.6});Olho.vai({hu:X.aba=='fichas'?(n?.60:.52):-.42,hl:.44,vinco:.4,ps:n?.8:1,sangue:n?1.25+Math.min(3,n)*.22:0,gx:0,gy:0,calmo:.15,brilho:1,breu:1});this.o=o;this.veias()},
 html(){return`<section class="t px" aria-label="Painel"><nav class="ab" aria-label="Partes do painel"></nav><div class="fi"></div><svg class="vv" aria-hidden="true"></svg><div class="cx"></div></section>`},
 liga(){this.pinta()},
 sai(){Olho.vai({breu:0,sangue:0});Olho.cores(PELE0)},
 pinta(){const s=$('.px');if(!s)return;s.dataset.aba=X.aba;$('.ab',s).innerHTML=[['fichas','Fichas'],['mud','Mudanças'],['ac','Acessos']].map(([k,n])=>`<button data-pa="${k}" aria-pressed="${X.aba==k}">${n}</button>`).join('');
  const ks=this.ord(),ruins=ks.filter(k=>EXAME[k].al.length);$('.fi',s).innerHTML=X.aba=='fichas'?`<p class="tt">${ruins.length?`${ruins.length} de ${ks.length} fichas com algo errado`:'Todas as fichas estão certas'}</p><ul>${ks.map(k=>{const E=EXAME[k],n=E.al.length;return`<li><button data-x="${k}" aria-pressed="${X.s==k}">${olhinho(GENTE[k],{a:1,sg:n})}<b class="disp">${GENTE[k].c}</b><small>${this.nq(k)}${E.ok||n?'':', mudou'}</small><em class="${n?'ru':''}">${n?nn(n,'alerta','alertas'):'certa'}</em></button></li>`}).join('')}</ul>`:'';
  $('.cx',s).innerHTML=this['ht_'+X.aba]();$('.cx',s).scrollTop=0;this.veias();Olho.quieta($$('#topo nav button,#topo .marca,#topo .lupa'))},
 ht_fichas(){const k=X.s,p=GENTE[k],E=this.d,bom=CONF.filter(c=>!(FORA[k]||[]).includes(c)||!E.al.length);return`<h1 class="disp">${p.n}</h1><p class="de2">${this.nq(k)[0].toUpperCase()+this.nq(k).slice(1)}. ${p.clt} de nível ${p.nv}, ${p.pv} de ${p.max} PV.</p>
  ${E.al.length?`<ol class="al">${E.al.map(([t,x])=>`<li><h2 class="disp">${t}</h2><p>${x}</p></li>`).join('')}</ol>`:'<p class="lim disp">Nada fora das regras.</p>'}
  <p class="bom"><b>Certo:</b> ${bom.join(', ').toLowerCase()}.</p>${E.info.length?`<p class="bom"><b>Para saber:</b> ${E.info.join(' ')}</p>`:''}
  <h3 class="disp">${E.ok?'O que já mudou':'Mudou desde a última conferência'}</h3>${this.muds(E.mud)}
  <p class="ops"><button class="amendoa" data-ver2="${k}">Abrir a ficha</button>${E.ok?'<span>Conferida.</span>':'<button class="lk" data-conf>Marcar como conferida</button>'}</p>`},
 muds:(l,nome)=>`<ul class="mu">${l.map(([q,c,a,b,r,k])=>`<li class="${r?'ru':''}"><time>${q}</time><p>${nome?`<strong>${GENTE[k].c}</strong> `:''}${c}: ${a?`<s>${a}</s> `:''}${a&&b?'→ ':''}<b>${b||''}</b></p></li>`).join('')}</ul>`,
 ht_mud(){const l=['brann','tonho','nara','tessa','jurema'].flatMap(k=>EXAME[k].mud.map(m=>[m[0],m[1],m[2],m[3],m[4],k]));const o=t=>t.startsWith('hoje')?0:t.startsWith('ontem')?1:2+(31-parseInt(t));l.sort((a,b)=>o(a[0])-o(b[0])||b[0].localeCompare(a[0]));return`<h1 class="disp">Últimas mudanças</h1><p class="de2">Tudo que alguém mexeu na construção da ficha. Em vermelho, o que costuma dar problema.</p>${this.muds(l,1)}`},
 ht_ac(){return`<h1 class="disp">Quem vê o quê</h1><h3 class="disp">Livro dos monstros</h3><p class="de2">Só quem estiver marcado abre o livro nas campanhas.</p><ul class="ck">${Object.keys(X.mestres).map(m=>`<li><button role="switch" data-ms="${m}" aria-checked="${!!X.mestres[m]}">${lasca(X.mestres[m])}<b>${m}</b><small>${X.mestres[m]?'vê':'não vê'}</small></button></li>`).join('')}</ul><h3 class="disp">Conteúdo opcional</h3><ul class="ck"><li><button role="switch" data-mk aria-checked="${!!X.marcas}">${lasca(X.marcas)}<b>Marcas de Dragão</b><small>${X.marcas?'aparece para todo mundo':'escondido'}</small></button></li></ul><h3 class="disp">Testar</h3><p class="de2">O Painel só existe na sua conta. Veja como fica para os outros.</p><p class="ops"><button class="lk" data-jog>Ver o site como jogador</button></p>`},
 /* a veia sai da íris, atravessa o branco, passa pela pálpebra e desce até o alerta dela */
 veias(){const e=$('.px .vv');if(!e)return;const al=$$('.px .al li');if(!largo()||X.aba!='fichas'||!al.length){e.innerHTML='';return}const o=this.o;let s='';const T=al.length;al.forEach((li,i)=>{const b=$('h2',li).getBoundingClientRect(),x1=b.left-13,xm=b.left-24-(T-1-i)*9,y1=b.top+b.height*.52,x0=b.left+54-i*46,y0=o.cy-o.s*(.02+.05*(i%2)),P=[];
   for(let k=0;k<=30;k++){const t=k/30,y=y0+(y1-y0)*t,e=Math.min(1,t*(1.5+i*.5)),x=x0+(xm-x0)*e*e*(3-2*e)+Math.sin(t*(11+i*3)+i*2)*(8*(1-t)+1.5);P.push([x,y])}P.push([xm+(x1-xm)*.5,y1+3],[x1,y1]);
   const fita=(Q,w0,w1)=>{const L=[],R=[];Q.forEach(([x,y],j)=>{const n=Q[Math.min(Q.length-1,j+1)],q=Q[Math.max(0,j-1)],dx=n[0]-q[0],dy=n[1]-q[1],l=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*j/(Q.length-1);L.push([x-dy/l*w,y+dx/l*w]);R.unshift([x+dy/l*w,y-dx/l*w])});return'M'+[...L,...R].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'};
   s+=`<path d="${fita(P,1,3.6)}"/>`;for(const[j,d]of[[2,1],[4,-1],[6,1],[8,-1]]){const p=P[j];if(!p)continue;const q=[p];for(let z=1;z<6;z++)q.push([p[0]+d*z*11+Math.sin(z*2+j)*4,p[1]+z*4+Math.cos(z*2.4+j)*4]);s+=`<path d="${fita(q,1.7,.3)}"/>`}});e.innerHTML=s},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset,re=()=>{this.pinta();this.cena(innerWidth,innerHeight)};
  if(D.pa){X.aba=D.pa;re();$(`.px [data-pa=${D.pa}]`).focus({preventScroll:true})}else if(D.x){if(X.s!=D.x){X.s=D.x;re();if(!Olho.calmo)Olho.pisca(70);diz(`${GENTE[D.x].n}. ${nn(this.d.al.length,'alerta','alertas')}.`)}$(`.px [data-x=${D.x}]`).focus({preventScroll:true})}
  else if('conf' in D){this.d.ok=1;this.pinta();$('.px [data-ver2]').focus({preventScroll:true});diz('Conferida.')}else if(D.ver2){F.q=D.ver2;F.parte='frente';F.ver=EXAME[D.ver2].q=='eu'?'':EXAME[D.ver2].q;vai('ficha')}
  else if(D.ms){X.mestres[D.ms]=!X.mestres[D.ms];this.pinta();$(`.px [data-ms="${D.ms}"]`).focus()}else if('mk' in D){X.marcas=!X.marcas;this.pinta();$('.px [data-mk]').focus()}else if('jog' in D){DONO=false;vai('inicio')}},
 tecla(e){if(X.aba!='fichas'||!/^Arrow(Up|Down)$/.test(e.key))return;const l=this.ord(),n=l[(l.indexOf(X.s)+(e.key=='ArrowDown'?1:-1)+l.length)%l.length];$(`.px [data-x=${n}]`).click();return true}
};
