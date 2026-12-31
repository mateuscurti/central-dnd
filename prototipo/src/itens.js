/* ================= ITENS: o que o olho segura =================
   A lista é secreta, então ela é choro preso: cada item pende da pálpebra numa lágrima. Quanto mais raro, mais pesada.
   Mandar é soltar: a gota cai no olho de quem recebe e aparece na Mochila. */
const RARO=['Comum','Incomum','Raro','Muito raro','Lendário'],COR={verm:['#e2375c','#7d1233'],lar:['#f0843a','#8f3a12'],am:['#eeb73c','#8a5a12'],ver:['#8fbf3f','#3f6419'],mar:['#35b39a','#12574f'],azul:['#5b9fe0','#1f4a86'],roxo:['#a96be0','#4f2391'],cinza:['#9fa3b8','#4b4e66'],rosa:['#e87bb5','#8a2a63']};
const TPI={Arma:['espada','verm'],Armadura:['armadura','cinza'],Escudo:['escudo','azul'],Anel:['anel','am'],Poção:['pocao','lar'],Pergaminho:['carta','rosa'],Cajado:['cajado','mar'],Varinha:['varinha','roxo'],Roupa:['capa','roxo'],Outro:['bolsa','ver']};
const PISTA=[[/\b(faca|adaga|punhal)/,'faca','Arma'],[/\b(espada|sabre|lamina|machado|lanca|martelo|maca|arco)/,'espada','Arma'],[/\bescudo/,'escudo','Escudo'],[/\b(armadura|cota|couraca|peitoral|gibao)/,'armadura','Armadura'],[/\b(anel|alianca)/,'anel','Anel'],[/\b(pocao|elixir|frasco|oleo|veneno)/,'pocao','Poção'],[/\b(pergaminho|carta|livro|mapa|bilhete)/,'carta','Pergaminho'],[/\b(cajado|bastao|bordao)/,'cajado','Cajado'],[/\bvarinha/,'varinha','Varinha'],[/\b(capa|manto|capuz|tunica)/,'capa','Roupa'],[/\b(bota|sapato|sandalia)/,'botas','Roupa'],[/\b(lanterna|lampiao|tocha|vela)/,'lanterna','Outro'],[/\b(sino|sineta)/,'sino','Outro'],[/\bchave/,'chave','Outro'],[/\b(moeda|medalha|medalhao)/,'moeda','Outro'],[/\bolho/,'olho','Outro']];
const DOLIVRO=['Adaga','Bolsa Devoradora','Corda de Escalada','Escudo +1','Espada Longa +1','Poção de Cura','Poção de Invisibilidade','Varinha de Mísseis Mágicos'];
const ITENS=[
 {id:'vespera',n:'Espada de Véspera',tp:'Arma',r:2,des:'espada',c:COR.verm,f:'+1 no ataque e no dano',tx:'Na noite antes de uma luta que já foi marcada, ela zumbe baixinho. Quem dorme ao lado dela não pode ser surpreendido até o dia seguinte.'},
 {id:'mente',n:'Lanterna que Mente',tp:'Outro',r:1,des:'lanterna',c:COR.am,f:'Mostra 9 m de luz e uma coisa falsa',tx:'Com uma ação, escolha um objeto do tamanho de uma porta ou menor. Ele aparece onde a luz bate e some quando ela apaga. Investigação CD 13 desmente.'},
 {id:'palavra',n:'Anel da Palavra Engolida',tp:'Anel',r:3,sint:1,des:'anel',c:COR.mar,f:'Guarda uma magia de até 3º círculo',tx:'Lance a magia no anel e ela fica presa. Quem estiver com ele solta depois, com uma ação, sem gastar espaço. Enquanto está cheio, você gagueja.'},
 {id:'ferrugem',n:'Poção de Ferrugem',tp:'Poção',r:0,des:'pocao',c:COR.lar,f:'Estraga um metal que não seja mágico',tx:'Despeje em algo do tamanho de um cadeado. Em um minuto vira pó. Se beber, 2d4 de dano ácido e um gosto que não sai por três dias.'},
 {id:'capitao',n:'Olho de Vidro do Capitão',tp:'Outro',r:4,sint:1,des:'olho',c:COR.azul,f:'Vê no escuro, no nevoeiro e debaixo d’água',tx:'Visão verdadeira até 18 m, uma vez por dia, por um minuto. Só funciona no lugar de um olho seu. O antigo dono às vezes ainda olha por ele.'},
 {id:'sino',n:'Sino sem Badalo',tp:'Outro',r:2,des:'sino',c:COR.am,f:'Cala tudo num raio de 6 m',tx:'Balance com uma ação: por um minuto, nenhum som entra nem sai. Ninguém lança magia com componente Verbal lá dentro, nem você. Três usos por dia.'},
 {id:'fumaca',n:'Manto de Fumaça Fria',tp:'Roupa',r:2,sint:1,des:'capa',c:COR.roxo,f:'Quem ataca de longe tem Desvantagem',tx:'Só vale se você andou pelo menos 3 m no seu turno. Parado, é uma capa molhada.'},
 {id:'enchente',n:'Cajado da Enchente',tp:'Cajado',r:3,sint:1,des:'cajado',c:COR.mar,f:'+2 na CD das suas magias de água e gelo',tx:'Tem 7 cargas e recupera 1d6+1 ao amanhecer. Com 3 cargas, uma onda de 9 m: Força CD 16, 4d8 contundente e Caído.'},
 {id:'porta',n:'Chave de Porta Nenhuma',tp:'Outro',r:1,des:'chave',c:COR.cinza,f:'Tranca qualquer porta por uma hora',tx:'Não abre nada. Trancada assim, a porta só cede com Força CD 20. Vale também para baú, janela e boca de saco.'},
 {id:'cansado',n:'Escudo Cansado',tp:'Escudo',r:1,des:'escudo',c:COR.azul,f:'+1 na CA, além do escudo comum',tx:'Uma vez por descanso longo, ele segura um crítico: vira acerto normal. Depois disso, ele dorme, e o +1 some até o próximo descanso.'},
 {id:'donos',n:'Moeda de Dois Donos',tp:'Outro',r:1,des:'moeda',c:COR.am,f:'Sempre volta para o bolso de quem gastou',tx:'Leva até o amanhecer. Quem recebeu lembra do seu rosto.'},
 {id:'carta',n:'Carta que Ninguém Assinou',tp:'Pergaminho',r:0,des:'carta',c:COR.rosa,f:'Está endereçada a você',tx:'O lacre tem a forma de um olho fechado. Quem abrir encontra a própria letra, contando algo que ainda não aconteceu.'},
 {id:'fugiu',n:'Botas de Quem Fugiu',tp:'Roupa',r:1,des:'botas',c:COR.ver,f:'+3 m de deslocamento, só para longe',tx:'Conta quando você se afasta de um inimigo que consegue ver. Correndo assim, você não provoca Ataque de Oportunidade uma vez por luta.'}
];
const I={q:'',id:null,novo:null,volta:null,conf:0,pag:0,com:{},vim:null};
const Itens={
 html(){return`<section class="t im" aria-label="Itens"><h1 class="so-leitor">Itens do mestre</h1>
  <div class="pend"><ul></ul></div>
  <div class="base"><label class="campo"><span class="so-leitor">Procurar item</span><input id="iq" type="search" placeholder="Qual item?" autocomplete="off" spellcheck="false" value="${limpo(I.q)}"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q200 26 398 2"/></svg></label><p class="diz" role="status"></p><p class="ir3"></p></div>
  <div class="pego" hidden></div></section>`},
 liga(){const i=$('#iq');i.addEventListener('input',()=>{I.q=i.value;I.pag=0;this.lista(1)});if(!I.id&&!I.novo&&largo()&&matchMedia('(hover:hover)').matches)i.focus({preventScroll:true})},
 sai(){I.id=null;I.novo=null;I.volta=null;I.conf=0;this.ja=0;Olho.vai({breu:0,brilho:1});Olho.cores(PELE0)},
 get it(){return I.novo||ITENS.find(x=>x.id==I.id)},
 cena(w,h){this.w=w;this.h=h;const L=largo(),it=this.it,cr=it?it.c:['#e2375c','#7d1233'];Olho.materia(0);Olho.pele(0);Olho.pupila('redonda');Olho.cores({...PELE0,cIris:cr[0],cIrisEsc:cr[1],cIrisLuz:'#ffd9d2'});
  const s=L?w*(it?.262:.272):w*(it?.36:.31),cx=L&&it?w*.25:w*.5,cy=L?h*(it?.115:.155):it?64:86,fim=L?h*(it?.205:.345):it?112:158;
  Olho.camera({cx,cy,s,tilt:0,w:1.95,r:.6});Olho.vai({hu:it?.05:.12,hl:(fim-cy)/s,ps:.9,gx:it&&!L?-.1:0,gy:-.12,calmo:.1,vinco:.3,sangue:it?0:.25,brilho:1,breu:1});Olho.quieta($$('#topo nav button,#topo .marca,#topo .lupa'));this.pinta()},
 pinta(){const on=!!this.it,e=$('.im .pego');$('.im').classList.toggle('um',on);$('.im .pend').inert=on;$('.im .base').inert=on;e.hidden=!on;if(on)this.perto(e);else{e.innerHTML='';this.lista()}},
 /* ---- todos pendurados ---- */
 lid(px){const a=Olho.alvo;return Olho.borda((px-a.cx)/a.s,0,false)[1]},
 acha(){const f=semAc(I.q.trim()),com=x=>(I.com[x.id]||[]).length?1:0;return ITENS.filter(x=>!f||semAc(x.n).split(' ').some(p=>p.startsWith(f))||semAc(x.n).includes(f)||semAc(x.tp).startsWith(f)).sort((a,b)=>com(a)-com(b))},
 cabe(){return!largo()?999:this.w<1200?10:this.w>=1700?14:12},
 lista(busca){const{w,h}=this,L=largo(),l=this.acha(),n=this.cabe(),pg=Math.ceil(l.length/n)||1;I.pag=I.pag%pg;const v=l.slice(I.pag*n,I.pag*n+n),u=Math.min(w/1440,h/900),e=$('.im .pend ul'),seco=busca||Olho.calmo||this.ja;this.v=v;
  const passo=Math.min((w*.94-(w<1200?130:h<761?150:w<1700?170:220))/Math.max(1,v.length-1),w*.125),x0=w/2-passo*(v.length-1)/2;
  /* as de baixo descem até a barriga passar do nome das vizinhas */
  const G=v.map((x,i)=>({R:L?[40,46,54,62,72][x.r]*u:[42,46,51,57,63][x.r],px:x0+passo*i,ly:L?this.lid(x0+passo*i):0,F:L?(i%2?236:36)*u+(i*7%5)*5*u:30})),nm=(w>=1700?72:w<1280||h<=760?54:60);if(L)G.forEach((g,i)=>{if(i%2)for(const z of[G[i-1],G[i+1]])if(z)g.F=Math.max(g.F,z.ly+z.F+z.R*2.5+nm-g.ly-g.R*.5)});
  e.innerHTML=v.map((x,i)=>{const{R,px,ly,F}=G[i],com=I.com[x.id]||[];
   return`<li class="${com.length?'foi':''}" style="${L?`left:${px.toFixed(1)}px;top:${(ly-5).toFixed(1)}px;`:''}--at:${seco?0:120+(i*5%v.length)*38+x.r*40}ms"><button data-i="${x.id}">${gota(x,R,F,!L&&i>1)}<b>${x.n}</b>${com.length?`<small>com ${com.map(k=>GENTE[k].c).join(' e ')}</small>`:''}</button></li>`}).join('');
  e.classList.toggle('cai',!seco);this.ja=1;if(!L)$('.im .pend').style.top=this.lid(w*.25)-3+'px';
  $('.im .diz').textContent=v.length?'':'Nenhum item com esse nome.';if(I.q)diz(v.length?`${l.length} ite${l.length>1?'ns':'m'}.`:'Nenhum item com esse nome.');
  $('.im .ir3').innerHTML=`${pg>1?`<button class="lk" data-pag>${I.pag==pg-1?'Voltar ao começo':`Mais ${Math.min(n,l.length-(I.pag+1)*n)}`}</button>`:''}<button class="lk" data-novo>Escrever um item</button><button class="lk" data-tela="mestre">Voltar ao painel</button>`},
 /* ---- um só ---- */
 grande(solta){const{w,h}=this,L=largo(),it=this.it,x=L?w*.25:w*.27,R=L?Math.min(h*.19,w*.115)*(.86+.035*it.r):I.novo?52:Math.min(w*.2,82);return{x,y:this.lid(x)-5,s:gota(it,R,L?h*.075:14,solta)}},
 perto(e){const it=this.it,g=this.grande(),N=I.novo,nm=it.n.length>22?.7:it.n.length>14?.84:1,com=I.com[it.id]||[];e.style.setProperty('--ac',it.c[0]);
  e.innerHTML=`<div class="lag" style="left:${g.x.toFixed(1)}px;top:${g.y.toFixed(1)}px">${g.s}</div>${N?this.htNovo(N):`<div class="col"><article class="diz2" tabindex="-1"><h2 class="disp" style="--nm:${nm}">${it.n}</h2><p class="tp">${it.tp=='Outro'?'':it.tp+'. '}${RARO[it.r]}${it.sint?'. Pede sintonia':''}</p></article><div class="txt"><p class="ef">${it.f}</p>${it.tx?`<p>${it.tx}</p>`:''}<p class="bts"><button class="lk" data-muda>Mudar</button><button class="lk" data-apaga>${I.conf?'Apagar mesmo':'Apagar'}</button></p></div></div>
   <div class="para"><h3>Mandar para</h3><ul>${['nara','brann','tessa'].map(k=>{const p=GENTE[k],tem=com.includes(k),s=p.bolsa.filter(b=>/^Sintoniz/.test(b[2])).length;return`<li><button data-k="${k}" class="${tem?'tem':''}" aria-label="Mandar para ${p.c}">${olhinho(p,{a:tem?1:.55})}<b>${p.c}</b><small>${tem?'está na mochila':it.sint?`${s} de 3 sintonias`:''}</small></button></li>`}).join('')}</ul></div>`}
   <p class="sair">${I.volta&&!N?'<button class="lk" data-desfaz>Desfazer</button>':''}<button class="lk" data-fora>Voltar</button></p>`;if(N)this.ligaNovo()},
 abre(id,de){const r=de?.getBoundingClientRect();I.id=id;I.conf=0;this.cena(innerWidth,innerHeight);if(!I.novo){$('.im .diz2').focus({preventScroll:true});diz(`${this.it.n}. ${this.it.f}.`)}if(r)this.cresce(r)},
 /* a gota escolhida incha até o tamanho grande: é a mesma gota */
 cresce(r){if(Olho.calmo)return;const s=$('.im .lag svg'),b=s.getBoundingClientRect(),k=r.width/b.width;s.animate([{transformOrigin:'50% 100%',transform:`translate(${r.x+r.width/2-b.x-b.width/2}px,${r.bottom-b.bottom}px) scale(${k})`},{transformOrigin:'50% 100%',transform:'none'}],{duration:460,easing:'cubic-bezier(.2,1.15,.35,1)'})},
 fecha(){I.vim=I.id;I.id=null;I.novo=null;I.volta=null;I.conf=0;this.cena(innerWidth,innerHeight);$(`.im [data-i="${I.vim}"]`)?.focus({preventScroll:true})},
 passa(s){const l=this.acha(),i=l.findIndex(x=>x.id==I.id);I.volta=null;this.abre(l[(i+s+l.length)%l.length].id)},
 /* ---- soltar ---- */
 manda(k){const it=this.it,p=GENTE[k],cp=structuredClone(p.bolsa),cc=structuredClone(I.com),lg=[...MZ.log],b=p.bolsa.find(x=>x[1]==it.n),svg=$('.im .lag svg'),de=svg.getBoundingClientRect(),cl=document.createRange().createContextualFragment(this.grande(1).s).firstChild;
  if(b)b[3]++;else p.bolsa.push(['Na mochila',it.n,`${it.sint?'Pede sintonia. ':''}${it.f}. ${it.tx||''}`.trim(),1,1]);if(!(I.com[it.id]||=[]).includes(k))I.com[it.id].push(k);Mestre.nota(`${p.c} recebeu ${it.n}.`);
  I.volta=()=>{p.bolsa.splice(0,p.bolsa.length,...cp);I.com=cc;MZ.log=lg;I.volta=null;this.pinta();diz('Desfeito.')};
  this.pinta();const alvo=$(`.im [data-k="${k}"]`);alvo.focus({preventScroll:true});if(!Olho.calmo)this.cai(cl,de,alvo)},
 cai(cl,de,al){const o=$('.olhinho',al),r=o.getBoundingClientRect(),c=document.createElement('div');c.className='caindo';c.style.cssText=`left:${de.x}px;top:${de.y}px;width:${de.width}px`;c.append(cl);$('.im').append(c);const dx=r.x+r.width/2-de.x-de.width/2,dy=r.y+r.height*.45-de.bottom,k=.16,T=430;
  c.animate([{transform:'none'},{transform:`translateX(${dx}px)`}],{duration:T,easing:'cubic-bezier(.3,.1,.6,1)',fill:'forwards'});
  cl.style.transformOrigin='50% 100%';cl.animate([{transform:'none'},{transform:'translateY(-10px) scale(.93,1.03)',offset:.16,easing:'cubic-bezier(.55,0,.95,.5)'},{transform:`translateY(${dy}px) scale(${k})`}],{duration:T,easing:'ease-out',fill:'forwards'}).onfinish=()=>{c.remove();if(!o.isConnected)return;
   o.animate([{transform:'none'},{transform:'scaleY(.12)',offset:.18},{transform:'scale(1.06,1.3)',offset:.5},{transform:'none'}],{duration:420,easing:'ease-out'});const a=document.createElement('i');a.className='anel';al.append(a);a.animate([{transform:'scale(.3)',opacity:1},{opacity:.9,offset:.35},{transform:'scale(1.5)',opacity:0}],{duration:600,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>a.remove()};
  /* outra gota nasce no lugar: o item continua seu */
  $('.im .lag svg').animate([{transform:'scale(.05,.02)',transformOrigin:'50% 0'},{transform:'scale(.2,.3)',transformOrigin:'50% 0',offset:.45},{transform:'none',transformOrigin:'50% 0'}],{duration:760,delay:250,fill:'backwards',easing:'cubic-bezier(.3,1.2,.4,1)'});Olho.pisca(80)},
 /* ---- escrever ou mudar: a gota ganha forma pelo nome ---- */
 novo(id){const a=id&&ITENS.find(x=>x.id==id);I.novo=a?{...a,mao:1,txt:[a.f,a.tx].filter(Boolean).join('\n')}:{n:'',tp:'Outro',r:0,des:'bolsa',c:COR.ver,f:'',tx:'',txt:''};this.cena(innerWidth,innerHeight);$('#in').focus({preventScroll:true})},
 htNovo(N){return`<form class="novo" autocomplete="off"><label><span class="so-leitor">Nome do item</span><input id="in" class="disp" list="il" maxlength="40" placeholder="Nome do item" spellcheck="false" value="${N.n}"></label><datalist id="il">${DOLIVRO.map(n=>`<option value="${n}">`).join('')}</datalist>
  <div class="esc2" role="group" aria-label="Tipo">${Object.keys(TPI).map(t=>`<button type="button" data-tp="${t}" aria-pressed="${N.tp==t}">${t}</button>`).join('')}</div><div class="esc2 rr" role="group" aria-label="Raridade">${RARO.map((t,i)=>`<button type="button" data-r="${i}" aria-pressed="${N.r==i}">${t}</button>`).join('')}<button type="button" data-sint aria-pressed="${!!N.sint}">Pede sintonia</button></div>
  <label><span class="so-leitor">O que ele faz</span><textarea id="it" rows="${largo()?4:3}" placeholder="O que ele faz. A primeira linha fica em destaque.">${N.txt}</textarea></label><button class="amendoa" data-guarda${N.n&&N.txt.trim()?'':' disabled'}>${N.id?'Guardar mudança':'Guardar item'}</button></form>`},
 ligaNovo(){const N=I.novo,ok=()=>$('.im [data-guarda]').disabled=!N.n||!N.txt.trim();
  $('#in').addEventListener('input',e=>{N.n=limpo(e.target.value);const f=semAc(N.n),p=PISTA.find(x=>x[0].test(f));if(p&&N.des!=p[1]){N.des=p[1];N.tp=p[2];N.c=COR[TPI[p[2]][1]];N.mao=0;this.veste()}ok()});
  $('#it').addEventListener('input',e=>{N.txt=limpo2(e.target.value);ok()});$('.im form').addEventListener('submit',e=>{e.preventDefault();if(!$('.im [data-guarda]').disabled)this.guarda()})},
 veste(){const N=I.novo,g=this.grande(),l=$('.im .lag');l.innerHTML=g.s;$('.im .pego').style.setProperty('--ac',N.c[0]);Olho.cores({cIris:N.c[0],cIrisEsc:N.c[1]});$$('.im [data-tp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tp==N.tp));$$('.im [data-r]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r==N.r));$('.im [data-sint]').setAttribute('aria-pressed',!!N.sint);
  if(!Olho.calmo)$('svg',l).animate([{transform:'scale(1.09,.94)',transformOrigin:'50% 0'},{transform:'scale(.98,1.02)',transformOrigin:'50% 0',offset:.5},{transform:'none',transformOrigin:'50% 0'}],{duration:320,easing:'ease-out'})},
 guarda(){const N=I.novo,[f,...r]=N.txt.trim().split('\n');const it={id:N.id||'meu'+Date.now().toString(36),n:N.n,tp:N.tp,r:N.r,sint:N.sint?1:0,des:N.des,c:N.c,f:f.trim().replace(/\.$/,''),tx:r.join(' ').trim()},i=ITENS.findIndex(x=>x.id==it.id);if(i<0)ITENS.unshift(it);else ITENS[i]=it;I.novo=null;I.q='';$('#iq').value='';this.abre(it.id);diz(`${it.n} guardado. Só você vê.`)},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset,N=I.novo;if(!('apaga' in D))I.conf=0;
  if(D.i){this.abre(D.i,$('svg',b))}else if(D.k)this.manda(D.k);else if('desfaz' in D){I.volta();$('.im .diz2').focus({preventScroll:true})}else if('pag' in D){I.pag++;this.ja=0;Olho.pisca(80);this.lista();$('.im [data-pag]')?.focus()}
  else if('novo' in D)this.novo();else if('muda' in D)this.novo(I.id);else if('fora' in D){if(N&&N.id){I.novo=null;this.abre(N.id)}else this.fecha()}
  else if('apaga' in D){if(!I.conf){I.conf=1;b.textContent='Apagar mesmo';return}const it=this.it;ITENS.splice(ITENS.indexOf(it),1);I.volta=null;this.fecha();diz(`${it.n} apagado.`);$('#iq').focus({preventScroll:true})}
  else if(D.tp){N.tp=D.tp;[N.des,N.c]=[TPI[D.tp][0],COR[TPI[D.tp][1]]];this.veste()}else if(D.r){N.r=+D.r;this.veste()}else if('sint' in D){N.sint=N.sint?0:1;b.setAttribute('aria-pressed',!!N.sint)}},
 tecla(e){const k=e.key,inp=e.target.matches('input,textarea');if(k=='Escape'){if(I.novo&&I.novo.id){const id=I.novo.id;I.novo=null;this.abre(id);return true}if(this.it){this.fecha();return true}if(I.q){I.q='';$('#iq').value='';this.lista(1);return true}return}
  if(I.novo)return;if(I.id){if(/^[123]$/.test(k)){this.manda(['nara','brann','tessa'][k-1]);return true}if(/^Arrow(Left|Right)$/.test(k)&&!e.target.closest?.('.para')){this.passa(k=='ArrowRight'?1:-1);return true}return}
  if(k=='Enter'&&inp){if(this.v[0])this.abre(this.v[0].id,$('.im [data-i] svg'));return true}
  if(/^Arrow/.test(k)&&(!inp||k=='ArrowDown')){const l=$$('.im [data-i]'),i=l.indexOf(document.activeElement);(l[i<0?0:(i+(/Right|Down/.test(k)?1:-1)+l.length)%l.length])?.focus();return true}
  if(k.length==1&&/[a-zà-ú]/i.test(k)&&!inp)$('#iq').focus({preventScroll:true})}
};
const limpo2=t=>t.replace(/[<>&"]/g,'');
