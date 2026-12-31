/* ================= FICHA NOVA: o olho nasce =================
   Primeiro quem é, com o olho ainda pesado de sono: ele abre um pouco a cada escolha.
   Depois o olho, bem aberto: forma da pupila, cor da íris e a arte do personagem, que mora dentro da pupila da ficha. */
const FORMAS=[['redonda','Redonda'],['fenda','Fenda'],['bode','Bode'],['Gota','Gota'],['Estrela','Estrela'],['Coração','Coração'],['Raio','Raio'],['Duas','Duas'],['Abjuração','Sextavada'],['Adivinhação','Faísca'],['Invocação','Cruz'],['Encantamento','Trevo'],['Evocação','Estouro'],['Ilusão','Deitada'],['Necromancia','Fechadura'],['Transmutação','Mancha']];
const TINTAS=[['Brasa','#ff6a4a','#a31f1c','#ffc19a'],['Cobre','#ff8a45','#a3361a','#ffd9a8'],['Âmbar','#f0b13c','#8a4a12','#ffe6a6'],['Limão','#c9d64a','#5b6416','#f4f7c0'],['Musgo','#8fbf3f','#3f6419','#e4f3bd'],['Jade','#47bfa6','#125a5a','#c9f2d6'],['Maré','#5cc3cf','#14596b','#cdf3ee'],['Céu','#7fb2f5','#26487f','#dbeaff'],['Anil','#9a97f7','#332f8a','#e0deff'],['Orquídea','#c88af0','#5a2486','#f0dcff'],['Flor','#ee7fae','#8a1f55','#ffd6e6'],['Osso','#d9ccd6','#6a5570','#fff8fb']];
/* do que cada classe costuma ser feita. Tudo isso muda depois em Editar ficha */
const LEVA='1d6 perfurante. Acuidade, Leve, Arremesso.';
const FEITIO={
 barbaro:{at:['FOR','CON','DES','SAB','CAR','INT'],f:'Bárbara',ant:'Soldado',sub:'trilha-do-berserker',pup:'bode',cor:'Brasa',arm:{b:10,t:1,m:'CON'},np:2,w:['machado','machadinha'],v:[]},
 bardo:{at:['CAR','DES','CON','SAB','INT','FOR'],f:'Barda',ant:'Acólito',sub:'colegio-do-conhecimento',pup:'Encantamento',cor:'Flor',arm:{b:11,t:1},np:3,w:['rapieira'],v:['Vestindo','Armadura de Couro','CA 11 + Destreza.'],mg:'Bardo'},
 bruxo:{at:['CAR','CON','DES','SAB','INT','FOR'],f:'Bruxa',ant:'Acólito',sub:'patrono-infero',pup:'fenda',cor:'Orquídea',arm:{b:11,t:1},np:2,w:['adaga'],v:['Vestindo','Armadura de Couro','CA 11 + Destreza.'],mg:'Bruxo'},
 clerigo:{at:['SAB','CON','FOR','DES','CAR','INT'],f:'Clériga',ant:'Acólito',sub:'dominio-da-vida',pup:'Invocação',cor:'Âmbar',arm:{b:15,t:1},np:2,w:['maca'],v:['Vestindo','Cota de Malha Parcial e Escudo','CA 13 + Destreza, e +2 do escudo.'],mg:'Clérigo'},
 druida:{at:['SAB','CON','DES','INT','CAR','FOR'],f:'Druida',ant:'Sábio',sub:'circulo-da-terra',pup:'Transmutação',cor:'Musgo',arm:{b:13,t:1},np:2,w:['cajado'],v:['Vestindo','Armadura de Couro e Escudo','CA 11 + Destreza, e +2 do escudo.'],mg:'Druida'},
 feiticeiro:{at:['CAR','CON','DES','SAB','INT','FOR'],f:'Feiticeira',ant:'Acólito',sub:'feiticaria-draconica',pup:'Evocação',cor:'Cobre',arm:{b:10,t:1},np:2,w:['adaga'],v:[],mg:'Feiticeiro'},
 guardiao:{at:['DES','SAB','CON','FOR','INT','CAR'],f:'Guardiã',ant:'Soldado',sub:'cacador',pup:'redonda',cor:'Jade',arm:{b:12,t:1},np:3,w:['arco-longo','cimitarra'],v:['Vestindo','Couro Batido','CA 12 + Destreza.'],mg:'Guardião'},
 guerreiro:{at:['FOR','CON','DES','SAB','CAR','INT'],f:'Guerreira',ant:'Soldado',sub:'campeao',pup:'redonda',cor:'Céu',arm:{b:16,t:0},np:2,w:['espada-grande','azagaia'],v:['Vestindo','Cota de Malha','CA 16. Pesada: Desvantagem em Furtividade.'],est:'Combate com Armas Grandes'},
 ladino:{at:['DES','CON','INT','SAB','CAR','FOR'],f:'Ladina',ant:'Criminoso',sub:'ladrao',pup:'Ilusão',cor:'Limão',arm:{b:11,t:1},np:4,w:['espada-curta','arco-curto','adaga'],v:['Vestindo','Armadura de Couro','CA 11 + Destreza.']},
 mago:{at:['INT','CON','DES','SAB','CAR','FOR'],f:'Maga',ant:'Sábio',sub:'evocador',pup:'Adivinhação',cor:'Anil',arm:{b:10,t:1},np:2,w:['adaga'],v:['Na mochila','Livro de Magias','Todas as suas magias estão aqui.'],mg:'Mago'},
 monge:{at:['DES','SAB','CON','FOR','INT','CAR'],f:'Monja',ant:'Acólito',sub:'combatente-da-mao-espalmada',pup:'Gota',cor:'Maré',arm:{b:10,t:1,m:'SAB'},np:2,w:['punho','lanca'],v:[]},
 paladino:{at:['FOR','CAR','CON','SAB','DES','INT'],f:'Paladina',ant:'Acólito',sub:'juramento-da-devocao',pup:'Estrela',cor:'Osso',arm:{b:18,t:0},np:2,w:['espada-longa','azagaia'],v:['Vestindo','Cota de Malha e Escudo','CA 16, e +2 do escudo.'],mg:'Paladino'}
};
const ARSENAL={machado:['Machado Grande','FOR',[1,12],'cortante','1,5 m','1d12 cortante. Pesada, Duas Mãos.'],machadinha:['Machadinha','FOR',[1,6],'cortante','1,5 m ou 6 m','1d6 cortante. Leve, Arremesso.',4],rapieira:['Rapieira','DES',[1,8],'perfurante','1,5 m','1d8 perfurante. Acuidade.'],adaga:['Adaga','DES',[1,4],'perfurante','1,5 m ou 6 m','1d4 perfurante. Acuidade, Leve, Arremesso.',2],maca:['Maça','FOR',[1,6],'contundente','1,5 m','1d6 contundente.'],cajado:['Cajado','FOR',[1,6],'contundente','1,5 m','1d6 contundente. Também é o foco das magias.'],'arco-longo':['Arco Longo','DES',[1,8],'perfurante','45 m','1d8 perfurante. Pesada, Duas Mãos.'],cimitarra:['Cimitarra','DES',[1,6],'cortante','1,5 m','1d6 cortante. Acuidade, Leve.'],'espada-grande':['Espada Grande','FOR',[2,6],'cortante','1,5 m','2d6 cortante. Pesada, Duas Mãos.'],azagaia:['Azagaia','FOR',[1,6],'perfurante','9 m, até 36 m','1d6 perfurante. Arremesso.',5],'espada-curta':['Espada Curta','DES',[1,6],'perfurante','1,5 m','1d6 perfurante. Acuidade, Leve.'],'arco-curto':['Arco Curto','DES',[1,6],'perfurante','24 m','1d6 perfurante. Duas Mãos.'],lanca:['Lança','DES',[1,6],'perfurante','1,5 m ou 6 m','1d6 perfurante. Arremesso, Versátil.'],punho:['Punho','DES',[1,6],'contundente','1,5 m',''],'espada-longa':['Espada Longa','FOR',[1,8],'cortante','1,5 m','1d8 cortante. Versátil.']};
const ESPFEM={Anão:'Anã',Draconato:'Draconata',Elfo:'Elfa',Gnomo:'Gnoma',Humano:'Humana',Pequenino:'Pequenina',Tiferino:'Tiferina'},ANTFEM={Acólito:'Acólita',Criminoso:'Criminosa',Sábio:'Sábia'};
/* cor livre: a gente tira a sombra e a luz dela. Escura demais, clareia, porque o texto da ficha vai por cima */
const tons=hex=>{const[r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),dd=mx-mn;let h=0,l=(mx+mn)/2,s=dd?dd/(1-Math.abs(2*l-1)):0;if(dd)h=mx==r?((g-b)/dd+6)%6:mx==g?(b-r)/dd+2:(r-g)/dd+4;
 const cor=l=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h%2-1)),m=l-c/2;return[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h)%6].map(v=>v+m)},lum=c=>{const f=c.map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},hx=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
 while((lum(cor(l))+.05)/.0595<5.4&&l<.95)l+=.015;return[hx(cor(l)),hx(cor(l*.36)),hx(cor(Math.min(.93,l+(1-l)*.72)))]};

/* monta a ficha inteira a partir do que a pessoa escolheu */
function fazFicha({n,masc,cla,esp,ant,nv,pup,iris,arte},dono='eu'){
 const Z=FEITIO[cla],R=REGRA[cla],cl=REGRAS.classes.find(c=>c.id==cla),es=REGRAS.especies.find(e=>e.n==esp),an=REGRAS.antecedentes.find(a=>a.n==ant),k='f'+Date.now().toString(36)+d(900);
 const at={};Z.at.forEach((a,i)=>at[a]=[15,14,13,12,10,8][i]);const bn=Z.at.filter(a=>an.at.includes(a));at[bn[0]]+=2;at[bn[1]]+=1;
 const tal=[{nv:1,n:an.tal}];if(esp=='Humano')tal.push({nv:1,n:an.tal=='Vigoroso'?'Sortudo':'Vigoroso'});if(Z.est)tal.push({nv:1,n:Z.est});
 for(const q of R.asi.filter(q=>q<=nv)){const up={};let s=2;for(const a of Z.at){while(s&&at[a]<20){at[a]++;up[a]=(up[a]||0)+1;s--}if(!s)break}tal.push({nv:q,n:'Aumento no Valor de Atributo',at:up})}
 const per={};for(const p of an.per.split(' e '))per[p]=1;const li=(cl.tr.find(t=>t[0]=='Perícias')[1].split(': ')[1]||Object.keys(PERIC).join(', ')).split(/, | ou /).filter(p=>PERIC[p]&&!per[p]).sort((a,b)=>at[PERIC[b]]-at[PERIC[a]]);li.slice(0,Z.np).forEach(p=>per[p]=1);
 const p={dono,nova:1,n,c:n.split(' ')[0],masc:masc?1:0,cla,clt:masc?cl.n:Z.f,sub:Z.sub,esp,espt:masc?esp:ESPFEM[esp]||esp,ant:masc?ant:ANTFEM[ant]||ant,nv,pup,iris,arte,at,per,des:es.des.split(' (')[0],arm:Z.arm,tal,fix:[],fixc:[],moedas:'15 PO',
  armas:Z.w.map(id=>{const[n,at,d,tipo,alc]=ARSENAL[id];return{id,n,at,d,tipo,alc}}),
  bolsa:[...(Z.v.length?[[...Z.v,1]]:[]),...Z.w.filter(w=>w!='punho').map(w=>['À mão',ARSENAL[w][0],ARSENAL[w][5],ARSENAL[w][6]||1]),['À mão','Poção de Cura','Com uma Ação Bônus, você ou quem você tocar recupera 2d4 + 2 PV.',2],['Na mochila','Kit de Aventureiro','Corda, tocha, ração e cobertor.',1]]};
 Object.defineProperties(p,{subt:{get:()=>p.nv>2?subNome(p.sub):''},usos:{get:()=>USOSC[p.cla](p)}});if(cla=='monge')Object.defineProperty(p.armas[0],'d',{get:()=>[1,arteM(p)]});
 GENTE[k]=p;LISTAS[k]={truq:[],prep:[],sempre:[],livro:[]};viraFicha(k);magiasDe(k,Z.mg);
 const b=baralho(k),ids=new Set,poe=(l,q)=>l.slice(0,q).forEach(a=>ids.add(a.id));poe(b.filter(a=>a.arma&&a.atk),p.cd?1:2);const doi=a=>MAGIAS.find(m=>m.id==a.id)?.dano;poe(b.filter(a=>a.g.includes('mag')&&!a.c&&doi(a)),1);poe(b.filter(a=>a.c&&(doi(a)||a.id.startsWith('curar')||a.id.startsWith('palavra-cur'))).sort((x,y)=>y.c-x.c),3);poe(b.filter(a=>a.g.includes('uso')&&a.uso),2);poe(b.filter(a=>a.c),2);poe(b.filter(a=>a.g.includes('com')),6);p.fix=[...ids].slice(0,CABE);
 p.fixc=p.car.filter(c=>c.g==p.clt).slice(0,2).map(c=>c.n);p.pv=p.max;
 EXAME[k]={q:dono,al:[],info:[],mud:[['hoje, '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}).replace(':','h'),'Ficha criada','',`${p.clt} de nível ${nv}`]]};return k}
const subNome=id=>REGRAS.subclasses.find(s=>s.id==id)?.n||'';
/* magias já escolhidas: primeiro as que resolvem alguma coisa em combate. O resto fica na lista para trocar */
function magiasDe(k,cl){const p=GENTE[k],L=LISTAS[k];if(!cl)return;const t=MAGIAS.filter(m=>m.cl.includes(cl)),peso=m=>(/^(Ação|Rea)/.test(m.t)?0:4)+(m.dano?0:1)+(/ritual/i.test(m.t)?2:0),o=(a,b)=>peso(a)-peso(b)||a.n.localeCompare(b.n,'pt');
 L.truq=t.filter(m=>!m.c).sort(o).slice(0,6).map(m=>m.id);const mx=p.esp_.length,cs=Array.from({length:9},(_,i)=>t.filter(m=>m.c==i+1).sort(o)),pr=[];for(let i=0;pr.length<p.nPrep&&i<20;i++)for(let c=mx;c>0&&pr.length<p.nPrep;c--){const m=cs[c-1]?.[i];if(m)pr.push(m.id)}
 const sb=REGRAS.subclasses.find(s=>s.id==p.sub),nomes=(sb?.mg||[]).filter(x=>typeof x[0]=='number').flatMap(x=>x[1].split(', ')),sp=new Set(nomes.map(n=>MAGIAS.find(m=>m.n==n)?.id).filter(Boolean));
 L.sempre=[...sp];L.prep=pr.filter(i=>!sp.has(i));L.livro=t.filter(m=>m.c&&!L.prep.includes(m.id)&&!sp.has(m.id)).map(m=>m.id);p.preps=new Set(L.prep)}
/* gente de mentira, para testar uma mesa vazia */
function chamaTeste(){const nv=PJS()[0]?GENTE[PJS()[0]].nv:5,c=x=>TINTAS.find(t=>t[0]==x).slice(1);
 for(const[id,j,f]of[['iara','Iara',{n:'Moema Cinza',cla:'mago',esp:'Gnomo',ant:'Sábio',pup:'Evocação',iris:c('Orquídea')}],['teo','Téo',{n:'Zeca Bigorna',masc:1,cla:'guerreiro',esp:'Anão',ant:'Soldado',pup:'bode',iris:c('Cobre')}],['nando','Nando',{n:'Irani Véu',cla:'clerigo',esp:'Humano',ant:'Acólito',pup:'Gota',iris:c('Jade')}]])if(!CP().gente.some(g=>g.id==id))senta(fazFicha({...f,nv},id),{id,n:j})}

/* ---- a arte dentro da pupila ---- */
const Arte={
 /* o mesmo contorno da pupila da ficha, em porcentagem, para acompanhar o tamanho dela */
 corte(p){const o={a:46,b:49},l=[],r=[];for(let i=0;i<=40;i++){const y=-49+98*i/40,x=Math.max(0,Ficha.meia(o,y,p)-1);l.push(`${(50-x).toFixed(1)}% ${(50+y).toFixed(1)}%`);r.unshift(`${(50+x).toFixed(1)}% ${(50+y).toFixed(1)}%`)}return`polygon(${[...l,...r].join(',')})`},
 html(p){const f=p.arte;if(!f)return'';return`<div class="arte" aria-hidden="true" style="clip-path:${this.corte(p)}"><img src="${f.src}" alt="" draggable="false" style="${this.jeito(f)}"></div>`},
 jeito:f=>`object-position:${f.x}% ${f.y}%;transform-origin:${f.x}% ${f.y}%;transform:scale(${f.z})`,
 async le(f){const im=await createImageBitmap(f),m=1100,q=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*q;c.height=im.height*q;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return{src:c.toDataURL('image/webp',.86),x:50,y:18,z:1}},
 mostra(p){let d=$('#arte');if(!d){d=document.createElement('dialog');d.id='arte';document.body.append(d);d.addEventListener('click',e=>{e.stopPropagation();d.close()});d.addEventListener('keydown',e=>e.stopPropagation())}d.setAttribute('aria-label','Arte de '+p.n);d.innerHTML=`<img src="${p.arte.src}" alt="Arte de ${limpo(p.n)}"><button class="lk">Fechar</button>`;d.showModal()}
};

/* ---- a tela ---- */
const O={passo:'quem',sub:'forma',p:null,de:null,volta:null,tocou:{}};
const Nascer={
 vazio:()=>({n:'',masc:0,cla:'',esp:'',ant:'',nv:dentro&&PJS()[0]?GENTE[PJS()[0]].nv:1,pup:'redonda',iris:TINTAS[7].slice(1),arte:null}),
 entra(){if(!O.p){Object.assign(O,{p:this.vazio(),de:null,passo:'quem',sub:'forma',tocou:{}})}},
 /* mudar o olho de uma ficha que já existe */
 muda(k){const p=GENTE[k];Object.assign(O,{p,de:k,passo:'olho',sub:'forma',volta:{pup:p.pup,iris:p.iris,arte:p.arte&&{...p.arte}}});vai('olhar')},
 get falta(){const p=O.p;return[[p.n.trim(),'falta o nome'],[p.cla,'falta a classe'],[p.esp,'falta a espécie']].filter(x=>!x[0]).map(x=>x[1])},
 get noFundo(){return O.passo=='olho'&&O.sub=='arte'},
 geo(w,h){const L=largo();if(this.noFundo)return L?{cx:w*.40,cy:h*.5+26,a:Math.min(230,w*.145),b:h*.5-32}:{cx:w*.5,cy:62+Math.min(215,h*.262),a:Math.min(112,h*.145),b:Math.min(215,h*.262)};
  return O.passo=='quem'?L?{cx:w*.5,cy:h*.265,s:Math.min(w*.205,h*.30)}:{cx:w*.5,cy:152,s:w*.36}:L?{cx:w*.5,cy:h*.42,s:Math.min(w*.225,h*.37)}:{cx:w*.5,cy:218,s:w*.37}},
 cena(w,h){const p=O.p,o=this.o=this.geo(w,h),[c,e,l]=p.iris;Olho.pele(0);Olho.materia(0);Olho.cores({...PELE0,cIris:c,cIrisEsc:e,cIrisLuz:l});document.body.style.setProperty('--dono',c);document.body.dataset.sub=this.noFundo?'arte':'';
  if(this.noFundo){const R=o.R=Math.max(1100,Math.hypot(w*.66,h*.5)*1.25);Olho.camera({cx:o.cx,cy:o.cy,s:R/.6,tilt:0,w:6,r:.6});Olho.pupila(Ficha.pup(o,p));Olho.vai({hu:3,hl:3,calmo:.7,brilho:0,sangue:0,gx:0,gy:0,ps:1,breu:0});return}
  Olho.camera({...o,tilt:.025,w:1.95,r:.6});Olho.pupila(p.pup);const ab=O.passo=='quem'?-.34+.24*(3-this.falta.length):.74;Olho.vai({hu:ab,hl:O.passo=='quem'?.46:.62,calmo:.1,brilho:1,sangue:0,vinco:.45,ps:1,gx:0,gy:O.passo=='quem'?-.03:0,breu:1})},
 html(){const p=O.p;return`<section class="t ol" data-passo="${O.passo}" data-sub="${O.sub}" style="--iris:${p.iris[0]};--iris-l:${p.iris[2]};--ac:${p.iris[0]}" aria-label="${O.de?'Mudar o olho':'Ficha nova'}">${O.passo=='quem'?this.htQuem():this.htOlho()}</section>`},
 tags(){const p=O.p,c=REGRAS.classes.find(c=>c.id==p.cla),e=REGRAS.especies.find(e=>e.n==p.esp);return[c?`${c.tr[0][1]}. ${c.tr[1][1].replace(' por nível','')} de vida.`:'',e?e.tag+'.':'']},
 htQuem(){const p=O.p,g=(k,v,n)=>`<li><button data-e="${k}|${v}" aria-pressed="${p[k]==v}">${n}</button></li>`,[tc,te]=this.tags(),f=this.falta[0];
  return`<div class="q1"><label><span class="so-leitor">Nome do personagem</span><input id="on" class="disp" maxlength="28" placeholder="Como se chama?" autocomplete="off" spellcheck="false" value="${limpo(p.n)}"></label>
   <div class="lin2"><div role="group" aria-label="Como falar do personagem"><button data-e="masc|0" aria-pressed="${!p.masc}">ela</button><button data-e="masc|1" aria-pressed="${!!p.masc}">ele</button></div><div class="nivel"><span>Nível</span><button data-nv="-1" aria-label="Um nível a menos"${p.nv<2?' disabled':''}>−</button><b class="disp">${p.nv}</b><button data-nv="1" aria-label="Um nível a mais"${p.nv>19?' disabled':''}>+</button></div></div>
   <h2 class="disp">Antes disso, era</h2><ul class="op">${REGRAS.antecedentes.map(a=>g('ant',a.n,p.masc?a.n:ANTFEM[a.n]||a.n)).join('')}</ul></div>
  <div class="q2"><h2 class="disp">Classe</h2><ul class="op">${[...REGRAS.classes].sort((a,b)=>a.n.localeCompare(b.n,'pt')).map(c=>g('cla',c.id,p.masc?c.n:FEITIO[c.id].f)).join('')}</ul><p class="tg">${tc}</p></div>
  <div class="q3"><h2 class="disp">Espécie</h2><ul class="op">${REGRAS.especies.map(e=>g('esp',e.n,p.masc?e.n:ESPFEM[e.n]||e.n)).join('')}</ul><p class="tg">${te}</p></div>
  <div class="pes"><button class="lk" data-sair>Deixar para depois</button><button class="amendoa" data-olhos${f?' disabled':''}>Escolher o olho<small>${f||'forma, cor e arte'}</small></button></div>`},
 bola(pup,[c,e,l],x=''){let r='';for(let i=0;i<30;i++){const a=i/30*6.283,q=27+i*7%9;r+=`M${(Math.cos(a)*q).toFixed(1)} ${(Math.sin(a)*q).toFixed(1)}L${(Math.cos(a)*45).toFixed(1)} ${(Math.sin(a)*45).toFixed(1)}`}return`<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="49" fill="#19061f"/><circle r="46" fill="${c}"/><path d="${r}" stroke="${e}" stroke-width="2.4"/><path d="${Olho.caminhoPup(pup,54)}" fill="#19061f"/>${x}</svg>`},
 htOlho(){const p=O.p,s=O.sub,nm=O.de?p.n:p.n.trim(),clt=O.de?p.clt:p.masc?REGRAS.classes.find(c=>c.id==p.cla).n:FEITIO[p.cla].f,livre=!TINTAS.some(t=>t[1]==p.iris[0]);
  const it=s=='forma'?FORMAS.map(([k,n])=>`<li><button data-forma="${k}" aria-pressed="${p.pup==k}" aria-label="${n}">${this.bola(k,p.iris)}</button></li>`):s=='cor'?[...TINTAS.map(([n,...c])=>`<li><button data-cor="${n}" aria-pressed="${p.iris[0]==c[0]}" aria-label="${n}">${this.bola(p.pup,c)}</button></li>`),`<li><label class="livre${livre?' on':''}" title="Outra cor">${this.bola(p.pup,livre?p.iris:['#b9a6c4','#4b3459','#efe6f3'])}<span class="so-leitor">Outra cor</span><input type="color" id="oc" value="${p.iris[0]}"></label></li>`]:[];
  const nome=s=='forma'?FORMAS.find(f=>f[0]==p.pup)?.[1]||'Do jeito antigo':s=='cor'?(livre?'Cor sua':TINTAS.find(t=>t[1]==p.iris[0])[0]):'';
  return`<header><h1 class="disp">${limpo(nm)}</h1><p>${clt}, nível ${p.nv}</p></header><nav aria-label="O que mudar no olho">${[['forma','Pupila'],['cor','Cor'],['arte','Arte']].map(([k,n])=>`<button data-sub="${k}" aria-pressed="${s==k}">${n}</button>`).join('')}</nav>
  ${s=='arte'?`${Arte.html(p)||'<button class="larga" data-pega><b class="disp">Nada aqui ainda</b><span>Toque ou solte uma imagem</span></button>'}<div class="ar"><h2 class="disp">${p.arte?'Assim fica na ficha.':'Quem mora nesse olho?'}</h2><p>${p.arte?'Arraste a imagem para acertar o rosto.':'Ponha um desenho ou uma foto do personagem. Aparece dentro da pupila, no alto da ficha, e abre inteira com um toque.'}</p>${p.arte?`<div class="zm"><span>Tamanho</span><button data-zm=".87" aria-label="Diminuir">−</button><button data-zm="1.15" aria-label="Aumentar">+</button></div>`:''}<p class="lks"><button class="lk" data-pega>${p.arte?'Trocar a imagem':'Pôr uma imagem'}</button>${p.arte?'<button class="lk" data-tirar>Tirar</button>':''}</p><p class="erro" role="alert"></p></div><input type="file" id="oa" accept="image/*" hidden>`:`<svg class="fios" aria-hidden="true"></svg><ul class="bolas" aria-label="${s=='forma'?'Forma da pupila':'Cor da íris'}">${it.join('')}</ul><p class="qual disp" role="status">${nome}</p>`}
  <div class="pes">${O.de?'<button class="lk" data-larga>Deixar como estava</button><button class="amendoa" data-pronto>Pronto</button>':`<button class="lk" data-volta1>Voltar</button><button class="amendoa" data-cria>${dentro?'Criar e entrar':'Criar ficha'}${dentro?`<small>em ${limpo(CP().n)}</small>`:''}</button>`}</div>`},
 re(foco){const s=$('.ol');s.outerHTML=this.html();$('#tela').classList.add('seco');this.cena(innerWidth,innerHeight);this.liga();if(foco)$(foco)?.focus({preventScroll:true});setTimeout(()=>$('#tela').classList.remove('seco'),60)},
 liga(){const s=$('.ol');s.addEventListener('input',e=>{if(e.target.id=='on'){O.p.n=e.target.value;this.botao();this.abre()}else if(e.target.id=='oc'){O.p.iris=tons(e.target.value);this.tinge()}});s.addEventListener('change',e=>{if(e.target.id=='oc')this.re('#oc');else if(e.target.id=='oa')this.poe(e.target.files[0])});
  if(this.noFundo){s.addEventListener('dragover',e=>e.preventDefault());s.addEventListener('drop',e=>{e.preventDefault();this.poe(e.dataTransfer.files[0])});const a=$('.ol .arte');if(a){let u=null;a.addEventListener('pointerdown',e=>{u=[e.clientX,e.clientY];a.setPointerCapture(e.pointerId)});a.addEventListener('pointermove',e=>{if(!u)return;const f=O.p.arte,q=v=>Math.max(0,Math.min(100,v));f.x=q(f.x-(e.clientX-u[0])*.32/f.z);f.y=q(f.y-(e.clientY-u[1])*.25/f.z);u=[e.clientX,e.clientY];$('img',a).style.cssText=Arte.jeito(f)});for(const t of['pointerup','pointercancel'])a.addEventListener(t,()=>u=null)}}
  this.arruma()},
 async poe(f){if(!f)return;try{O.p.arte=await Arte.le(f);if(tela=='olhar')this.re('[data-pega]')}catch(_){const e=$('.ol .erro');if(e)e.textContent='Não consegui abrir essa imagem. Tente PNG ou JPG.'}},
 abre(){Olho.vai({hu:-.34+.24*(3-this.falta.length)})},
 botao(){const b=$('.ol [data-olhos]'),f=this.falta[0];if(!b)return;b.disabled=!!f;$('small',b).textContent=f||'forma, cor e arte'},
 tinge(){const[c,e,l]=O.p.iris,s=$('.ol').style;s.setProperty('--iris',c);s.setProperty('--iris-l',l);s.setProperty('--ac',c);Olho.cores({cIris:c,cIrisEsc:e,cIrisLuz:l})},
 /* no PC as opções pendem da pálpebra de baixo, na ponta de cada cílio */
 arruma(){const s=$('.ol'),o=this.o;if(!s)return;if(this.noFundo){for(const[k,v]of Object.entries({cx:o.cx,cy:o.cy,a:o.a,b:o.b}))s.style.setProperty('--'+k,v+'px')}
  else if(O.passo=='olho'&&largo()){const l=$$('.bolas li',s),n=l.length,S=Olho.alvo;let f='';l.forEach((e,i)=>{const u=(i-(n-1)/2)/((n-1)/2)*1.78,a=Olho.borda(u,.02,false,S),on=!!$('[aria-pressed=true],.on',e),k=.30+(i%2?.0:.16)*(n>14)+(on?.03:0),b=Olho.borda(u*1.06,k,false,S);e.style.left=b[0]+'px';e.style.top=b[1]+'px';f+=fio(a,[b[0],b[1]-(on?40:28)],on?5:3.4,on?'on':'',u*.05)});$('.fios',s).innerHTML=f;s.style.setProperty('--by',Math.max(...l.map(e=>parseFloat(e.style.top)))+'px')}
  Olho.quieta($$('#topo nav button,#topo .marca,#topo .camp,#topo .lupa'))},
 pinta(){this.re()},
 clique(e){const b=e.target.closest('button');if(!b)return;const D=b.dataset,p=O.p;
  if(D.e){const[k,v]=D.e.split('|');p[k]=k=='masc'?+v:v;if(k!='masc')O.tocou[k]=1;if(k=='cla'){const Z=FEITIO[v];if(!O.tocou.ant)p.ant=Z.ant;if(!O.tocou.pup)p.pup=Z.pup;if(!O.tocou.cor)p.iris=TINTAS.find(t=>t[0]==Z.cor).slice(1)}if(k=='cla'||k=='esp')Olho.pisca(60);this.re(`[data-e="${D.e}"]`)}
  else if(D.nv){p.nv=Math.max(1,Math.min(20,p.nv+ +D.nv));this.re(`[data-nv="${D.nv}"]:not(:disabled)`)}
  else if('olhos' in D){p.ant||=FEITIO[p.cla].ant;O.passo='olho';O.sub='forma';this.re('[data-forma][aria-pressed=true]')}
  else if('volta1' in D){O.passo='quem';this.re('#on')}
  else if('sair' in D){O.p=null;vai(dentro?'campanha':'ficha')}
  else if(D.sub){O.sub=D.sub;this.re(`[data-sub=${D.sub}]`)}
  else if(D.forma){p.pup=D.forma;O.tocou.pup=1;this.re(`[data-forma="${D.forma}"]`)}
  else if(D.cor){p.iris=TINTAS.find(t=>t[0]==D.cor).slice(1);O.tocou.cor=1;this.re(`[data-cor="${D.cor}"]`)}
  else if('pega' in D)$('#oa').click();else if('tirar' in D){p.arte=null;this.re('[data-pega]')}
  else if(D.zm){p.arte.z=Math.max(1,Math.min(4,p.arte.z*+D.zm));$('.ol .arte img').style.cssText=Arte.jeito(p.arte)}
  else if('cria' in D){const k=fazFicha({...p,n:p.n.trim()});if(dentro)senta(k);F.q=k;F.parte='frente';F.nasceu=k;O.p=null;vai('ficha');diz(`${GENTE[k].n} entrou nas suas fichas.`)}
  else if('pronto' in D||'larga' in D){if('larga' in D)Object.assign(p,O.volta);const k=O.de;O.p=O.de=null;F.q=k;F.parte='editar';vai('ficha')}},
 tecla(e){const campo=e.target.matches('input');if(e.key=='Escape'){$('.ol [data-larga],.ol [data-volta1]')?.click();return true}if(e.key=='Enter'&&e.target.id=='on'){$('.ol [data-olhos]:not(:disabled)')?.click();return true}
  const v={ArrowLeft:-1,ArrowRight:1}[e.key];if(v&&!campo&&O.passo=='olho'&&O.sub!='arte'){const l=$$('.ol .bolas button'),i=l.findIndex(b=>b.getAttribute('aria-pressed')=='true');l[(i+v+l.length)%l.length].click();return true}},
 sai(){delete document.body.dataset.sub;Olho.vai({breu:0});Olho.cores(PELE0);if(O.de){O.p=O.de=null}}
};
