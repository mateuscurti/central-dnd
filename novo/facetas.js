/* O olho composto do compêndio: cada coisa do jogo é uma faceta. e = {id, p: parte, k: chave da cor, c: [,,pupila,[cor,escuro,luz]]} */
import{Olho}from'./base.js';
export const Facetas={
 S:6.35,cel:null,cur:null,tem:()=>false,
 /* uma célula por coisa do jogo; o tamanho do domo sai da quantidade */
 monta(TUDO){const l=[],m=Math.sqrt(TUDO.length*.866/Math.PI)+1.6,q=Math.ceil(m)+2;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const x=i+(j&1?.5:0),y=j*.866,r=Math.hypot(x,y*1.03);if(r<=m)l.push([x,y,r])}
  this.S=m/1.59;l.sort((a,b)=>a[2]-b[2]);const v=l.slice(0,TUDO.length).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);this.cel=v.map(([x,y,r],i)=>({x,y,r,e:TUDO[i],ab:0,al:1,t0:0,h:Math.sin(i*127.1)*43758.5%1}));this.por=new Map(this.cel.map(c=>[c.e.id,c]));
  this.meio={};for(const p of new Set(TUDO.map(e=>e.p))){const q=this.cel.filter(c=>c.e.p==p);this.meio[p]=[0,q.reduce((a,c)=>a+c.y,0)/q.length]}
  this.ch=new Set(this.cel.map(c=>c.x.toFixed(1)+','+c.y.toFixed(2)))},
 liga(cv){this.cv=cv;this.g=cv.getContext('2d');this.mx=this.my=-1e4;this.sp={};this.tam();const t=performance.now();for(const c of this.cel){c.ab=Olho.calmo?1:0;c.t0=t+c.r*17}this.vivo=1},
 desliga(){this.vivo=0;cancelAnimationFrame(this.raf);this.raf=0;this.cv=null},
 tam(){const d=Math.min(2,devicePixelRatio||1);this.d=d;this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.sp={}},
 vai(a,seco){this.alvo=a;if(!this.cur||seco||Olho.calmo)this.cur={...a};this.acorda()},
 acorda(){if(!this.raf&&this.vivo){this.ult=performance.now();this.raf=requestAnimationFrame(t=>this.passo(t))}},
 passo(t){this.raf=0;if(!this.vivo)return;const dt=Math.min(.05,Math.max(.001,(t-this.ult)/1000));this.ult=t;let a=false;const C=this.cur,A=this.alvo,k=1-Math.exp(-dt*(A.Z>C.Z?11:9));
  for(const n of['ox','oy','cx','cy','R']){const v=A[n]-C[n];if(Math.abs(v)>(n[0]=='o'?.0015:.2)){C[n]+=v*k;a=true}else C[n]=A[n]}
  const z=Math.log(A.Z/C.Z);if(Math.abs(z)>.0012){C.Z*=Math.exp(z*k);a=true}else C.Z=A.Z;
  for(const c of this.cel){if(t<c.t0){a=true;continue}const v=c.al-c.ab;if(Math.abs(v)>.01){c.ab+=v*(Olho.calmo?1:1-Math.exp(-dt*(v>0?13:22)));a=true}else c.ab=c.al}
  this.pinta();if(a){this.ult=t;this.raf=requestAnimationFrame(t=>this.passo(t))}},
 /* uma faceta em -.5..5: moldura, íris a buril, pupila e o brilho de sempre no alto à esquerda */
 hexa(g,r){g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath()},
 raios(g,n,r0,r1,w,s){g.beginPath();for(let i=0;i<n;i++){const a=(i+.35*Math.sin(i*2.4+s))/n*Math.PI*2,r=r1+(r0-r1)*(.35+.65*Math.abs(Math.sin(i*1.9+s))),c=Math.cos(a),z=Math.sin(a);g.moveTo(c*r1-z*w,z*r1+c*w);g.lineTo(c*r,z*r);g.lineTo(c*r1+z*w,z*r1-c*w)}g.fill()},
 faceta(g,p,q,dil,h=0,guarda){const[,,pu,[c,e,l]]=p;g.fillStyle='#19061f';this.hexa(g,.575);g.fill();g.save();this.hexa(g,.535);g.clip();g.fillStyle=e;g.fillRect(-.6,-.6,1.2,1.2);g.fillStyle=c;g.beginPath();g.arc(0,0,.455,0,7);g.fill();
  g.fillStyle=e;this.raios(g,q>1?190:q?64:26,q>1?.36:.22,.47,q>1?.0032:q?.0075:.017,h*9);g.fillStyle=l;this.raios(g,q>1?210:q?56:20,q>1?.445:.38,q>1?.38:.14+.05*dil,q>1?.0026:q?.006:.013,h*5+1);g.fillStyle='#19061f';g.beginPath();g.arc(0,0,.575,0,7);g.arc(0,0,.452,0,7,true);g.globalAlpha=.55;g.fill();g.globalAlpha=1;
  g.fill(this.pup(pu,.36+.24*dil));g.fillStyle='#fff';g.beginPath();g.ellipse(-.17,-.19,.062,.036,-.7,0,7);g.fill();if(guarda){g.fillStyle='#fff4f3';g.beginPath();g.arc(.21,.23,.055,0,7);g.fill()}g.restore()},
 pups:{},pup(n,k){const id=n+k.toFixed(2);return this.pups[id]||=(()=>{const a=new Path2D;a.addPath(new Path2D(Olho.caminhoPup(n,100)),new DOMMatrix().scale(k/100*1.25));return a})()},
 fechada(g){g.fillStyle='#19061f';this.hexa(g,.575);g.fill();g.fillStyle='#2f1139';this.hexa(g,.53);g.fill();g.strokeStyle='#7d5088';g.lineWidth=.035;g.lineCap='round';g.beginPath();g.moveTo(-.29,-.02);g.quadraticCurveTo(0,.19,.29,-.02);g.stroke();g.lineWidth=.024;g.beginPath();for(const x of[-.15,0,.15]){g.moveTo(x,.075-Math.abs(x)*.25);g.lineTo(x*1.35,.19-Math.abs(x)*.3)}g.stroke()},
 carimbo(id,px,f){const b=px<70?70:px<130?130:240,k=id+b;let s=this.sp[k];if(!s){s=this.sp[k]=document.createElement('canvas');const n=Math.ceil(b*1.2);s.width=s.height=n;const g=s.getContext('2d');g.translate(n/2,n/2);g.scale(b,b);f(g);s.k=n/b}return s},
 onde(c){const C=this.cur,dx=c.x-C.ox,dy=c.y-C.oy,r=Math.hypot(dx,dy),th=r/this.S;if(th>1.5)return null;const R=C.R*C.Z,s=Math.sin(th),m=r?s/r:1/this.S;return{x:C.cx+dx*m*R,y:C.cy+dy*m*R,a:Math.atan2(dy,dx),rad:Math.cos(th),tan:r?s/th:1,th,t:R/this.S}},
 pinta(){const g=this.g,d=this.d,C=this.cur,W=innerWidth,H=innerHeight;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const R=C.R*C.Z,px=R/this.S,L=[];
  /* borda do olho: a pele em volta segura a cúpula */
  if(R<4000){g.fillStyle='#19061f';g.beginPath();g.arc(C.cx,C.cy,R*1.012,0,7);g.fill()}
  const raio=Math.min(this.S*1.5,(Math.hypot(W,H)/2+px+Math.hypot(C.cx-W/2,C.cy-H/2))/px*1.25);for(let j=Math.floor((C.oy-raio)/.866);j<=Math.ceil((C.oy+raio)/.866);j++)for(let i=Math.floor(C.ox-raio)-1;i<=C.ox+raio+1;i++){const x=i+(j&1?.5:0),y=j*.866;if(!this.ch.has(x.toFixed(1)+','+y.toFixed(2)))L.push({x,y,ab:0,dorme:1})}
  for(const c of[...L,...this.cel]){const o=this.onde(c);if(!o)continue;const v=px*.6;if(o.x<-v||o.x>W+v||o.y<-v||o.y>H+v){c.o=null;continue}c.o=o;const co=Math.cos(o.a),si=Math.sin(o.a),A=o.rad*co*co+o.tan*si*si,B=(o.rad-o.tan)*co*si,D=o.rad*si*si+o.tan*co*co,z=px*d;
   const usa=(f,id,e)=>{g.setTransform(A*z*e,B*z*e,B*z*e,D*z*e,o.x*d,o.y*d);if(px*d<250){const s=this.carimbo(id,px*d,f);g.drawImage(s,-s.k/2,-s.k/2,s.k,s.k)}else f(g)};
   if(c.ab<.985)usa(g=>this.fechada(g),'f',1);
   if(c.ab>.02){const P=c.e.c,perto=Math.hypot(o.x-this.mx,o.y-this.my)/px,dil=c.e.id==this.sel?0:Math.round(Math.max(0,1-perto/2.4)*4)/4,gu=this.tem(c.e.id);
    usa(g=>this.faceta(g,P,c.e.id==this.sel?2:px*d>=250,dil,px*d>=250?c.h:0,gu),c.e.k+dil+gu,c.ab);
    if(c.e.id==this.sel&&this.pag){g.fillStyle='#19061f';g.globalAlpha=Math.min(1,Math.max(0,(px-200)/220));g.beginPath();g.arc(0,0,.402,0,7);g.fill();this.raios(g,150,.445,.398,.0042,2);g.globalAlpha=1}}
   if(this.pag&&c.e?.id!=this.sel){g.setTransform(A*z,B*z,B*z,D*z,o.x*d,o.y*d);g.fillStyle='#19061fea';this.hexa(g,.585);g.fill()}if(o.th>.35){g.setTransform(A*z,B*z,B*z,D*z,o.x*d,o.y*d);g.fillStyle=`rgba(25,6,31,${Math.min(.86,(o.th-.35)*.72).toFixed(2)})`;this.hexa(g,.58);g.fill()}}},
 acha(x,y){let m=null,b=1e9;const px=this.cur.R*this.cur.Z/this.S;for(const c of this.cel){if(!c.o||c.al<.5)continue;const v=Math.hypot(c.o.x-x,c.o.y-y);if(v<b){b=v;m=c}}return b<px*.56?m:null}
};
