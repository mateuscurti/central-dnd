/* Dados de exemplo. Nada aqui vem de campanha real. */
const GENTE={
 nara:{n:'Nara Voss',c:'Nara',cl:'Feiticeira, nível 5',pup:'fenda',iris:['#ff6a4a','#a31f1c','#ffc19a'],pv:32,max:32,ca:15,ini:'+2',des:'9 m',prof:3,
  at:[['Força','FOR',8,-1],['Destreza','DES',14,2],['Constituição','CON',14,2],['Inteligência','INT',10,0],['Sabedoria','SAB',12,1],['Carisma','CAR',18,4]],sv:['CON','CAR'],
  per:[['Arcanismo','INT',3,1],['Enganação','CAR',7,1],['Persuasão','CAR',7,1],['Percepção','SAB',4,1],['Furtividade','DES',2],['Intuição','SAB',1],['Acrobacia','DES',2],['Investigação','INT',0]],
  esp:[4,3,2],cd:15,atm:7,atq:[['Raio de Fogo','+7','2d10 ígneo'],['Adaga','+5','1d4+2 perfurante']],mag:['raio-de-fogo','bola-de-fogo','passo-nebuloso','escudo-arcano','maos-flamejantes','relampago'],
  usos:[['Pontos de Feitiçaria',5],['Feitiçaria Inata',2]],bolsa:['Adaga','Foco arcano','Poção de Cura','Corda, 15 m','Lampião'],voz:'Fala pouco e resolve no fogo.'},
 brann:{n:'Brann Teixo',c:'Brann',cl:'Guerreiro, nível 5',pup:'bode',iris:['#f0b13c','#8a4a12','#ffe6a6'],pv:49,max:49,ca:18,ini:'+1',des:'9 m',prof:3,
  at:[['Força','FOR',18,4],['Destreza','DES',12,1],['Constituição','CON',16,3],['Inteligência','INT',10,0],['Sabedoria','SAB',12,1],['Carisma','CAR',8,-1]],sv:['FOR','CON'],
  per:[['Atletismo','FOR',7,1],['Intimidação','CAR',2,1],['Percepção','SAB',4,1],['Sobrevivência','SAB',4,1],['Acrobacia','DES',1],['Furtividade','DES',1],['Intuição','SAB',1],['História','INT',0]],
  esp:[],cd:0,atm:0,atq:[['Espada longa','+7','1d8+4 cortante'],['Azagaia','+7','1d6+4 perfurante']],mag:[],
  usos:[['Retomar o Fôlego',3],['Surto de Ação',1]],bolsa:['Espada longa','Escudo','Cota de malha','Azagaia, 4','Ração, 6 dias'],voz:'Vai na frente. Reclama depois.'},
 tessa:{n:'Tessa Lume',c:'Tessa',cl:'Clériga, nível 5',pup:'Encantamento',iris:['#47bfa6','#125a5a','#c9f2d6'],pv:38,max:38,ca:18,ini:'+0',des:'9 m',prof:3,
  at:[['Força','FOR',14,2],['Destreza','DES',10,0],['Constituição','CON',14,2],['Inteligência','INT',10,0],['Sabedoria','SAB',18,4],['Carisma','CAR',12,1]],sv:['SAB','CAR'],
  per:[['Medicina','SAB',7,1],['Religião','INT',3,1],['Intuição','SAB',7,1],['Persuasão','CAR',4,1],['Percepção','SAB',4],['Atletismo','FOR',2],['História','INT',0],['Furtividade','DES',0]],
  esp:[4,3,2],cd:15,atm:7,atq:[['Chama Sagrada','CD 15','2d8 radiante'],['Maça','+5','1d6+2 contundente']],mag:['curar-ferimentos','luz-do-dia','teia'],
  usos:[['Canalizar Divindade',2]],bolsa:['Maça','Escudo','Símbolo sagrado','Kit de curandeiro','Vela, 10'],voz:'Cura todo mundo e cobra em pão de queijo.'},
 c1:{n:'Criatura 1',c:'Criatura 1',ini:'Ela joga em 12',mau:1,pup:'redonda',iris:['#b9a6c4','#4b3459','#efe6f3'],pv:44,max:44,ca:14},
 c2:{n:'Criatura 2',c:'Criatura 2',mau:1,pup:'Transmutação',iris:['#8fae6b','#38522a','#dcebb8'],pv:27,max:27,ca:13}
};
const ORDEM=[['nara',18],['brann',15],['c1',12],['c2',9],['tessa',7]];
/* mat: o que aparece dentro da pupila */
const ACOES=[
 {id:'raio',n:'Raio de Fogo',t:'a',s:'Truque',v:'+7',mat:1,pup:'Evocação',atk:7,d:[2,10,0],tipo:'de dano ígneo',alv:1,x:'Uma faísca que atravessa a sala. O que pega fogo, pega.',det:'2d10 ígneo',alc:'36 m'},
 {id:'bola',n:'Bola de Fogo',t:'a',s:'3º círculo',esp:3,v:'CD 15',mat:1,pup:'cheia',cd:15,sv:'Destreza',d:[8,6,0],tipo:'de dano ígneo',alv:1,x:'Explode em 6 m de raio. Quem passa no teste leva metade.',det:'8d6 ígneo',alc:'45 m'},
 {id:'adaga',n:'Adaga',t:'a',s:'Corpo a corpo ou 6 m',v:'+5',mat:9,pup:'fenda',atk:5,d:[1,4,2],tipo:'de dano perfurante',alv:1,x:'Simples e sempre à mão. Dá para arremessar.',det:'1d4+2 perfurante',alc:'1,5 m'},
 {id:'esquivar',n:'Esquivar',t:'a',s:'Até seu próximo turno',v:'',mat:11,pup:'Ilusão',x:'Atacar você fica com desvantagem até o seu próximo turno.',det:'Eles atacam com desvantagem',feito:'Esquivando',log:'Nara está se esquivando.'},
 {id:'passo',n:'Passo Nebuloso',t:'b',s:'2º círculo',esp:2,v:'9 m',mat:4,pup:'Invocação',x:'Você some na névoa e aparece em um lugar que consiga ver.',det:'Teleporte de 9 m',feito:'Sumiu',log:'Nara sumiu na névoa e apareceu 9 m adiante.'},
 {id:'escudo',n:'Escudo Arcano',t:'r',s:'1º círculo',esp:1,v:'CA 20',mat:5,pup:'Abjuração',x:'+5 na CA quando alguém acerta você. Guarde para o turno deles.',det:'+5 na CA até seu próximo turno',reac:1}
];
const TIPO={a:['Ação','redonda','#ff6a4a'],b:['Bônus','Invocação','#f0b13c'],r:['Reação','Abjuração','#a99af5']};
