/* Cartão do personagem: uma carta com o olho dele em pé. A arte fica dentro da fenda; sem arte, a íris inteira.
   Quem abre, grava e troca a imagem é o dlgCartao() do site. Aqui o conteúdo da janela só ganha outro desenho,
   com os mesmos botões (data-img, data-cor, data-mold, #c-tit). Os contornos usam os mesmos valores salvos das molduras antigas. */
import{C,$,$$,Olho,esc,olhoF}from'../base.js';

const CX=220,CY=242,A=134,B=198;
const CONTORNO={'':'Cílios',ouro:'Raios',sombra:'Espinhos',arcana:'Órbitas',sangue:'Veias'};
const mis=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const n1=v=>v.toFixed(1);
/* a fenda: ponto e direção para fora em cada ângulo do contorno */
const pt=(t,k=1)=>{const y=Math.sin(t),x=Math.sign(Math.cos(t))*(1-Math.abs(y)**2.1)**.86;return[CX+x*A*k,CY+y*B*(1+(k-1)*.82)]};
const fora=t=>{const[a,b]=pt(t-.02),[c,d]=pt(t+.02),dx=c-a,dy=d-b,l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]};
const fenda=(k=1)=>'M'+Array.from({length:96},(_,i)=>pt(i/96*6.2832,k).map(n1).join(' ')).join('L')+'Z';
/* pontos espaçados por igual no contorno, longe das duas pontas, onde a direção vira de uma vez */
const volta=n=>{const p=Array.from({length:721},(_,i)=>{const t=i/720*6.2832;return[t,...pt(t)]});let s=0;const d=p.map((q,i)=>i?s+=Math.hypot(q[1]-p[i-1][1],q[2]-p[i-1][2]):0),o=[];let j=0;for(let i=0;i<n;i++){const m=(i+.5)/n*s;while(d[j]<m)j++;o.push(p[j][0])}return o};
const acaso=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
const espeto=(t,w,h,torce=0,recuo=-3)=>{const[x,y]=pt(t),[a,b]=fora(t),bx=x+a*recuo,by=y+b*recuo,px=x+a*h-b*torce,py=y+b*h+a*torce,mx=x+a*h*.5-b*torce*.18,my=y+b*h*.5+a*torce*.18;return`M${n1(bx-b*w)} ${n1(by+a*w)}Q${n1(mx-b*w*.55)} ${n1(my+a*w*.55)} ${n1(px)} ${n1(py)}Q${n1(mx+b*w*.55)} ${n1(my-a*w*.55)} ${n1(bx+b*w)} ${n1(by-a*w)}Z`};

/* cada contorno é um jeito de o olho se fechar em volta da arte */
const DESENHO={
 '':(c,e,l,tinta)=>`<path d="${volta(74).map((t,i)=>espeto(t,3.4,26+19*acaso(i),(Math.cos(t)>0?1:-1)*7)).join('')}" fill="${tinta}"/>`,
 ouro:(c,e,l)=>`<path d="${volta(150).map((t,i)=>espeto(t,2.1,i%5?i%2?13:20:35)).join('')}" fill="${c}"/><path d="${volta(30).map(t=>espeto(t+.02,1,30,0,4)).join('')}" fill="${l}"/>`,
 sombra:(c,e,l,tinta)=>`<path d="${volta(26).map((t,i)=>espeto(t,9.5,i%2?46:25,(Math.cos(t)>0?1:-1)*(i%2?9:3))).join('')}" fill="${tinta}"/><path d="${volta(26).map((t,i)=>i%2?espeto(t,2,38,(Math.cos(t)>0?1:-1)*8,6):'').join('')}" fill="${c}"/>`,
 arcana:(c,e,l,tinta,pup)=>`<g fill="none" stroke="${c}"><path d="${fenda(1.09)}" stroke-width="2.6"/><path d="${fenda(1.2)}" stroke-width="1.5" stroke-dasharray="1 7" stroke-linecap="round"/><path d="${fenda(1.28)}" stroke-width="3.6" stroke-dasharray="70 16 8 16"/></g>`+volta(6).map(t=>{const[x,y]=pt(t,1.19);return`<g transform="translate(${n1(x)} ${n1(y)})"><circle r="11.5" fill="${tinta}"/><circle r="9.6" fill="${c}"/><path d="${Olho.caminhoPup(pup,11)}" fill="${tinta}"/></g>`}).join(''),
 sangue:()=>{const o=[];volta(17).forEach((t,i)=>{const[x,y]=pt(t),[a,b]=fora(t),s=acaso(i)>.5?1:-1,h=28+24*acaso(i+9),f=(d,z)=>[n1(x+a*d-b*z),n1(y+b*d+a*z)].join(' ');o.push(`<path d="M${f(-4,0)}C${f(h*.3,s*7)} ${f(h*.55,-s*7)} ${f(h,s*5)}" stroke-width="${n1(3.4+acaso(i+3)*2)}"/><path d="M${f(h*.45,0)}Q${f(h*.62,-s*12)} ${f(h*.98,-s*19)}M${f(h*.7,-s*1)}Q${f(h*.95,s*9)} ${f(h*1.12,s*17)}" stroke-width="1.7"/>`)});return`<g fill="none" stroke="#e2375c" stroke-linecap="round">${o.join('')}<path d="${fenda(1.012)}" stroke-width="7"/></g>`}
};
const pele=h=>h&&h!='#3b1a40'?[mis(h,'#19061f',.52),mis(h,'#19061f',.18),mis(h,'#19061f',.78)]:['#38124a','#6c3285','#220831'];
const iris=(p,r)=>{const[c,e,l]=p.iris;let a='',b='';for(let i=0;i<150;i++){const t=i/150*6.2832,z=acaso(i),q=(k)=>`${n1(CX+Math.cos(t)*k)} ${n1(CY+Math.sin(t)*k)}`,s=`M${q(66+z*26)}L${q(r)}`;i%3?a+=s:b+=`M${q(60+z*18)}L${q(118+z*38)}`}
 return`<circle cx="${CX}" cy="${CY}" r="${r}" fill="${c}"/><path d="${a}" stroke="${e}" stroke-width="2.6"/><path d="${b}" stroke="${l}" stroke-width="1.8"/><path d="${Olho.caminhoPup(p.pup,112)}" transform="translate(${CX} ${CY})" fill="#19061f"/><circle cx="${CX-46}" cy="${CY-62}" r="13" fill="#fff"/>`};

/* o nome cabe em uma linha ou quebra perto do meio */
const linhas=(n)=>{if(n.length<=15||!n.includes(' '))return[n];const w=n.split(' ');let m=[n],d=99;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),x=Math.max(a.length,b.length);if(x<d){d=x;m=[a,b]}}return m};

function carta(d){const{f,p,cor,mold,img}=d,[bs,lz,sb]=pele(cor),[c,e,l]=p.iris,T='#19061f';
 const sulcos=Array.from({length:15},(_,i)=>`<path d="${fenda(1.42+i*.135+i*i*.004)}" stroke-width="${n1(3.4-Math.abs(i-4)*.2+acaso(i)*.8)}" stroke-dasharray="${Math.round(150+acaso(i+2)*260)} ${Math.round(5+acaso(i+5)*9)}" stroke-dashoffset="${Math.round(acaso(i+7)*300)}"/>`).join('');
 const canto=([r,v],i)=>{const x=i%2?416:24,y=i<2?66:426;return`<g text-anchor="${i%2?'end':'start'}"><text class="nu" x="${x}" y="${y}">${esc(v)}</text><text class="ro" x="${x}" y="${y+21}">${esc(r)}</text></g>`};
 const ln=linhas(d.nome),mx=Math.max(...ln.map(s=>s.length)),fs=Math.min(ln.length>1?44:62,760/Math.max(1,mx)),y0=ln.length>1?484:506;
 const RO={'PV máximos':'PV','Deslocamento':'Desloc.'};
 return`<svg class="carta-o" viewBox="0 0 440 664" aria-hidden="true"><defs><clipPath id="cf-c"><path d="M0 10 10 0H430L440 10V654L430 664H10L0 654Z"/></clipPath><clipPath id="cf-f"><path d="${fenda()}"/></clipPath><linearGradient id="cf-s" x1="0" x2="0" y1="0" y2="1"><stop offset=".62" stop-color="${T}" stop-opacity="0"/><stop offset=".95" stop-color="${T}"/></linearGradient><linearGradient id="cf-p" x1="0" x2="0" y1="0" y2="1"><stop offset=".64" stop-color="${sb}" stop-opacity="0"/><stop offset=".8" stop-color="${sb}"/></linearGradient></defs><g clip-path="url(#cf-c)">
 <path fill="${bs}" d="M0 0h440v664H0z"/><g fill="none" stroke="${lz}" opacity=".62">${sulcos}</g><path fill="url(#cf-p)" d="M0 0h440v664H0z"/>
 <g class="aberto"><path d="${fenda(1.34)}" fill="${bs}"/><g class="cont">${(DESENHO[mold]||DESENHO[''])(c,e,l,T,p.pup)}</g><path d="${fenda(1.03)}" fill="${T}"/>
 <g clip-path="url(#cf-f)">${img?`<image href="${img}" x="${CX-A-24}" y="${CY-B+6}" width="${2*A+48}" height="${(2*A+48)*4/3}" preserveAspectRatio="xMidYMin slice"/><path fill="url(#cf-s)" d="M${CX-A} ${CY-B}h${2*A}v${2*B}h${-2*A}z"/>`:iris(p,230)}</g><path d="${fenda()}" fill="none" stroke="${mold=='sangue'?'#e2375c':c}" stroke-width="2.4"/></g>
 ${d.nums.slice(0,4).map(([r,v],i)=>canto([RO[r]||r,v],i)).join('')}
 <g text-anchor="middle"><text class="no" x="220" y="${y0}" style="font-size:${n1(fs)}px;stroke:${sb}">${ln.map((s,i)=>`<tspan x="220" dy="${i?fs*.86:0}">${esc(s)}</tspan>`).join('')}</text><text class="ti" id="cf-ti" x="220" y="552" style="fill:${l};font-size:${n1(Math.min(24,840/Math.max(1,d.tit.length)))}px">${esc(d.tit)}</text><text class="ro" x="220" y="${d.tit?576:556}" id="cf-cl" style="font-size:${n1(Math.min(19,840/Math.max(1,d.cls.length)))}px">${esc(d.cls)}</text>
 ${d.at.map(([n,v,m],i)=>`<g transform="translate(${54+i*66.4} 0)"><text class="mo" y="619">${esc(m)}</text><text class="ro" y="642">${esc(n)} ${esc(v)}</text></g>`).join('')}</g></g></svg>`}

const mini=(k,p)=>`<svg viewBox="20 0 400 484" aria-hidden="true">${DESENHO[k](p.iris[0],p.iris[1],p.iris[2],'#f3e6f1',p.pup)}<path d="${fenda()}" fill="${k=='sangue'?'#e2375c':p.iris[0]}"/><path d="${fenda(.9)}" fill="#19061f"/></svg>`;

let antes='',aberto=false,foco='';
function veste(dg){const o=$('.cartao',dg);if(!o){aberto=false;return}if(o.dataset.nv)return;const f=C.F();if(!f)return;
 const p=olhoF(f),tx=(s,e=o)=>$(s,e)?.textContent.trim()||'',cor=(o.style.getPropertyValue('--pc')||'').trim(),mold=['ouro','sombra','arcana','sangue'].find(m=>o.classList.contains('m-'+m))||'';
 const d={f,p,cor,mold,img:$('img.fog',o)?.getAttribute('src')||'',nome:tx('h3'),tit:tx('.ctit'),cls:[...$$('p',o)].find(e=>!e.className)?.textContent||'',nums:$$('.cdl>div',o).map(e=>[tx('dt',e),tx('dd',e)]),at:$$('.cat>span',o).map(e=>{const s=$$('small',e);return[s[0].textContent,tx('b',e),s[1].textContent]})};
 const novo=!aberto,troca=!novo&&antes!=mold;aberto=true;antes=mold;o.dataset.nv=1;p.iris.forEach((c,i)=>dg.style.setProperty(['--iris','--iris-e','--iris-l'][i],c));
 const txt=document.createElement('div');txt.className='so-leitor';txt.append(...o.childNodes);
 o.className='cartao carta2'+(novo?' chega':troca?' troca':'');o.innerHTML=carta(d);o.append(txt);
 /* controles: os do site, arrumados ao lado da carta */
 const cp=o.parentElement,rest=[...o.parentElement.children].filter(e=>e!=o),box=document.createElement('div');box.className='cfg';
 const cores=$('.cores',cp),mol=$('[aria-labelledby=c-ml]',cp),tit=$('#c-tit',cp),pega=e=>{e?.remove();return e};
 if(cores){const h=(t,id)=>{const e=document.createElement('h3');e.textContent=t;if(id)e.id=id;return e};
  const tl=tit.closest('label'),ajuda=[...$$('p.cnt',cp)].find(e=>/cortada em retrato/.test(e.textContent)),bar=$('[data-img=trocar]',cp)?.closest('.bar'),er=$('.er',cp),nc=$('[aria-pressed=true]',cores)?.getAttribute('aria-label')||'';
  for(const e of[...rest])if(cp.contains(e))e.remove();
  $$('.cor',cores).forEach(b=>{const n=b.getAttribute('aria-label')=='Padrão'?'Roxo da casa':b.getAttribute('aria-label'),[bs,lz]=pele(b.style.getPropertyValue('--pc').trim());b.setAttribute('aria-label',n);b.title=n;b.innerHTML=`<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M1 20Q30-14 59 20Q30 54 1 20Z" fill="${bs}" stroke="${mis(b.style.getPropertyValue('--pc').trim(),'#f3e6f1',.38)}" stroke-width="1.6"/><path d="M7 20Q30-4 53 20M13 21Q30 5 47 21M19 23Q30 14 41 23" fill="none" stroke="${lz}" stroke-width="3" stroke-linecap="round"/></svg>`});
  $$('[data-mold]',mol).forEach(b=>{const k=b.dataset.mold;b.className='ctn';b.innerHTML=mini(k,p)+`<span>${CONTORNO[k]}</span>`});mol.className='ctns';
  box.append(...[er,h('Arte'),bar,ajuda,h('Título ou apelido'),tl,h('Pele da carta','c-cl'),cores,h('Contorno','c-ml'),mol].filter(Boolean));
  tl.firstChild.nodeType==3&&tl.firstChild.remove();tit.setAttribute('aria-label','Título ou apelido');
  const ol=document.createElement('p');ol.className='cnt olh';ol.innerHTML='A cor e a pupila vêm do olho do personagem. <button class="lk" data-nvolho>Mudar o olho</button>';box.append(ol);o.after(box);
  tit.addEventListener('input',()=>{const a=$('#cf-ti'),b=$('#cf-cl'),v=tit.value.trim();a.textContent=v;a.style.fontSize=Math.min(24,840/Math.max(1,v.length))+'px';b.setAttribute('y',tit.value.trim()?576:556)});
  /* ao sair do campo o site refaz a janela no meio do clique, e o botão tocado some. A carta já mudou ao digitar: não precisa */
  tit.addEventListener('change',e=>e.stopPropagation());
  if(foco){$(foco,box)?.focus({preventScroll:true});foco=''}}}
export function ligaCartao(){const dg=$('#dlg');if(!dg)return;
 new MutationObserver(()=>veste(dg)).observe(dg,{childList:true,subtree:true});
 dg.addEventListener('close',()=>{aberto=false;foco='';for(const k of['--iris','--iris-e','--iris-l'])dg.style.removeProperty(k)});
 /* o site refaz a janela a cada escolha: o foco volta para o botão tocado */
 dg.addEventListener('click',e=>{const b=e.target.closest('[data-cor],[data-mold]');if(b)foco=b.dataset.cor!==undefined?`[data-cor="${b.dataset.cor}"]`:`[data-mold="${b.dataset.mold}"]`;
  if(e.target.closest('[data-nvolho]')){dg.close();const o=$('.fc [data-olhar]');o?.click()}},true)}
