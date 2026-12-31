/* ================= CONTA: tudo na ficha sai daqui. Mudou o valor, muda o resto. ================= */
const ABS=['FOR','DES','CON','INT','SAB','CAR'],ABN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',CAR:'Carisma'};
const PERIC={Acrobacia:'DES',Arcanismo:'INT',Atletismo:'FOR',Atuação:'CAR',Enganação:'CAR',Furtividade:'DES',História:'INT',Intimidação:'CAR',Intuição:'SAB',Investigação:'INT','Lidar com Animais':'SAB',Medicina:'SAB',Natureza:'INT',Percepção:'SAB',Persuasão:'CAR',Prestidigitação:'DES',Religião:'INT',Sobrevivência:'SAB'};
const REGRA={mago:{dv:6,sv:['INT','SAB'],cj:'INT',asi:[4,8,12,16]},guerreiro:{dv:10,sv:['FOR','CON'],asi:[4,6,8,12,14,16]},clerigo:{dv:8,sv:['SAB','CAR'],cj:'SAB',asi:[4,8,12,16]},
 barbaro:{dv:12,sv:['FOR','CON'],asi:[4,8,12,16]},bardo:{dv:8,sv:['DES','CAR'],cj:'CAR',asi:[4,8,12,16]},bruxo:{dv:8,sv:['SAB','CAR'],cj:'CAR',pacto:1,asi:[4,8,12,16]},druida:{dv:8,sv:['INT','SAB'],cj:'SAB',asi:[4,8,12,16]},feiticeiro:{dv:6,sv:['CON','CAR'],cj:'CAR',asi:[4,8,12,16]},guardiao:{dv:10,sv:['FOR','DES'],cj:'SAB',meio:1,asi:[4,8,12,16]},ladino:{dv:8,sv:['DES','INT'],asi:[4,8,10,12,16]},monge:{dv:8,sv:['FOR','DES'],asi:[4,8,12,16]},paladino:{dv:10,sv:['SAB','CAR'],cj:'CAR',meio:1,asi:[4,8,12,16]}};
const CHEIO=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
const PREPN={mago:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],clerigo:[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22],feiticeiro:[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22],bruxo:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],paladino:[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15]};
PREPN.bardo=PREPN.druida=PREPN.clerigo;PREPN.guardiao=PREPN.paladino;
/* espaços de magia de cada classe. O pacto do bruxo tem poucos, todos do círculo mais alto */
const espacos=(R,nv)=>!R.cj?[]:R.pacto?[...Array(Math.min(5,nv+1>>1)-1).fill(0),nv<2?1:nv<11?2:nv<17?3:4]:CHEIO[(R.meio?nv+1>>1:nv)-1];
/* o texto das três classes de exemplo está no livro; o das outras vem das regras do compêndio */
const doLivro=(L,k,l,tr)=>L[k]||(L[k]=tr((l.find(x=>x.id==k||x.n==k)||{f:[]}).f.map(f=>[f[0],f[1],f[3]])));
const classeF=k=>doLivro(CLASSEF,k,REGRAS.classes,x=>x),subF=k=>doLivro(SUBF,k,REGRAS.subclasses,f=>({f})),espF=k=>doLivro(ESPF,k,REGRAS.especies,x=>x);
const mod=v=>Math.floor((v-10)/2),sg=v=>(v<0?'−':'+')+Math.abs(v),MAG=id=>MAGIAS.find(m=>m.id==id);
function viraFicha(k){const p=GENTE[k],G=(n,f)=>Object.defineProperty(p,n,{get:f}),tem=n=>p.tal.some(t=>t.n==n),R=REGRA[p.cla],pega=n=>p.bolsa.some(b=>b[1]==n);
 p.gasto=[0,0,0,0,0,0,0,0,0];p.uso={};p.preps=new Set(LISTAS[k]?.prep||[]);
 G('m',()=>Object.fromEntries(ABS.map(a=>[a,mod(p.at[a])])));G('prof',()=>2+((p.nv-1)>>2));
 G('cl',()=>`${p.clt}, nível ${p.nv}`);
 G('max',()=>R.dv+p.m.CON+(p.nv-1)*(R.dv/2+1+p.m.CON)+(p.esp=='Anão'?p.nv:0)+(tem('Vigoroso')?2*p.nv:0)+(p.sub=='feiticaria-draconica'&&p.nv>2?p.nv:0));
 G('manto',()=>pega('Manto de Proteção')?1:0);
 G('ca',()=>p.arm.b+(p.arm.t?p.m.DES:0)+(p.arm.m?Math.max(0,p.m[p.arm.m]):0)+(tem('Defensivo')?1:0)+p.manto);
 G('ini',()=>p.m.DES+(tem('Alerta')?p.prof:0));
 G('atm',()=>R.cj?p.m[R.cj]+p.prof+(pega('Varinha do Mago de Guerra +1')?1:0):0);G('cd',()=>R.cj?8+p.m[R.cj]+p.prof:0);
 G('esp_',()=>espacos(R,p.nv));
 G('sv',()=>Object.fromEntries(ABS.map(a=>[a,p.m[a]+(R.sv.includes(a)?p.prof:0)+p.manto])));
 G('pers',()=>Object.fromEntries(Object.entries(PERIC).map(([n,a])=>[n,p.m[a]+(p.per[n]||0)*p.prof])));
 G('nAtq',()=>p.cla=='guerreiro'?p.nv>=20?4:p.nv>=11?3:p.nv>=5?2:1:/^(barbaro|guardiao|monge|paladino)$/.test(p.cla)&&p.nv>4?2:1);
 G('crit',()=>p.sub=='campeao'?p.nv>=15?18:19:20);
 G('truq',()=>{const l=LISTAS[k]?.truq||[],n=TRUQN[p.cla];return p.nova&&n?l.slice(0,n+(p.nv>3)+(p.nv>9)):l});G('sempre',()=>(LISTAS[k]?.sempre||[]).filter(i=>MAG(i).c*2-1<=p.nv));G('livro',()=>LISTAS[k]?[...LISTAS[k].prep,...LISTAS[k].livro].filter(i=>!p.nova||MAG(i).c<=p.esp_.length):[]);G('nPrep',()=>PREPN[p.cla]?.[p.nv-1]||0);
 G('mags',()=>[...p.truq,...p.preps,...p.sempre]);
 /* toda característica que já vale neste nível, com a origem */
 G('car',()=>[...classeF(p.cla).filter(f=>f[0]<=p.nv).map(f=>({n:f[1],g:p.clt,de:`${p.clt}, nível ${f[0]}`,tx:[f[2]]})),...subF(p.sub).f.filter(f=>f[0]<=p.nv).map(f=>({n:f[1],g:p.subt,de:`${p.subt}, nível ${f[0]}`,tx:[f[2]]})),...espF(p.esp).filter(f=>f[0]<=p.nv).map(f=>({n:f[1],g:p.espt,de:p.espt,tx:[f[2]]})),...p.tal.map(t=>({n:t.n,g:'Talentos',de:`Talento, nível ${t.nv}`,tx:talTx(t.n),at:t.at}))]);
 p.pv=p.pv0||p.max}
const TRUQN={mago:3,clerigo:3,druida:2,bardo:2,bruxo:2,feiticeiro:4};
for(const k of Object.keys(GENTE).filter(k=>!GENTE[k].mau))viraFicha(k);
const talTx=n=>TALENTOS.find(t=>t.n==n).b.map(([a,b])=>a?`<b>${a}.</b> ${b}`:b);
const danoArma=(p,a)=>[a.d[0],a.d[1],(a.b||0)+p.m[a.at]+(a.m||0)+(a.pes&&p.tal.some(t=>t.n=='Mestre em Armas Grandes')?p.prof:0)];
const acertoArma=(p,a)=>p.m[a.at]+p.prof+(a.m||0),txD=([n,f,b])=>(n?`${n}d${f}`:'')+(b?(n?sg(b):b):'');
/* lê "3 × (1d4 + 1) Energético", "10d6 + 40", "Cura 5d8 + mod." e o que muda no círculo maior */
function dados(m,p,circ=m.c){const D={n:0,f:0,b:0,rep:1,cura:/^Cura/.test(m.dano)},q=m.dano.match(/(?:(\d) × )?\(?(\d+)d(\d+)(?: \+ (\d+|mod))?/),u=m.up,x=circ-m.c;if(!q){const v=m.dano.match(/^Cura (\d+)/);if(!v)return null;D.b=+v[1]+x*10+(p.sub=='dominio-da-vida'?2+circ:0);D.tipo='de cura';return D}
 D.n=+q[2];D.f=+q[3];D.b=q[4]=='mod'?p.m[REGRA[p.cla].cj]:+(q[4]||0);const k=+(q[1]||1)+(/\+1 (dardo|raio)/.test(u)?x:0);
 if(/ataque/i.test(m.teste))D.rep=k;else{D.n*=k;D.b*=k}
 if(!m.c)D.n*=1+(p.nv>4)+(p.nv>10)+(p.nv>16);const s=u.match(/(?:\+|em )(\d+)d(\d+)/);if(m.c&&s&&+s[2]==D.f)D.n+=x*s[1];
 if(p.sub=='evocador'&&p.nv>9&&m.esc=='Evocação'&&!D.cura)D.rep>1?D.um=p.m.INT:D.b+=p.m.INT;if(p.sub=='dominio-da-vida'&&D.cura&&m.c)D.b+=2+circ;
 D.tipo=D.cura?'de cura':'de dano '+(m.dano.match(/(Ígneo|Gélido|Elétrico|Trovejante|Radiante|Necrótico|Energético|Venenoso|Perfurante|Contundente)/)||['mágico'])[0].toLowerCase();return D}

const TIPO={a:['Ação','redonda','#ff6a4a'],b:['Bônus','Invocação','#f0b13c'],r:['Reação','Abjuração','#a895ff']};
const AMIGA=['celeridade','voo','invisibilidade','bencao','escudo-da-fe','restauracao-menor','restauracao-maior','movimentacao-livre','protecao-contra-a-morte','auxilio','orientacao','resistencia','revivificar','queda-suave','armadura-arcana','polimorfia','protecao-contra-energia'];
const VALE={'escudo-arcano':'+5 CA','passo-nebuloso':'9 m'};
/* o baralho de cada um: arma, magia preparada, uso e o que todo mundo faz */
const COMUNS=[['esquivar','Esquivar','Até seu próximo turno, quem atacar você tem Desvantagem.','Esquivando',11],['correr','Correr','Anda de novo o seu Deslocamento inteiro.','Correu',4],['desengajar','Desengajar','Sai de perto sem levar Ataque de Oportunidade.','Saiu',4],['ajudar','Ajudar','Dá Vantagem no próximo teste ou ataque de um aliado.','Ajudou',6],['esconder','Esconder','Teste de Furtividade, CD 15. Precisa de cobertura.','Escondeu',10],['procurar','Procurar','Teste de Sabedoria para achar o que está escondido.','Procurou',6]];
function baralho(k){const p=GENTE[k],o=[];
 for(const a of p.armas)o.push({id:a.id,n:a.n,t:'a',g:['atq'],arma:1,v:sg(acertoArma(p,a)),atk:acertoArma(p,a),d:danoArma(p,a),tipo:'de dano '+a.tipo,alv:'mau',mat:9,det:txD(danoArma(p,a))+' '+a.tipo,alc:a.alc,x:p.nAtq>1?`${p.nAtq} ataques por ação. Pode trocar de alvo e de arma entre um e outro.`:'Simples e sempre à mão.'});
 if(p.cla=='guerreiro')for(const[id,n,x]of[['agarrar','Agarrar','Se errar o teste, ela fica presa com você.'],['empurrar','Empurrar','Se errar o teste, cai ou recua 1,5 m. Você escolhe.']])o.push({id,n,t:'a',g:['atq'],arma:1,v:'CD '+(8+p.m.FOR+p.prof),cd:8+p.m.FOR+p.prof,sv:'Força',alv:'mau',mat:9,det:'Força ou Destreza, CD '+(8+p.m.FOR+p.prof),alc:'1,5 m',x:x+' Gasta um dos seus ataques.'});
 for(const id of p.mags){const m=MAG(id),t=/^Ação B/.test(m.t)?'b':/^Ação/.test(m.t)?'a':/^Rea/.test(m.t)?'r':0;if(!t)continue;const at=/ataque/i.test(m.teste),D=dados(m,p),sv=m.teste&&!at?m.teste:'';
  o.push({id,n:m.n,t,m,g:['mag',...(!m.c&&D?['atq']:[])],c:m.c,conc:m.conc,mat:m.mat,v:VALE[id]||(at?sg(p.atm):sv?'CD '+p.cd:D?.cura?txD([D.n,D.f,D.b]):m.a),atk:at?p.atm:0,cd:sv?p.cd:0,sv,alv:D?.cura||AMIGA.includes(id)?'bom':D||sv?'mau':0,alc:m.a,reac:t=='r'})}
 const U=(id,n,t,uso,x,e)=>o.push({id,n,t,uso,g:['uso'],mat:8,det:n,v:'',x,...e});
 if(p.cla=='guerreiro'){U('recuperar-folego','Recuperar Fôlego','b','Recuperar Fôlego','Você recupera PV e ainda pode andar metade do Deslocamento.',{eu:1,d:[1,10,p.nv],tipo:'de cura',cura:1,v:'1d10+'+p.nv,det:'1d10+'+p.nv+' PV'});
  U('surto','Surto de Ação','-','Surto de Ação','Mais uma ação agora mesmo. Não vale para magia.',{surto:1,v:'+1 ação',det:'Ganha outra ação',mat:1});if(p.esp=='Anão')U('pedras','Sentir a Pedra','b','Conhecimento de Pedras','Por 10 minutos, você sente o que se mexe na pedra a até 18 m.',{v:'18 m',det:'Sismiconsciência',mat:4})}
 if(p.cla=='clerigo'){const cd=p.nv>=7?2:1;U('centelha','Centelha Divina','a','Canalizar Divindade','Cura alguém ou queima uma criatura. Toque em quem quiser.',{alv:'bom',d:[cd,8,p.m.SAB],tipo:'de cura',cura:1,v:cd+'d8+'+p.m.SAB,det:cd+'d8+'+p.m.SAB+' de cura',alc:'9 m',mat:6});
  U('preservar','Preservar a Vida','a','Canalizar Divindade',`Reparte ${p.nv*5} PV entre quem estiver Sangrando a até 9 m.`,{v:p.nv*5+' PV',det:`${p.nv*5} PV para repartir`});if(p.nv>9)U('intervencao','Intervenção Divina','a','Intervenção Divina','Lança uma magia de até 5º círculo sem gastar espaço.',{v:'até 5º',det:'Uma magia de graça',mat:6})}
 for(const[id,n,t,uso,x,e]of PODERES[p.cla]?.(p)||[])U(id,n,t,uso,x,e);
 const po=p.bolsa.find(b=>/^Poção/.test(b[1]));if(po){const q=/Superior/.test(po[1])?4:2,v=`${q}d4+${q}`;U('pocao','Poção de Cura','b',0,'Você bebe. O gosto é horrível.',{poc:po,eu:1,d:[q,4,q],tipo:'de cura',cura:1,v,det:v+' PV'})}
 o.push({id:'oportunidade',n:'Ataque de Oportunidade',t:'r',g:[],reac:1,mat:9,v:sg(acertoArma(p,p.armas[0])),det:'Um ataque em quem sair de perto',x:'Vale quando a criatura se afasta de você sem Desengajar.'});
 for(const[id,n,x,feito,mat]of COMUNS)o.push({id,n,t:'a',g:['com'],mat,v:'',det:'',x,feito});
 for(const a of o){if(a.t=='b')a.g.push('bon');if(a.t=='r')a.g.push('rea')}return o.filter(a=>!a.uso||p.usos.some(u=>u[0]==a.uso))}
/* o que cada classe faz além de bater e lançar magia */
const furtivo=p=>p.nv+1>>1,arteM=p=>p.nv<5?6:p.nv<11?8:p.nv<17?10:12,insp=p=>p.nv<5?6:p.nv<10?8:p.nv<15?10:12;
const PODERES={
 barbaro:p=>[['furia','Fúria','b','Fúria','Resiste a corte, perfuração e pancada, e bate mais forte com Força enquanto durar.',{v:'+'+(p.nv<9?2:p.nv<16?3:4)+' dano',det:'Resistência e mais dano',feito:'Em fúria'}]],
 bardo:p=>[['inspirar','Inspiração de Bardo','b','Inspiração de Bardo',`Alguém ganha 1d${insp(p)} para somar em um d20, na próxima hora.`,{alv:'bom',v:'1d'+insp(p),det:`1d${insp(p)} para um aliado`,feito:'Inspirado',alc:'18 m'}]],
 druida:p=>[['forma','Forma Selvagem','b','Forma Selvagem','Vira um bicho que você conhece. Voltar também é Ação Bônus.',{v:'vira bicho',det:'Muda de forma',feito:'Virou bicho'}]],
 feiticeiro:p=>[['inata','Feitiçaria Inata','b','Feitiçaria Inata','Por 1 minuto, sua CD sobe 1 e seus ataques com magia têm Vantagem.',{v:'CD +1',det:'CD +1 e Vantagem',feito:'Acordou'}]],
 guardiao:p=>[['marca','Marca do Predador','b','Marca do Predador','Escolha quem caçar. Cada acerto seu nela dói 1d6 a mais.',{alv:'mau',v:'+1d6',det:'1d6 a mais por acerto',feito:'Marcada',alc:'27 m'}]],
 ladino:p=>[['furtivo','Ataque Furtivo','a',0,'Precisa de Vantagem ou de um aliado colado no alvo. Uma vez por turno.',{g:['atq'],arma:1,atk:acertoArma(p,p.armas[0]),d:[1+furtivo(p),6,p.m.DES],tipo:'de dano '+p.armas[0].tipo,alv:'mau',v:sg(acertoArma(p,p.armas[0])),det:`${1+furtivo(p)}d6${sg(p.m.DES)} ${p.armas[0].tipo}`,alc:p.armas[0].alc,mat:9}],...(p.nv>1?[['ardilosa','Ação Ardilosa','b',0,'Corre, desengaja ou se esconde sem gastar a ação.',{v:'bônus',det:'Correr, desengajar ou esconder',feito:'Sumiu',mat:4}]]:[])],
 monge:p=>[['torrente','Torrente de Golpes','b','Pontos de Foco','Dois socos seguidos.',{arma:1,atk:p.m.DES+p.prof,d:[2,arteM(p),2*p.m.DES],tipo:'de dano contundente',alv:'mau',v:sg(p.m.DES+p.prof),det:`2 socos de 1d${arteM(p)}${sg(p.m.DES)}`,alc:'1,5 m',mat:9}]],
 paladino:p=>[['maos','Mãos Consagradas','b','Mãos Consagradas','Encoste em alguém e devolva 5 PV por uso.',{alv:'bom',d:[0,0,5],tipo:'de cura',cura:1,v:'5 PV',det:'5 PV por toque',alc:'toque',mat:6}]]
};
/* quantos usos cada poder tem neste nível */
const USOSC={mago:p=>[['Recuperação Arcana',1]],guerreiro:p=>[['Recuperar Fôlego',p.nv<4?2:p.nv<10?3:4],...(p.nv>1?[['Surto de Ação',p.nv<17?1:2]]:[]),...(p.nv>8?[['Indomável',p.nv<13?1:p.nv<17?2:3]]:[])],clerigo:p=>[...(p.nv>1?[['Canalizar Divindade',p.nv<6?2:p.nv<18?3:4]]:[]),...(p.nv>9?[['Intervenção Divina',1]]:[])],
 barbaro:p=>[['Fúria',p.nv<3?2:p.nv<6?3:p.nv<12?4:p.nv<17?5:6]],bardo:p=>[['Inspiração de Bardo',Math.max(1,p.m.CAR)]],bruxo:p=>p.nv>1?[['Astúcia Mágica',1]]:[],druida:p=>p.nv>1?[['Forma Selvagem',p.nv<6?2:p.nv<17?3:4]]:[],feiticeiro:p=>[['Feitiçaria Inata',2]],guardiao:p=>[['Marca do Predador',p.nv<5?2:p.nv<9?3:p.nv<13?4:p.nv<17?5:6]],ladino:p=>[],monge:p=>p.nv>1?[['Pontos de Foco',p.nv]]:[],paladino:p=>[['Mãos Consagradas',p.nv]]};
/* seis olhos ou menos se contam de relance. Passou disso, vira número */
const contaUso=(p,n,q,mk)=>{const g=p.uso[n]||0;return q>6?`<span class="mts"><button data-us="${n}|1"${g>=q?' disabled':''} aria-label="Gastar 1 de ${n}">−</button><b>${q-g}</b><button data-us="${n}|0"${g?'':' disabled'} aria-label="Devolver 1 de ${n}">+</button></span>`:Array.from({length:q},(_,j)=>{const on=j>=g;return`<button data-us="${n}|${on?1:0}" aria-pressed="${!on}" aria-label="${n}, ${on?'livre':'gasto'}">${mk(on)}</button>`}).join('')};
/* número de dado e texto da magia no círculo escolhido */
const noCirc=(a,p,c)=>{if(!a.m)return a;const D=dados(a.m,p,c||a.c);return{...a,d:D?[D.n,D.f,D.b]:null,rep:D?.rep||1,um:D?.um||0,tipo:D?.tipo||'',cura:D?.cura,det:[D?(D.rep>1?D.rep+' × ':'')+txD([D.n,D.f,D.b])+' '+D.tipo.replace('de dano ',''):'',a.sv?a.sv+' CD '+a.cd:''].filter(Boolean).join(', ')||(a.m.d=='Instantânea'?'':a.m.d)}};
const usosDe=(p,n)=>{const u=p.usos.find(x=>x[0]==n);return u?u[1]-(p.uso[n]||0):0};
