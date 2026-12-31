/* Masmorra de exemplo, desenhada à mão em código: rocha hachurada, piso claro, e só aparece o que alguém do grupo enxerga. */
const PLANTA={
poco:{nome:'Poço do Sino',col:35,lin:22,salas:[[2,8,7,6],[13,1,9,4],[26,6,7,9],[9,17,15,4],[2,17,4,3]],corr:[[9,10,5,2],[17,5,1,3],[21,10,5,2],[17,14,1,3],[6,18,3,1],[4,14,1,3]],roda:{x:17.5,y:11,r:4.1},poco:{x:17.5,y:11,r:1.15},pilares:[[28,8],[30,8],[28,12],[30,12]],agua:[12,18,9,2],escada:[2,10]},
sal:{nome:'Armazém de sal',col:32,lin:20,salas:[[2,4,6,6],[11,2,12,9],[26,3,4,5],[3,14,22,4]],corr:[[8,6,3,2],[23,5,3,1],[16,11,2,3],[27,8,1,6],[25,14,3,1],[4,10,1,4]],roda:{x:0,y:0,r:0},poco:null,pilares:[[13,4],[16,4],[19,4],[13,8],[16,8],[19,8]],agua:[7,15,13,2],escada:[2,6]},
/* mapa do zero: pedra maciça com uma sala. O mestre vai cavando */
nova:{cava:1,nome:'Mapa novo',col:30,lin:20,salas:[[11,7,8,6]],corr:[],roda:{x:0,y:0,r:0},poco:null,pilares:[],agua:null,escada:null}};
const fazMasmorra=PL=>{
let COL=PL.col,LIN=PL.lin,fixa=true,nome=PL.nome,img=null;const K=48,g={ox:0,oy:0};
const{salas,corr,roda,poco,pilares,agua,escada}=PL;
const cava=!!PL.cava;let ris=[],chao=new Uint8Array(COL*LIN),emRoda=new Uint8Array(COL*LIN);const ix=(x,y)=>y*COL+x;
[...salas,...corr].forEach(([x,y,w,h])=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)chao[ix(i,j)]=1});
for(let j=0;j<LIN;j++)for(let i=0;i<COL;i++)if(Math.hypot(i+.5-roda.x,j+.5-roda.y)<roda.r-.15){if(!chao[ix(i,j)])emRoda[ix(i,j)]=1;chao[ix(i,j)]=1}
const noChao=(x,y)=>x>=0&&y>=0&&x<COL&&y<LIN&&(!fixa||!!chao[ix(x,y)]);
const pisa=(x,y)=>noChao(x,y)&&!fixa||noChao(x,y)&&!pilares.some(p=>p[0]==x&&p[1]==y)&&(!poco||Math.hypot(x+.5-poco.x,y+.5-poco.y)>1.0);
/* paredes que seguram a visão */
let seg=[];
const dentroRoda=(x,y)=>Math.hypot(x-roda.x,y-roda.y)<roda.r;
const contorno=()=>{for(let j=0;j<LIN;j++)for(let i=0;i<COL;i++){if(!chao[ix(i,j)]||emRoda[ix(i,j)])continue;
 [[1,0,i+1,j,i+1,j+1],[-1,0,i,j,i,j+1],[0,1,i,j+1,i+1,j+1],[0,-1,i,j,i+1,j]].forEach(([a,b,x1,y1,x2,y2])=>{if(!noChao(i+a,j+b)&&!dentroRoda((x1+x2)/2+a*.1,(y1+y2)/2+b*.1))seg.push([x1,y1,x2,y2])})}
const NA=roda.r?72:0;for(let i=0;i<NA;i++){const a=i/NA*6.2832,b=(i+1)/NA*6.2832,m=(a+b)/2,q=[roda.x+Math.cos(m)*(roda.r+.3),roda.y+Math.sin(m)*(roda.r+.3)];if(noChao(Math.floor(q[0]),Math.floor(q[1]))&&!emRoda[ix(Math.floor(q[0]),Math.floor(q[1]))])continue;seg.push([roda.x+Math.cos(a)*roda.r,roda.y+Math.sin(a)*roda.r,roda.x+Math.cos(b)*roda.r,roda.y+Math.sin(b)*roda.r])}
/* junta trechos retos */
for(let i=0;i<seg.length;i++)for(let j=0;j<seg.length;j++){const a=seg[i],b=seg[j];if(!a||!b||i==j)continue;if(a[2]==b[0]&&a[3]==b[1]&&(a[0]==a[2]&&b[0]==b[2]||a[1]==a[3]&&b[1]==b[3])){a[2]=b[2];a[3]=b[3];seg.splice(j,1);j=-1;if(j<i)i=Math.max(0,i-1)}}};contorno();
pilares.forEach(([x,y])=>{for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832;seg.push([x+.5+Math.cos(a)*.34,y+.5+Math.sin(a)*.34,x+.5+Math.cos(b)*.34,y+.5+Math.sin(b)*.34])}});
/* o que o mestre riscou manda na visão: parede tapa sempre, porta só fechada */
let paredes=seg.map(s=>[...s]),portas=[];const refaz=()=>{seg.length=0;seg.push(...paredes,...portas.filter(p=>!p[4]))};
const dist=(s,[x,y])=>{const a=s[2]-s[0],b=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*a+(y-s[1])*b)/(a*a+b*b||1)));return Math.hypot(s[0]+a*t-x,s[1]+b*t-y)};
const perto=(l,m,r)=>{let k=null;for(const s of l){const q=dist(s,m);if(q<r){r=q;k=s}}return k};
const fazPorta=(w,[x,y])=>{const a=w[2]-w[0],b=w[3]-w[1],l=Math.hypot(a,b),ux=a/l,uy=b/l;paredes.splice(paredes.indexOf(w),1);if(l<=1.3){portas.push([...w,0]);return}const c=Math.max(.5,Math.min(l-.5,Math.floor((x-w[0])*ux+(y-w[1])*uy)+.5)),p=t=>[w[0]+ux*t,w[1]+uy*t];if(c>.55)paredes.push([w[0],w[1],...p(c-.5)]);if(c<l-.55)paredes.push([...p(c+.5),w[2],w[3]]);portas.push([...p(c-.5),...p(c+.5),0])};
/* cavar: o contorno das salas vira parede, a porta abre um vão nela */
const vao=(w,p)=>{const a=w[2]-w[0],b=w[3]-w[1],l=Math.hypot(a,b);if(l<.01)return[w];const f=q=>[((q[0]-w[0])*a+(q[1]-w[1])*b)/l,Math.abs((q[0]-w[0])*b-(q[1]-w[1])*a)/l],A=f(p),B=f([p[2],p[3]]);if(A[1]>.02||B[1]>.02)return[w];const x=Math.max(0,Math.min(A[0],B[0])),y=Math.min(l,Math.max(A[0],B[0]));if(y-x<.02)return[w];const o=t=>[w[0]+a/l*t,w[1]+b/l*t];return[[0,x],[y,l]].filter(([q,r])=>r-q>.02).map(([q,r])=>[...o(q),...o(r)])};
const cavar=()=>{chao=new Uint8Array(COL*LIN);emRoda=new Uint8Array(COL*LIN);for(const[x,y,w,h]of salas)for(let j=Math.max(0,y);j<Math.min(LIN,y+h);j++)for(let i=Math.max(0,x);i<Math.min(COL,x+w);i++)chao[ix(i,j)]=1;seg=[];contorno();paredes=[...seg,...ris].map(s=>[...s]);for(const p of portas)paredes=paredes.flatMap(w=>vao(w,p));refaz()};
/* parede no meio do caminho também segura o passo */
const cruza=(a,b)=>seg.some(s=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),A=[a[0]+.5,a[1]+.5],B=[b[0]+.5,b[1]+.5],C=[s[0],s[1]],D=[s[2],s[3]];return o(A,B,C)*o(A,B,D)<=0&&o(C,D,A)*o(C,D,B)<0});
function visao(x,y,R){const an=[];for(const s of seg)for(const[a,b]of[[s[0],s[1]],[s[2],s[3]]]){if(Math.hypot(a-x,b-y)>R+1)continue;const t=Math.atan2(b-y,a-x);an.push(t-.0006,t,t+.0006)}for(let i=0;i<120;i++)an.push(-Math.PI+i/120*6.2832);an.sort((p,q)=>p-q);
 return an.map(t=>{const dx=Math.cos(t),dy=Math.sin(t);let m=R*(1+.012*Math.sin(t*17)+.012*Math.sin(t*9+1)),bate=0;for(const s of seg){const ex=s[2]-s[0],ey=s[3]-s[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const u=((s[0]-x)*ey-(s[1]-y)*ex)/d,v=((s[0]-x)*dy-(s[1]-y)*dx)/d;if(u>0&&u<m&&v>=-1e-6&&v<=1+1e-6){m=u;bate=1}}m+=bate*.42;return[x+dx*m,y+dy*m]})}
const dentro=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
function rota(a,b){if(!pisa(...b))return null;const de=new Map([[a+'',null]]),f=[a];while(f.length){const c=f.shift();if(c[0]==b[0]&&c[1]==b[1]){const r=[];let k=c;while(k){r.unshift(k);k=de.get(k+'')}return r}for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=[c[0]+p,c[1]+q];if(!pisa(...n)||de.has(n+'')||cruza(c,n))continue;if(p&&q&&(!pisa(c[0]+p,c[1])||!pisa(c[0],c[1]+q)))continue;de.set(n+'',c);f.push(n)}}return null}
/* desenho */
let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647};
function forma(c){c.beginPath();[...salas,...corr].forEach(([x,y,w,h])=>c.rect(x*K,y*K,w*K,h*K));if(!roda.r)return;c.moveTo((roda.x+roda.r)*K,roda.y*K);c.arc(roda.x*K,roda.y*K,roda.r*K,0,7)}
function folha(p){sem=7;const cv=document.createElement('canvas');cv.width=COL*K;cv.height=LIN*K;const c=cv.getContext('2d');c.fillStyle=p.rocha;c.fillRect(0,0,cv.width,cv.height);c.lineCap='round';
 /* rocha: feixes de três riscos */
 c.strokeStyle=p.risco;for(let j=0;j<LIN*2.4;j++)for(let i=0;i<COL*2.4;i++){const x=(i+rnd()*.7)/2.4,y=(j+rnd()*.7)/2.4,a=rnd()*3.14,l=.17+rnd()*.1;let perto=0;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(noChao(Math.floor(x+u*.85),Math.floor(y+v*.85)))perto=1;if(!perto)continue;for(let k=-1;k<=1;k++){const ox=-Math.sin(a)*k*.12,oy=Math.cos(a)*k*.12;c.lineWidth=2.6+rnd()*1.6;c.beginPath();c.moveTo((x+ox-Math.cos(a)*l)*K,(y+oy-Math.sin(a)*l)*K);c.lineTo((x+ox+Math.cos(a)*l)*K,(y+oy+Math.sin(a)*l)*K);c.stroke()}}
 c.lineJoin='round';forma(c);c.strokeStyle=p.parede;c.lineWidth=15;c.stroke();c.fillStyle=p.piso;c.fill('nonzero');
 c.save();forma(c);c.clip();
 /* sombra da parede no piso, em riscos */
 c.strokeStyle=p.sombra;c.lineWidth=2;for(let j=0;j<LIN;j++)for(let i=0;i<COL;i++){if(!noChao(i,j)||emRoda[ix(i,j)])continue;if(!noChao(i,j-1))for(let k=0;k<9;k++){const x=(i+k/9)*K;c.beginPath();c.moveTo(x,j*K+6);c.lineTo(x-7,j*K+13+rnd()*13);c.stroke()}if(!noChao(i-1,j))for(let k=0;k<9;k++){const y=(j+k/9)*K;c.beginPath();c.moveTo(i*K+6,y);c.lineTo(i*K+13+rnd()*11,y-5);c.stroke()}}
 /* grade: só as cruzes nos cantos das casas */
 c.strokeStyle=p.grade;c.lineWidth=2;for(let j=1;j<LIN;j++)for(let i=1;i<COL;i++){c.beginPath();c.moveTo(i*K-5,j*K);c.lineTo(i*K+5,j*K);c.moveTo(i*K,j*K-5);c.lineTo(i*K,j*K+5);c.stroke()}
 /* lajotas rachadas */
 for(let n=0;n<46;n++){const x=rnd()*COL,y=rnd()*LIN;c.beginPath();let a=x*K,b=y*K;c.moveTo(a,b);for(let k=0;k<4;k++){a+=(rnd()-.5)*32;b+=(rnd()-.3)*20;c.lineTo(a,b)}c.stroke()}
 /* anéis da sala do poço */
 c.strokeStyle=p.sombra;if(poco)[1.9,2.75,3.5].forEach((r,q)=>{c.lineWidth=2.4;c.beginPath();c.arc(poco.x*K,poco.y*K,r*K,0,7);c.stroke();const n=[10,16,22][q];for(let k=0;k<n;k++){const t=k/n*6.283+q*.2,r2=[2.75,3.5,4.2][q];c.beginPath();c.moveTo((poco.x+Math.cos(t)*r)*K,(poco.y+Math.sin(t)*r)*K);c.lineTo((poco.x+Math.cos(t)*r2)*K,(poco.y+Math.sin(t)*r2)*K);c.stroke()}});
 /* água */
 if(agua){const[ax,ay,aw,ah]=agua;c.save();c.beginPath();c.moveTo((ax+.4)*K,(ay+.2)*K);c.bezierCurveTo((ax+3)*K,(ay-.5)*K,(ax+7)*K,(ay+.4)*K,(ax+aw-.3)*K,(ay+.3)*K);c.bezierCurveTo((ax+aw+.6)*K,(ay+1)*K,(ax+aw)*K,(ay+ah)*K,(ax+aw-1.5)*K,(ay+ah-.1)*K);c.bezierCurveTo((ax+6)*K,(ay+ah+.4)*K,(ax+3)*K,(ay+ah-.3)*K,(ax+.8)*K,(ay+ah)*K);c.bezierCurveTo((ax-.6)*K,(ay+1.4)*K,(ax-.3)*K,(ay+.8)*K,(ax+.4)*K,(ay+.2)*K);c.fillStyle=p.agua;c.fill();c.strokeStyle=p.parede;c.lineWidth=4;c.stroke();c.clip();c.strokeStyle=p.onda;c.lineWidth=2.4;for(let y=ay*K-10;y<(ay+ah)*K+10;y+=9){c.beginPath();for(let x=ax*K-20;x<(ax+aw)*K+20;x+=8)c.lineTo(x,y+Math.sin(x*.045+y*.3)*3.4);c.stroke()}c.restore()}
 /* escada */
 if(ris.length){c.strokeStyle=p.parede;c.lineWidth=11;c.beginPath();for(const s of ris){c.moveTo(s[0]*K,s[1]*K);c.lineTo(s[2]*K,s[3]*K)}c.stroke()}
 if(escada)for(let k=0;k<7;k++){c.lineWidth=5-k*.5;c.strokeStyle=p.parede;c.beginPath();c.moveTo((escada[0]+.16+k*.2)*K,escada[1]*K);c.lineTo((escada[0]+.16+k*.2)*K,(escada[1]+2)*K);c.stroke()}
 c.restore();
 /* poço */
 if(poco){c.beginPath();c.arc(poco.x*K,poco.y*K,poco.r*K,0,7);c.fillStyle=p.pedra;c.fill();c.lineWidth=6;c.strokeStyle=p.parede;c.stroke();for(let k=0;k<12;k++){const t=k/12*6.283;c.lineWidth=3;c.beginPath();c.moveTo((poco.x+Math.cos(t)*.78)*K,(poco.y+Math.sin(t)*.78)*K);c.lineTo((poco.x+Math.cos(t)*1.15)*K,(poco.y+Math.sin(t)*1.15)*K);c.stroke()}c.beginPath();c.arc(poco.x*K,poco.y*K,.78*K,0,7);c.fillStyle='#19061f';c.fill();c.stroke()}
 pilares.forEach(([x,y])=>{c.beginPath();c.arc((x+.5)*K,(y+.5)*K,.34*K,0,7);c.fillStyle=p.pedra;c.fill();c.lineWidth=5;c.strokeStyle=p.parede;c.stroke();c.lineWidth=2.4;for(let k=0;k<5;k++){c.beginPath();c.moveTo((x+.5)*K-6+k*5,(y+.76)*K-k*2);c.lineTo((x+.5)*K+2+k*3.4,(y+.42)*K);c.stroke()}});
 return cv}
const CLARO={rocha:'#dcbfdc',risco:'#46175a',parede:'#19061f',piso:'#f3e6f1',sombra:'#b58dbd',grade:'#c3a0c9',agua:'#c5cdea',onda:'#4a5596',pedra:'#d3a9d0'};
const ESCURO={rocha:'#19061f',risco:'#19061f',parede:'#8a4aa3',piso:'#2c0f38',sombra:'#3c184b',grade:'#4a205b',agua:'#26214a',onda:'#454182',pedra:'#46205a'};
/* imagem do mestre: uma folha clara e outra tingida de roxo, para o que já foi visto */
function folhas(){if(!img)return[folha(CLARO),folha(ESCURO)];const cv=document.createElement('canvas');cv.width=COL*K;cv.height=LIN*K;const c=cv.getContext('2d'),e=img.width/COL;c.fillStyle='#19061f';c.fillRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';c.drawImage(img,g.ox*K/10,g.oy*K/10,cv.width,img.height/e*K);
 const es=document.createElement('canvas');es.width=cv.width;es.height=cv.height;const d=es.getContext('2d');d.drawImage(cv,0,0);d.globalCompositeOperation='saturation';d.fillStyle='#777';d.fillRect(0,0,es.width,es.height);d.globalCompositeOperation='multiply';d.fillStyle='#5a2f74';d.fillRect(0,0,es.width,es.height);d.globalCompositeOperation='source-over';d.fillStyle='#19061f66';d.fillRect(0,0,es.width,es.height);return[cv,es]}
const mede=()=>{LIN=Math.max(2,Math.min(80,Math.round(img.height/(img.width/COL))))};
return{get COL(){return COL},get LIN(){return LIN},get nome(){return nome},get fixa(){return fixa},get paredes(){return paredes},get portas(){return portas},g,K,pisa,visao,dentro,rota,folhas,cruza,perto,fazPorta,refaz,poe(a,b,c){if(this.cava){salas.splice(0,salas.length,...a);ris=b;portas=c||[];cavar()}else{paredes=a;portas=b;refaz()}},
 get cava(){return cava&&!img},get salas(){return salas},get imagemMinha(){return!!img},chama(n){nome=n},
 estado(){return structuredClone(this.cava?[salas,ris,portas]:[paredes,portas])},
 risca(n){if(this.cava){ris.push(...n);cavar()}else{paredes.push(...n);refaz()}},
 abre(x,y,w,h){salas.push([x,y,w,h]);cavar()},
 porta(w,m){fazPorta(w,m);this.cava?cavar():refaz()},
 apaga(m){const po=perto(portas,m,.6);if(po)portas.splice(portas.indexOf(po),1);else{const pa=perto(this.cava?ris:paredes,m,.6);if(pa){const l=this.cava?ris:paredes;l.splice(l.indexOf(pa),1)}else if(this.cava){const i=salas.findLastIndex(([x,y,w,h])=>m[0]>=x&&m[0]<x+w&&m[1]>=y&&m[1]<y+h);if(i<0)return false;salas.splice(i,1)}else return false}this.cava?cavar():refaz();return true},
 imagem(im,n){img=im;nome=n;fixa=false;COL=20;g.ox=g.oy=0;mede();paredes=[];portas=[];refaz()},
 ajusta(k,v){if(this.cava){if(k=='cols'){COL=Math.max(12,Math.min(50,COL+v));LIN=Math.round(COL/1.5);cavar()}return}if(!img)return;if(k=='cols'){const de=COL;COL=Math.max(5,Math.min(60,COL+v));mede();const f=COL/de;for(const l of[paredes,portas])for(const s of l)for(let i=0;i<4;i++)s[i]*=f;refaz()}else g[k]=((g[k]+v+5)%10+10)%10-5}};
};
let Masmorra=fazMasmorra(PLANTA.poco);
