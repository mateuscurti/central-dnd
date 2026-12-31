import{Olho}from'./base.js';
/* Um olho por tipo de criatura: pupila (em olho.js), pele em volta (manto, no olho.glsl), cor e jeito da pálpebra.
   lug: centro x%, y% e tamanho no livro, no PC. */
export const TIPOS={
 'Dragão':{pl:'Dragões',pel:1,hu:.70,hl:.60,tilt:.15,r:.70,escl:['#f2d28a','#a8631d'],pele:['#3f1d1a','#a4552f','#1c0b0c','#d98a4c'],iris:['#f0a328','#8a3a0c','#ffe9a0'],lug:[48,30,6.2]},
 'Morto-vivo':{pl:'Mortos-vivos',pel:2,hu:.60,hl:.74,tilt:-.05,r:.56,mat:12,sg:.55,escl:['#dcd9bf','#7f7c5f'],pele:['#3d4a45','#7f9384','#1a2320','#a8a58a'],iris:['#8fa39a','#3c4c49','#dfe8d8'],lug:[14.5,43,4.6]},
 'Aberração':{pl:'Aberrações',pel:11,hu:.92,hl:.80,tilt:.03,r:.66,escl:['#efe0ec','#9a5f97'],pele:['#4a2358','#96559f','#220d2c','#d78fc4'],iris:['#d65fb0','#5f1a5c','#ffd3f0'],lug:[79,41,5.2]},
 'Fera':{pl:'Feras',pel:3,hu:.74,hl:.62,tilt:.07,r:.68,escl:['#e8d9bd','#7d5a34'],pele:['#5a3a1f','#a97a45','#28170c','#3a2214'],iris:['#c98a35','#5a2f10','#f6d79a'],lug:[31.5,60,3.5]},
 'Celestial':{pl:'Celestiais',pel:10,hu:.80,hl:.66,tilt:.02,r:.62,mat:6,escl:['#fffaf0','#b7a06a'],pele:['#8f86a8','#e9e3f2','#4f4668','#fff0c2'],iris:['#ffd66b','#a8741a','#fffbe2'],lug:[66.5,15.5,3.2]},
 'Constructo':{pl:'Constructos',pel:5,hu:.72,hl:.72,tilt:0,r:.60,escl:['#d9d4cf','#6b6670'],pele:['#4a4a5c','#8587a0','#24242f','#c9b48e'],iris:['#e0b56a','#6b431c','#fff0c9'],lug:[90,17,3.4]},
 'Elemental':{pl:'Elementais',pel:8,hu:.82,hl:.66,tilt:.06,r:.64,mat:1,escl:['#ffe6cf','#c25a2a'],pele:['#5a1f1a','#c4552a','#2a0b0c','#ff9d4d'],iris:['#ff7a3c','#8f2412','#ffd9a8'],lug:[59.5,59,3.7]},
 'Feérico':{pl:'Feéricos',pel:9,hu:.90,hl:.66,tilt:.12,r:.66,escl:['#fdeef6','#b56f9c'],pele:['#2c3f63','#7f9bcf','#131d31','#f0b4d6'],iris:['#7fd6b4','#1f5f58','#f0fff2'],lug:[8,72,3.1]},
 'Gigante':{pl:'Gigantes',pel:13,hu:.66,hl:.58,tilt:-.02,r:.74,escl:['#e9e2d6','#7c7566'],pele:['#5b5a55','#a5a193','#2b2a29','#b79f86'],iris:['#7fa8c4','#2c4658','#e3f2fb'],lug:[44,82,5.4]},
 'Gosma':{pl:'Gosmas',pel:6,hu:.86,hl:.84,tilt:-.03,r:.62,escl:['#eef0c4','#8f9140'],pele:['#4c5a1c','#a3b648','#202a0b','#d6dc84'],iris:['#cfd84c','#5a6212','#fbffc4'],lug:[62.5,84,3]},
 'Humanoide':{pl:'Humanoides',pel:0,hu:.70,hl:.56,tilt:.04,r:.58,escl:['#f5ebe6','#a4746a'],pele:['#7a4a38','#c08a6c','#3d2018','#e0ab94'],iris:['#7a4e2c','#331b0e','#d9a877'],lug:[91.5,64,2.9]},
 'Ínfero':{pl:'Ínferos',pel:7,hu:.66,hl:.62,tilt:.17,r:.58,sg:.4,escl:['#2a0b16','#a3213a'],pele:['#6b1426','#d23a3f','#1f050c','#ff6a3d'],iris:['#ff4a3a','#7a0c18','#ffc27a'],lug:[78,79,4.2]},
 'Monstruosidade':{pl:'Monstruosidades',pel:12,hu:.80,hl:.74,tilt:.05,r:.72,escl:['#dfe6c8','#5f7a45'],pele:['#24503f','#6fae74','#0d2620','#b8c97a'],iris:['#b9c94a','#3f5a1a','#f6ffc0'],lug:[24.5,82,3.7]},
 'Planta':{pl:'Plantas',pel:4,hu:.76,hl:.62,tilt:-.08,r:.64,mat:0,escl:['#eef2d8','#6f8a4e'],pele:['#1f4a2c','#6aa052','#0d2415','#c4d68a'],iris:['#8fc25a','#2c5a22','#f0ffd0'],lug:[93,87,3]}
};
export const TIPO_DE=b=>{const s=String(b&&b.tipo||''),k=Object.keys(TIPOS);return k.find(t=>s.startsWith(t))||k.find(t=>s.toLowerCase().includes(t.toLowerCase())||s.toLowerCase().includes(TIPOS[t].pl.toLowerCase()))||'Humanoide'};
export const coresDe=(t,b={})=>{const T=TIPOS[t],p=b.pele||T.pele,i=b.iris||T.iris;return{cPele:p[0],cPeleLuz:p[1],cPeleSombra:p[2],cBorda:p[3],cEscl:T.escl[0],cEsclLinha:T.escl[1],cIris:i[0],cIrisEsc:i[1],cIrisLuz:i[2]}};
export const formaDe=t=>{const{hu,hl,tilt,r,pel}=TIPOS[t];return{hu,hl,tilt,r,pel}};
/* o olho grande vira o da criatura */
export const veste=b=>{const t=TIPO_DE(b),T=TIPOS[t];Olho.cores(coresDe(t,b));Olho.pupila(t);Olho.pele(T.pel);Olho.materia(T.mat||0,5);return T};
