/* Criaturas inventadas para o protótipo. Não são de livro nem da campanha.
   ac: at = ataque contra a CA; cd = salvaguarda; v = quantas vezes; d = [dados, faces, soma]; rc = volta no d6 a partir de; dia = usos por dia.
   pele: [pele, linha, sombra, beirada] do olho dela. */
const BICHOS=[
 {id:'sineiro',n:'Sineiro',tipo:'Constructo Grande',nd:'8',xp:3900,ca:17,pv:140,ini:2,pup:'redonda',iris:['#e0b56a','#6b431c','#fff0c9'],pele:['#4a4a5c','#8587a0','#24242f','#c9b48e'],res:['trovejante'],imu:['venenoso'],vul:[],
  ac:[{n:'Badalada',at:8,v:2,d:[3,8,5],tp:'contundente',alc:'1,5 m'},{n:'Dobre',cd:16,sv:'Constituição',d:[6,8,0],tp:'trovejante',meia:1,alc:'cone de 9 m',cond:'Surdo',rc:5}],
  re:[['Eco','Erraram um ataque nele: quem atacou leva 2d8 trovejante.']]},
 {id:'afogado',n:'Afogado',tipo:'Morto-vivo Médio',nd:'5',xp:1800,ca:15,pv:92,ini:-1,pup:'Transmutação',iris:['#a9cf7c','#38522a','#eaf6c8'],pele:['#1f4a4c','#4d8c86','#0c2527','#9fc2a4'],res:['ígneo'],imu:['venenoso'],vul:['elétrico'],
  ac:[{n:'Agarrão molhado',at:7,v:2,d:[2,8,4],tp:'contundente',alc:'1,5 m',cond:'Contido',sai:'CD 15 para sair'},{n:'Puxar para o fundo',cd:15,sv:'Constituição',d:[4,8,0],tp:'gélido',alc:'só em quem está Contido'}],re:[]},
 {id:'lodo',n:'Lodo Cego',tipo:'Limo Grande',nd:'3',xp:700,ca:8,pv:76,ini:-3,pup:'Necromancia',iris:['#e6cf55','#5f5212','#f7eeb0'],pele:['#4c4a1c','#8f8a3c','#26250c','#c9c27a'],res:['ácido'],imu:['psíquico'],vul:['gélido'],
  ac:[{n:'Escorrer',at:5,d:[2,6,3],tp:'ácido',alc:'1,5 m'}],re:[['Partir em dois','Levou corte com 20 PV ou mais: vira dois, cada um com metade.']]},
 {id:'cao',n:'Cão de Cinza',tipo:'Elemental Médio',nd:'2',xp:450,ca:13,pv:39,ini:3,pup:'fenda',iris:['#ff8d5c','#7c2716','#ffe0c4'],pele:['#3a3336','#7a6a68','#1b1718','#c08a78'],res:[],imu:['ígneo'],vul:['gélido'],
  ac:[{n:'Mordida',at:5,d:[2,8,3],tp:'perfurante e ígneo',alc:'1,5 m'}],re:[['Virar fumaça','Erraram um ataque: ele some e aparece a 3 m.']]},
 {id:'carranca',n:'Carranca',tipo:'Constructo Médio',nd:'4',xp:1100,ca:16,pv:68,ini:0,pup:'bode',iris:['#8fcbec','#1f4a66','#d9f0fb'],pele:['#5a3324','#a06a4a','#2d1810','#d8a37e'],res:['cortante'],imu:['venenoso'],vul:['trovejante'],
  ac:[{n:'Cuspe do rio',at:6,d:[3,6,3],tp:'contundente',alc:'18 m'},{n:'Encarar',cd:14,sv:'Sabedoria',alc:'9 m, um alvo',cond:'Amedrontado'}],re:[]},
 {id:'dentista',n:'Coletor de Dentes',tipo:'Fada Média',nd:'6',xp:2300,ca:15,pv:97,ini:4,pup:'Encantamento',iris:['#f09aca','#6d1f52','#fbdcee'],pele:['#2c3f63','#6a83b0','#131d31','#e0b9d0'],res:[],imu:[],vul:[],
  ac:[{n:'Alicate',at:8,v:3,d:[1,10,4],tp:'perfurante',alc:'1,5 m'},{n:'Sorriso emprestado',cd:15,sv:'Carisma',alc:'9 m, um alvo',cond:'Enfeitiçado'}],re:[['Recuar','Alguém chegou perto: anda 4,5 m sem provocar.']]},
 {id:'mae',n:'Mãe do Lodo',tipo:'Limo Enorme',nd:'9',xp:5000,ca:11,pv:184,ini:-2,pup:'Necromancia',iris:['#f0c24a','#5a430a','#fbeeb8'],pele:['#3d3a10','#857c30','#1c1a05','#bda94e'],res:['ácido','contundente'],imu:['psíquico'],vul:['gélido'],
  ac:[{n:'Engolir',at:9,d:[4,8,5],tp:'ácido',alc:'3 m',cond:'Contido'},{n:'Parir lodo',cria:'lodo',dia:1,alc:'até 3 m'}],re:[]}
];
const BICHO=id=>BICHOS.find(b=>b.id==id);
/* XP que cada personagem aguenta, por nível, em dificuldade baixa, moderada e alta */
const FOLEGO=[[50,75,100],[100,150,200],[150,225,400],[250,375,500],[500,750,1100],[600,1000,1400],[750,1300,1700],[1000,1700,2100],[1300,2000,2600],[1600,2300,3100],[1900,2900,4100],[2200,3700,4700]];
const CONDS=['Amedrontado','Atordoado','Caído','Cego','Concentração','Contido','Enfeitiçado','Envenenado','Imobilizado','Incapacitado','Inconsciente','Invisível','Paralisado','Petrificado','Surdo'];
