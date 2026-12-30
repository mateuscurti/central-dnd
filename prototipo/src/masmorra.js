/* Masmorra de exemplo, desenhada à mão em código: rocha hachurada, piso claro, e só aparece o que alguém do grupo enxerga. */
const Masmorra=(()=>{
const COL=35,LIN=22,K=48;
const salas=[[2,8,7,6],[13,1,9,4],[26,6,7,9],[9,17,15,4],[2,17,4,3]],corr=[[9,10,5,2],[17,5,1,3],[21,10,5,2],[17,14,1,3],[6,18,3,1],[4,14,1,3]];
const roda={x:17.5,y:11,r:4.1},poco={x:17.5,y:11,r:1.15};
const pilares=[[28,8],[30,8],[28,12],[30,12]],agua=[12,18,9,2];
const chao=new Uint8Array(COL*LIN),emRoda=new Uint8Array(COL*LIN),ix=(x,y)=>y*COL+x;
[...salas,...corr].forEach(([x,y,w,h])=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)chao[ix(i,j)]=1});
for(let j=0;j<LIN;j++)for(let i=0;i<COL;i++)if(Math.hypot(i+.5-roda.x,j+.5-roda.y)<roda.r-.15){if(!chao[ix(i,j)])emRoda[ix(i,j)]=1;chao[ix(i,j)]=1}
const noChao=(x,y)=>x>=0&&y>=0&&x<COL&&y<LIN&&!!chao[ix(x,y)];
const pisa=(x,y)=>noChao(x,y)&&!pilares.some(p=>p[0]==x&&p[1]==y)&&Math.hypot(x+.5-poco.x,y+.5-poco.y)>1.0;
/* paredes que seguram a visão */
const seg=[];
const dentroRoda=(x,y)=>Math.hypot(x-roda.x,y-roda.y)<roda.r;
for(let j=0;j<LIN;j++)for(let i=0;i<COL;i++){if(!chao[ix(i,j)]||emRoda[ix(i,j)])continue;
 [[1,0,i+1,j,i+1,j+1],[-1,0,i,j,i,j+1],[0,1,i,j+1,i+1,j+1],[0,-1,i,j,i+1,j]].forEach(([a,b,x1,y1,x2,y2])=>{if(!noChao(i+a,j+b)&&!dentroRoda((x1+x2)/2+a*.1,(y1+y2)/2+b*.1))seg.push([x1,y1,x2,y2])})}
const NA=72;for(let i=0;i<NA;i++){const a=i/NA*6.2832,b=(i+1)/NA*6.2832,m=(a+b)/2,q=[roda.x+Math.cos(m)*(roda.r+.3),roda.y+Math.sin(m)*(roda.r+.3)];if(noChao(Math.floor(q[0]),Math.floor(q[1]))&&!emRoda[ix(Math.floor(q[0]),Math.floor(q[1]))])continue;seg.push([roda.x+Math.cos(a)*roda.r,roda.y+Math.sin(a)*roda.r,roda.x+Math.cos(b)*roda.r,roda.y+Math.sin(b)*roda.r])}
/* junta trechos retos */
for(let i=0;i<seg.length;i++)for(let j=0;j<seg.length;j++){const a=seg[i],b=seg[j];if(!a||!b||i==j)continue;if(a[2]==b[0]&&a[3]==b[1]&&(a[0]==a[2]&&b[0]==b[2]||a[1]==a[3]&&b[1]==b[3])){a[2]=b[2];a[3]=b[3];seg.splice(j,1);j=-1;if(j<i)i=Math.max(0,i-1)}}
pilares.forEach(([x,y])=>{for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832;seg.push([x+.5+Math.cos(a)*.34,y+.5+Math.sin(a)*.34,x+.5+Math.cos(b)*.34,y+.5+Math.sin(b)*.34])}});
function visao(x,y,R){const an=[];for(const s of seg)for(const[a,b]of[[s[0],s[1]],[s[2],s[3]]]){if(Math.hypot(a-x,b-y)>R+1)continue;const t=Math.atan2(b-y,a-x);an.push(t-.0006,t,t+.0006)}for(let i=0;i<120;i++)an.push(-Math.PI+i/120*6.2832);an.sort((p,q)=>p-q);
 return an.map(t=>{const dx=Math.cos(t),dy=Math.sin(t);let m=R*(1+.012*Math.sin(t*17)+.012*Math.sin(t*9+1)),bate=0;for(const s of seg){const ex=s[2]-s[0],ey=s[3]-s[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const u=((s[0]-x)*ey-(s[1]-y)*ex)/d,v=((s[0]-x)*dy-(s[1]-y)*dx)/d;if(u>0&&u<m&&v>=-1e-6&&v<=1+1e-6){m=u;bate=1}}m+=bate*.42;return[x+dx*m,y+dy*m]})}
const dentro=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
function rota(a,b){if(!pisa(...b))return null;const de=new Map([[a+'',null]]),f=[a];while(f.length){const c=f.shift();if(c[0]==b[0]&&c[1]==b[1]){const r=[];let k=c;while(k){r.unshift(k);k=de.get(k+'')}return r}for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=[c[0]+p,c[1]+q];if(!pisa(...n)||de.has(n+''))continue;if(p&&q&&(!pisa(c[0]+p,c[1])||!pisa(c[0],c[1]+q)))continue;de.set(n+'',c);f.push(n)}}return null}
/* desenho */
let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647};
function forma(c){c.beginPath();[...salas,...corr].forEach(([x,y,w,h])=>c.rect(x*K,y*K,w*K,h*K));c.moveTo((roda.x+roda.r)*K,roda.y*K);c.arc(roda.x*K,roda.y*K,roda.r*K,0,7)}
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
 c.strokeStyle=p.sombra;[1.9,2.75,3.5].forEach((r,q)=>{c.lineWidth=2.4;c.beginPath();c.arc(poco.x*K,poco.y*K,r*K,0,7);c.stroke();const n=[10,16,22][q];for(let k=0;k<n;k++){const t=k/n*6.283+q*.2,r2=[2.75,3.5,4.2][q];c.beginPath();c.moveTo((poco.x+Math.cos(t)*r)*K,(poco.y+Math.sin(t)*r)*K);c.lineTo((poco.x+Math.cos(t)*r2)*K,(poco.y+Math.sin(t)*r2)*K);c.stroke()}});
 /* água */
 const[ax,ay,aw,ah]=agua;c.save();c.beginPath();c.moveTo((ax+.4)*K,(ay+.2)*K);c.bezierCurveTo((ax+3)*K,(ay-.5)*K,(ax+7)*K,(ay+.4)*K,(ax+aw-.3)*K,(ay+.3)*K);c.bezierCurveTo((ax+aw+.6)*K,(ay+1)*K,(ax+aw)*K,(ay+ah)*K,(ax+aw-1.5)*K,(ay+ah-.1)*K);c.bezierCurveTo((ax+6)*K,(ay+ah+.4)*K,(ax+3)*K,(ay+ah-.3)*K,(ax+.8)*K,(ay+ah)*K);c.bezierCurveTo((ax-.6)*K,(ay+1.4)*K,(ax-.3)*K,(ay+.8)*K,(ax+.4)*K,(ay+.2)*K);c.fillStyle=p.agua;c.fill();c.strokeStyle=p.parede;c.lineWidth=4;c.stroke();c.clip();c.strokeStyle=p.onda;c.lineWidth=2.4;for(let y=ay*K-10;y<(ay+ah)*K+10;y+=9){c.beginPath();for(let x=ax*K-20;x<(ax+aw)*K+20;x+=8)c.lineTo(x,y+Math.sin(x*.045+y*.3)*3.4);c.stroke()}c.restore();
 /* escada */
 for(let k=0;k<7;k++){c.lineWidth=5-k*.5;c.strokeStyle=p.parede;c.beginPath();c.moveTo((2+.16+k*.2)*K,10*K);c.lineTo((2+.16+k*.2)*K,12*K);c.stroke()}
 c.restore();
 /* poço */
 c.beginPath();c.arc(poco.x*K,poco.y*K,poco.r*K,0,7);c.fillStyle=p.pedra;c.fill();c.lineWidth=6;c.strokeStyle=p.parede;c.stroke();for(let k=0;k<12;k++){const t=k/12*6.283;c.lineWidth=3;c.beginPath();c.moveTo((poco.x+Math.cos(t)*.78)*K,(poco.y+Math.sin(t)*.78)*K);c.lineTo((poco.x+Math.cos(t)*1.15)*K,(poco.y+Math.sin(t)*1.15)*K);c.stroke()}c.beginPath();c.arc(poco.x*K,poco.y*K,.78*K,0,7);c.fillStyle='#19061f';c.fill();c.stroke();
 pilares.forEach(([x,y])=>{c.beginPath();c.arc((x+.5)*K,(y+.5)*K,.34*K,0,7);c.fillStyle=p.pedra;c.fill();c.lineWidth=5;c.strokeStyle=p.parede;c.stroke();c.lineWidth=2.4;for(let k=0;k<5;k++){c.beginPath();c.moveTo((x+.5)*K-6+k*5,(y+.76)*K-k*2);c.lineTo((x+.5)*K+2+k*3.4,(y+.42)*K);c.stroke()}});
 return cv}
const CLARO={rocha:'#dcbfdc',risco:'#46175a',parede:'#19061f',piso:'#f3e6f1',sombra:'#b58dbd',grade:'#c3a0c9',agua:'#c5cdea',onda:'#4a5596',pedra:'#d3a9d0'};
const ESCURO={rocha:'#19061f',risco:'#19061f',parede:'#8a4aa3',piso:'#2c0f38',sombra:'#3c184b',grade:'#4a205b',agua:'#26214a',onda:'#454182',pedra:'#46205a'};
return{COL,LIN,K,pisa,visao,dentro,rota,folha,CLARO,ESCURO};
})();
