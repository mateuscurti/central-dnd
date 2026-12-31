/* ================= MESAS: cada campanha tem a própria luta, mapa, grupo e painel =================
   C, MZ, P, ORDEM e Masmorra valem sempre para a campanha aberta. Trocar de campanha guarda tudo e põe o da outra. */
const CORC={lar:['#ff8a45','#a3361a','#ffd9a8'],mar:['#43b7b0','#0e4f56','#c8f3e6'],rosa:['#ee7fae','#8a1f55','#ffd6e6'],azul:['#7f97f5','#26307f','#dbe2ff'],ver:['#a3c84a','#44651a','#ecf7c4'],verm:['#ee4f5d','#7d1233','#ffc8c4']};
const CAMPS={
poco:{id:'poco',n:'O Poço de Baixo',cu:'Poço',cor:'lar',cod:'K7P2QX',mestre:'eu',luta:1,mapa:1,quando:'quinta, às 20h',pj:['nara','brann','tessa'],mau:['c1','c2'],
 gente:[{id:'eu',n:'Você'},{id:'lia',n:'Lia',pj:'nara'},{id:'caio',n:'Caio',pj:'brann'},{id:'bento',n:'Bento',pj:'tessa'}],
 ses:[
 {d:'17 de setembro',t:'A taverna sem porta dos fundos',n:[['Quem contratou','Dona Eulália quer o sino da capela de volta. Paga 200 PO e não explica por que o sino foi parar num poço.','lia'],['Regra da casa','Ninguém bebe água depois do escuro. O taverneiro tampou o balde quando perguntamos.','bento']]},
 {d:'24 de setembro',t:'Doze degraus e nenhum fundo',n:[['O poço','A corda tem 60 m e não encostou em nada. A pedra que o Brann jogou caiu para cima.','caio']]},
 {d:'1º de outubro',t:'O barqueiro cobra adiantado',n:[['Trato com o barqueiro','Uma lembrança por pessoa. A Nara deu o nome do primeiro professor e agora não sabe mais quem ensinou a ela.','lia'],['O remo','É de osso. Só notei depois de sentar.','bento']]},
 {d:'8 de outubro',t:'Ninguém confia na Tessa',n:[['Ela sabia','A ordem da Tessa já mandou gente para cá. Três vezes. Ela só contou quando achamos o broche.','caio']]},
 {d:'15 de outubro',t:'A ponte que não aguentou',n:[['Perdas','Duas mochilas, o cavalo e o orgulho do Brann.','caio'],['Pinguela','A ponte respira. Se alguém correr em cima, ela acorda.','lia'],['Senha do outro lado','“Eu vim devolver.” Funcionou, e ninguém sabe o que a gente devia.','eu']]},
 {d:'22 de outubro',t:'Jantar com os afogados',n:[['Etiqueta','Não recusar o prato. Não perguntar de que é o caldo. O velho da ponta se chama Anselmo e quer notícias da filha.','bento'],['Anselmo','A filha é a Dona Eulália.','lia']]},
 {d:'29 de outubro',t:'O sino toca sozinho',n:[['Quando toca','Três badaladas: a água sobe um palmo. A gente contou nove palmos de marca na parede.','lia']]},
 {d:'5 de novembro',t:'Nove palmos',n:[['Afogamento','Tessa trouxe o Brann de volta. Ele acordou falando com voz de outra pessoa por um minuto.','bento'],['O que ele falou','“Fecha a tampa por dentro.”','caio']]},
 {d:'12 de novembro',t:'A biblioteca molhada',n:[['O livro certo','Prateleira de baixo, capa sem título. Diz que o sino não chama ninguém: ele segura.','lia'],['Dívida','Pegamos o livro emprestado. Prazo: a próxima lua cheia.','eu']]},
 {d:'19 de novembro',t:'Uma noite inteira sem brigar',n:[['Fogueira','O Brann cozinhou. Nunca mais.','bento']]},
 {d:'26 de novembro',t:'O irmão de quem',n:[['Voss','Tem um Voss na lista dos que desceram. A Nara disse que é coincidência e foi dormir cedo.','caio'],['Sou eu que conto','É meu irmão. Eu ia falar.','lia']]},
 {d:'3 de dezembro',t:'A porta que pede desculpa',n:[['Como abre','Cada um admite uma coisa em voz alta. O Brann demorou quarenta minutos.','bento'],['Atrás dela','Sala redonda, poço no meio e corda de sino. A corda está gasta na altura da mão de uma criança.','eu']]},
 {d:'10 de dezembro',t:'Gente que não afunda',n:[['Afogados','Não gostam de luz forte. Com o lampião aberto, eles param na beirada.','lia'],['Falta','O barqueiro ainda está esperando. Ele não disse o quê.','caio']]},
 {d:'17 de dezembro',t:'Lampião pela metade',n:[['Paramos aqui','No meio da briga, na sala do poço. A corda do sino está ao alcance do Brann.','eu'],['Óleo','Sobra um frasco. Dá para uma hora, se ninguém derrubar.','bento'],['Lembrar','O livro diz que o sino segura. Se tocar, segura o quê?','lia']]}],
 rol:[['nara','Bola de Fogo, dano',0,31,'10d6',4],['tessa','Concentração',14,21,'',6],['brann','Espada Grande +1',20,31,'crítico, 31 de dano',7],['nara','Raio de Fogo',3,13,'',9],['tessa','Percepção',17,26,'',22],['brann','Atletismo',11,20,'',25],['nara','Arcanismo',19,32,'',38],['brann','Salvaguarda de Destreza',1,2,'',41],['tessa','Medicina',8,17,'',44],['nara','Investigação',12,21,'',50]]},
sal:{id:'sal',n:'Sal e Osso',cu:'Sal',cor:'mar',cod:'9MZ4TB',mestre:'duda',luta:1,mapa:1,quando:'um domingo sim, outro não',pj:['jurema','tonho'],mau:['d1','d2'],
 gente:[{id:'duda',n:'Duda'},{id:'eu',n:'Você',pj:'jurema'},{id:'rafa',n:'Rafa',pj:'tonho'}],
 ses:[
 {d:'25 de outubro',t:'O navio chegou vazio',n:[['O que tinha a bordo','Mesa posta para onze. Comida quente. Ninguém.','eu']]},
 {d:'8 de novembro',t:'Onze pratos',n:[['O décimo segundo','Alguém comeu sem prato. Tem migalha no chão, do lado da porta.','rafa'],['Capitão','O diário acaba no meio de uma palavra: “sal gros”.','eu']]},
 {d:'22 de novembro',t:'Tonho compra briga',n:[['Contra quem','Contra o porto inteiro.','eu']]},
 {d:'6 de dezembro',t:'O armazém fecha às seis',n:[['Por que às seis','Depois das seis o sal começa a andar.','rafa'],['Chave','Está com o fiscal. O fiscal está no sal.','eu']]},
 {d:'20 de dezembro',t:'Cães de cinza',n:[['Paramos aqui','Dois bichos entre a gente e a porta. A Jurema tem dois sacos de sal e uma ideia.','eu']]}],
 rol:[['jurema','Raio Guia',16,23,'',12],['tonho','Machado Grande',9,16,'9 de dano',13],['tonho','Iniciativa',18,19,'',15],['jurema','Percepção',4,11,'',21]],
 est:{ORDEM:[['tonho',19],['jurema',14],['d1',12],['d2',8]],
  C:{eu:'jurema',rod:1,vez:1,alvo:'d1',log:['Tonho acertou a Criatura 1: 17 de dano.']},
  MZ:{rod:1,vez:'jurema',ord:[['tonho',19],['jurema',14],['d1',12],['d2',8]],ex:{},mau:{d1:{b:'cao',n:'Cão de Cinza',pub:'Criatura 1'},d2:{b:'cao',n:'Cão de Cinza',pub:'Criatura 2'}},cond:{},prazo:{},nota:{},pend:null,enc:{},grupo:{jurema:1,tonho:1}},
  P:{sel:'jurema',tk:{jurema:[5,8],tonho:[8,7],d1:[14,6],d2:[20,9]}}}},
colher:{id:'colher',n:'Treze Colheres',cu:'Colheres',cor:'rosa',cod:'R4T9WB',mestre:'nina',fora:1,quando:'',pj:[],mau:[],
 gente:[{id:'nina',n:'Nina'},{id:'eu',n:'Você'}],
 ses:[{d:'14 de novembro',t:'Faltou uma na gaveta',n:[['Contagem','Eram treze. Sempre foram treze. Hoje são doze e a avó não quer falar disso.','nina']]},
 {d:'5 de dezembro',t:'A sopa que lembra',n:[['Segunda colherada','Quem repete lembra de um dia que ainda não viveu.','nina']]}],rol:[]}
};
for(const c of Object.values(CAMPS)){const a=Date.now();c.rol=c.rol.map(([q,o,d20,t,x,m])=>({q,o,d:d20,t,x,h:a-m*6e4}))}
let atual='poco';
const CP=()=>CAMPS[atual],PJS=()=>[...CP().pj],MAUS=()=>ORDEM.map(o=>o[0]).filter(k=>GENTE[k]?.mau),minhas=()=>Object.values(CAMPS).filter(c=>!c.fora),souM=(c=CP())=>c.mestre=='eu';
/* cada um só vê as fichas que criou. Dentro de uma campanha sua, o mestre vê as da mesa */
const meu=k=>GENTE[k]?.dono=='eu',MEUS=()=>Object.keys(GENTE).filter(meu),mexe=k=>souM()||meu(k),QUEM=()=>F.ver?[F.q]:dentro&&souM()?PJS():dentro&&PJS().some(meu)?PJS().filter(meu):MEUS();
const livres=()=>MEUS().filter(k=>!Object.values(CAMPS).some(c=>!c.fora&&c.pj.includes(k)));
/* alguém senta na mesa: entra no grupo e, se tiver briga, rola iniciativa e entra nela */
function senta(k,g){const c=CP();if(c.pj.includes(k))return;c.pj.push(k);if(g)c.gente.push({...g,pj:k});else{const e=c.gente.find(g=>g.id=='eu'&&!g.pj);if(e)e.pj=k;else c.gente.push({id:'eu',n:'Você',pj:k})}
 MZ.grupo[k]=1;P.sel||=k;if(c.luta){MZ.ord.push([k,d(20)+GENTE[k].ini]);naMesa()}}
/* quem está na lista do mestre e não está escondido aparece para a mesa */
function naMesa(){const vz=ORDEM[C.vez]?.[0];for(const k in MZ.ex)if(!MZ.ex[k].oc&&!GENTE[k]){let u=MZ.ex[k];const e=()=>MZ.ex[k]?(u=MZ.ex[k]):u;GENTE[k]=Object.defineProperties({mau:1,pup:'redonda',iris:['#b9a6c4','#4b3459','#efe6f3']},Object.fromEntries([['n','pub'],['c','pub'],['pv','pv'],['max','max'],['ca','ca']].map(([a,b])=>[a,{get:()=>e()[b],set:v=>e()[b]=v,enumerable:true}])))}
 const n=MZ.ord.filter(([k])=>GENTE[k]&&!MZ.ex[k]?.oc).map(o=>[...o]).sort((a,b)=>b[1]-a[1]);if(n+''==ORDEM+'')return;ORDEM.splice(0,ORDEM.length,...n);if(!CP().luta||!n.length)return;
 const tem=k=>n.some(o=>o[0]==k);if(!tem(C.eu)){C.eu=PJS().find(k=>meu(k)&&tem(k))||PJS().find(tem)||'';Combate.bar=null}if(!tem(C.alvo)||GENTE[C.alvo].pv<=0)C.alvo=MAUS().find(k=>GENTE[k].pv>0)||MAUS()[0]||'';if(!tem(C.ali))C.ali=null;
 C.vez=Math.max(0,n.findIndex(o=>o[0]==(C.minha?C.eu:vz)))}
const quemE=(c,id)=>c.gente.find(g=>g.id==id)||{n:'Quem já saiu'};
/* o que uma mesa nova tem antes de alguém brigar */
const ZERO={C:{eu:'',rod:1,vez:0,alvo:'',ali:null,sel:null,circ:0,olha:null,grp:'fix',lista:false,q:'',eco:{a:1,b:1,r:1},resta:null,conc:{},testa:0,log:[],placa:null,minha:true,desf:null,pula:0},
 MZ:{modo:'mesa',rod:1,vez:'',sel:null,mais:false,aba:'atq',face:'',arma:null,res:null,gasto:{},fila:null,q:'',conf:'',ord:[],ex:{},mau:{},cond:{},prazo:{},temp:{},nota:{},morte:{},log:[],av:[],pend:null,volta:null,enc:{},grupo:{},outros:0,busca:''},
 P:{sel:'',luz:true,regua:false,tk:{},z:1,x:0,y:0,vis:{},rota:null,arr:null,med:null,sabe:new Set(),prep:false,fer:'sala',risco:null,ant:[]}};
const poeE=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n)};
function abreMesa(id){if(id==atual||!CAMPS[id])return;const de=CP();
 /* saiu no meio da vez dos outros? A rodada fecha e a vez volta para você */
 clearTimeout(C.tm);C.rot=(C.rot||0)+1;C.resp=null;if(!C.minha&&ORDEM.length){const i=ORDEM.findIndex(o=>o[0]==C.eu);if(C.vez>=i)C.rod++;Object.assign(C,{vez:i,minha:true,eco:{a:1,b:1,r:1}})}Object.assign(C,{placa:null,sel:null,lista:false,resta:null,desf:null});
 de.est={C:{...C},MZ:{...MZ},P:{...P},ORDEM:[...ORDEM],com:I.com,mapa:[Masmorra,Mapa.claro,Mapa.escuro,Mapa.mem,Mapa.lem]};
 atual=id;const n=CP(),e=n.est||{},z=structuredClone(ZERO);poeE(C,{...z.C,...e.C});poeE(MZ,{...z.MZ,...e.MZ});poeE(P,{...z.P,...e.P});ORDEM.splice(0,ORDEM.length,...(e.ORDEM||[]));I.com=e.com||{};
 [Masmorra,Mapa.claro,Mapa.escuro,Mapa.mem,Mapa.lem]=e.mapa||[fazMasmorra(structuredClone(PLANTA[id]||PLANTA.nova))];F.q=n.pj.find(meu)||n.pj[0]||F.q;Combate.bar=null}
/* como está a luta de uma mesa, aberta ou não */
const lutaDe=c=>{if(!c.luta)return null;const x=c.id==atual?C:c.est.C,o=c.id==atual?ORDEM:c.est.ORDEM;return{rod:x.rod,sua:x.minha!==false,tx:x.minha!==false||!o[x.vez]?'sua vez':'vez '+de(o[x.vez][0])}};
/* toda jogada da mesa cai nas rolagens da campanha */
function rolou(q,o,d20,t,x='',nada){if(nada)return;const c=minhas().find(c=>c.pj.includes(q))||CP();c.rol.unshift({q,o,d:d20,t,x,h:Date.now()});c.rol.length=Math.min(30,c.rol.length)}
const faz=h=>{const m=Math.round((Date.now()-h)/6e4);return m<1?'agora':m<60?`há ${m} min`:`há ${Math.round(m/60)} h`};
