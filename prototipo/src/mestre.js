/* ================= MESTRE: o fundo do olho =================
   Quem mestra está atrás do olho, onde chega tudo que ele vê. Cada um da luta é um vaso
   que sai do nervo; o sangue dentro do vaso é a vida. */
const MZ={modo:'mesa',rod:2,vez:'nara',sel:null,mais:false,aba:'atq',face:'',arma:null,res:null,gasto:{},fila:null,q:'',conf:'',
 ord:[['nara',18],['brann',15],['c1',12],['c2',9],['tessa',7],['x1',5]],
 ex:{x1:{n:'Lodo Cego',c:'Lodo Cego',mau:1,b:'lodo',pub:'Criatura 3',oc:1,pv:76,max:76,ca:8}},
 mau:{c1:{b:'sineiro',n:'Sineiro',pub:'Criatura 1'},c2:{b:'afogado',n:'Afogado',pub:'Criatura 2'}},
 cond:{brann:['Envenenado'],tessa:['Concentração'],c2:['Caído']},prazo:{brann:{Envenenado:'fim'}},temp:{},nota:{c1:'Só obedece a quem segura a corda do sino.'},morte:{},
 log:[],av:[],
 pend:{de:'nara',n:'Bola de Fogo',v:31,tipo:'ígneo',sv:'Destreza',cd:17,meia:1,al:['c1','c2']},
 volta:null,enc:{sineiro:1,cao:2},grupo:{nara:1,brann:1,tessa:1},outros:0,busca:''};
const PELE0={cPele:'#46175a',cPeleLuz:'#7d3d97',cPeleSombra:'#2c0b3a',cBorda:'#d391bf',cEscl:'#f3e6f1',cEsclLinha:'#8d5a9b'};
/* onde fica o olho que encara, e a tinta que segura o texto. O livro dos monstros usa os mesmos */
const ENCARA=(w,h,L)=>L?{cx:w*.292,cy:h*.385,s:Math.min(w*.140,h*.25)}:{cx:w*.5,cy:148,s:Math.min(w*.235,120)};
const TINTA=(w,h,L)=>L?`M${w*.615} 0C${w*.585} ${h*.2} ${w*.625} ${h*.40} ${w*.555} ${h*.555}C${w*.49} ${h*.70} ${w*.30} ${h*.655} 0 ${h*.665}V${h}H${w}V0Z`:`M0 236Q${w*.5} 262 ${w} 226V${h}H0Z`;
const milhar=n=>n.toLocaleString('pt-BR');
const PRAZOS=[['','sem prazo'],['ini','até o turno começar'],['fim','até o turno acabar'],['min','1 minuto']];
const Mestre={
 entra(){if(!CP().luta){MZ.modo='enc';for(const k of PJS())MZ.grupo[k]??=1}MZ.conf=''},
 g(k){return GENTE[k]||MZ.ex[k]},
 inf(k){return MZ.mau[k]||MZ.ex[k]||{}},
 nome(k){return this.inf(k).n||this.g(k).c},
 bic(k){return BICHO(this.inf(k).b)},
 rosto(k){const b=this.bic(k);return b?{pup:b.pup,iris:b.iris||TIPOS[b.pup].iris}:this.g(k)},
 ordem(){return[...MZ.ord].sort((a,b)=>b[1]-a[1]).map(o=>o[0])},
 vivo(k){const q=this.g(k);return!q.mau||q.pv>0},
 prox(d=1){const o=this.ordem();let i=o.indexOf(MZ.vez),n=0;do{i=(i+d+o.length)%o.length;n++}while(!this.vivo(o[i])&&n<=o.length);return o[i]},
 get alvo(){return MZ.sel&&this.g(MZ.sel)&&MZ.ord.some(o=>o[0]==MZ.sel)?MZ.sel:MZ.vez},
 /* ---- lugar ---- */
 geo(w,h){const L=largo(),faixa=L?(h<800?148:164):MZ.modo=="enc"?92:138,topo=L?64:52;
  if(!L)return{L,w,h,faixa,cx:w/2,cy:topo+Math.min(154,w*.4)+2,r:Math.min(154,w*.4),y0:topo,y1:h-faixa};
  const y0=topo,y1=h-faixa,cy=y0+(y1-y0)*.5,r=Math.min((y1-y0)*.335,w*.155,250);return{L,w,h,faixa,cx:w/2,cy,r,y0,y1}},
 cena(w,h){const o=this.o=this.geo(w,h);if(MZ.mais&&MZ.modo=='mesa')return this.encara(w,h);Olho.pele(0);Olho.cores({...PELE0,...CORES});Olho.camera({cx:o.cx,cy:o.cy,s:Math.max(w,h)/.5,tilt:0,w:6,r:.6});Olho.materia(0);Olho.pupila('cheia');Olho.vai({hu:3,hl:3,ps:1.6,gx:0,gy:0,brilho:0,sangue:0,calmo:.5})},
 /* abrir a ficha é olhar no olho da criatura: a pele, a íris e a pupila são dela */
 encara(w,h){const k=this.alvo,q=this.g(k),b=this.bic(k),i=this.inf(k),cs=MZ.cond[k]||[],L=largo(),[c,e,l]=q.iris||[],T=b&&veste(b),f=b?formaDe(TIPO_DE(b)):{hu:.8,hl:.66,tilt:.066,r:.6};
  if(!b){Olho.cores({...PELE0,cIris:c,cIrisEsc:e,cIrisLuz:l});Olho.pupila(q.pup);Olho.pele(0);Olho.materia(0)}
  Olho.camera({...ENCARA(w,h,L),tilt:f.tilt*.6,w:1.95,r:f.r});Olho.quieta($$('#topo nav button,#topo .marca').concat(L?[]:$$('#topo .lupa')));
  const fechado=q.pv<=0||cs.includes('Inconsciente')||cs.includes('Cego');Olho.vai({hu:fechado?-f.hl*.94:i.oc?f.hu*.42:f.hu,hl:f.hl,ps:1,gx:.13,gy:-.02,brilho:1,sangue:(1-q.pv/q.max)*.9,calmo:.2,vinco:.42})},
 html(){return`<section class="t me" aria-label="Painel do mestre"><canvas class="ret" aria-hidden="true"></canvas><canvas class="vas" aria-hidden="true"></canvas>
  <div class="alto"></div><div class="rol"><div class="recs"></div><ol class="gen"></ol></div><div class="miolo"></div><div class="faixa"></div><svg class="tinta" aria-hidden="true"><path/></svg><div class="olhar" hidden></div></section>`},
 liga(){MZ.mais=false;this.nv={};this.pul=[];this.tre={};this.o=this.geo(innerWidth,innerHeight);this.pinta();$('.me .rol').addEventListener('scroll',()=>this.vasos(),{passive:true});
  $('.me').addEventListener('input',e=>{const t=e.target;if(t.id=='mq2')MZ.q=t.value.replace(/\D/g,'').slice(0,3),t.value=MZ.q;else if(t.id=='mb'){MZ.busca=t.value;this.gente();this.arruma()}else if(t.id=='mpub'){this.inf(this.alvo).pub=t.value;this.mostra()}else if(t.id=='mnota')MZ.nota[this.alvo]=t.value;else if(t.id=='mini'){const o=MZ.ord.find(x=>x[0]==this.alvo),v=parseInt(t.value);if(!isNaN(v)){o[1]=v;naMesa()}}})},
 sai(){cancelAnimationFrame(this.raf);this.raf=0;Olho.cores(PELE0);Olho.pele(0)},
 /* quem joga só vê a pupila do tipo depois que o nome é revelado */
 mostra(){naMesa();for(const[k,m]of[...Object.entries(MZ.mau),...Object.entries(MZ.ex)]){const v=m.pub==m.n,G=GENTE[k];if(!G)continue;if(k in MZ.mau)G.n=G.c=m.pub;Object.assign(G,v?{pup:BICHO(m.b).pup,iris:BICHO(m.b).iris}:{pup:'redonda',iris:['#b9a6c4','#4b3459','#efe6f3']})}},
 pinta(){this.mostra();if(!$('.me'))return;const o=this.o=this.geo(innerWidth,innerHeight),s=$('.me').style;$('.me').classList.toggle('enc',MZ.modo=='enc');$('.me').classList.toggle('aberto',MZ.mais);
  this.alto();this.gente();this.miolo();this.faixa();this.olhar();for(const[k,v]of Object.entries({cx:o.cx,cy:o.cy,r:o.r,y1:o.y1,fx:o.faixa}))s.setProperty('--'+k,v+'px');this.arruma()},
 alto(){const e=$('.me .alto');e.innerHTML=MZ.modo=='enc'?`<h1 class="disp">Montar encontro</h1><p>Toque em quem vai jogar e escolha as criaturas.</p>`:`<h1 class="disp">Rodada ${MZ.rod}</h1><p>${MZ.log[0]||'Só você vê esta tela.'}</p>`},
 gente(){const e=$('.me .gen');if(MZ.modo=='enc')return this.genteEnc(e);const p=MZ.pend,o=this.ordem(),pr=this.prox();
  e.setAttribute('aria-label','Quem está na luta');
  e.innerHTML=o.map(k=>{const q=this.g(k),i=this.inf(k),ini=MZ.ord.find(x=>x[0]==k)[1],cs=MZ.cond[k]||[],v=k==MZ.vez,al=p?.al.includes(k),[nA,tx]=al?this.ajusta(k,p.v,p.tipo):[],[mA]=al?this.ajusta(k,p.meia?p.v>>1:0,p.tipo):[],mi=MZ.arma&&!q.mau;
   return`<li data-k="${k}" class="${q.mau?'mau':'heroi'}${v?' vez':''}${k==this.alvo?' sel':''}${q.pv<=0?' caiu':''}${i.oc?' oc':''}${mi?' mirar':''}"><button class="qm" data-s="${k}" aria-pressed="${k==this.alvo}">${olhinho(this.rosto(k),{a:i.oc?.12:q.pv/q.max})}<b>${this.nome(k)}</b><i>${v?'joga agora':k==pr?'é o próximo':ini}</i><small>${q.pv<=0?(q.mau?'morreu':'caiu, 0 PV'):`${q.pv} de ${q.max} PV`}${MZ.temp[k]?` e ${MZ.temp[k]} temp.`:''}, CA ${q.ca}</small>${al?'':mi?'<small class="cd">Toque para atacar</small>':`<small class="cd">${[i.oc?'escondida':'',...cs].filter(Boolean).join(', ')||(q.mau?'aparece como '+i.pub:'Percepção passiva '+(10+q.pers['Percepção']))}</small>`}</button>${al?`<div class="ap" role="group" aria-label="${p.n} em ${this.nome(k)}"><button data-ap="${k}|f">Falhou${p.v?', '+nA:''}</button><button data-ap="${k}|p">Passou${p.v&&p.meia?', '+mA:''}</button>${p.mau?`<button data-ap="${k}|x">Não pegou</button>`:''}${tx?`<small>${tx}</small>`:''}</div>`:''}</li>`}).join('')},
 /* resistência e fraqueza já entram no número do botão */
 ajusta(k,v,t){const b=this.bic(k);if(!b)return[v,''];return b.imu.includes(t)?[0,'imune']:b.res.includes(t)?[v>>1,'resistente']:b.vul.includes(t)?[v*2,'fraco contra '+t]:[v,'']},
 miolo(){const e=$('.me .miolo');if(MZ.modo=='enc')return this.mioloEnc(e);const k=this.alvo,q=this.g(k),i=this.inf(k);
  const cab=`<h2 class="disp">${this.nome(k)}</h2>`,b=this.bic(k);
  if(MZ.res)return void(e.innerHTML=this.htRes());if(MZ.arma)return void(e.innerHTML=this.htAlvo());if(b&&q.pv>0&&this.face(k)=='atq')return void(e.innerHTML=this.htAtq(k,q,b));
  const mo=!q.mau&&q.pv<=0;
  e.innerHTML=`<div class="nerv"><p class="qd">${k==MZ.vez?'joga agora':'iniciativa '+MZ.ord.find(x=>x[0]==k)[1]}</p>${cab}<strong style="--f:${q.pv/q.max}">${q.pv}</strong><p class="de">de ${q.max} PV${MZ.temp[k]?`, mais ${MZ.temp[k]}`:''}. CA ${q.ca}</p>
   ${mo?this.htMorte(k):''}<form class="gp"><label><span class="so-leitor">Quanto</span><input id="mq2" inputmode="numeric" placeholder="Quanto?" autocomplete="off" value="${MZ.q}"></label><div><button data-gp="d">Dano</button><button type="button" data-gp="c">Curar</button><button type="button" data-gp="t">Temporário</button></div></form>
   <p class="lks">${b&&q.pv>0?'<button class="lk" data-face="atq">Ataques</button>':''}<button class="lk" data-mais="cond">Condições</button><button class="lk" data-mais>Ficha</button></p></div>`},
 htMorte(k){const m=MZ.morte[k]||{s:0,f:0};return`<div class="mt" role="group" aria-label="Contra a morte">${[['s','Passou'],['f','Falhou']].map(([t,n])=>`<button data-mt="${t}">${n} ${m[t]} de 3</button>`).join('')}</div>`},
 /* ---- a vez da criatura: o que ela faz já está no disco ---- */
 face(k){return MZ.face||(k==MZ.vez&&this.bic(k)?'atq':'vida')},
 usado(k,i){return!!MZ.gasto[k]?.[i]},
 dd(a){return a.d?`${a.d[0]}d${a.d[1]}${a.d[2]?'+'+a.d[2]:''}`:''},
 num(a){return a.at?'+'+a.at:a.cd?'CD '+a.cd:''},
 linha(a){return[this.num(a),a.d?this.dd(a)+(a.v>1?'':' '+a.tp):a.cond||'',a.v>1?a.v+' vezes':''].filter(Boolean).join(', ')||a.alc},
 miudo(a){return [a.v>1?a.v+' vezes':'',a.alc,a.sv?a.sv+(a.meia?', metade se passar':''):'',a.d&&a.cond?'deixa '+a.cond:'',a.rc?`recarga ${a.rc}\u2060–\u20606`:a.dia?'1 por dia':''].filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1)).join('. ')},
 volta1(a){return a.rc?`volta com ${a.rc} ou 6 no d6`:'só amanhã'},
 htAtq(k,q,b){return`<div class="nerv atq"><p class="qd">${k==MZ.vez?'joga agora':'fora da vez'}</p><h2 class="disp">${this.nome(k)}</h2><p class="de">${q.pv} de ${q.max} PV, CA ${q.ca}</p><ul>${b.ac.map((a,i)=>`<li><button data-at="${i}"${this.usado(k,i)?' disabled':''}><b>${a.n}</b><small>${this.usado(k,i)?this.volta1(a):this.linha(a)}</small></button></li>`).join('')}</ul><p class="lks"><button class="lk" data-face="vida">Dano e cura</button><button class="lk" data-mais="cond">Condições</button><button class="lk" data-mais>Ficha</button></p></div>`},
 htAlvo(){const A=MZ.arma,a=this.bic(A.k).ac[A.i];return`<div class="nerv alv"><p class="qd">${this.nome(A.k)}, ${a.n}</p><h2 class="disp">Em quem?</h2><p class="de">${this.linha(a)}</p>${this.htVant()}<p class="lks"><button class="lk" data-larga>Cancelar</button></p></div>`},
 htVant(){return`<div class="vt" role="group" aria-label="Como rola">${[[1,'Vantagem'],[0,'Normal'],[-1,'Desvantagem']].map(([v,n])=>`<button data-vt="${v}" aria-pressed="${MZ.arma.vant==v}">${n}</button>`).join('')}</div>`},
 htRes(){const R=MZ.res,falta=MZ.arma?.n||0;if(R.area)return`<div class="nerv res"><p class="qd">${this.nome(R.k)}, ${R.n}</p><strong>${R.v||'CD '+R.cd}</strong><p class="de">${R.v?R.tp+', ':''}${R.sv}${R.v?' CD '+R.cd:''}</p><p class="ex">Marque quem falhou.</p><p class="lks"><button class="lk" data-fecha>Pronto</button></p></div>`;
  return`<div class="nerv res${R.ok?'':' errou'}"><p class="qd">${R.a} em ${this.nome(R.al)}</p><h2 class="disp">${R.crit?'Crítico!':R.ok?'Acertou':'Errou'}</h2>${R.ok?`<strong>${R.dn}</strong><p class="de">de dano ${R.tp}</p>`:''}<p class="ct2">${R.n}${R.outro!=null?` (e ${R.outro})`:''} + ${R.bn} = <b>${R.tot}</b>, contra CA ${R.ca}</p>${R.cond?`<p class="ex">${this.nome(R.al)} ficou ${R.cond}.</p>`:''}${falta?`<p class="ex"><b>Falta ${falta}.</b> Toque no próximo alvo.</p>`:''}<p class="lks"><button class="lk" data-desfaz>Desfazer</button><button class="lk" data-fecha>${falta?'Parar aqui':'Pronto'}</button></p></div>`},
 ataca(i){const k=this.alvo,a=this.bic(k).ac[i];if(!a||this.usado(k,i))return;MZ.res=null;MZ.mais=false;
  if(a.at){MZ.arma={k,i,n:a.v||1,vant:0};this.abriu();$('.me .mirar .qm')?.focus({preventScroll:true});diz(`${a.n}. Em quem?`);return}
  this.foto();if(a.rc||a.dia)(MZ.gasto[k]||={})[i]=1;
  if(a.cria){const b=this.nasce(a.cria,0);this.nota(`${this.nome(k)} usou ${a.n}: surgiu ${b}.`);this.abriu();return}
  const v=a.d?this.dados(a.d):0,al=this.ordem().filter(x=>!this.g(x).mau&&this.g(x).pv>0);if(MZ.pend)MZ.fila=MZ.pend;
  MZ.pend={de:k,mau:1,n:a.n,v,tipo:a.tp||'',sv:a.sv,cd:a.cd,meia:a.meia||0,cond:a.cond,al};MZ.res={area:1,k,n:a.n,v,tp:a.tp,sv:a.sv,cd:a.cd};this.nota(`${this.nome(k)} usou ${a.n}.`);this.pulsa(k,1,0,180);al.forEach(x=>this.pulsa(x,0,140,300));this.abriu();this.bate()},
 abriu(){this.cena(innerWidth,innerHeight);this.pinta()},
 dados(d,v=1){let t=d[2];for(let i=0;i<d[0]*v;i++)t+=1+Math.floor(Math.random()*d[1]);return t},
 bateu(al){const A=MZ.arma,a=this.bic(A.k).ac[A.i],q=this.g(al);this.foto();const d20=()=>1+Math.floor(Math.random()*20),fx=+new URLSearchParams(location.search).get('dado'),x=fx||d20(),y=A.vant?d20():null,n=A.vant>0?Math.max(x,y):A.vant<0?Math.min(x,y):x,outro=A.vant?(n==x?y:x):null,tot=n+a.at,crit=n==20,ok=crit||n!=1&&tot>=q.ca,dn=ok?this.dados(a.d,crit?2:1):0,resta=A.n-1;
  this.pulsa(A.k,1,0,170);if(ok){const lg=MZ.log.length;this.dano(al,dn,130);MZ.log[0]=`${this.nome(A.k)} acertou ${this.nome(al)}: ${dn} de dano.`;if(a.cond&&q.pv>0&&!(MZ.cond[al]||[]).includes(a.cond))(MZ.cond[al]||=[]).push(a.cond)}else{this.pulsa(al,0,130,240);this.nota(`${this.nome(A.k)} errou ${this.nome(al)}.`)}
  MZ.res={k:A.k,a:a.n,al,n,outro,bn:a.at,tot,ca:q.ca,ok,crit,dn,tp:a.tp,cond:ok&&q.pv>0?a.cond:''};MZ.arma=resta>0?{...A,n:resta}:null;diz(`${ok?'Acertou':'Errou'}. ${tot} contra CA ${q.ca}.${ok?` ${dn} de dano.`:''}`);this.pinta();this.bate();($('.me .mirar .qm')||$('.me [data-fecha]'))?.focus({preventScroll:true})},
 /* ---- a ficha: um olho encarando e uma coisa por vez ---- */
 olhar(){const e=$('.me .olhar'),on=MZ.mais&&MZ.modo=='mesa',tn=$('.me .tinta');e.hidden=!on;$('.me .miolo').inert=on;$('.me .faixa').inert=on;if(!on){e.innerHTML='';return}
  const o=this.o,{w,h}=o,k=this.alvo,q=this.g(k),i=this.inf(k),b=this.bic(k),[c,,l]=(b?.iris||b&&TIPOS[TIPO_DE(b)].iris||q.iris),S=e.style;S.setProperty('--ac',c);S.setProperty('--al',l);
  $('path',tn).setAttribute('d',TINTA(w,h,o.L));
  const abas=b?[['atq','Ataques'],['cond','Condições'],['mesa','Na mesa']]:[['atq','O que resta'],['cond','Condições'],['mesa','De olho']],cs=MZ.cond[k]||[];
  e.innerHTML=`<header><h2 class="disp">${this.nome(k)}</h2><p>${b?`${b.tipo}, ND ${b.nd}`:`${q.clt}, nível ${q.nv}`}</p></header><dl class="nums"><div><dd>${q.pv}</dd><dt>de ${q.max} PV</dt></div><div><dd>${q.ca}</dd><dt>CA</dt></div></dl>
   <nav aria-label="Partes da ficha">${abas.map(([a,n])=>`<button data-aba="${a}" aria-pressed="${MZ.aba==a}">${n}${a=='cond'&&cs.length?` <i>${cs.length}</i>`:''}</button>`).join('')}<button class="lk" data-menos>Fechar</button></nav>
   <div class="corpo ${MZ.aba}">${MZ.aba=='cond'?this.htCond(k,cs):MZ.aba=='mesa'?this.htMesa(k,q,i,b):b?this.htFaz(k,b):this.htResta(q)}</div>`},
 htFaz(k,b){const def=[['Resiste',b.res],['Imune',b.imu],['Fraco',b.vul]].filter(x=>x[1].length);
  return`<ul class="gp2">${b.ac.map((a,i)=>`<li><button data-at="${i}"${this.usado(k,i)?' disabled':''}><span class="nu${a.at?'':' cd'}">${a.at?'+'+a.at:a.cd?`<small>CD</small>${a.cd}`:''}</span><span class="tx"><b>${a.n}</b>${a.d?`<em>${this.dd(a)} ${a.tp}</em>`:a.cond?`<em>${a.cond}</em>`:a.cria?`<em>surge um ${BICHO(a.cria).n}</em>`:''}<small>${this.usado(k,i)?'Usado, '+this.volta1(a):this.miudo(a)}</small></span></button></li>`).join('')}</ul>
   ${b.re.map(([n,t])=>`<p class="rea"><b>${n}</b>${t}<small>Reação</small></p>`).join('')}${def.length?`<dl class="def">${def.map(([n,l])=>`<div><dt>${n}</dt><dd>${l.join(', ')}</dd></div>`).join('')}</dl>`:''}`},
 htResta(q){return`<ul class="esp2">${(q.esp_||[]).map((t,j)=>!t?'':`<li><b>${j+1}º</b><span>${Array.from({length:t},(_,z)=>lasca(z>=q.gasto[j])).join('')}</span></li>`).join('')}</ul><ul class="uso2">${q.usos.map(([n,t])=>`<li><b>${t-(q.uso[n]||0)}<small> de ${t}</small></b><span>${n}</span></li>`).join('')}</ul>`},
 htCond(k,cs){const pz=MZ.prazo[k]||{};return`<div class="cds">${CONDS.map(c=>`<button data-c="${c}" aria-pressed="${cs.includes(c)}">${c}</button>`).join('')}</div>${cs.length?`<div class="pzs"><h3>Quando acaba</h3>${cs.map(c=>`<button class="pz" data-pz="${c}"><b>${c}</b> ${PRAZOS.find(x=>x[0]==(pz[c]||''))[1]}</button>`).join('')}</div>`:''}`},
 htMesa(k,q,i,b){const fim=`<label class="cp ini">Iniciativa<input id="mini" inputmode="numeric" value="${MZ.ord.find(x=>x[0]==k)[1]}" autocomplete="off"></label><p class="bt">${b?'':'<button class="lk" data-ficha>Abrir a ficha</button>'}<button class="lk" data-tira>${MZ.conf==k?'Tirar mesmo':'Tirar da luta'}</button></p>`;
  return b?`<label class="cp">A mesa lê<input id="mpub" value="${i.pub}" autocomplete="off"></label><p class="bt"><button class="lk" data-oc>${i.oc?'Mostrar na luta':'Esconder da mesa'}</button>${i.pub==i.n?'':'<button class="lk" data-rev>Revelar o nome</button>'}</p><label class="cp">Só você lê<textarea id="mnota" rows="3" placeholder="Anote aqui">${MZ.nota[k]||''}</textarea></label>${fim}`
   :`<ul class="uso2 pas">${['Percepção','Intuição','Investigação'].map(p=>`<li><b>${10+q.pers[p]}</b><span>${p} passiva</span></li>`).join('')}${q.cd?`<li><b>${q.cd}</b><span>CD das magias</span></li>`:''}</ul>${fim}`},
 faixa(){const e=$('.me .faixa'),r=$('.me .recs'),enc=MZ.modo=='enc',p=MZ.pend;let rec='';
  if(!enc){if(p)rec=`<p><b>${this.nome(p.de)} ${p.mau?'usou':'lançou'} ${p.n}.</b> ${p.v?`${p.v} ${p.tipo}, `:''}${p.sv} CD ${p.cd}.</p><p class="bt">${p.al.length>1?'<button class="lk" data-todos>Todos falharam</button>':''}<button class="lk" data-ignora>Ignorar</button></p>`;
   else if(MZ.av.length)rec=`<p role="status">${MZ.av.slice(-2).join('<br>')}</p><p class="bt"><button class="lk" data-visto>Já vi</button></p>`;
   else rec=MZ.log.length>1?`<p class="lg">${MZ.log.slice(1,4).join('<br>')}</p>`:`<p class="lg">Nada para resolver agora.</p>`}
  const n=this.somaEnc(),tem=Object.values(MZ.enc).some(Boolean),lu=CP().luta,gr=PJS().some(k=>MZ.grupo[k]);
  if(enc)rec=`<p class="lg">Conta do Livro do Mestre: o XP das criaturas contra o que o grupo aguenta.</p>`;
  const vz=enc&&!lu?`<button class="amendoa" data-poe${tem&&gr?'':' disabled'}>Começar a luta<small>${!gr?'escolha quem joga':tem?`${nn(n.q,'criatura','criaturas')}${largo()?', iniciativa rolada':''}`:'escolha uma criatura'}</small></button>`:enc?`<button class="amendoa" data-poe${tem?'':' disabled'}>Pôr na luta<small>${tem?`${n.q} criatura${n.q>1?'s':''}${largo()?`, escondida${n.q>1?'s':''}`:''}`:'escolha uma criatura'}</small></button>`:`<button class="amendoa" data-prox>Próximo turno<small>${this.nome(this.prox())}</small></button>`;
  const L=largo();r.innerHTML=L?'':rec;r.hidden=L||enc||!(p||MZ.av.length);
  e.innerHTML=`${L?`<div class="recs">${rec}</div>`:''}${vz}<div class="ir">${MZ.volta?'<button data-desfaz>Desfazer</button>':''}${enc?(lu?'<button data-modo="mesa">Voltar à luta</button>'+(L?'':`<button data-acabou>${MZ.conf=='fim'?'Encerrar mesmo':'Encerrar luta'}</button>`):'<button data-tela="campanha">Voltar<span> à campanha</span></button>'):'<button data-ant>Voltar<span> turno</span></button><button data-modo="enc"><span>Montar </span>encontro</button><button data-tela="monstros">Monstros</button><button data-tela="itens">Itens</button><button data-prepara><span>Preparar </span>mapa</button>'+(L?`<button data-acabou>${MZ.conf=='fim'?'Encerrar mesmo':'Encerrar luta'}</button>`:'')}</div>`},
 /* ---- encontro: o nervo enche de sangue conforme pesa ---- */
 somaEnc(){let xp=0,q=0;for(const k in MZ.enc){xp+=BICHO(k).xp*MZ.enc[k];q+=MZ.enc[k]}const nv=[...Object.keys(MZ.grupo).filter(k=>MZ.grupo[k]).map(k=>GENTE[k].nv),...Array(MZ.outros).fill(11)];const lim=[0,1,2].map(j=>nv.reduce((s,n)=>s+FOLEGO[Math.min(12,n)-1][j],0));
  return{xp,q,lim,nome:!nv.length?'Sem grupo':!xp?'Vazio':xp<=lim[0]?'Baixa':xp<=lim[1]?'Moderada':xp<=lim[2]?'Alta':'Mortal',n:lim[2]?Math.min(1,xp/(lim[2]*1.25)):0}},
 mioloEnc(e){const s=this.somaEnc(),tx=`<p class="qd">dificuldade</p><h2 class="disp">${s.nome}</h2><p class="de">${milhar(s.xp)} XP</p><ul>${['Baixa','Moderada','Alta'].map((n,i)=>`<li><span>${n} até</span> <b>${milhar(s.lim[i])}</b></li>`).join('')}</ul>`;
  if(!$('.me .copo'))e.innerHTML=`<div class="copo"><div class="nerv"></div><div class="cheio" aria-hidden="true"><div class="nerv"></div></div></div>`,getComputedStyle($('.me .copo')).getPropertyValue('--n');
  $$('.me .copo .nerv').forEach(x=>x.innerHTML=tx);$('.me .copo').style.setProperty('--n',s.n)},
 genteEnc(e){const L=largo(),f=semAc(MZ.busca.trim()),mx=L?Math.max(4,Math.floor((this.o.y1-this.o.y0-120)/60)):99;const l=[...BICHOS.filter(b=>MZ.enc[b.id]),...BICHOS.filter(b=>!MZ.enc[b.id]&&(!f||semAc(b.n).includes(f)))].slice(0,Math.max(mx,Object.values(MZ.enc).filter(Boolean).length));
  e.setAttribute('aria-label','Grupo e criaturas');const at=document.activeElement?.id=='mb';
  const her=PJS().map(k=>`<li data-k="${k}" class="heroi${MZ.grupo[k]?'':' fora'}"><button class="qm" data-gr="${k}" aria-pressed="${!!MZ.grupo[k]}">${olhinho(GENTE[k],{a:MZ.grupo[k]?1:0})}<b>${GENTE[k].c}</b><i></i><small>${GENTE[k].clt}, nível ${GENTE[k].nv}</small><small class="cd">${MZ.grupo[k]?'':'não vai jogar'}</small></button></li>`).join('')+`<li data-k="outros" class="heroi${MZ.outros?'':' fora'}"><div class="qm so"><b>Mais gente</b><small>nível 11</small></div>${this.conta('outros',MZ.outros,'personagens a mais')}</li>`;
  e.innerHTML=her+l.map(b=>`<li data-k="b-${b.id}" class="mau${MZ.enc[b.id]?'':' fora'}"><div class="qm so">${olhinho(b,{a:MZ.enc[b.id]?1:.2})}<b>${b.n}</b><small>ND ${b.nd}, ${milhar(b.xp)} XP</small></div>${this.conta(b.id,MZ.enc[b.id]||0,b.n)}</li>`).join('');
  let i=$('#mb');if(!i){$('.me .rol').insertAdjacentHTML('beforeend','<label class="bus"><span class="so-leitor">Procurar criatura</span><input id="mb" type="search" placeholder="Qual criatura?" autocomplete="off" spellcheck="false"></label>');$('#mb').value=MZ.busca}},
 conta(id,n,q){return`<div class="ct" role="group" aria-label="${q}"><button data-mm="${id}|-1" aria-label="Menos"${n?'':' disabled'}>−</button><b>${n}</b><button data-mm="${id}|1" aria-label="Mais">+</button></div>`},
 /* ---- onde cada um fica ---- */
 arruma(){const o=this.o,li=$$('.me .gen li'),enc=MZ.modo=='enc';if(!enc)$('.me .bus')?.remove();
  if(o.L){const mar=o.w<1200?24:40,bw=Math.min(enc?330:340,o.cx-o.r-mar-Math.max(56,o.w*.075));
   for(const lado of ['heroi','mau']){const l=li.filter(x=>x.classList.contains(lado)),n=l.length,a=o.y0+(lado=='heroi'?(o.h<800?112:138):enc?122:78),b=o.y1-(enc?o.h<800?74:92:o.h<800?92:112),passo=n>1?Math.min((b-a)/(n-1),168):0,ini=n>1?a+((b-a)-passo*(n-1))/2:(a+b)/2;
    l.forEach((e,i)=>{const y=ini+passo*i,k=(y-o.cy)/(o.y1-o.y0)*2,ins=k*k*o.w*.034,x=lado=='heroi'?mar+ins:o.w-mar-ins-bw;e.style.cssText=`left:${x}px;top:${y}px;width:${bw}px`;e.classList.toggle('justo',passo>0&&passo<84);e.classList.toggle('aperto',passo>0&&passo<52)})}
   if(enc)$('.me .bus').style.cssText=`left:${o.w-mar-bw-o.w*.02}px;width:${bw}px;top:${o.y0+16}px`}
  else{li.forEach(e=>e.style.cssText='');if(enc)$('.me .bus').style.cssText=''}
  this.fundo();this.vasos();
  for(const e of li){const k=e.dataset.k;if(!(k in this.nv))this.nv[k]=this.nivel(k)}this.move()},
 nivel(k){if(MZ.modo=='enc'){if(k=='outros')return MZ.outros?1:0;if(k.startsWith('b-'))return MZ.enc[k.slice(2)]?1:0;return MZ.grupo[k]?1:0}const q=this.g(k);return q?Math.max(0,q.pv/q.max):0},
 /* ---- desenho ---- */
 tela2(c){const d=Math.min(2,devicePixelRatio||1),o=this.o;if(c.width!=Math.round(o.w*d)||c.height!=Math.round(o.h*d)){c.width=o.w*d;c.height=o.h*d}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,o.w,o.h);return x},
 sorte(s){return()=>(s=(s*16807)%2147483647)/2147483647},
 fundo(){const c=$('.me .ret'),o=this.o,ch=[o.w,o.h,o.L,MZ.modo].join();if(c.dataset.ch==ch&&c.width>1)return;const x=this.tela2(c);c.dataset.ch=ch;const R=this.sorte(77),{cx,cy,r,w,h}=o;
  x.fillStyle='#dfabd5';x.fillRect(0,0,w,h);
  /* fibras: saem do nervo e se curvam em volta do ponto da visão, como no fundo de olho de verdade */
  x.lineCap='round';const N=o.L?300:170,AL=o.L?Math.hypot(w,h)*.60:h*.75;
  for(let i=0;i<N;i++){const a=(i+R()*.7)/N*Math.PI*2,s=Math.cos(a)<0?-1:1,LG=AL*(.45+R()*.7),n=30;let px=cx+Math.cos(a)*r*1.03,py=cy+Math.sin(a)*r*1.03,an=a;const alvo=s>0?0:Math.PI,forca=.028+.05*Math.abs(Math.sin(a)),gr=.6+R()*.9;
   for(let j=0;j<n;j++){const t=j/n;let df=alvo-an;df=Math.atan2(Math.sin(df),Math.cos(df));an+=df*forca*(1+t*2.2);const nx=px+Math.cos(an)*LG/n,ny=py+Math.sin(an)*LG/n;x.strokeStyle=t<.5?'#d8a1ce':'#d196c7';x.lineWidth=gr*(.5+2.1*Math.sin(Math.PI*Math.min(1,t*1.05)));x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny}}
  /* troncos que sobem e descem para fora da tela */
  const tr=(a,L,wd,s)=>this.galho(x,cx+Math.cos(a)*r*.98,cy+Math.sin(a)*r*.98,a,L,wd,s,R,3);
  const J=[[-1.50,1],[-1.86,-1],...(o.L?[[1.42,1],[1.80,-1]]:[])];for(const[a,s]of J)tr(a,o.L?(o.y1-o.y0)*.42:120,o.L?7:4,s*.55);
  /* borda de baixo, comida a buril */
  const y=v=>o.L?o.y1+16-42*Math.pow(Math.abs(v-.5)*2,1.7)+8:o.y1;x.fillStyle='#19061f';x.beginPath();x.moveTo(0,h);for(let i=0;i<=60;i++)x.lineTo(i/60*w,y(i/60));x.lineTo(w,h);x.fill();
  /* sombra em talho: linhas que acompanham a curva e engrossam até virar tinta */
  for(let k=1;k<(o.L?8:0);k++){x.strokeStyle='#19061f';x.lineWidth=Math.max(.6,6.4-k*.78);x.beginPath();const up=k*7.2;for(let i=0;i<=90;i++){const v=i/90,yy=y(v)-up;x[i?'lineTo':'moveTo'](v*w,yy)}x.setLineDash(k>4?[70+k*9,k*3,26,k*2]:[]);x.lineDashOffset=k*47;x.stroke()}x.setLineDash([]);
  /* o nervo: aro gravado */
  for(let i=0;i<170;i++){const a=i/170*Math.PI*2,l=7+9*R(),b=.013;x.fillStyle='#5c0f3f';x.beginPath();x.moveTo(cx+Math.cos(a-b)*(r-2),cy+Math.sin(a-b)*(r-2));x.lineTo(cx+Math.cos(a)*(r+l),cy+Math.sin(a)*(r+l));x.lineTo(cx+Math.cos(a+b)*(r-2),cy+Math.sin(a+b)*(r-2));x.fill()}},
 galho(x,px,py,a,L,wd,cur,R,n){const N=18;let ax=px,ay=py;for(let j=0;j<N;j++){const t=j/N;a+=cur*.075+(R()-.5)*.16;const bx=ax+Math.cos(a)*L/N,by=ay+Math.sin(a)*L/N;x.strokeStyle='#a8508f';x.lineWidth=Math.max(.7,wd*(1-t*.75));x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();ax=bx;ay=by;if(n&&j>3&&R()<.17)this.galho(x,ax,ay,a+(R()<.5?-1:1)*(.45+R()*.5),L*(.3+R()*.25),wd*(1-t*.75)*.6,(R()-.5)*.8,R,n-1)}},
 caminho(e,i,n){const o=this.o,b=e.getBoundingClientRect(),P=[];const y=b.top+(o.L?0:44);
  if(!o.L){const x0=o.cx-o.r*.80,y0=o.cy+o.r*.62,xt=9;if(y<o.y0+20||y>o.y1+60)return null;for(let j=0;j<=16;j++){const t=j/16,u=1-t;P.push([u*u*u*x0+3*u*u*t*(xt-2)+3*u*t*t*xt+t*t*t*xt,u*u*u*y0+3*u*u*t*(y0+40)+3*u*t*t*(y-60)+t*t*t*(y-12)])}for(let j=1;j<=16;j++){const t=j/16;P.push([xt+(o.w-16-xt)*t,y-12*(1-Math.min(1,t*9))**2+Math.sin(t*9+i)*1.2])}return{P,h:16}}
  const s=e.classList.contains('heroi')?-1:1,f=n>1?i/(n-1)*2-1:0,a=f*1.12,x0=o.cx+s*Math.cos(a)*o.r,y0=o.cy+Math.sin(a)*o.r,xi=s<0?b.right:b.left,xo=s<0?b.left:b.right,D=Math.abs(xi-x0);
  const c1=[x0+s*Math.cos(a)*D*.5,y0+Math.sin(a)*D*.55],c2=[xi-s*D*.55,y];
  for(let j=0;j<=20;j++){const t=j/20,u=1-t;P.push([u*u*u*x0+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*xi,u*u*u*y0+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*y])}
  for(let j=1;j<=20;j++){const t=j/20;P.push([xi+(xo-xi)*t,y+Math.sin(t*7+i*2)*1.8*Math.min(1,t*4)])}return{P,h:20}},
 vasos(){const c=$('.me .vas');if(!c)return;const o=this.o,x=this.tela2(c),ag=performance.now(),li=$$('.me .gen li');if(MZ.mais&&!o.L)return;if(!o.L){x.beginPath();x.rect(0,o.y0,o.w,o.y1-o.y0);x.clip()}
  const nn={heroi:0,mau:0},ct={heroi:li.filter(e=>e.classList.contains('heroi')).length,mau:li.filter(e=>e.classList.contains('mau')).length};this.cam={};
  const raminho=(px,py,a,L,wd,R,n,cor)=>{const q=9;for(let i=0;i<q;i++){const t=i/q;a+=(R()-.5)*.42;const bx=px+Math.cos(a)*L/q,by=py+Math.sin(a)*L/q;x.strokeStyle=cor;x.lineCap='round';x.lineWidth=Math.max(.6,wd*(1-t*.8));x.beginPath();x.moveTo(px,py);x.lineTo(bx,by);x.stroke();px=bx;py=by;if(n&&i>1&&R()<.34)raminho(px,py,a+(R()<.5?-1:1)*(.5+R()*.5),L*(.35+R()*.25),wd*(1-t*.7)*.62,R,n-1,cor)}};
  li.forEach((e,j)=>{const ld=e.classList.contains('heroi')?'heroi':'mau',k=e.dataset.k,cm=this.caminho(e,o.L?nn[ld]:j,ct[ld]);nn[ld]++;if(!cm)return;const{P,h}=cm,N=P.length-1,vez=e.classList.contains('vez'),nv=this.nv[k]??this.nivel(k),tr=this.tre[k];
   /* pancada: o vaso chicoteia e assenta */
   if(tr){const t=(ag-tr)/520;if(t<0);else if(t<1)P.forEach((p,i)=>{p[1]+=Math.sin(i*.55-t*26)*9*(1-t)**2*Math.sin(Math.PI*Math.min(1,i/N))});else delete this.tre[k]}
   const G=o.L?1:.6,qt=MZ.modo=='enc'&&k.startsWith('b-')?Math.min(1.7,.7+BICHO(k.slice(2)).xp*(MZ.enc[k.slice(2)]||0)/4000):1,lar=i=>(i<=h?(17-9.5*Math.sqrt(i/h))+1.3*Math.sin(i*1.1+j*2):7.5-4*(i-h)/(N-h))*G*qt*(vez?1.25:1);
   const pu=this.pul.filter(p=>p.k==k),bojo=i=>{let b=0;for(const p of pu){const t=(ag-p.t)/p.d;if(t<0||t>1)continue;const u=p.v?1-t:t;b+=Math.exp(-((((i/N)-u)/.055)**2))}return b};
   const fita=(ate,f,cor)=>{const A=[],B=[];for(let i=0;i<=N;i++){if(i>ate)break;const p=P[i],q=P[Math.min(N,i+1)],z=P[Math.max(0,i-1)],dx=q[0]-z[0],dy=q[1]-z[1],l=Math.hypot(dx,dy)||1,m=f(i)/2;A.push([p[0]-dy/l*m,p[1]+dx/l*m]);B.push([p[0]+dy/l*m,p[1]-dx/l*m])}if(A.length<2)return;x.fillStyle=cor;x.beginPath();x.moveTo(...A[0]);for(const p of A.slice(1))x.lineTo(...p);for(const p of B.reverse())x.lineTo(...p);x.closePath();x.fill()};
   const ate=nv<=0?-1:h+(N-h)*nv;
   /* ramos finos, só no espaço entre o nervo e os nomes */
   if(o.L&&nv>0){const R=this.sorte(91+j*37),D=Math.abs(P[h][0]-P[0][0]);for(let i=4;i<h-2;i+=2+Math.floor(R()*2)){const p=P[i],z=P[i+1],a=Math.atan2(z[1]-p[1],z[0]-p[0]),ld2=R()<.5?-1:1;raminho(p[0],p[1],a+ld2*(.55+R()*.4),D*(.14+R()*.2),lar(i)*.34,R,2,vez?'#b01039':'#93325f')}}
   fita(N,i=>lar(i)+2.6,'#4d0a2c');fita(N,i=>lar(i)-.4,'#e9c3e1');
   if(ate>0){/* ponta exata, sem degrau */const F=Math.floor(ate),fr=ate-F,sv=P[F+1];if(sv&&fr>0){P[F+1]=[P[F][0]+(sv[0]-P[F][0])*fr,P[F][1]+(sv[1]-P[F][1])*fr]}fita(fr>0?F+1:F,i=>lar(i)*(1+1.5*bojo(i))+(bojo(i)>.1?2:0),vez?'#d01440':'#8c1238');
    /* volume a buril: luz corrida em cima, talhos curtos embaixo */
    x.lineCap='round';x.strokeStyle=vez?'#ff93a6':'#cf6a8b';for(let i=1;i<F;i++){const m=lar(i)*.24;x.lineWidth=Math.max(.7,lar(i)*.13*(1+Math.sin(i*1.9+j)));x.beginPath();x.moveTo(P[i][0],P[i][1]-m);x.lineTo(P[i+1][0],P[i+1][1]-lar(i+1)*.24);x.stroke()}
    x.strokeStyle=vez?'#7d0a28':'#4d0a2c';x.lineWidth=1.1*G;for(let i=0;i<F&&i<h+4;i++)for(let q=0;q<3;q++){const f=q/3,p=P[i],z=P[i+1],dx=z[0]-p[0],dy=z[1]-p[1],l=Math.hypot(dx,dy)||1,m=lar(i)/2,X=p[0]+dx*f,Y=p[1]+dy*f,sg=dx<0?-1:1;x.beginPath();x.moveTo(X-dy/l*m*.05*sg,Y+dx/l*m*.05*sg);x.lineTo(X-dy/l*m*.86*sg+dx/l*2,Y+dx/l*m*.86*sg+dy/l*2);x.stroke()}
    if(sv)P[F+1]=sv}
  })},
 move(){if(this.raf)return;const pq=matchMedia('(prefers-reduced-motion:reduce)').matches;let ant=performance.now();const anda=()=>{this.raf=0;if(tela!='mestre')return;const ag=performance.now(),dt=Math.min(.05,(ag-ant)/1000);ant=ag;let vivo=false;
   for(const e of $$('.me .gen li')){const k=e.dataset.k,v=this.nivel(k),a=this.nv[k]??v;if(pq||Math.abs(v-a)<.002)this.nv[k]=v;else{this.nv[k]=a+(v-a)*(1-Math.exp(-7*dt));vivo=true}}
   if(pq){this.pul=[];this.tre={}}this.pul=this.pul.filter(p=>ag-p.t<p.d);if(this.pul.length||Object.keys(this.tre).length)vivo=true;this.vasos();if(vivo)this.raf=requestAnimationFrame(anda)};this.raf=requestAnimationFrame(anda)},
 pulsa(k,v=0,at=0,d=300){this.pul.push({k,v,t:performance.now()+at,d})},
 bate(){$('.me .miolo>*')?.animate({scale:['1','1.045','1']},{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?1:260,easing:'cubic-bezier(.3,0,.2,1)'})},
 /* ---- o que o mestre faz ---- */
 foto(){const c=CP(),ct={luta:c.luta,O:ORDEM.map(o=>[...o]),C:{eu:C.eu,rod:C.rod,vez:C.vez,alvo:C.alvo,ali:C.ali,minha:C.minha,log:[...C.log]}},cp=structuredClone({...MZ,volta:null}),pv=Object.fromEntries(Object.keys(GENTE).map(k=>[k,GENTE[k].pv]));MZ.volta=()=>{const{modo,mais,sel,aba}=MZ;Object.assign(MZ,cp,{modo,mais,sel,aba,volta:null});for(const k in pv)if(GENTE[k])GENTE[k].pv=pv[k];c.luta=ct.luta;ORDEM.splice(0,ORDEM.length,...ct.O);Object.assign(C,ct.C);Combate.bar=null;if(!c.luta)MZ.modo='enc';diz('Desfeito.');this.pinta()}},
 nota(t){MZ.log.unshift(t);MZ.log.length=Math.min(MZ.log.length,20);diz(t)},
 dano(k,n,at=0){const q=this.g(k),antes=q.pv,nm=this.nome(k),t=Math.min(MZ.temp[k]||0,n);if(t){MZ.temp[k]-=t}q.pv=Math.max(0,q.pv-(n-t));this.tre[k]=performance.now()+at;this.pulsa(k,at?0:1,at,260);this.nota(`${nm} levou ${n} de dano.`);
  const cs=MZ.cond[k]||[];if(cs.includes('Concentração')&&n){if(q.pv<=0){this.solta(k,'Concentração');MZ.av.push(`${nm} caiu e perdeu a Concentração.`)}else MZ.av.push(`<b>${nm} está concentrad${q.clt?.endsWith('a')||q.mau?'a':'o'}:</b> Constituição CD ${Math.min(30,Math.max(10,n>>1))}.`)}
  if(!q.mau){if(antes>0&&q.pv<=0)MZ.av.push(n-antes>=q.max?`<b>${nm} morreu na hora:</b> o dano que sobrou passa da vida toda.`:`<b>${nm} caiu.</b> No turno, rola contra a morte.`);else if(antes<=0&&n){const m=MZ.morte[k]||={s:0,f:0};m.f=Math.min(3,m.f+1);MZ.av.push(m.f>2?`<b>${nm} morreu.</b> Terceira falha.`:`${nm} levou dano caído: mais uma falha.`)}}
  else if(antes>0&&q.pv<=0)this.nota(`${nm} morreu.`)},
 solta(k,c){MZ.cond[k]=(MZ.cond[k]||[]).filter(x=>x!=c);if(MZ.prazo[k])delete MZ.prazo[k][c]},
 golpe(t){const n=+MZ.q,k=this.alvo,q=this.g(k);if(!n){const i=$('#mq2');i?.focus();diz('Escreva quanto.');return}this.foto();if(t=='d')this.dano(k,n);else if(t=='c'){const v=Math.min(n,q.max-q.pv);q.pv+=v;if(v)delete MZ.morte[k];this.pulsa(k);this.nota(`${this.nome(k)} recuperou ${v}.`)}else{MZ.temp[k]=Math.max(MZ.temp[k]||0,n);this.pulsa(k);this.nota(`${this.nome(k)} ganhou ${n} PV temporários.`)}
  MZ.q='';this.pinta();this.bate();if(largo())$('#mq2')?.focus({preventScroll:true})},
 aplica(k,r){const p=MZ.pend;if(!p)return;if(r!='x'){const[n]=this.ajusta(k,r=='f'?p.v:p.meia?p.v>>1:0,p.tipo);if(n)this.dano(k,n);if(r=='f'&&p.cond&&this.g(k).pv>0&&!(MZ.cond[k]||[]).includes(p.cond)){(MZ.cond[k]||=[]).push(p.cond);if(!n)this.nota(`${this.nome(k)} ficou ${p.cond}.`)}}p.al=p.al.filter(x=>x!=k);if(!p.al.length)this.resolvido()},
 resolvido(){MZ.pend=MZ.fila;MZ.fila=null;if(MZ.res?.area)MZ.res=null},
 limpa(){MZ.arma=null;MZ.res=null;MZ.face=''},
 passa(d){this.foto();const de=MZ.vez,o=this.ordem(),i0=o.indexOf(de),nv=this.prox(d),vira=d>0?o.indexOf(nv)<=i0:o.indexOf(nv)>=i0;
  if(d<0&&vira&&MZ.rod<2){MZ.volta=null;diz('Já é o primeiro turno.');return}
  if(d>0){for(const[c,p]of Object.entries(MZ.prazo[de]||{}))if(p=='fim')this.acaba(de,c);for(const[c,p]of Object.entries(MZ.prazo[nv]||{}))if(p=='ini')this.acaba(nv,c)}
  if(vira)MZ.rod+=d;MZ.vez=nv;MZ.sel=null;MZ.mais=false;this.limpa();
  if(d>0&&this.bic(nv))for(const i in MZ.gasto[nv]||{}){const a=this.bic(nv).ac[i];if(!a.rc)continue;const z=1+Math.floor(Math.random()*6);if(z>=a.rc){delete MZ.gasto[nv][i];MZ.av.push(`<b>${a.n} voltou.</b> Tirou ${z} no d6.`)}else MZ.av.push(`${a.n} não voltou. Tirou ${z} no d6.`)}this.pulsa(de,1,0,190);this.pulsa(nv,0,150,300);
  const q=this.g(nv);if(d>0&&!q.mau&&q.pv<=0)MZ.av.push(`<b>${this.nome(nv)} está com 0 PV:</b> rola contra a morte.`);diz(`Vez de ${this.nome(nv)}.`);this.pinta();this.bate()},
 acaba(k,c){this.solta(k,c);MZ.av.push(`${this.nome(k)}: ${c} acabou.`)},
 troca(m){MZ.modo=m;MZ.mais=false;this.limpa();MZ.busca='';this.nv={};$('.me .bus')?.remove();$('.me .miolo').innerHTML='';this.pinta();if($(".me .rol"))$(".me .rol").scrollTop=0;for(const e of $$('.me .gen li')){const k=e.dataset.k;if(this.nivel(k)){this.nv[k]=0}}this.move()},
 nasce(id,oc,num){const b=BICHO(id),c=Math.max(0,...MZ.ord.map(([k])=>+(/^Criatura (\d+)$/.exec(this.inf(k).pub||'')||[])[1]||0)),ja=MZ.ord.filter(([k])=>this.inf(k).b==id).length,pf=atual=='poco'?'x':atual+'x',k=pf+(1+Math.max(0,...Object.keys(MZ.ex).map(x=>+x.slice(pf.length)))),nm=num||ja?`${b.n} ${ja+1}`:b.n;MZ.ex[k]={n:nm,c:nm,mau:1,b:id,pub:'Criatura '+(c+1),oc,pv:b.pv,max:b.pv,ca:b.ca};MZ.ord.push([k,10+b.ini]);return nm},
 /* a primeira criatura entra e todo mundo rola iniciativa */
 comeca(){const c=CP(),g=PJS().filter(k=>MZ.grupo[k]);this.foto();const v=MZ.volta;for(const id in MZ.enc)for(let i=0;i<MZ.enc[id];i++){this.nasce(id,0,MZ.enc[id]>1);MZ.ord.at(-1)[1]+=d(20)-10}
  for(const k of g)MZ.ord.push([k,d(20)+GENTE[k].ini]);const o=this.ordem();Object.assign(MZ,{enc:{},rod:1,vez:o[0],sel:null,log:[],av:[]});
  poeE(C,{...structuredClone(ZERO.C),rot:(C.rot||0)+1,eu:g.find(meu)||g[0]});c.luta=1;P.sabe.clear();naMesa();C.alvo=MAUS()[0];Combate.bar=null;MZ.volta=v;this.nota(`A luta começou. ${this.nome(o[0])} abre a rodada.`);this.troca('mesa')},
 encerra(){const c=CP();this.foto();const v=MZ.volta;C.rot=(C.rot||0)+1;clearTimeout(C.tm);C.minha=true;C.vez=0;Object.assign(MZ,{ord:[],ex:{},mau:{},cond:{},prazo:{},temp:{},nota:{},gasto:{},pend:null,fila:null,av:[],log:[],sel:null,vez:'',rod:1,conf:'',volta:v});ORDEM.length=0;c.luta=0;for(const k of PJS())MZ.grupo[k]??=1;this.troca('enc');diz('A luta acabou.')},
 poe(){if(!CP().luta)return this.comeca();this.foto();let q=0;for(const id in MZ.enc)for(let i=0;i<MZ.enc[id];i++){this.nasce(id,1,MZ.enc[id]>1);q++}
  MZ.enc={};this.nota(`${q} criatura${q>1?'s entraram':' entrou'} na luta, escondida${q>1?'s':''}.`);this.troca('mesa')},
 clique(e){const b=e.target.closest('button');if(!b){return}const D=b.dataset,k=this.alvo,i=this.inf(k);
  if(D.s&&MZ.arma&&!this.g(D.s).mau)this.bateu(D.s);
  else if(D.s){if(MZ.sel!=D.s||k!=D.s){this.limpa();MZ.sel=D.s;MZ.conf='';MZ.q='';this.pulsa(D.s,1,0,240);this.pinta();$(`.me [data-s="${D.s}"]`)?.focus({preventScroll:true})}else if(largo())$('#mq2')?.focus()}
  else if(D.gp){e.preventDefault();this.golpe(D.gp)}
  else if(D.ap){this.foto();const[a,r]=D.ap.split('|');this.aplica(a,r);this.pinta()}
  else if('todos' in D){this.foto();for(const a of[...MZ.pend.al])this.aplica(a,'f');this.pinta()}
  else if('ignora' in D){this.foto();this.resolvido();this.pinta()}
  else if(D.at)this.ataca(+D.at);
  else if(D.face){MZ.face=D.face;this.pinta();$(`.me ${D.face=='vida'?'#mq2':'[data-at]'}`)?.focus({preventScroll:true})}
  else if(D.vt){MZ.arma.vant=+D.vt;this.pinta();$(`.me [data-vt="${D.vt}"]`)?.focus({preventScroll:true})}
  else if('larga' in D||'fecha' in D){MZ.arma=null;MZ.res=null;this.pinta();$('.me .miolo button')?.focus({preventScroll:true})}
  else if(D.aba){MZ.aba=D.aba;this.olhar();$(`.me [data-aba="${D.aba}"]`)?.focus({preventScroll:true})}
  else if('acabou' in D){if(MZ.conf!='fim'){MZ.conf='fim';this.faixa();$('.me [data-acabou]').focus({preventScroll:true})}else this.encerra()}
  else if('visto' in D){MZ.av=[];this.pinta()}
  else if('prox' in D)this.passa(1);else if('ant' in D)this.passa(-1);
  else if('desfaz' in D)MZ.volta?.();
  else if('mais' in D){MZ.mais=true;MZ.aba=D.mais||'atq';this.cena(innerWidth,innerHeight);if(!Olho.calmo)Olho.E.hu=-.5;this.pinta();$('.me .olhar [aria-pressed=true]').focus({preventScroll:true})}else if('menos' in D)this.fecha();
  else if(D.c){this.foto();queueMicrotask(()=>MZ.mais&&this.cena(innerWidth,innerHeight));const l=MZ.cond[k]||=[];if(l.includes(D.c))this.solta(k,D.c);else l.push(D.c);this.nota(`${this.nome(k)}: ${l.includes(D.c)&&MZ.cond[k].includes(D.c)?D.c:'sem '+D.c}.`);this.pinta();$(`.me [data-c="${D.c}"]`)?.focus({preventScroll:true})}
  else if(D.pz){const z=MZ.prazo[k]||={},j=PRAZOS.findIndex(x=>x[0]==(z[D.pz]||''));z[D.pz]=PRAZOS[(j+1)%PRAZOS.length][0];this.pinta();$(`.me [data-pz="${D.pz}"]`)?.focus({preventScroll:true})}
  else if('oc' in D){this.foto();i.oc=i.oc?0:1;this.nota(`${i.n} ${i.oc?'sumiu da':'apareceu na'} lista da mesa.`);this.pinta()}
  else if('rev' in D){this.foto();i.pub=i.n;this.nota(`A mesa agora lê “${i.n}”.`);this.pinta()}
  else if('ficha' in D){F.q=k;vai('ficha')}
  else if('tira' in D){if(MZ.conf!=k){MZ.conf=k;this.pinta();$('.me [data-tira]')?.focus({preventScroll:true});return}this.foto();MZ.conf='';const nm=this.nome(k);if(MZ.vez==k)MZ.vez=this.prox();MZ.ord=MZ.ord.filter(o=>o[0]!=k);MZ.sel=null;MZ.mais=false;this.limpa();this.cena(innerWidth,innerHeight);if(MZ.pend)MZ.pend.al=MZ.pend.al.filter(x=>x!=k),MZ.pend.al.length||(MZ.pend=null);this.nota(`${nm} saiu da luta.`);this.pinta()}
  else if(D.mt){this.foto();const m=MZ.morte[k]||={s:0,f:0};m[D.mt]=(m[D.mt]+1)%4;if(m.s>2)MZ.av.push(`<b>${this.nome(k)} está estável.</b>`);if(m.f>2)MZ.av.push(`<b>${this.nome(k)} morreu.</b> Terceira falha.`);this.pinta()}
  else if(D.modo)this.troca(D.modo);
  else if('prepara' in D){P.prep=true;vai('mapa')}
  else if(D.gr){MZ.grupo[D.gr]=MZ.grupo[D.gr]?0:1;this.pinta();$(`.me [data-gr="${D.gr}"]`)?.focus({preventScroll:true})}
  else if(D.mm){const[id,d]=D.mm.split('|');if(id=='outros')MZ.outros=Math.max(0,Math.min(8,MZ.outros+ +d));else{MZ.enc[id]=Math.max(0,Math.min(12,(MZ.enc[id]||0)+ +d));if(!MZ.enc[id])delete MZ.enc[id]}const kk=id=='outros'?id:'b-'+id;if(+d>0)this.pulsa(kk,1,0,300);this.pinta();this.move();($(`.me [data-mm="${D.mm}"]:not(:disabled)`)||$(`.me [data-mm="${id}|1"]`))?.focus({preventScroll:true})}
  else if('poe' in D)this.poe()},
 fecha(){MZ.mais=false;MZ.conf='';this.abriu();$('.me [data-mais]')?.focus({preventScroll:true})},
 tecla(e){const k=e.key,inp=e.target.matches?.('input,textarea');if(k=='Escape'){if(MZ.mais){this.fecha();return true}if(MZ.arma||MZ.res){MZ.arma=null;MZ.res=null;this.pinta();return true}if(MZ.modo=='enc'&&CP().luta){this.troca('mesa');return true}if(MZ.sel){MZ.sel=null;this.pinta();return true}return}
  if(MZ.modo=='enc')return;if(MZ.mais){if((k=='ArrowDown'||k=='ArrowUp')&&!inp){const o=this.ordem(),i=o.indexOf(this.alvo);MZ.sel=o[(i+(k=='ArrowDown'?1:-1)+o.length)%o.length];this.abriu();return true}return}
  if(k=='ArrowDown'||k=='ArrowUp'){const o=this.ordem(),i=o.indexOf(this.alvo);MZ.sel=o[(i+(k=='ArrowDown'?1:-1)+o.length)%o.length];this.pinta();$(`.me [data-s="${MZ.sel}"]`)?.focus({preventScroll:true});return true}
  if(k=='Enter'&&inp){this.golpe('d');return true}if(inp)return;
  if(/^\d$/.test(k)){let i=$('#mq2');if(!i){if(MZ.arma||MZ.res)return;MZ.face='vida';this.miolo();i=$('#mq2');if(!i)return}i.focus({preventScroll:true});MZ.q=k;i.value=k;return true}
  if(k=='n'||k=='N'){this.passa(1);return true}}
};
