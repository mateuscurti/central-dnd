/* Painel do mestre: o fundo do olho. Cada um da luta é um vaso que sai do nervo; o sangue dentro é a vida.
   Vida, turno, condição, desfazer e gravação são os botões de sempre (data-m, data-mx, data-ci, data-ce).
   Aqui só se decide o desenho e se junta "rolar, comparar com a CA e tirar" em um toque, chamando essas mesmas funções. */
import{C,$,$$,Olho,esc,largo,sg,olhoF,olhinho,CINZA,PELE0,CORES0,coresIris,lasca,diz}from'../base.js';
import{TIPOS,TIPO_DE,veste,formaDe}from'../tipos.js';
import{fichaCr,acoes}from'../fichacr.js';
import{CONDTX}from'../condicoes.js';
const molde=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content},P=e=>e?e.outerHTML:'',mil=n=>n.toLocaleString('pt-BR'),nn=(n,a,b)=>n+' '+(n==1?a:b);
/* só desta tela, nada disto vai para o banco */
export const MZ={modo:'mesa',c:'',sel:null,mais:'',aba:'atq',face:'',arma:null,res:null,area:null,busca:'',usou:{},enc:{}};
export const ENCARA=(w,h,L)=>L?{cx:w*.292,cy:h*.385,s:Math.min(w*.140,h*.25)}:{cx:w*.5,cy:148,s:Math.min(w*.235,120)};
export const TINTA=(w,h,L)=>L?`M${w*.615} 0C${w*.585} ${h*.2} ${w*.625} ${h*.40} ${w*.555} ${h*.555}C${w*.49} ${h*.70} ${w*.30} ${h*.655} 0 ${h*.665}V${h}H${w}V0Z`:`M0 236Q${w*.5} 262 ${w} 226V${h}H0Z`;
const FC={};/* leitura da ficha de cada criatura: o texto não muda no meio da luta */
export const criaDe=x=>{if(!x)return null;const k=fichaCr(x),ch=x.id+'|'+x.n+'|'+(k&&(k.t||(k.ac||[]).length));return FC[ch]||={x,k,tipo:(k&&k.tipo)||String(x.sub||'').split(',')[0],ac:acoes(k),nd:String(k&&k.nd||'').split(/[\s(]/)[0]}};
const rostoT=t=>({pup:t,iris:TIPOS[t].iris});
export const rostoCr=x=>rostoT(TIPO_DE(criaDe(x)));
/* rola pelo site (vai para as rolagens da mesa como qualquer outra) e fecha o painel de dados */
const joga=(r,x,n,o={})=>{const d=document.createElement('div');d.className='cri';d.innerHTML=`<button data-r="${r}" data-x="${esc(x)}" data-n="${esc(n)}"${o.atk?' data-atk="1"':''}></button>`;C.rola(d.firstChild);if(o.vant)$(`#rol [data-ra=modo][data-x="${o.vant}"]`)?.click();if(o.crit)$('#rol [data-ra=crit][data-x="1"]')?.click();const c=C.RC;$('#rol [data-ra=fecha]')?.click();return c};
const tira=(k,n,q)=>{C.V['q-'+k]=String(n);C.clicaMesa({dataset:{m:'golpeC',a:k+','+q}})};

export const Mestre={fixa:1,
 get c(){return C.S.camp},get cb(){return C.mz(this.c).cb||null},
 e(k){return this.cb?.ord.find(e=>e.k==k)},
 cr(e){return e&&e.t=='m'?criaDe(C.achaCr(e)):null},
 q(e){const f=e.t=='j'&&C.pegaF(e.fid);if(f){const v=C.vidaF(f),r=C.cal(f);return{f,r,pv:v.pv,mx:v.mx||1,t:v.t,ca:r.ca?r.ca.v:''}}const car=C.semF(e);if(car)return{car,pv:1,mx:1,t:0,ca:''};return{pv:+e.pv||0,mx:+e.pvm||1,t:+e.tmp||0,ca:e.ca??''}},
 nome(k){const e=this.e(k);return e?C.nomeC(e):''},
 rosto(e){const f=e.t=='j'&&C.pegaF(e.fid);if(f)return olhoF(f);const b=this.cr(e);return b&&b.k?rostoT(TIPO_DE(b)):CINZA},
 vivo(e){return e.t=='j'||e.pv>0},
 prox(d=1){const cb=this.cb,o=C.ordem(cb);if(!o.length)return null;if(!cb.rod)return o.find(e=>this.vivo(e))||o[0];let i=o.findIndex(e=>e.k==cb.vez),n=0;do{i=(i+d+o.length)%o.length;n++}while(!this.vivo(o[i])&&n<=o.length);return o[i]},
 get alvo(){const cb=this.cb;if(!cb)return'';return(this.e(MZ.sel)||this.e(cb.vez)||C.ordem(cb)[0]||{}).k||''},
 entra(){if(MZ.c!=this.c)Object.assign(MZ,{c:this.c,sel:null,mais:'',arma:null,res:null,area:null,busca:'',usou:{}});MZ.modo=MZ.querEnc||!this.cb?'enc':'mesa';MZ.mais=MZ.querNova&&MZ.modo=='mesa'?'nova':'';MZ.querEnc=MZ.querNova=0;this.nv={};this.pul=[];this.tre={};this.pvs={};this.uVez=''},
 /* ---- lugar ---- */
 geo(w,h){const L=largo(),faixa=L?(h<800?148:164):MZ.modo=="enc"?92:138,topo=L?64:52;
  if(!L)return{L,w,h,faixa,cx:w/2,cy:topo+Math.min(154,w*.4)+2,r:Math.min(154,w*.4),y0:topo,y1:h-faixa};
  const y0=topo,y1=h-faixa,cy=y0+(y1-y0)*.5,r=Math.min((y1-y0)*.335,w*.155,250);return{L,w,h,faixa,cx:w/2,cy,r,y0,y1}},
 cena(w,h){const o=this.o=this.geo(w,h);Olho.aneis([]);Olho.plateia(null);if(MZ.mais&&MZ.mais!='gasto'&&MZ.mais!='nova'&&MZ.modo=='mesa'&&this.alvo)return this.encara(w,h);Olho.pele(0);Olho.materia(0);
  if(MZ.mais){Olho.cores({...PELE0,...CORES0});Olho.pupila('redonda');Olho.camera({...ENCARA(w,h,largo()),tilt:.04,w:1.95,r:.6});Olho.vai({hu:.7,hl:.6,ps:1,gx:.13,gy:-.02,brilho:1,sangue:.3,calmo:.2,vinco:.42});return}
  Olho.cores({...PELE0,...CORES0});Olho.camera({cx:o.cx,cy:o.cy,s:Math.max(w,h)/.5,tilt:0,w:6,r:.6});Olho.pupila('cheia');Olho.vai({hu:3,hl:3,ps:1.6,gx:0,gy:0,brilho:0,sangue:0,calmo:.5})},
 /* abrir a ficha é olhar no olho da criatura: pele, íris e pupila são do tipo dela */
 encara(w,h){const e=this.e(this.alvo),q=this.q(e),b=this.cr(e),cs=e.cond||[],L=largo(),f=b&&b.k?formaDe(TIPO_DE(b)):{hu:.8,hl:.66,tilt:.066,r:.6};
  if(b&&b.k)veste(b);else{const r=this.rosto(e);Olho.cores({...PELE0,...coresIris(r.iris)});Olho.pupila(r.pup);Olho.pele(0);Olho.materia(0)}
  Olho.camera({...ENCARA(w,h,L),tilt:f.tilt*.6,w:1.95,r:f.r});Olho.quieta($$('#topo nav button,#topo .marca').concat(L?[]:$$('#topo .lupa')));
  const fe=q.pv<=0||cs.includes('Inconsciente')||cs.includes('Cego');Olho.vai({hu:fe?-f.hl*.94:e.oc?f.hu*.42:f.hu,hl:f.hl,ps:1,gx:.13,gy:-.02,brilho:1,sangue:(1-Math.min(1,q.pv/q.mx))*.9,calmo:.2,vinco:.42})},

 /* ================= HTML ================= */
 html(l){const o=this.velho=molde(l()),abre=C.NV!='ok'||!this.cb&&!(C.mzVeio&&C.fichasOk(this.c));if(abre)MZ.c=null;else if(MZ.c!=this.c)this.entra();if(!this.cb&&MZ.modo=='mesa'){MZ.modo='enc';MZ.mais=''}if(MZ.mais&&MZ.mais!='gasto'&&MZ.mais!='nova'&&this.alvo&&this.q(this.e(this.alvo)).car)MZ.mais='';const g=this.o=this.geo(innerWidth,innerHeight),enc=MZ.modo=='enc',ab=!!MZ.mais;
  if(abre)return`<section class="t me enc" style="--cx:${g.cx}px;--cy:${g.cy}px;--r:${g.r}px;--y1:${g.y1}px;--fx:${g.faixa}px"><div class="tl2"></div><div class="miolo"><div class="nerv"><h2 class="disp">Abrindo</h2><p class="de">Buscando a campanha</p></div></div></section>`;
  return`<section class="t me${enc?' enc':''}${ab?' aberto':''}" aria-label="Painel do mestre" style="--cx:${g.cx}px;--cy:${g.cy}px;--r:${g.r}px;--y1:${g.y1}px;--fx:${g.faixa}px"><div class="tl2"></div>
  <div class="alto">${this.htAlto()}</div><div class="rol" data-rola="mestre"><div class="recs"${g.L||enc?' hidden':''}>${g.L||enc?'':this.htRecs()}</div>${enc?this.htBusca():''}<ol class="gen" aria-label="${enc?'Grupo e criaturas':'Quem está na luta'}">${enc?this.htGenteEnc():this.htGente()}</ol></div><div class="miolo"${ab?' inert':''}>${enc?this.htMioloEnc():this.htMiolo()}</div><div class="faixa"${ab?' inert':''}>${this.htFaixa()}</div><svg class="tinta" aria-hidden="true"><path d="${TINTA(g.w,g.h,g.L)}"/></svg>${ab?this.htOlhar():''}
  <div hidden><button data-mx="encCb" data-a="${this.c}"></button><button data-mx="encLp" data-a="${this.c}"></button><form data-mxf="encAdd"><input id="u-encx" data-u="encx"></form></div></section>`},
 htAlto(){const cb=this.cb;if(MZ.modo=='enc')return`<h1 class="disp">${cb?'Reforço':'Montar a luta'}</h1><p>${cb?'Eles entram na luta já aberta.':'Marque quem joga e as criaturas.'}</p>`;
  const u=(cb.log||[]).at(-1);return`<h1 class="disp">${cb.rod?'Rodada '+cb.rod:'Preparando'}</h1><p>${u?esc(`${u[2]} ${u[3]}`):'Só você vê esta tela.'}</p>`},
 pend(){const l=C.pendL(this.c);return l[0]||null},
 htGente(){const cb=this.cb,p=MZ.area?null:this.pend(),A=MZ.area,o=C.ordem(cb),pr=this.prox();
  return o.map(e=>{const q=this.q(e),k=e.k,ek=esc(k),cs=(e.cond||[]).map(x=>C.condP(e,x)),v=k==cb.vez,mau=e.t=='m',sem=C.REG.nu(e.ini)===null,mi=MZ.arma&&!mau&&!q.car,dis=q.car?' disabled':'';let ap='';
   if(A&&A.al.includes(k)){const[f,tx]=C.ajT(e,A,A.v),[m]=C.ajT(e,A,A.meia?A.v>>1:0);ap=`<div class="ap" role="group" aria-label="${esc(A.n)} em ${esc(this.nome(k))}"><button data-ar="${ek}|f"${dis}>Falhou${A.v?', '+f:''}</button><button data-ar="${ek}|p"${dis}>Passou${A.v&&A.meia?', '+m:''}</button><button data-ar="${ek}|x">Não pegou</button>${tx?`<small>${tx}</small>`:''}</div>`}
   else if(p&&p.al.some(a=>a.k==k)){const n=C.REG.nu(p.tot)||0,cu=!!p.cu,id=esc(p.u+'|'+p.i+'|'+k),[f,tx]=C.ajT(e,p,n),[m]=C.ajT(e,p,p.me=='metade'?Math.floor(n/2):0);ap=`<div class="ap" role="group" aria-label="${esc(p.o)} em ${esc(this.nome(k))}">${p.cd&&!cu?`<button data-m="pdAp" data-a="${id}|f"${dis}>Falhou${n?', '+f:''}</button><button data-m="pdAp" data-a="${id}|p"${dis}>Passou${n&&p.me=='metade'?', '+m:''}</button>`:`<button data-m="pdAp" data-a="${id}|f"${dis}>${n?cu?'Curar '+n:'Tirar '+f:'Aplicar'}</button>`}<button data-m="pdAp" data-a="${id}|x">Ignorar</button>${tx?`<small>${tx}</small>`:''}</div>`}
   const l2=[e.oc?'escondida':'',...cs].filter(Boolean).join(', ')||(mau?(e.pub==e.n?'a mesa lê o nome':'aparece como '+C.nomePub(e)):q.r&&q.r.pas?'Percepção passiva '+q.r.pas.v:'');
   return`<li data-k="${ek}" class="${mau?'cria':'heroi'}${v?' vez':''}${k==this.alvo?' sel':''}${q.pv<=0?' caiu':''}${e.oc?' oc':''}${mi?' mirar':''}"><button class="qm" id="ms-${ek}" data-s="${ek}" aria-pressed="${k==this.alvo}">${olhinho(this.rosto(e),{a:e.oc?.12:Math.min(1,q.pv/q.mx)})}<b>${esc(C.nomeC(e))}</b><i>${v?'joga agora':cb.rod&&pr&&k==pr.k?'é o próximo':sem?'':esc(e.ini)}</i><small>${q.car?q.car:q.pv<=0?(mau?'morreu':'caiu, 0 PV'):`${q.pv} de ${q.mx} PV`}${q.t?` e ${q.t} temp.`:''}${q.ca!==''?`, CA ${esc(q.ca)}`:''}</small>${ap?'':mi?'<small class="cd">Toque para atacar</small>':`<small class="cd${cs.length||e.oc?' vale':''}">${esc(l2)}</small>`}</button>${sem?`<label class="ini2">Iniciativa<input data-ci="${ek}" id="ci-${ek}" inputmode="numeric" value="" autocomplete="off"></label>`:''}${ap}</li>`}).join('')},
 htMiolo(){const k=this.alvo,e=this.e(k),cb=this.cb;if(!e)return'<div class="nerv"><h2 class="disp">Ninguém aqui</h2><p class="de">Toque em Reforço para pôr gente e criaturas.</p></div>';
  if(MZ.res)return this.htRes();if(MZ.arma)return this.htAlvo();const q=this.q(e),b=this.cr(e);if(b&&b.ac.some(a=>a.usa)&&q.pv>0&&this.face(k)=='atq')return this.htAtq(e,q,b);
  const g=(m,t)=>`<button data-m="golpeC" data-a="${esc(k)},${m}"${q.car?' disabled':''}>${t}</button>`,mo=e.t=='j'&&q.pv<=0&&q.f;
  return`<div class="nerv"><p class="qd">${k==cb.vez?'joga agora':C.REG.nu(e.ini)===null?'sem iniciativa':'iniciativa '+esc(e.ini)}</p><h2 class="disp">${esc(this.nome(k))}</h2>${q.car?`<p class="de">${q.car}</p>`:`<strong style="--f:${Math.min(1,q.pv/q.mx)}">${q.pv}</strong><p class="de">de ${q.mx} PV${q.t?`, mais ${q.t}`:''}${q.ca!==''?`. CA ${esc(q.ca)}`:''}</p>`}
   ${mo?C.morteH(q.f):''}<div class="gp"><label><span class="so-leitor">Quanto</span><input id="u-q-${esc(k)}" data-u="q-${esc(k)}" inputmode="numeric" placeholder="Quanto?" autocomplete="off" value="${esc(C.V['q-'+k]??'')}"></label><div>${g('dano','Dano')}${g('cura','Curar')}${g('temp','Temporário')}</div></div>
   <p class="lks">${b&&q.pv>0&&b.ac.some(a=>a.usa)?'<button class="lk" data-face="atq">Ataques</button>':''}${q.car?'':'<button class="lk" data-mais="cond">Condições</button><button class="lk" data-mais="atq">Ficha</button>'}</p></div>`},
 /* ---- a vez da criatura: o que ela faz já está no disco ---- */
 face(k){return MZ.face||(k==this.cb.vez?'atq':'vida')},
 usado(k,i){return!!MZ.usou[k]?.[i]},
 dd(a){return a.d.map(x=>x.d.replace(/ /g,'')).join(' e ')},
 tp(a){return[...new Set(a.d.map(x=>x.tp).filter(Boolean))].join(' e ')},
 num(a){return a.at?'+'+a.at:a.cd?'CD '+a.cd:''},
 linha(a){return[this.num(a),a.d.length?this.dd(a)+(a.v>1?'':' '+this.tp(a)):a.cond||'',a.v>1?a.v+' vezes':'',a.g].filter(Boolean).join(', ')||a.alc},
 miudo(a){return[a.v>1?a.v+' vezes':'',a.alc,a.sv?`${a.sv}${a.at?' CD '+a.cd:''}${a.meia?', metade se passar':''}`:'',a.cond?'pode deixar '+a.cond:'',a.rc?`recarga ${a.rc}\u2060–\u20606`:a.dia?a.dia+' por dia':'',a.g].filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1)).join('. ')},
 htAtq(e,q,b){const l=b.ac.filter(a=>a.usa),mx=largo()?innerHeight<800?3:4:3;return`<div class="nerv atq"><p class="qd">${e.k==this.cb.vez?'joga agora':'fora da vez'}</p><h2 class="disp">${esc(this.nome(e.k))}</h2><p class="de">${q.pv} de ${q.mx} PV, CA ${esc(q.ca)}</p><ul>${l.slice(0,mx).map(a=>`<li><button id="at-${a.i}" data-at="${a.i}"${this.usado(e.k,a.i)?' disabled':''}><b>${esc(a.n)}</b><small>${this.usado(e.k,a.i)?'já usou':esc(this.linha(a))}</small></button></li>`).join('')}</ul><p class="lks"><button class="lk" data-face="vida">Dano e cura</button><button class="lk" data-mais="cond">Condições</button><button class="lk" data-mais="atq">${l.length>mx?`Mais ${l.length-mx}`:'Ficha'}</button></p></div>`},
 htAlvo(){const A=MZ.arma,a=A.a;return`<div class="nerv alv"><p class="qd">${esc(this.nome(A.k))}, ${esc(a.n)}</p><h2 class="disp">Em quem?</h2><p class="de">${esc(this.linha(a))}</p><div class="vt" role="group" aria-label="Como rola">${[[1,'Vantagem'],[0,'Normal'],[-1,'Desvantagem']].map(([v,n])=>`<button id="vt-${v}" data-vt="${v}" aria-pressed="${A.vant==v}">${n}</button>`).join('')}</div><p class="lks"><button class="lk" data-larga>Cancelar</button></p></div>`},
 htRes(){const R=MZ.res,falta=MZ.arma?.n||0;if(R.area)return`<div class="nerv res"><p class="qd">${esc(this.nome(R.k))}, ${esc(R.n)}</p><strong>${R.v||'CD '+R.cd}</strong><p class="de">${[R.v?R.tp:'',R.sv?R.sv+(R.v?' CD '+R.cd:''):''].filter(Boolean).map(esc).join(', ')}</p><p class="ex">Marque quem falhou.</p><p class="lks"><button class="lk" data-fecha>Pronto</button></p></div>`;
  return`<div class="nerv res${R.ok?'':' errou'}"><p class="qd">${esc(R.a)} em ${esc(this.nome(R.al))}</p><h2 class="disp">${R.crit?'Crítico!':R.ok?'Acertou':'Errou'}</h2>${R.ok?`<strong>${R.dn}</strong><p class="de">de dano ${esc(R.tp)}</p>`:''}<p class="ct2">${R.n}${R.outro!=null?` (e ${R.outro})`:''} + ${R.bn} = <b>${R.tot}</b>, contra CA ${esc(R.ca)}</p>${R.cond&&this.e(R.al)&&!(this.e(R.al).cond||[]).includes(R.cond)?`<p class="ex"><button class="lk" data-m="cond" data-a="${esc(R.al)},${R.cond}">Ficou ${R.cond}</button>${R.sv?` se falhar em ${R.sv} CD ${R.cd}`:''}</p>`:''}${falta?`<p class="ex"><b>Falta ${falta}.</b> Toque no próximo alvo.</p>`:''}<p class="lks">${this.dava()?'<button class="lk" data-desf>Desfazer</button>':''}<button class="lk" data-fecha>${falta?'Parar aqui':'Pronto'}</button></p></div>`},
 dava(){return!!(C.volta&&C.volta.c==this.c)},
 /* ---- a ficha: um olho encarando e uma coisa por vez ---- */
 htOlhar(){if(MZ.mais=='gasto'||MZ.mais=='nova'){const g=MZ.mais=='gasto',x=$(g?'.gvp':'[data-it=addc]',this.velho);if(x)x.open=true;return`<div class="olhar" style="--ac:#ff6a4a;--al:#ffc19a"><header><h2 class="disp">${g?'Gastos':C.V.mci&&C.V.mn?esc(C.V.mn):'Sem ficha'}</h2><p>${g?'O que a mesa gastou e o que sobra':C.V.mci&&C.V.mn?'Diga quantas e ponha na luta':'Só nome, vida e CA'}</p></header><div class="nv"><button aria-pressed="true">${g?'Recursos':'Pôr na luta'}</button><button class="lk" data-menos>Fechar</button></div><div class="corpo ve gvx" data-rola="olhar">${P(x)||'<p>Nada por aqui ainda.</p>'}</div></div>`}
  const k=this.alvo,e=this.e(k);if(!e)return'';const q=this.q(e),b=this.cr(e),r=this.rosto(e),[c,,l]=r.iris,m=e.t=='m',cs=e.cond||[],abas=m?[['atq','Ataques'],['cond','Condições'],['mesa','Na mesa'],...(b?[['toda','Ficha']]:[])]:[['atq','O que resta'],['cond','Condições'],['mesa','De olho']];if(!abas.some(a=>a[0]==MZ.aba))MZ.aba='atq';const nm=this.nome(k);
  return`<div class="olhar" style="--ac:${c};--al:${l};--nm:${Math.min(1,13/nm.length)}"><header><h2 class="disp">${esc(nm)}</h2><p>${m?b?esc([b.tipo,b.nd&&'ND '+b.nd].filter(Boolean).join(', ')):'sem ficha':esc(C.desc1(q.f))}</p></header><dl class="nums"><div><dd>${q.pv}</dd><dt>de ${q.mx} PV</dt></div>${q.ca!==''?`<div><dd>${esc(q.ca)}</dd><dt>CA</dt></div>`:''}</dl>
   <div class="nv" role="group" aria-label="Partes da ficha">${abas.map(([a,n])=>`<button id="ab-${a}" data-aba="${a}" aria-pressed="${MZ.aba==a}">${n}${a=='cond'&&cs.length?` <i>${cs.length}</i>`:''}</button>`).join('')}<button class="lk" data-menos>Fechar</button></div>
   <div class="corpo ${MZ.aba}" data-rola="olhar">${MZ.aba=='cond'?this.htCond(e,cs):MZ.aba=='mesa'?this.htMesa(e,q):MZ.aba=='toda'?`<div class="ve">${b.x.h()}</div>`:m?this.htFaz(e,b):this.htResta(q)}</div></div>`},
 htFaz(e,b){if(!b||!b.ac.length)return`<p class="tx">${b?'Essa ficha não tem ação que eu consiga ler. Olhe em Ficha.':'Ela entrou só com nome, vida e CA. Role no dado e tire a vida pelo número.'}</p>`;const D=k=>String(b.k[k]||'').split(';')[0].trim(),def=[['Resiste',D('res')],['Imune',D('imu')],['Fraco',D('vul')]].filter(x=>x[1]),us=b.ac.filter(a=>a.usa),ou=b.ac.filter(a=>!a.usa);
  return`<ul class="gp2">${us.map(a=>`<li><button id="fz-${a.i}" data-at="${a.i}"${this.usado(e.k,a.i)?' disabled':''}><span class="nu${a.at?'':' cd'}">${a.at?'+'+a.at:`<small>CD</small>${a.cd}`}</span><span class="tx"><b>${esc(a.n)}</b>${a.d.length?`<em>${esc(this.dd(a))} ${esc(this.tp(a))}</em>`:a.cond?`<em>${a.cond}</em>`:''}<small>${this.usado(e.k,a.i)?'Já usou':esc(this.miudo(a))}</small></span></button>${this.usado(e.k,a.i)?`<button class="lk" data-volta="${a.i}">Voltou</button>`:''}</li>`).join('')}</ul>${ou.map(a=>`<p class="rea"><b>${esc(a.n)}</b>${esc(a.t)}${a.g?`<small>${a.g[0].toUpperCase()+a.g.slice(1)}</small>`:''}</p>`).join('')}${def.length?`<dl class="def">${def.map(([n,l])=>`<div><dt>${n}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>`:''}`},
 htResta(q){const R=q.r,f=q.f;if(!R.c)return'<p class="tx">Essa ficha ainda não tem classe.</p>';return`<ul class="esp2">${(R.esp||[]).map((t,i)=>!t?'':`<li><b>${i}º</b><span>${Array.from({length:t},(_,z)=>lasca(z>=C.gasto(f,'eg'+i,t))).join('')}</span></li>`).join('')}</ul><ul class="uso2">${R.rec.map(x=>`<li><b>${x.q-C.gasto(f,x.id,x.q)}<small> de ${x.q}</small></b><span>${esc(x.n.replace(/^Sem espaço: (.*)$/,'$1 sem gastar espaço'))}</span></li>`).join('')}<li><b>${R.L-C.gasto(f,'dvg',R.L)}<small> de ${R.L}</small></b><span>Dados de Vida</span></li></ul><p class="bt"><button class="lk" data-gastos="${f.id}">O que já gastou</button></p>`},
 htCond(e,cs){const pr=$('.prz',molde(C.przH(this.cb,e)));return`<div class="cds">${C.COND.map(c=>`<button id="cd-${C.slug(c)}" data-m="cond" data-a="${esc(e.k)},${c}" aria-pressed="${cs.includes(c)}">${c}</button>`).join('')}</div>${cs.length?`<ul class="cdx">${cs.map(c=>`<li><b>${esc(c)}</b> ${CONDTX[c]||''}</li>`).join('')}</ul>`:''}${pr?`<div class="pzs"><h3>Quando acaba</h3>${$$('label',pr).map(P).join('')}</div>`:''}`},
 htMesa(e,q){const k=esc(e.k),m=e.t=='m',cp=(a,t,n)=>`<label class="cp${n?' ini':''}">${t}<input data-ce="${k},${a}" id="ce-${k}-${a}" value="${esc(e[a]??'')}" autocomplete="off"${n?' inputmode="numeric"':''}></label>`,ini=`<label class="cp ini">Iniciativa<input data-ci="${k}" id="ci-${k}" inputmode="numeric" value="${esc(e.ini??'')}" autocomplete="off"></label>`,cf=C.V.conf=='cbTira'+e.k,
   ti=`<p class="bt">${m?'':`<button class="lk" data-m="abreF" data-a="${q.f?.id}">Abrir a ficha</button>`}<button class="lk" data-m="${cf?'cbTira':'conf'}" data-a="${cf?k:'cbTira'+k}">${cf?'Tirar mesmo':'Tirar da luta'}</button></p>`,hi=(this.cb.log||[]).filter(x=>x[4]==e.k).slice(-12).reverse(),his=hi.length?`<div class="pzs"><h3>O que aconteceu</h3><ul class="his2">${hi.map(x=>`<li><b>${x[0]?'R'+x[0]:''}</b> ${esc(x[3])}${x[1]?`, na vez de ${esc(x[1])}`:''}</li>`).join('')}</ul></div>`:'';
  return m?`${cp('pub','A mesa lê')}<p class="bt"><button class="lk" data-m="oc" data-a="${k}">${e.oc?'Mostrar na luta':'Esconder da mesa'}</button>${e.pub==e.n?'':`<button class="lk" data-m="revN" data-a="${k}">Revelar o nome</button>`}</p><label class="cp">Só você lê<textarea data-ce="${k},obs" id="ce-${k}-obs" rows="3" placeholder="Anote aqui">${esc(e.obs||'')}</textarea></label>${cp('n','Nome de verdade')}<div class="tres">${ini}${cp('pvm','PV máximo',1)}${cp('ca','CA',1)}</div>${ti}${his}`
   :`<ul class="uso2 pas">${[['Percepção','pas'],['Intuição'],['Investigação']].map(([p,z])=>{const v=z?q.r.pas?.v:q.r.per?.[p]?10+q.r.per[p].v:'';return v===''||v==null?'':`<li><b>${v}</b><span>${p} passiva</span></li>`}).join('')}${q.r.cj&&q.r.cdm?`<li><b>${q.r.cdm.v}</b><span>CD das magias</span></li>`:''}</ul>${ini}${ti}${his}`},
 htRecs(){const cb=this.cb,p=this.pend(),av=cb.av||[],A=MZ.area;
  if(A)return`<p><b>${esc(this.nome(A.k))} usou ${esc(A.n)}.</b> ${A.v?`${A.v} ${esc(A.tp)}, `:''}${esc(A.sv||'')} CD ${A.cd}.</p><p class="bt"><button class="lk" data-artodos>Todos falharam</button><button class="lk" data-fecha>Pronto</button></p>`;
  if(p){const n=C.REG.nu(p.tot),ef=Array.isArray(p.ef)?p.ef:[];return`<p><b>${esc(p.n)}: ${esc(p.o)}.</b> ${[n?`${n} ${p.cu?'de cura':esc(p.tp||'')}`:'',p.cd?`${esc(p.sv||'')} CD ${esc(p.cd)}`:'',ef.map(esc).join(', ')].filter(Boolean).join(', ')}</p><p class="bt">${p.al.length>1&&p.cd&&!p.cu?`<button class="lk" data-m="pdTodos" data-a="${esc(p.u+'|'+p.i)}">Todos falharam</button>`:''}<button class="lk" data-ignora>Ignorar</button></p>`}
  if(av.length)return`<div role="status">${av.slice(-3).map(t=>`<p>${esc(t)}</p>`).join('')}</div><p class="bt"><button class="lk" data-mx="avOk" data-a="${this.c}">Já vi</button></p>`;
  const sem=cb.ord.filter(e=>C.REG.nu(e.ini)===null).length;if(sem)return`<p><b>Falta a iniciativa de ${nn(sem,'um','deles').replace('1 ','')}.</b> A dos jogadores chega quando eles rolam na ficha.</p>${$('[data-m=iniA]',this.velho)?`<p class="bt"><button class="lk" data-m="iniA" data-a="${this.c}">Rolar as que faltam</button></p>`:''}`;
  const l=(cb.log||[]).slice(-4,-1).reverse();return l.length?`<p class="lg">${l.map(u=>esc(`${u[2]} ${u[3]}`)).join('<br>')}</p>`:largo()?'<p class="lg">Nada para resolver agora.</p>':''},
 htFaixa(){const L=largo(),cb=this.cb,enc=MZ.modo=='enc',c=this.c,cf=C.V.conf=='cbFim'+c,s=enc?this.soma():null,fim=cb?`<button data-m="${cf?'cbFim':'conf'}" data-a="${cf?c:'cbFim'+c}">${cf?'Encerrar mesmo':'Encerrar luta'}</button>`:'';let am;
  if(enc)am=`<button class="amendoa" data-poe${s.q||!cb&&this.vao().length?'':' disabled'}>${cb?'Pôr na luta':'Começar a luta'}<small>${s.q?nn(s.q,'criatura','criaturas'):cb?'escolha uma criatura':this.vao().length?'só o grupo, por enquanto':'escolha quem joga'}</small></button>`;
  else{const p=this.prox();am=`<button class="amendoa" id="nv-prox" data-m="prox" data-a="${c}"${p?'':' disabled'}>${cb.rod?'Próximo turno':'Começar rodada 1'}<small>${p?esc(C.nomeC(p)):''}</small></button>`}
  return`${L?`<div class="recs">${enc?'<p class="lg">Conta do Livro do Mestre: o XP das criaturas contra o que o grupo aguenta.</p>':this.htRecs()}</div>`:''}${am}<div class="ir">${this.dava()&&!enc?'<button data-desf>Desfazer</button>':''}${enc?(cb?'<button data-modo="mesa">Voltar à luta</button>':`<button data-m="aba" data-a="pers">Voltar<span> à campanha</span></button>`)+(s.q?'<button data-limpa>Limpar</button>':'')+'<button data-gastos="">Gastos</button>':`${cb.rod?`<button data-m="ant" data-a="${c}">Voltar<span> turno</span></button>`:''}<button data-modo="enc">Reforço</button><button data-nova><span>Criatura </span>sem ficha</button><button data-gastos="">Gastos</button>${fim}`}</div>`},
 /* ---- encontro: o nervo enche de sangue conforme pesa ---- */
 vao(){return C.naCamp(this.c).filter(f=>C.V['part-'+f.id]!==false)},
 soma(){const z=C.mz(this.c),cs=C.criats(),gr=C.grupoEnc(this.c);let xp=0,q=0;for(const[i,n]of z.enc||[]){const x=cs.find(y=>y.id==i);if(!x)continue;xp+=C.xpDe(x)*n;q+=n}const lim=[0,1,2].map(j=>gr.reduce((s,n)=>s+C.ORC[Math.min(20,Math.max(1,n))-1][j],0));return{xp,q,lim,nome:!gr.length?'Sem grupo':!xp?'Vazio':xp<=lim[0]?'Baixa':xp<=lim[1]?'Moderada':xp<=lim[2]?'Alta':'Mortal',n:lim[2]?Math.min(1,xp/(lim[2]*1.25)):0}},
 htMioloEnc(){const s=this.sm=this.soma(),tx=`<div class="nerv"><p class="qd">dificuldade</p><h2 class="disp">${s.nome}</h2><p class="de">${mil(s.xp)} XP</p><ul>${['Baixa','Moderada','Alta'].map((n,i)=>`<li><span>${n} até</span> <b>${mil(s.lim[i])}</b></li>`).join('')}</ul></div>`;return`<div class="copo" style="--n:${this.nSang??0}">${tx}<div class="cheio" aria-hidden="true">${tx}</div></div>`},
 htBusca(){return`<label class="bus"><span class="so-leitor">Procurar criatura</span><input id="mb" type="text" placeholder="Qual criatura?" autocomplete="off" spellcheck="false" value="${esc(MZ.busca)}"></label>`},
 conta(id,n,q){const i=esc(id);return`<div class="ct" role="group" aria-label="${esc(q)}"><button data-mm="${i}|-1" aria-label="Menos"${n?'':' disabled'}>−</button><b>${n}</b><button data-mm="${i}|1" aria-label="Mais">+</button></div>`},
 htGenteEnc(){const L=largo(),c=this.c,cb=this.cb,o=this.o,f=C.norm(MZ.busca).trim(),enc=Object.fromEntries((C.mz(c).enc||[]).map(x=>[x[0],x[1]])),mx=L?Math.max(4,Math.floor((o.y1-o.y0-120)/60)):40,all=C.criats(),l=[...all.filter(x=>enc[x.id]),...all.filter(x=>!enc[x.id]&&(!f||C.norm(x.n+' '+x.sub).includes(f)))].slice(0,Math.max(mx,Object.keys(enc).length));this.encQ=enc;
  const ex=C.REG.nu(C.V.encxn)||0,fs=C.naCamp(c);
  return fs.map(f=>{const on=C.V['encpj-'+f.id]!==false,r=C.cal(f),fora=cb&&!cb.ord.some(e=>e.fid==f.id);return`<li data-k="${f.id}" class="heroi${on?'':' fora'}"><button class="qm" id="gr-${f.id}" data-gr="${f.id}" aria-pressed="${on}">${olhinho(olhoF(f),{a:on?1:0})}<b>${esc(C.nomeF(f))}</b><i></i><small>${esc(r.c?`${r.c.n}, nível ${r.L}`:'sem classe')}</small><small class="cd">${on?'':cb?'fora da conta':'não vai jogar'}</small></button>${fora?`<div class="ap"><button data-m="cbMais" data-a="${f.id}">Pôr na luta</button></div>`:''}</li>`}).join('')
   +`<li data-k="outros" class="heroi${ex?'':' fora'}"><div class="qm so"><b>Mais gente</b><small>nível ${esc(C.V.encxl||this.nivG())}</small></div>${this.conta('outros',ex,'personagens a mais')}</li>`
   +l.map(x=>`<li data-k="b-${esc(x.id)}" class="cria${enc[x.id]?'':' fora'}"><div class="qm so">${olhinho(rostoCr(x),{a:enc[x.id]?1:.2})}<b>${esc(x.n)}</b><small>ND ${esc(C.ndDe(x))}, ${mil(C.xpDe(x))} XP</small></div>${this.conta(x.id,enc[x.id]||0,x.n)}</li>`).join('')+(l.length?'':`<li class="cria fora" data-k="b-"><div class="qm so"><b>Não achei</b><small>Escreva a criatura em Monstros</small></div></li>`)},
 xpQ(id){const x=C.criats().find(y=>y.id==id);return x?C.xpDe(x)*(this.encQ[id]||0):0},
 nivG(){const l=C.naCamp(this.c).map(f=>C.cal(f).L||1);return l.length?Math.max(...l):1},

 /* ================= desenho (o mesmo do protótipo) ================= */
 arruma(){const o=this.o,li=$$('.me .gen li'),enc=MZ.modo=='enc';
  if(o.L){const mar=o.w<1200?24:40,bw=Math.min(enc?330:340,o.cx-o.r-mar-Math.max(56,o.w*.075));
   for(const lado of ['heroi','cria']){const l=li.filter(x=>x.classList.contains(lado)),n=l.length,a=o.y0+(lado=='heroi'?(o.h<800?112:138):enc?122:78),b=o.y1-(enc?o.h<800?74:92:o.h<800?92:112),passo=n>1?Math.min((b-a)/(n-1),168):0,ini=n>1?a+((b-a)-passo*(n-1))/2:(a+b)/2;
    l.forEach((e,i)=>{const y=ini+passo*i,k=(y-o.cy)/(o.y1-o.y0)*2,ins=k*k*o.w*.034,x=lado=='heroi'?mar+ins:o.w-mar-ins-bw;e.style.cssText=`left:${x}px;top:${y}px;width:${bw}px`;e.classList.toggle('justo',passo>0&&passo<84);e.classList.toggle('aperto',passo>0&&passo<52)})}
   if(enc&&$('.me .bus'))$('.me .bus').style.cssText=`left:${o.w-mar-bw-o.w*.02}px;width:${bw}px;top:${o.y0+16}px`}
  else{li.forEach(e=>e.style.cssText='');if(enc&&$('.me .bus'))$('.me .bus').style.cssText=''}
  this.fundo();this.vasos();
  for(const e of li){const k=e.dataset.k;if(!(k in this.nv))this.nv[k]=this.nivel(k)}this.move()},
 nivel(k){if(MZ.modo=='enc'){if(k=='outros')return C.REG.nu(C.V.encxn)?1:0;if(k.startsWith('b-'))return this.encQ?.[k.slice(2)]?1:0;return C.V['encpj-'+k]!==false?1:0}const e=this.e(k);if(!e)return 0;const q=this.q(e);return Math.max(0,Math.min(1,q.pv/q.mx))},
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
  const nn={heroi:0,cria:0},ct={heroi:li.filter(e=>e.classList.contains('heroi')).length,cria:li.filter(e=>e.classList.contains('cria')).length};this.cam={};
  const raminho=(px,py,a,L,wd,R,n,cor)=>{const q=9;for(let i=0;i<q;i++){const t=i/q;a+=(R()-.5)*.42;const bx=px+Math.cos(a)*L/q,by=py+Math.sin(a)*L/q;x.strokeStyle=cor;x.lineCap='round';x.lineWidth=Math.max(.6,wd*(1-t*.8));x.beginPath();x.moveTo(px,py);x.lineTo(bx,by);x.stroke();px=bx;py=by;if(n&&i>1&&R()<.34)raminho(px,py,a+(R()<.5?-1:1)*(.5+R()*.5),L*(.35+R()*.25),wd*(1-t*.7)*.62,R,n-1,cor)}};
  li.forEach((e,j)=>{const ld=e.classList.contains('heroi')?'heroi':'cria',k=e.dataset.k,cm=this.caminho(e,o.L?nn[ld]:j,ct[ld]);nn[ld]++;if(!cm)return;const{P,h}=cm,N=P.length-1,vez=e.classList.contains('vez'),nv=this.nv[k]??this.nivel(k),tr=this.tre[k];
   /* pancada: o vaso chicoteia e assenta */
   if(tr){const t=(ag-tr)/520;if(t<0);else if(t<1)P.forEach((p,i)=>{p[1]+=Math.sin(i*.55-t*26)*9*(1-t)**2*Math.sin(Math.PI*Math.min(1,i/N))});else delete this.tre[k]}
   const G=o.L?1:.6,qt=MZ.modo=='enc'&&k.startsWith('b-')?Math.min(1.7,.7+(this.xpQ?.(k.slice(2))||0)/4000):1,lar=i=>(i<=h?(17-9.5*Math.sqrt(i/h))+1.3*Math.sin(i*1.1+j*2):7.5-4*(i-h)/(N-h))*G*qt*(vez?1.25:1);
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
 move(){if(this.raf)return;const pq=Olho.calmo;let ant=performance.now();const anda=()=>{this.raf=0;if(window.NOVO?.T!==this||!$('.me'))return;const ag=performance.now(),dt=Math.min(.05,(ag-ant)/1000);ant=ag;let vivo=false;
   for(const e of $$('.me .gen li')){const k=e.dataset.k,v=this.nivel(k),a=this.nv[k]??v;if(pq||Math.abs(v-a)<.002)this.nv[k]=v;else{this.nv[k]=a+(v-a)*(1-Math.exp(-7*dt));vivo=true}}
   if(pq){this.pul=[];this.tre={}}this.pul=this.pul.filter(p=>ag-p.t<p.d);if(this.pul.length||Object.keys(this.tre).length)vivo=true;this.vasos();if(vivo)this.raf=requestAnimationFrame(anda)};this.raf=requestAnimationFrame(anda)},
 pulsa(k,v=0,at=0,d=300){this.pul.push({k,v,t:performance.now()+at,d})},
 bate(){if(!Olho.calmo)$('.me .miolo>*')?.animate({scale:['1','1.045','1']},{duration:260,easing:'cubic-bezier(.3,0,.2,1)'})},
 /* as telas de desenho não são refeitas a cada toque: só mudam de lugar */
 liga(){const t=$('.me .tl2');if(!t)return;this.tl||=['ret','vas'].map(c=>{const e=document.createElement('canvas');e.className=c;e.setAttribute('aria-hidden','true');return e});t.replaceWith(...this.tl);
  /* o que mudou desde o último desenho, tenha vindo daqui ou do aparelho de alguém */
  if(this.cb&&MZ.modo=='mesa'){for(const e of this.cb.ord){const q=this.q(e);if(q.car)continue;const v=q.pv,a=this.pvs[e.k];if(a!=null&&v<a){this.tre[e.k]=performance.now();this.pulsa(e.k,1,0,260)}else if(a!=null&&v>a)this.pulsa(e.k);this.pvs[e.k]=v}const vz=this.cb.vez+'|'+this.cb.rod;if(this.uVez&&vz!=this.uVez){this.pulsa(this.uVez.split('|')[0],1,0,190);this.pulsa(this.cb.vez,0,150,300);MZ.arma=null;this.bate()}this.uVez=vz}
  this.arruma();if(MZ.modo=='enc'&&$('.copo')){const n=this.sm.n;getComputedStyle($('.copo')).getPropertyValue('--n');$('.copo').style.setProperty('--n',n);this.nSang=n}
  const m=$('#mb');if(m)m.oninput=()=>{MZ.busca=m.value;$('.me .gen').innerHTML=this.htGenteEnc();this.arruma()};$('.me .rol').addEventListener('scroll',()=>this.vasos(),{passive:true})},
 pinta(){this.o=this.geo(innerWidth,innerHeight);C.redes()},
 sai(){cancelAnimationFrame(this.raf);this.raf=0;Object.assign(MZ,{arma:null,res:null,area:null,mais:'',face:''});Olho.pele(0)},

 /* ================= o que o mestre faz ================= */
 ataca(i){const k=this.alvo,b=this.cr(this.e(k)),a=b&&b.ac.find(x=>x.i==i);if(!a||this.usado(k,i))return;Object.assign(MZ,{res:null,area:null,mais:''});
  if(a.at){MZ.arma={k,a,n:a.v||1,vant:0};this.re();$('.me .mirar .qm')?.focus({preventScroll:true});diz(`${a.n}. Em quem?`);return}
  if(a.rc||a.dia)(MZ.usou[k]||={})[i]=1;let v=0;const pt=a.d.map(d=>{const n=C.contaD(joga('fx',d.d,`${this.nome(k)}, ${a.n}`)).tot;v+=n;return{t:d.tp,n}});
  const al=C.ordem(this.cb).filter(e=>e.t=='j'&&this.q(e).pv>0).map(e=>e.k);MZ.area={k,n:a.n,v,pt,tp:this.tp(a),sv:a.sv||'',cd:a.cd,meia:a.meia,cond:a.cond,al};MZ.res={area:1,...MZ.area};this.pulsa(k,1,0,180);al.forEach(x=>this.pulsa(x,0,140,300));this.re();this.bate()},
 bateu(al){const A=MZ.arma,a=A.a,e=this.e(al),q=this.q(e),n0=`${this.nome(A.k)}, ${a.n}`,c=joga('d20',a.at,n0,{atk:1,vant:A.vant}),r=C.conta20(c),ca=C.REG.nu(q.ca)??10,ok=r.crit||!r.erro&&r.tot>=ca,out=A.vant&&c.d.length>1?c.d[r.i?0:1].at(-1):null;let dn=0;
  if(ok)for(const d of a.d){const t=C.contaD(joga('fx',d.d,n0,{crit:r.crit})).tot;dn+=C.ajT(e,{tp:d.tp},t)[0]}
  this.pulsa(A.k,1,0,170);if(dn)tira(al,dn,'dano');else this.pulsa(al,0,130,240);const resta=A.n-1;
  MZ.res={k:A.k,a:a.n,al,n:r.nat,outro:out,bn:a.at,tot:r.tot,ca,ok,crit:r.crit,dn,tp:this.tp(a),cond:ok?a.cond:'',sv:a.sv,cd:a.cd};MZ.arma=resta>0?{...A,n:resta}:null;diz(`${ok?'Acertou':'Errou'}. ${r.tot} contra CA ${ca}.${ok?` ${dn} de dano.`:''}`);this.re();this.bate();($('.me .mirar .qm')||$('.me [data-fecha]'))?.focus({preventScroll:true})},
 aplica(k,r){const A=MZ.area,e=this.e(k);if(!A||!e)return;if(r!='x'){const[n]=C.ajT(e,A,r=='f'?A.v:A.meia?A.v>>1:0);if(n)tira(k,n,'dano');if(r=='f'&&A.cond&&!(e.cond||[]).includes(A.cond))C.clicaMesa({dataset:{m:'cond',a:k+','+A.cond}})}A.al=A.al.filter(x=>x!=k);if(!A.al.length)MZ.area=MZ.res=null},
 re(){C.redes();},
 abre(m,a){MZ.mais=m;if(a)MZ.aba=a;C.redes();this.o&&!Olho.calmo&&(Olho.E.hu=-.5);$('.me .olhar [aria-pressed=true]')?.focus({preventScroll:true})},
 fecha(){MZ.mais='';C.redes();$('.me [data-mais]')?.focus({preventScroll:true})},
 troca(m){Object.assign(MZ,{modo:m,mais:'',arma:null,res:null,area:null,busca:''});this.nv={};this.nSang=0;C.redes();for(const e of $$('.me .gen li')){const k=e.dataset.k;if(this.nivel(k))this.nv[k]=0}this.move()},
 poe(){const c=this.c,novo=!this.cb;if(novo)C.clicaMesa({dataset:{m:'cbIni',a:c}});if((C.mz(c).enc||[]).length){$('.me [data-mx=encCb]').click();$('.me [data-mx=encLp]')?.click()}
  if(novo&&this.cb?.ord.some(e=>e.t=='m'))C.clicaMesa({dataset:{m:'iniA',a:c}});this.troca('mesa');diz(novo?'A luta está aberta.':'Entraram na luta.')},
 clique(e){const b=e.target.closest('button');if(!b||!b.closest('.me'))return;const D=b.dataset,k=this.alvo;
  if(D.s){const en=this.e(D.s);if(!en)return;if(MZ.arma&&en.t=='j'){const{car}=this.q(en);return car?diz(car):this.bateu(D.s)}if(MZ.sel!=D.s||k!=D.s){Object.assign(MZ,{sel:D.s,arma:null,face:''});if(!MZ.area)MZ.res=null;this.pulsa(D.s,1,0,240);C.redes()}else if(largo())$('.me .gp input')?.focus()}
  else if(D.ar){const[a,r]=D.ar.split('|');this.aplica(a,r);C.redes()}
  else if('artodos' in D){for(const a of[...MZ.area.al])this.aplica(a,'f');C.redes()}
  else if('ignora' in D){const p=this.pend();if(p)for(const a of p.al)C.clicaMesa({dataset:{m:'pdAp',a:`${p.u}|${p.i}|${a.k}|x`}})}
  else if('desf' in D){MZ.res=MZ.arma=MZ.area=null;C.clicaMesa({dataset:{m:'desfazC',a:this.c}});diz('Desfeito.')}
  else if(D.at!=null)this.ataca(+D.at);
  else if(D.volta!=null){delete MZ.usou[k]?.[D.volta];C.redes()}
  else if(D.face){MZ.face=D.face;C.redes();$(D.face=='vida'?'.me .gp input':'.me [data-at]')?.focus({preventScroll:true})}
  else if(D.vt!=null){MZ.arma.vant=+D.vt;C.redes()}
  else if('larga' in D||'fecha' in D){Object.assign(MZ,{arma:null,res:null,area:null});C.redes();$('.me .miolo button')?.focus({preventScroll:true})}
  else if(D.aba){MZ.aba=D.aba;C.redes()}
  else if(D.mais)this.abre('ficha',D.mais);else if('nova' in D)this.abre('nova');else if(D.gastos!=null){C.V.gvf=D.gastos;this.abre('gasto')}else if('menos' in D)this.fecha();
  else if(D.modo)this.troca(D.modo);else if('limpa' in D)$('.me [data-mx=encLp]').click();
  else if(D.gr){const v=C.V['encpj-'+D.gr]===false;C.V['encpj-'+D.gr]=C.V['part-'+D.gr]=v;C.redes()}
  else if(D.mm){const i=D.mm.lastIndexOf('|'),id=D.mm.slice(0,i),d=+D.mm.slice(i+1);if(id=='outros'){C.V.encxn=String(Math.max(0,Math.min(10,(C.REG.nu(C.V.encxn)||0)+d)));C.V.encxl||=String(this.nivG());C.redes()}
   else if(this.encQ[id]){const t=document.createElement('button');t.dataset.mx='encM';t.dataset.a=id+','+d;$('.me').append(t);t.click()}else{const x=C.criats().find(y=>y.id==id),i=$('#u-encx');if(!x)return;C.V.encx=i.value=x.n;i.form.requestSubmit()}
   if(d>0)this.pulsa(id=='outros'?id:'b-'+id,1,0,300);this.move();($(`.me [data-mm="${CSS.escape(D.mm)}"]:not(:disabled)`)||$(`.me [data-mm="${CSS.escape(id)}|1"]`))?.focus({preventScroll:true})}
  else if('poe' in D)this.poe();
  else if(D.m=='prox'||D.m=='ant'){MZ.sel=null;MZ.face='';MZ.res=MZ.area=null;MZ.mais='';if(D.m=='prox')this.recarrega();C.redes();diz(`Vez de ${this.nome(this.cb.vez)}.`)}
  else if(D.m=='golpeC'){this.bate();if(largo())$('.me .gp input')?.focus({preventScroll:true})}
  else if(D.m=='cbTira'){MZ.sel=null;MZ.mais='';C.redes()}},
 /* recarga 5–6: rola sozinha quando chega a vez da criatura */
 recarrega(){const k=this.cb.vez,b=this.cr(this.e(k));if(!b)return;for(const i in MZ.usou[k]||{}){const a=b.ac.find(x=>x.i==i);if(!a||!a.rc)continue;const z=C.contaD(joga('fx','1d6',`${this.nome(k)}, recarga de ${a.n}`)).tot;if(z>=a.rc)delete MZ.usou[k][i];diz(z>=a.rc?`${a.n} voltou.`:`${a.n} não voltou.`)}},
 tecla(e,cp){const k=e.key,inp=cp;if(C.NV!='ok')return;if(k=='Escape'){if(MZ.mais){this.fecha();return true}if(MZ.arma||MZ.res){Object.assign(MZ,{arma:null,res:null,area:null});C.redes();return true}if(MZ.modo=='enc'&&this.cb){this.troca('mesa');return true}if(MZ.sel){MZ.sel=null;C.redes();return true}return}
  if(MZ.modo=='enc'||!this.cb)return;const anda=()=>{const o=C.ordem(this.cb).map(e=>e.k),i=o.indexOf(this.alvo);MZ.sel=o[(i+(k=='ArrowDown'?1:-1)+o.length)%o.length];MZ.face='';C.redes()};
  if(MZ.mais){if(/^Arrow(Up|Down)$/.test(k)&&!inp&&MZ.mais=='ficha'){anda();return true}return}
  if(/^Arrow(Up|Down)$/.test(k)&&!(inp&&e.target.tagName!='INPUT')){anda();$('#ms-'+CSS.escape(MZ.sel))?.focus({preventScroll:true});return true}
  if(k=='Enter'&&inp&&e.target.closest('.gp')){$('.me .gp [data-a$=",dano"]').click();return true}if(inp)return;
  if(/^\d$/.test(k)){let i=$('.me .gp input');if(!i){if(MZ.arma||MZ.res)return;MZ.face='vida';C.redes();i=$('.me .gp input');if(!i)return}i.focus({preventScroll:true});i.value=k;C.V[i.dataset.u]=k;return true}
  if(k=='n'||k=='N'){$('#nv-prox')?.click();return true}}
};
