/* Motor do olho: um triângulo, um shader, desenha só quando algo muda. */
const FRAG=await fetch(new URL('olho.glsl',import.meta.url)).then(r=>{if(!r.ok)throw new Error('olho.glsl');return r.text()});
const cvs=document.createElement('canvas');cvs.id='olho';cvs.setAttribute('aria-hidden','true');document.body.prepend(cvs);
export const Olho=(()=>{
const cv=document.getElementById('olho');
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
/* sem placa de vídeo quem desenha é o processador, e o resto do site espera: meia resolução custa 4 vezes menos. A placa que se mostrar lenta também passa a ela */
const semPlaca=/swiftshader|llvmpipe|softpipe|basic render/i.test(gl&&gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL??gl.RENDERER));
/* graf: o que a pessoa escolheu em Gráficos, no rodapé ('' é automático) */
let fraca=semPlaca,graf='';try{graf=localStorage.getItem('central-grafico')||''}catch{}
const N=128,TAU=Math.PI*2;
/* ---- pupilas: raio em função do ângulo. Uma forma por escola, gente e bicho. ---- */
const polar=f=>Array.from({length:N},(_,i)=>Math.max(.03,f(i/N*TAU-(i/N*TAU>Math.PI?TAU:0))));
const elipse=(a,b)=>t=>a*b/Math.hypot(b*Math.cos(t),a*Math.sin(t));
const folha=(a,b)=>t=>{const c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));let lo=0,hi=1.2;for(let i=0;i<22;i++){const r=(lo+hi)/2,x=r*c,y=r*s;(x/a+(y/b)**2<1&&y<b)?lo=r:hi=r}return lo};
const poli=(n,R,g=0)=>t=>{const p=TAU/n,a=((t-g)%p+p)%p-p/2;return R*Math.cos(p/2)/Math.cos(a)};
/* contorno pela largura em cada altura */
const perf=(w,b)=>t=>{const c=Math.abs(Math.cos(t)),s=Math.sin(t);let r=0;while(r<1.1&&r*c<=w(r*s)&&Math.abs(r*s)<b)r+=.004;return r};
/* contorno por pontos, visto do centro */
const pontos=l=>t=>{const c=Math.cos(t),s=Math.sin(t);let m=0;l.forEach((a,i)=>{const b=l[(i+1)%l.length],ex=b[0]-a[0],ey=b[1]-a[1],q=c*ey-s*ex;if(Math.abs(q)<1e-9)return;const r=(a[0]*ey-a[1]*ex)/q,v=(a[0]*s-a[1]*c)/q;if(r>0&&v>=-1e-6&&v<=1+1e-6)m=Math.max(m,r)});return m};
const volta=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*TAU));
const PUP={
 Gota:polar(pontos([[0,.66],[.07,.42],...volta(40,a=>[Math.sin(a)*.33,Math.cos(a)*.33-.16]).slice(5,36),[-.07,.42]])),
 Estrela:polar(pontos(volta(10,a=>{const r=Math.round(a/TAU*10)%2?.25:.60;return[Math.sin(a)*r,Math.cos(a)*r]}))),
 Coração:polar(pontos(volta(60,a=>[16*Math.sin(a)**3/33,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/33]))),
 Raio:polar(pontos([[.16,.66],[-.27,-.07],[-.03,-.07],[-.16,-.66],[.27,.09],[.03,.09]])),
 Duas:polar(()=>.03),
 fenda:polar(folha(.17,.80)),
 redonda:polar(()=>.36),
 bode:polar(t=>Math.min(elipse(.62,.62)(t),.2/Math.max(.02,Math.abs(Math.sin(t))))),
 Abjuração:polar(poli(6,.5,Math.PI/2)),
 Adivinhação:polar(t=>.30+.22*Math.max(0,Math.cos(t*2))**6),
 Invocação:polar(t=>Math.min(.17/Math.max(.02,Math.abs(Math.sin(t))),.6/Math.max(.02,Math.abs(Math.cos(t))),9)>=.17?Math.min(.62,Math.max(Math.min(.15/Math.max(.02,Math.abs(Math.sin(t))),.58),Math.min(.15/Math.max(.02,Math.abs(Math.cos(t))),.58))):.2),
 Encantamento:polar(t=>{const a=t-Math.PI/2;return .27+.17*Math.cos(a*3)+.05*Math.cos(a)}),
 Evocação:polar(t=>.24+.34*Math.abs(Math.cos(t*4))**2.6),
 Ilusão:polar(t=>.16+.40*Math.cos(t)**2),
 Necromancia:polar(t=>Math.sin(t)>0?.44:Math.min(.44,.12/Math.max(.02,-Math.sin(t))+.02)),
 Transmutação:polar(t=>.33+.17*Math.sin(t*3+.6)+.07*Math.sin(t*5)),
 cheia:polar(()=>.62),
 /* uma por tipo de criatura */
 Dragão:polar(perf(y=>.075+.125*Math.exp(-((y/.17)**2)),.87)),
 'Morto-vivo':polar(t=>.33+.05*Math.sin(t*5+1)+.045*Math.sin(t*11)+.035*Math.sin(t*17+2)+(Math.abs(t+1.75)<.16?.30*(1-Math.abs(t+1.75)/.16):0)+(Math.abs(t+1.2)<.12?.17*(1-Math.abs(t+1.2)/.12):0)),
 Constructo:polar(t=>{const p=TAU/7,a=((t%p)+p)%p;return poli(7,.47)(t)*(.80+.24*a/p)}),
 Fera:polar(t=>elipse(.60,.27)(t)*(1+.05*Math.cos(t*2))+(Math.sin(t)>0?.03:0)),
 Celestial:polar(t=>.10+.50*Math.abs(Math.cos(t*2))**7+.20*Math.abs(Math.sin(t*2))**9),
 Ínfero:polar(t=>{const a=Math.abs(Math.sin(t*2));return .10+.52*a**5+(Math.sin(t)>0?.08*a**5:0)}),
 Feérico:polar(t=>{const s=Math.abs(Math.sin(t*2))**.75;return .09+(Math.sin(t)>0?.50:.33)*s}),
 Gigante:polar(()=>.19),
 Humanoide:polar(()=>.35),
 Aberração:polar(t=>.23+.02*Math.sin(t*3)),
 Monstruosidade:polar(perf(()=>.032,.80)),
 Gosma:polar(t=>.35+.09*Math.sin(t*2+.6)+.07*Math.sin(t*3+2)),
 Planta:polar(t=>{const u=t+.5;return perf(y=>.25*Math.max(0,1-(y/.70)**2)**.8*(1-.30*(((y*7)%1)+1)%1),.70)(u)}),
 Elemental:polar(t=>{const a=Math.PI/2-t;return .33+.44*Math.exp(-(((a)/.26)**2))+.20*Math.exp(-(((a-.72)/.2)**2))+.24*Math.exp(-(((a+.68)/.18)**2))})
};
/* furos soltos: x, y, rx, ry */
const roda=(n,R,r,g=0)=>Array.from({length:n},(_,i)=>[Math.cos(g+i/n*TAU)*R,Math.sin(g+i/n*TAU)*R,r,r]);
const FURO={
 Duas:[[-.24,0,.15,.30],[.24,0,.15,.30]],
 Aberração:[[.45,.24,.13,.13],[.10,.52,.09,.09],[-.38,.34,.15,.15],[-.50,-.12,.08,.08],[-.24,-.46,.12,.12],[.22,-.50,.075,.075],[.50,-.22,.10,.10]],
 Constructo:roda(7,.70,.042,.2),Celestial:roda(8,.70,.036,TAU/16),
 Monstruosidade:[[0,.60,.12,.10],[0,.21,.15,.125],[0,-.21,.15,.125],[0,-.60,.12,.10]],
 Gosma:[[.56,.30,.11,.12],[-.58,.10,.075,.08],[-.42,-.48,.13,.12],[.44,-.44,.06,.06],[.12,.66,.07,.075]]
};
const plano=n=>{const a=new Float32Array(32);(FURO[n]||[]).forEach((e,i)=>a.set(e,i*4));return a};
const caminhoPup=(nome,e=50)=>{const r=PUP[nome]||PUP.redonda;return'M'+r.map((v,i)=>{const t=i/N*TAU;return(Math.cos(t)*v*e).toFixed(1)+' '+(-Math.sin(t)*v*e).toFixed(1)}).join('L')+'Z'+(FURO[nome]||[]).map(([x,y,a,b])=>`M${((x-a)*e).toFixed(1)} ${(-y*e).toFixed(1)}a${(a*e).toFixed(1)} ${(b*e).toFixed(1)} 0 1 0 ${(2*a*e).toFixed(1)} 0a${(a*e).toFixed(1)} ${(b*e).toFixed(1)} 0 1 0 ${(-2*a*e).toFixed(1)} 0Z`).join('')};

const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
/* ---- icosaedro ---- */
const F=(1+Math.sqrt(5))/2,V=[[-1,F,0],[1,F,0],[-1,-F,0],[1,-F,0],[0,-1,F],[0,1,F],[0,-1,-F],[0,1,-F],[F,0,-1],[F,0,1],[-F,0,-1],[-F,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)});
const FA=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const FN=FA.map(f=>nz([0,1,2].map(i=>V[f[0]][i]+V[f[1]][i]+V[f[2]][i])));
const FX=FA.map((f,i)=>{const n=FN[i],v=V[f[0]],d=dot(v,n),up=nz(v.map((x,j)=>x-n[j]*d));return nz(cr(up,n))});/* ey = n×ex = topo */
/* números: faces opostas somam 21 */
const NUM=new Array(20).fill(0);{let k=20;for(let i=0;i<20;i++){if(NUM[i])continue;const o=FN.findIndex(n=>dot(n,FN[i])<-.99);NUM[i]=k;NUM[o]=21-k;k=k>10?21-k+1:21-k;if(k<1||k>20||NUM.includes(k))k=[20,2,18,4,16,6,14,8,12,10,1,3,5,7,9,11,13,15,17,19].find(x=>!NUM.includes(x))}}
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qe=(e,t)=>{const s=Math.sin(t/2),u=nz(e);return[u[0]*s,u[1]*s,u[2]*s,Math.cos(t/2)]};
const qr=(q,v)=>{const u=[q[0],q[1],q[2]],c1=cr(u,v),c2=cr(u,c1);return v.map((x,i)=>x+2*(q[3]*c1[i]+c2[i]))};
const qFace=i=>{ /* leva a face i para a frente, com o número em pé */
 const n=FN[i],ex=FX[i],ey=cr(n,ex);const m=[ex,ey,n];/* linhas = matriz mundo */
 const t=m[0][0]+m[1][1]+m[2][2];let q;
 if(t>0){const s=.5/Math.sqrt(t+1);q=[(m[2][1]-m[1][2])*s,(m[0][2]-m[2][0])*s,(m[1][0]-m[0][1])*s,.25/s]}
 else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){const s=2*Math.sqrt(1+m[0][0]-m[1][1]-m[2][2]);q=[.25*s,(m[0][1]+m[1][0])/s,(m[0][2]+m[2][0])/s,(m[2][1]-m[1][2])/s]}
 else if(m[1][1]>m[2][2]){const s=2*Math.sqrt(1+m[1][1]-m[0][0]-m[2][2]);q=[(m[0][1]+m[1][0])/s,.25*s,(m[1][2]+m[2][1])/s,(m[0][2]-m[2][0])/s]}
 else{const s=2*Math.sqrt(1+m[2][2]-m[0][0]-m[1][1]);q=[(m[0][2]+m[2][0])/s,(m[1][2]+m[2][1])/s,.25*s,(m[1][0]-m[0][1])/s]}
 return q};

/* ---- estado ---- */
const PELE={cPele:'#46175a',cPeleLuz:'#7d3d97',cPeleSombra:'#2c0b3a',cBorda:'#d391bf',cEscl:'#f3e6f1',cEsclLinha:'#8d5a9b',cTinta:'#19061f'};
const E={cx:720,cy:430,s:300,tilt:.045,hu:.8,hl:.68,w:1.95,vinco:.42,gx:0,gy:0,r:.6,ps:1,sangue:0,calmo:0,brilho:1,ondaP:0,ondaF:0,mat:0,matA:0,dx:0,dy:0,dr:.8,df:0,don:0,qf:0,pel:0,pelA:0,breu:0};let quieto=new Float32Array(112),qn=0;
const alvo={...E};
const cor={};for(const k in PELE)cor[k]=hex(PELE[k]);Object.assign(cor,{cIris:hex('#ff6a4a'),cIrisEsc:hex('#a31f1c'),cIrisLuz:hex('#ffc19a')});
const corA=structuredClone(cor);
const FIXO=/[?&]fixo/.test(location.search);
let an=[],anA=[];/* anéis: [raio, luz, velocidade] */
let pup=PUP.fenda.slice(),pupA=PUP.fenda,fur=new Float32Array(32),furA=new Float32Array(32),plat=null;
let q=[0,0,0,1],face=-1,rol=null,tw=null,mola=true;
let W=innerWidth,H=innerHeight,dpr=1,sujo=true,vivo=0,tempo=0,ult=0,morto=false;
let U={},prog,tex;

function compila(){
 const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);return o};
 prog=gl.createProgram();const f=s(gl.FRAGMENT_SHADER,FRAG);
 gl.attachShader(prog,s(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));gl.attachShader(prog,f);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){console.error(gl.getShaderInfoLog(f)||gl.getProgramInfoLog(prog));morto=true;return}
 gl.useProgram(prog);const n=gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(prog,i).name.replace('[0]','');U[a]=gl.getUniformLocation(prog,a)}
 gl.bindVertexArray(gl.createVertexArray());numeros();
}
function numeros(){ /* atlas 5×4 com os números do dado */
 const S=160,c=document.createElement('canvas');c.width=S*5;c.height=S*4;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';
 for(let i=0;i<20;i++){const t=String(NUM[i]);x.font=(t.length>1?86:98)+'px Rakkas,serif';const m=x.measureText(t),cx=(i%5+.5)*S,cy=((i/5|0)+.5)*S;x.fillText(t,cx,cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);if(NUM[i]==6||NUM[i]==9)x.fillRect(cx-22,cy+44,44,7)}
 tex=tex||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);sujo=true;
}
/* a nitidez é sempre a mesma, parado ou em movimento. Para não pesar, redesenha só o que mudou. */
let chave='',pv=null,qv=0,lento=false;const iv=[];
function mede(){W=innerWidth;H=innerHeight;chave='';pv=null;dpr=(graf?graf=='baixo':fraca)?.5:Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
function tam(){mede();acorda()}
const sai=t=>1-Math.pow(2,-10*t)*(1-t),lin=(a,b,t)=>a+(b-a)*t;
const cubicaSai=t=>1-(1-t)**4;

function passo(agora){
 raf=0;const dt=Math.min(.1,(agora-ult)/1000||.016);ult=agora;let anda=false;
 /* câmera: tween com chegada longa; escala em log para o zoom ser uniforme */
 if(tw){const t=Math.min(1,(agora-tw.t0)/tw.d),e=sai(t);for(const k in tw.b)E[k]=k=='s'?Math.exp(lin(Math.log(tw.a[k]),Math.log(tw.b[k]),e)):lin(tw.a[k],tw.b[k],e);if(t<1)anda=true;else tw=null}
 /* pálpebras, olhar, pupila e cor: aproximação exponencial, sempre interrompível */
 const k=(v)=>1-Math.exp(-dt*v);
 const seg=(n,v)=>{const d=alvo[n]-E[n];if(Math.abs(d)>.0004){E[n]+=d*k(v);anda=true}else E[n]=alvo[n]};
 seg('hu',alvo.hu<E.hu?26:11);seg('hl',14);seg('gx',9);seg('gy',9);seg('ps',9);seg('sangue',4);seg('matA',10);seg('calmo',9);seg('brilho',12);seg('vinco',10);seg('qf',12);seg('pelA',9);seg('breu',4.5);
 for(let i=0;i<32;i++){const d=furA[i]-fur[i];if(Math.abs(d)>.001){fur[i]+=d*k(12);anda=true}else fur[i]=furA[i]}
 for(let i=0;i<an.length;i++){const a=an[i],b=anA[i];a[2]+=(b[0]-a[0])*150*dt-a[2]*Math.min(1,15*dt);if(Math.abs(b[0]-a[0])+Math.abs(a[2])>.0006){a[0]+=a[2]*dt;anda=true}else{a[0]=b[0];a[2]=0}const l=b[1]-a[1];if(Math.abs(l)>.004){a[1]+=l*k(b[1]>a[1]?24:12);anda=true}else a[1]=b[1]}
 if(plat)anda=plat.passo(dt)||anda;
 let dp=0;for(let i=0;i<N;i++){const d=pupA[i]-pup[i];pup[i]+=d*k(12);dp+=Math.abs(d)}if(dp>.02)anda=true;
 for(const c in cor)for(let i=0;i<3;i++){const d=corA[c][i]-cor[c][i];if(Math.abs(d)>.002){cor[c][i]+=d*k(9);anda=true}}
 if(E.ondaF>.01){E.ondaP+=dt*2.6;E.ondaF*=Math.exp(-dt*2.4);anda=true}else E.ondaF=0;
 if(rol)anda=passoDado(agora)||anda;
 if(vivo>0&&!calmo.matches){vivo-=dt;tempo+=dt*Math.min(1,vivo/1.2);anda=true}
 if(Math.abs(E.hu-hvi)+Math.abs(E.hl-lvi)>.003){hvi=E.hu;lvi=E.hl;api.mexeu&&api.mexeu(E)}
 pinta();
 /* placa muito fraca: a mediana dos quadros manda, um engasgo só não conta. Aí o olho deixa de seguir o mouse. */
 if(anda&&!document.hidden){const c=agora-(passo.a||agora);passo.a=agora;if(c>0&&c<400){iv.push(c);if(iv.length>15)iv.shift();if(iv.length>14){lento=[...iv].sort((a,b)=>a-b)[7]>80;if(lento&&!fraca){fraca=true;iv.length=0;if(!graf){mede();pinta()}}}}}else passo.a=0;
 if(anda)acorda();
}
let hvi=0,lvi=0;let raf=0;const acorda=()=>{if(!raf&&!morto){if(!passo.a)ult=performance.now();raf=requestAnimationFrame(passo)}};

/* plateia: vários olhos no escuro, cada um no seu canto. O mais claro vence, então um não tapa o outro. */
function pinta(){
 if(morto||!prog)return;gl.viewport(0,0,cv.width,cv.height);
 if(!plat){pv=null;
  /* só o globo mudou (olhar, pupila, dado)? Então a pele fica como está */
  const k=[E.cx,E.cy,E.s,E.tilt,E.w,E.hu,E.hl,E.vinco,E.calmo,E.ondaP,E.ondaF,E.pel,E.pelA,E.breu,E.qf,qv,E.pel==8&&E.pelA>0?tempo:0,...Object.values(cor).flat()].join(),so=k==chave;chave=k;
  if(so){gl.enable(gl.SCISSOR_TEST);corta(globo(E))}quadro(E,cor,pup,fur,an);gl.disable(gl.SCISSOR_TEST);return}
 chave='';
 const L=plat.olhos.map(o=>({o,r:[o.cx-o.s*o.w*1.62,o.cy-o.s*2.05,o.cx+o.s*o.w*1.62,o.cy+o.s*2.05],c:[o.cx,o.cy,o.s,o.hu].join(),g:o.gx+','+o.gy}));
 let sujas=[[0,0,W,H]];if(pv&&pv.length==L.length)sujas=L.flatMap((l,i)=>l.c!=pv[i].c?(pv[i].o.cx==l.o.cx&&pv[i].r[1]==l.r[1]?[l.r]:[l.r,pv[i].r]):l.g!=pv[i].g?[globo(l.o)]:[]);pv=L;
 gl.clearColor(.090,.039,.110,1);gl.enable(gl.SCISSOR_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);
 for(const s of sujas){if(!corta(s))continue;gl.clear(gl.COLOR_BUFFER_BIT);for(const{o,r}of L)if(corta([Math.max(r[0],s[0]),Math.max(r[1],s[1]),Math.min(r[2],s[2]),Math.min(r[3],s[3])]))quadro(o,o.cor,o.pup,o.fur,o.an)}
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);
}
/* recorte em px de tela: [x0,y0,x1,y1]. Arredonda igual para todos, então as beiradas casam */
function corta([a,b,c,d]){a=Math.max(0,Math.floor(a*dpr));c=Math.min(cv.width,Math.ceil(c*dpr));b=Math.max(0,Math.floor(b*dpr));d=Math.min(cv.height,Math.ceil(d*dpr));if(c<=a||d<=b)return false;gl.scissor(a,cv.height-d,c-a,d-b);return true}
function globo(o){const s=Math.abs(Math.sin(o.tilt)),p=.03+5/o.s,x=o.w+Math.max(o.hu,o.hl,0)*s+p;return[o.cx-x*o.s,o.cy-(Math.max(o.hu,0)+s*o.w+p)*o.s,o.cx+x*o.s,o.cy+(Math.max(o.hl,0)*1.17+s*o.w+p)*o.s]}
function quadro(E,cor,pup,fur,an){
 const u=(n,v)=>U[n]&&gl.uniform1f(U[n],v),d=dpr;
 gl.uniform2f(U.uRes,cv.width,cv.height);gl.uniform2f(U.uC,E.cx*d,E.cy*d);u('uS',E.s*d);u('uTilt',E.tilt);u('uHU',E.hu);u('uHL',E.hl);u('uW',E.w);u('uVinco',E.vinco);
 gl.uniform2f(U.uGaze,E.gx,E.gy);u('uR',E.r);gl.uniform4fv(U.uPup,pup);gl.uniform4fv(U.uPx,fur);gl.uniform1i(U.uPel,E.pel);u('uPelA',E.pelA);u('uBreu',E.breu);u('uPupS',E.ps);u('uSangue',E.sangue);u('uT',tempo);u('uCalmo',E.calmo);u('uBrilho',E.brilho*(1-E.don));gl.uniform2f(U.uOnda,E.ondaP,E.ondaF);u('uMat',E.mat);u('uMatA',E.matA);
 const nA=Math.min(40,an?.length||0);gl.uniform1i(U.uAnN,nA);if(nA){const v=new Float32Array(80);for(let i=0;i<nA;i++){v[i*2]=an[i][0];v[i*2+1]=an[i][1]}gl.uniform2fv(U.uAn,v)}
 gl.uniform4f(U.uDado,E.dx,E.dy,E.dr,E.df);u('uDadoOn',E.don);
 for(const c in cor)U[c]&&gl.uniform3fv(U[c],cor[c]);
 if(E.don>0){const a=new Float32Array(60),b=new Float32Array(60);for(let i=0;i<20;i++){a.set(qr(q,FN[i]),i*3);b.set(qr(q,FX[i]),i*3)}gl.uniform3fv(U.uN,a);gl.uniform3fv(U.uX,b)}
 gl.uniform1i(U.uFace,face);u('uQf',E.qf);u('uQd',62*d);gl.uniform1i(U.uQn,qn);if(U.uQ){const a=quieto.map(v=>v*d);gl.uniform4fv(U.uQ,a)}gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ---- o olho vira dado ----
   0–160 ms: o globo é lapidado. Gira com peso, perde velocidade e trava com a face do resultado para a frente. */
function passoDado(agora){
 const r=rol,t=(agora-r.t0);
 if(r.fase=='gira'){
  const g=Math.min(1,t/r.d),e=1-(1-g)**3.2;
  E.df=Math.min(1,t/170);E.df=1-(1-E.df)**2;E.don=1;
  const resto=(1-e);q=qm(qe(r.eixo2,resto*r.v2),qm(qe(r.eixo,resto*r.v),r.fim));
  const pulo=Math.sin(Math.PI*Math.min(1,t/(r.d*.62)));E.dr=r.r0+(r.r1-r.r0)*Math.min(1,t/170)+pulo*.07*r.r1;E.dy=r.y+pulo*.10;E.dx=r.x;
  if(g>=1){r.fase='mostra';r.t1=agora;E.dy=r.y;q=r.fim;face=r.face;r.pousa&&r.pousa()}
  else face=g>.80?r.face:-1;
  return true}
 if(r.fase=='mostra')return false;
 if(r.fase=='volta'){const g=Math.min(1,(agora-r.t2)/260),e=1-(1-g)**3;E.df=1-e;E.dr=lin(r.r1,r.r0,e);if(r.some)E.don=1-e;if(g>=1){E.don=0;E.df=0;face=-1;rol=null;return false}return true}
}
function rola(n,{r=.8,r0=E.r,x=0,y=0,some=false,pousa}={}){
 const f=NUM.indexOf(n);const a=Math.random()*TAU;
 rol={fase:'gira',t0:performance.now(),d:820,face:f,fim:qFace(f),eixo:[Math.sin(a),Math.cos(a),.25],eixo2:[Math.cos(a),.4,Math.sin(a)],v:-13.5,v2:5.2,r0,r1:r,x,y,some,pousa};face=-1;
 if(calmo.matches||morto){rol.fase='mostra';E.don=1;E.df=1;E.dr=r;E.dx=x;E.dy=y;q=rol.fim;face=f;pinta();pousa&&pousa()}else acorda();
}
function apressa(){if(rol&&rol.fase=='gira'){rol.t0=performance.now()-rol.d;acorda()}}
function guarda(){if(!rol||rol.fase=='volta')return;if(rol.fase=='gira'){rol.pousa&&(rol.pousa(),rol.pousa=null)}if(calmo.matches||morto){E.don=0;E.df=0;rol=null;face=-1;pinta();return}rol.fase='volta';rol.t2=performance.now();acorda()}

/* ---- API ---- */
function camera(o,{seco=false,d=640}={}){const cam={};for(const k of['cx','cy','s','tilt','w','r'])if(o[k]!=null){cam[k]=o[k];alvo[k]=o[k]}
 if(seco||calmo.matches){Object.assign(E,cam);tw=null}else tw={t0:performance.now(),d,a:Object.fromEntries(Object.keys(cam).map(k=>[k,E[k]])),b:cam};acorda()}
/* no meio de uma piscada, a abertura nova espera: é ela que a piscada devolve */
function vai(o){for(const k in o)if(k=='hu'&&pisca.h!=null)pisca.h=o.hu;else alvo[k]=o[k];if(calmo.matches)for(const k in o)E[k]=o[k];acorda()}
function ja(){Object.assign(E,Object.fromEntries(['hu','hl','gx','gy','ps','sangue','matA','calmo','brilho','vinco','qf','pelA','breu'].map(k=>[k,alvo[k]])));pup=pupA.slice();fur=furA.slice();for(const c in cor)cor[c]=corA[c].slice();sujo=true;acorda()}
function pupila(n){pupA=typeof n=='string'?PUP[n]||PUP.redonda:n;furA=plano(n);if(calmo.matches){pup=pupA.slice();fur=furA.slice()}acorda()}
function pele(id){if(id){if(E.pel!=id){E.pelA=0;E.pel=id;alvo.pel=id}vai({pelA:1})}else vai({pelA:0})}
/* um olho da plateia, pronto para desenhar */
function olho(nome,o,cs){const c={};for(const k in PELE)c[k]=hex(cs[k]||PELE[k]);for(const k of['cIris','cIrisEsc','cIrisLuz'])c[k]=hex(cs[k]);return{...E,ondaF:0,don:0,qf:0,sangue:0,calmo:0,brilho:1,mat:0,matA:0,gx:0,gy:0,breu:1,pelA:1,ps:1,...o,cor:c,pup:PUP[nome],fur:plano(nome)}}
/* anel novo nasce fininho na beirada e empurra os outros */
function aneis(l,seco){anA=l;if(!l.length){an=[];chave='';acorda();return}if(seco||calmo.matches||!an.length)an=l.map(a=>[a[0],a[1],0]);else{while(an.length<l.length)an.push([an.at(-1)[0]+.002,1,0]);an.length=l.length}acorda()}
function plateia(p){plat=p;chave='';pv=null;acorda()} // os olhos podem ter mudado de lugar: repinta tudo, senão sobra um pedaço do desenho antigo
/* sai da plateia já dentro de um dos olhos */
function entra(o){plat=null;for(const k in E)if(k in o)E[k]=alvo[k]=o[k];pup=o.pup.slice();pupA=o.pup;fur=o.fur.slice();furA=o.fur;an=(o.an||[]).map(a=>[...a]);anA=an.map(a=>[...a]);for(const c in cor){cor[c]=o.cor[c].slice();corA[c]=o.cor[c].slice()}qn=0;qv++;vai({breu:0})}
function materia(id,seg=5){if(id){if(E.mat!=id){E.matA=Math.min(E.matA,.2);E.mat=id}vivo=seg;tempo=tempo||3;vai({matA:1})}else vai({matA:0})}
function cores(o){for(const k in o){corA[k]=hex(o[k]);if(calmo.matches)cor[k]=hex(o[k])}acorda()}
function quieta(els,f=1){qv++;qn=0;for(const e of els){if(qn>=28)break;const r=e.getBoundingClientRect();if(!r.width)continue;quieto.set([r.x+r.width/2,r.y+r.height/2,r.width/2,r.height/2],qn*4);qn++}vai({qf:f})}
let pisc=0;function pisca(fechado=90){if(calmo.matches)return;clearTimeout(pisc);const h=alvo.hu;pisca.h=pisca.h??h;alvo.hu=-alvo.hl*.96;acorda();pisc=setTimeout(()=>{alvo.hu=pisca.h;pisca.h=null;acorda()},fechado)}
function onda(f=1){if(calmo.matches)return;E.ondaP=0;E.ondaF=f;acorda()}
/* ponto da borda da pálpebra em px de tela. x em unidades, k = distância para fora */
function borda(x,k=0,cima=true,st=alvo){const h=cima?st.hu:st.hl;let y=h+k-h*x*x/(st.w*st.w)/(1+.55*k);if(!cima)y=-y*(1+.16*x/st.w);const c=Math.cos(st.tilt),s=Math.sin(st.tilt);return[st.cx+(x*c-y*s)*st.s,st.cy-(x*s+y*c)*st.s]}
if(gl){compila();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();morto=true});cv.addEventListener('webglcontextrestored',()=>{morto=false;tex=null;U={};chave='';pv=null;compila();acorda()})}else morto=true;
if(morto)document.documentElement.classList.add('sem-gl');
addEventListener('resize',tam);tam();
const api={mexeu:null,get grafico(){return graf},set grafico(v){graf=v;fraca=semPlaca;iv.length=0;try{v?localStorage.setItem('central-grafico',v):localStorage.removeItem('central-grafico')}catch{}tam()},refaz(){chave="";pv=null;pinta()},ja,E,alvo,PUP,quieta,caminhoPup,camera,vai,pupila,pele,olho,plateia,entra,aneis,materia,cores,pisca,onda,borda,rola,apressa,guarda,numeros,acorda,get calmo(){return calmo.matches},get rolando(){return rol&&rol.fase=='gira'},get dado(){return!!rol},get lento(){return lento},get morto(){return morto}};
return api;
})();
