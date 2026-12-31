/* ================= CONTA: tudo na ficha sai daqui. Mudou o valor, muda o resto. ================= */
const ABS=['FOR','DES','CON','INT','SAB','CAR'],ABN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',CAR:'Carisma'};
const PERIC={Acrobacia:'DES',Arcanismo:'INT',Atletismo:'FOR',Atuação:'CAR',Enganação:'CAR',Furtividade:'DES',História:'INT',Intimidação:'CAR',Intuição:'SAB',Investigação:'INT','Lidar com Animais':'SAB',Medicina:'SAB',Natureza:'INT',Percepção:'SAB',Persuasão:'CAR',Prestidigitação:'DES',Religião:'INT',Sobrevivência:'SAB'};
const REGRA={mago:{dv:6,sv:['INT','SAB'],cj:'INT',asi:[4,8,12,16]},guerreiro:{dv:10,sv:['FOR','CON'],asi:[4,6,8,12,14,16]},clerigo:{dv:8,sv:['SAB','CAR'],cj:'SAB',asi:[4,8,12,16]}};
const CHEIO=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
const PREPN={mago:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],clerigo:[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22]};
const mod=v=>Math.floor((v-10)/2),sg=v=>(v<0?'−':'+')+Math.abs(v),MAG=id=>MAGIAS.find(m=>m.id==id);
for(const k of Object.keys(GENTE).filter(k=>!GENTE[k].mau)){const p=GENTE[k],G=(n,f)=>Object.defineProperty(p,n,{get:f}),tem=n=>p.tal.some(t=>t.n==n),R=REGRA[p.cla],pega=n=>p.bolsa.some(b=>b[1]==n);
 p.gasto=[0,0,0,0,0,0,0,0,0];p.uso={};p.preps=new Set(LISTAS[k]?.prep||[]);
 G('m',()=>Object.fromEntries(ABS.map(a=>[a,mod(p.at[a])])));G('prof',()=>2+((p.nv-1)>>2));
 G('cl',()=>`${p.clt}, nível ${p.nv}`);
 G('max',()=>R.dv+p.m.CON+(p.nv-1)*(R.dv/2+1+p.m.CON)+(p.esp=='Anão'?p.nv:0)+(tem('Vigoroso')?2*p.nv:0));
 G('manto',()=>pega('Manto de Proteção')?1:0);
 G('ca',()=>p.arm.b+(p.arm.t?p.m.DES:0)+(tem('Defensivo')?1:0)+p.manto);
 G('ini',()=>p.m.DES+(tem('Alerta')?p.prof:0));
 G('atm',()=>R.cj?p.m[R.cj]+p.prof+(pega('Varinha do Mago de Guerra +1')?1:0):0);G('cd',()=>R.cj?8+p.m[R.cj]+p.prof:0);
 G('esp_',()=>R.cj?CHEIO[p.nv-1]:[]);
 G('sv',()=>Object.fromEntries(ABS.map(a=>[a,p.m[a]+(R.sv.includes(a)?p.prof:0)+p.manto])));
 G('pers',()=>Object.fromEntries(Object.entries(PERIC).map(([n,a])=>[n,p.m[a]+(p.per[n]||0)*p.prof])));
 G('nAtq',()=>p.cla=='guerreiro'?p.nv>=20?4:p.nv>=11?3:p.nv>=5?2:1:1);
 G('crit',()=>p.sub=='campeao'?p.nv>=15?18:19:20);
 G('truq',()=>LISTAS[k]?.truq||[]);G('sempre',()=>(LISTAS[k]?.sempre||[]).filter(i=>MAG(i).c*2-1<=p.nv));G('livro',()=>LISTAS[k]?[...LISTAS[k].prep,...LISTAS[k].livro]:[]);G('nPrep',()=>PREPN[p.cla]?.[p.nv-1]||0);
 G('mags',()=>[...p.truq,...p.preps,...p.sempre]);
 /* toda característica que já vale neste nível, com a origem */
 G('car',()=>[...CLASSEF[p.cla].filter(f=>f[0]<=p.nv).map(f=>({n:f[1],g:p.clt,de:`${p.clt}, nível ${f[0]}`,tx:[f[2]]})),...SUBF[p.sub].f.filter(f=>f[0]<=p.nv).map(f=>({n:f[1],g:p.subt,de:`${p.subt}, nível ${f[0]}`,tx:[f[2]]})),...ESPF[p.esp].filter(f=>f[0]<=p.nv).map(f=>({n:f[1],g:p.espt,de:p.espt,tx:[f[2]]})),...p.tal.map(t=>({n:t.n,g:'Talentos',de:`Talento, nível ${t.nv}`,tx:talTx(t.n),at:t.at}))]);
 p.pv=p.pv0||p.max}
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
 const po=p.bolsa.find(b=>/^Poção/.test(b[1]));if(po)U('pocao','Poção de Cura','b',0,'Você bebe. O gosto é horrível.',{poc:po,eu:1,d:[4,4,4],tipo:'de cura',cura:1,v:'4d4+4',det:'4d4+4 PV'});
 o.push({id:'oportunidade',n:'Ataque de Oportunidade',t:'r',g:[],reac:1,mat:9,v:sg(acertoArma(p,p.armas[0])),det:'Um ataque em quem sair de perto',x:'Vale quando a criatura se afasta de você sem Desengajar.'});
 for(const[id,n,x,feito,mat]of COMUNS)o.push({id,n,t:'a',g:['com'],mat,v:'',det:'',x,feito});
 for(const a of o){if(a.t=='b')a.g.push('bon');if(a.t=='r')a.g.push('rea')}return o}
/* número de dado e texto da magia no círculo escolhido */
const noCirc=(a,p,c)=>{if(!a.m)return a;const D=dados(a.m,p,c||a.c);return{...a,d:D?[D.n,D.f,D.b]:null,rep:D?.rep||1,um:D?.um||0,tipo:D?.tipo||'',cura:D?.cura,det:[D?(D.rep>1?D.rep+' × ':'')+txD([D.n,D.f,D.b])+' '+D.tipo.replace('de dano ',''):'',a.sv?a.sv+' CD '+a.cd:''].filter(Boolean).join(', ')||(a.m.d=='Instantânea'?'':a.m.d)}};
const usosDe=(p,n)=>{const u=p.usos.find(x=>x[0]==n);return u?u[1]-(p.uso[n]||0):0};
