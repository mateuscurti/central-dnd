/* Dados de exemplo. Nada aqui vem de campanha real. Três personagens de nível 11, cheios de propósito. */
const GENTE={
 nara:{n:'Nara Voss',c:'Nara',cla:'mago',clt:'Maga',sub:'evocador',subt:'Evocadora',esp:'Tiferino',espt:'Tiferina',ant:'Sábia',nv:11,pup:'fenda',iris:['#ff6a4a','#a31f1c','#ffc19a'],
  at:{FOR:8,DES:14,CON:14,INT:20,SAB:12,CAR:10},per:{Arcanismo:2,História:1,Investigação:1,Percepção:1,Religião:1},des:'9 m',arm:{b:13,t:1},
  tal:[{nv:1,n:'Iniciado em Magia'},{nv:4,n:'Conjurador Bélico',at:{INT:1}},{nv:8,n:'Aumento no Valor de Atributo',at:{INT:2}}],
  armas:[{id:'adaga',n:'Adaga',at:'DES',d:[1,4],tipo:'perfurante',alc:'1,5 m ou 6 m'}],
  fix:['raio-de-fogo','bola-de-fogo','desintegrar','celeridade','passo-nebuloso','escudo-arcano'],fixc:['Esculpir Magias','Evocação Potencializada','Recuperação Arcana'],
  usos:[['Recuperação Arcana',1],['Queda Suave sem espaço',1]],
  bolsa:[['Vestindo','Manto de Proteção','Sintonizado. +1 na CA e nas salvaguardas. Já entrou na conta.',1],['Vestindo','Varinha do Mago de Guerra +1','Sintonizada. +1 nos ataques com magia e ignora meia cobertura. Já entrou na conta.',1],['À mão','Adaga','1d4 perfurante. Acuidade, Leve, Arremesso (6/18 m).',2],['À mão','Poção de Cura Superior','Com uma Ação Bônus, você ou quem você tocar recupera 4d4 + 4 PV.',2],['Na mochila','Livro de Magias','Capa de couro, uma página queimada. Todas as suas magias estão aqui.',1],['Na mochila','Pó de diamante','Vale 300 PO. Guardado para uma emergência.',1],['Na mochila','Corda, 15 m','De seda. Aguenta o grupo inteiro.',1],['Na mochila','Kit de Erudito','Livro, tinta, caneta, pergaminhos e um saquinho de areia.',1]],moedas:'412 PO, 36 PP'},
 brann:{n:'Brann Teixo',c:'Brann',cla:'guerreiro',clt:'Guerreiro',sub:'campeao',subt:'Campeão',esp:'Anão',espt:'Anão',ant:'Soldado',nv:11,pup:'bode',iris:['#f0b13c','#8a4a12','#ffe6a6'],
  at:{FOR:20,DES:12,CON:16,INT:10,SAB:13,CAR:8},per:{Atletismo:1,Intimidação:1,Percepção:1,Sobrevivência:1},des:'9 m',arm:{b:18,t:0},
  tal:[{nv:1,n:'Atacante Selvagem'},{nv:1,n:'Combate com Armas Grandes'},{nv:4,n:'Mestre em Armas Grandes',at:{FOR:1}},{nv:6,n:'Sentinela',at:{FOR:1}},{nv:7,n:'Defensivo'},{nv:8,n:'Resistente',at:{CON:1}}],
  armas:[{id:'espada',n:'Espada Grande +1',at:'FOR',d:[2,6],m:1,pes:1,tipo:'cortante',alc:'1,5 m'},{id:'azagaia',n:'Azagaia',at:'FOR',d:[1,6],tipo:'perfurante',alc:'9 m, até 36 m'},{id:'soco',n:'Soco',at:'FOR',d:[0,0],b:1,tipo:'contundente',alc:'1,5 m'}],
  fix:['espada','azagaia','recuperar-folego','surto','empurrar','correr'],fixc:['Mestre em Armas Grandes','Sentinela','Indomável','Crítico Aprimorado'],
  usos:[['Recuperar Fôlego',4],['Surto de Ação',1],['Indomável',1],['Conhecimento de Pedras',4]],
  bolsa:[['Vestindo','Armadura de Placas','CA 18. Pesada: Desvantagem em Furtividade.',1],['Vestindo','Botas de Escalar','Sintonizadas. Você anda em paredes, com as mãos livres.',1],['À mão','Espada Grande +1','2d6 cortante, com +1 no ataque e no dano. Pesada, Duas Mãos. Maestria: Raspão.',1],['À mão','Azagaia','1d6 perfurante. Arremesso (9/36 m). Maestria: Lentidão.',5],['À mão','Poção de Cura Superior','Com uma Ação Bônus, você ou quem você tocar recupera 4d4 + 4 PV.',3],['Na mochila','Barril pequeno de cerveja','Meio cheio. Não pergunte.',1],['Na mochila','Ração, 6 dias','Carne seca, queijo duro e pão mais duro ainda.',6],['Na mochila','Pé de cabra','Vantagem para forçar porta e tampa de caixão.',1]],moedas:'187 PO, 9 PC'},
 tessa:{n:'Tessa Lume',c:'Tessa',cla:'clerigo',clt:'Clériga',sub:'dominio-da-vida',subt:'Domínio da Vida',esp:'Humano',espt:'Humana',ant:'Acólita',nv:11,pup:'Encantamento',iris:['#47bfa6','#125a5a','#c9f2d6'],
  at:{FOR:14,DES:10,CON:14,INT:10,SAB:20,CAR:12},per:{Medicina:1,Religião:1,Intuição:1,Persuasão:1,Percepção:1},des:'9 m',arm:{b:18,t:0},
  tal:[{nv:1,n:'Iniciado em Magia'},{nv:1,n:'Alerta'},{nv:4,n:'Conjurador Bélico',at:{SAB:1}},{nv:8,n:'Aumento no Valor de Atributo',at:{SAB:2}}],
  armas:[{id:'maca',n:'Maça',at:'FOR',d:[1,6],tipo:'contundente',alc:'1,5 m'}],
  fix:['chama-sagrada','guardioes-espirituais','coluna-de-chamas','curar-ferimentos','palavra-curativa','cura-completa'],fixc:['Preservar a Vida','Discípulo da Vida','Intervenção Divina'],
  usos:[['Canalizar Divindade',3],['Intervenção Divina',1]],
  bolsa:[['Vestindo','Cota de Malha','CA 16. Pesada: Desvantagem em Furtividade.',1],['Vestindo','Escudo','+2 na CA. O símbolo sagrado está pintado nele.',1],['À mão','Maça','1d6 contundente. Maestria: Drenar.',1],['À mão','Poção de Cura Superior','Com uma Ação Bônus, você ou quem você tocar recupera 4d4 + 4 PV.',1],['Na mochila','Diamante','Vale 300 PO. É para o Revivificar, não para vender.',2],['Na mochila','Kit de Curandeiro','Dez usos. Estabiliza sem precisar de teste.',1],['Na mochila','Vela','Uma por pessoa que ela já trouxe de volta.',10]],moedas:'95 PO, 40 PP'},
 c1:{n:'Criatura 1',c:'Criatura 1',mau:1,pup:'redonda',iris:['#b9a6c4','#4b3459','#efe6f3'],pv:109,max:140,ca:17},
 c2:{n:'Criatura 2',c:'Criatura 2',mau:1,pup:'Transmutação',iris:['#8fae6b','#38522a','#dcebb8'],pv:92,max:92,ca:15}
};
const ORDEM=[['nara',18],['brann',15],['c1',12],['c2',9],['tessa',7]];
