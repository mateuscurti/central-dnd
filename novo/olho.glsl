#version 300 es
precision highp float;
precision highp int;
out vec4 saida;
uniform vec2 uRes;            // px do canvas
uniform vec2 uC;              // centro do olho em px (y para baixo)
uniform float uS;             // px por unidade
uniform float uTilt, uHU, uHL, uW, uVinco;
uniform vec2 uGaze;           // desvio do globo, em unidades
uniform float uR;             // raio do globo
uniform vec4 uPup[32];
uniform float uPupS;          // escala da pupila
uniform vec4 uPx[8];          // furos soltos da pupila: x, y, rx, ry
uniform int uPel;uniform float uPelA,uBreu; // pele do tipo de criatura; escuro em volta do olho
uniform vec3 cPele, cPeleLuz, cPeleSombra, cBorda, cEscl, cEsclLinha, cIris, cIrisEsc, cIrisLuz, cTinta;
uniform float uSangue, uT, uCalmo, uBrilho;
uniform vec2 uOnda;           // posição, força
uniform float uMat, uMatA;    // o que aparece dentro da pupila
uniform vec2 uAn[40];uniform int uAnN; // anéis da íris: raio e luz, um por sessão da campanha
uniform vec4 uDado;           // centro (unidades, relativo ao globo), raio, faceta 0..1
uniform float uDadoOn;
uniform vec3 uN[20], uX[20];
uniform int uFace;
uniform sampler2D uNum;
uniform vec4 uQ[28];uniform int uQn;uniform float uQf,uQd;float gQ=1.; // áreas de texto: a gravura abre espaço

const float PI=3.14159265, TAU=6.2831853;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float vn1(float x,float per){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(mod(i,per)),h1(mod(i+1.,per)),f);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float aa(float d,float w){return clamp(.5-d/max(w,1e-6),0.,1.);}

// Traço de buril: linhas cuja grossura carrega o tom. Mantém o espaçamento em px em qualquer zoom.
float buril(float c,float w,float tom,float esp){
  float L=log2(max(esp*w,1e-7)),l=floor(L),f=L-l,S=exp2(l);
  float i=floor(c/S+.5),d=abs(c/S-i)*S/w;
  float impar=mod(i,2.);
  float g=.5*clamp(tom,0.,1.05)*S/w*mix(1.+f,1.-f,impar);
  float v=1.-smoothstep(g-.55,g+.55,d);
  return v*smoothstep(.12,.5,g);
}
float palp(vec2 p,float h){ // família de curvas da pálpebra: 0 na borda, cresce para fora
  const float a=1.,c=.55;float X=p.x*p.x/(uW*uW),v=p.y-h;
  float B=a-c*v,C=-(v+h*X);
  return(-B+sqrt(max(B*B-4.*a*c*C,0.)))/(2.*a*c);
}
float raioPup(float th){float x=(th/TAU+1.)*128.;float i=floor(x),f=x-i;int a=int(mod(i,128.)),b=int(mod(i+1.,128.));return mix(uPup[a>>2][a&3],uPup[b>>2][b&3],f);}

// ---- o que se vê dentro da pupila. q: coordenada -1..1, px: unidades por px ----
vec3 materia(vec2 q,float px,float id){
  float t=uT;vec3 c=cTinta;
  if(id<.5)return c;
  if(id<1.5){ // fogo
    vec2 w=q;w.x+=.22*(fbm(vec2(q.x*2.,q.y*1.6-t*1.1))-.5)*(1.3+q.y);
    float n=fbm(vec2(w.x*2.6,w.y*1.5-t*1.5));
    float f=n*1.5+.42-(w.y+1.)*.52-abs(w.x)*.55;
    float fib=buril(w.x+.18*n,px,smoothstep(.02,.5,f),7.);
    c=mix(c,cIrisEsc,step(.02,f));c=mix(c,cIris,fib);
    c=mix(c,cIrisLuz,buril(w.x+.18*n,px,smoothstep(.28,.62,f)*.95,7.)*step(.2,f));
    c=mix(c,vec3(1.,.93,.86),buril(w.x+.18*n,px,smoothstep(.55,.95,f)*1.05,7.));
  }else if(id<2.5){ // gelo
    vec2 g=q*2.3;float md=9.,m2=9.;vec2 mr;vec2 ip=floor(g),fp=fract(g);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j);vec2 pt=o+vec2(h2(ip+o),h2(ip+o+9.))*.85-fp;float d=dot(pt,pt);if(d<md){m2=md;md=d;mr=ip+o;}else m2=min(m2,d);}
    float a=h2(mr)*PI,e=sqrt(m2)-sqrt(md);
    float s=dot(q,vec2(cos(a),sin(a)));
    c=mix(cTinta,vec3(.16,.27,.42),.9);
    c=mix(c,vec3(.68,.86,.93),buril(s,px,.15+.75*h2(mr+3.)*smoothstep(1.4,.2,length(q)),7.));
    c=mix(c,vec3(.95,.99,1.),aa(e-.05,px*3.));
  }else if(id<3.5){ // raio
    float x=0.;float y=q.y*3.;x=(vn1(y*1.3+floor(t*7.)*3.7,997.)-.5)*.7+(vn1(y*4.+floor(t*7.)*9.1,997.)-.5)*.25;
    float d=abs(q.x-x);float b=abs(q.x-x-.5*(vn1(y*2.5+3.+floor(t*7.),997.)-.2)*max(0.,-.2-q.y)*1.6);
    c=mix(c,vec3(.29,.13,.5),.8);
    c=mix(c,vec3(.72,.6,.98),buril(q.x-x,px,smoothstep(.75,.0,d)*.8,7.));
    c=mix(c,vec3(1.),aa(d-.05*(1.2-abs(q.y)*.5),px*1.5));c=mix(c,vec3(1.),aa(b-.018,px*1.5)*step(q.y,-.15));
  }else if(id<4.5){ // névoa: água, lua e um vulto
    float hz=-.12;vec3 ceu=vec3(.18,.2,.36);c=ceu;
    float lua=length(q-vec2(.18,.34))-.24;
    c=mix(c,vec3(.55,.62,.78),buril(q.y+.03*sin(q.x*4.+t*.3),px,.5*fbm(vec2(q.x*2.-t*.25,q.y*5.))+smoothstep(.5,-.1,q.y)*.22,7.));
    c=mix(c,vec3(.96,.95,.9),aa(lua,px*1.5));
    if(q.y<hz){float y=hz-q.y;float o=sin(q.x*7.+sin(y*20.+t)*1.2)*.5+.5;
      c=mix(vec3(.07,.09,.2),vec3(.62,.72,.86),buril(q.y+.012*sin(q.x*16.+t*1.6),px,.12+.6*o*smoothstep(.55,.0,abs(q.x-.18+.05*sin(y*28.+t*2.))),8.));}
  }else if(id<5.5){ // escudo
    vec2 r=abs(q);float hx=max(r.x*.866+r.y*.5,r.y);float a=atan(q.y,q.x);
    float o=hx-.1*exp(-pow((hx-fract(t*.35)*1.3)*7.,2.));
    c=vec3(.19,.12,.42);
    float lado=mod(floor(a/(PI/3.)+.5),2.);
    c=mix(c,vec3(.72,.68,.98),buril(o,px,mix(.28,.6,lado)*smoothstep(1.25,.15,hx)+.06,8.));
    c=mix(c,vec3(.97,.95,1.),aa(abs(hx-.62)-.035,px*1.5));
    c=mix(c,vec3(.97,.95,1.),aa(hx-.13,px*1.5));
  }else if(id<6.5){ // luz
    float r=length(q),a=atan(q.y,q.x);float n=vn1((a/TAU+.5)*22.,22.);
    c=vec3(.42,.2,.12);
    c=mix(c,vec3(1.,.8,.42),buril((a/TAU)*32.,32./(TAU*max(r,.02))*px,smoothstep(1.25,.2,r-n*.35),8.));
    c=mix(c,vec3(1.,.96,.84),aa(r-.26-.07*n,px*1.5));
  }else if(id<7.5){ // sepultura: espiral que afunda
    float r=length(q),a=atan(q.y,q.x);float s=log(max(r,.01))*2.6+a/TAU*4.-t*.35;
    c=vec3(.05,.09,.09);
    c=mix(c,vec3(.5,.68,.56),buril(s,2.8*px/max(r,.02),(.2+.55*fbm(vec2(a*1.5,r*4.)))*smoothstep(.08,.6,r),8.));
    c=mix(c,cTinta,aa(r-.12,px*1.5));
  }else if(id<8.5){ // broto
    float y=q.y;c=vec3(.06,.17,.13);
    for(int i=0;i<3;i++){float fi=float(i);float x0=(fi-1.)*.55;float xx=q.x-x0-.12*sin(y*3.+fi*2.+t*.4);
      float yy=fract(y*1.35+fi*.37)-.5;float ly=yy*.74;vec2 l=vec2(abs(xx)-.02,ly-abs(xx)*.55);
      float folha=length(vec2(l.x-.15,l.y*2.4))-.15;
      c=mix(c,vec3(.17,.44,.3),aa(folha,px*1.5));
      c=mix(c,vec3(.72,.86,.55),buril(l.x+l.y,px,.42,6.)*aa(folha,px*1.5)*step(0.,l.y));
      c=mix(c,vec3(.72,.86,.55),aa(abs(xx)-.018,px*1.5));}
  }else if(id<9.5){ // lâmina
    float w=.17*smoothstep(-.95,-.2,q.y)*step(q.y,.42);w=max(w,step(.42,q.y)*step(q.y,.5)*.36);w=max(w,step(.5,q.y)*step(q.y,.86)*.065);
    c=mix(cTinta,cIrisEsc,.35);c=mix(c,cIris,buril(q.x+q.y,px,.22*smoothstep(1.2,.2,length(q)),8.));
    vec3 l=mix(vec3(.97,.94,.98),vec3(.5,.42,.58),step(0.,q.x));
    l=mix(l,cTinta,buril(q.y+q.x*1.4,px,q.x>0.?.5:.1,6.));
    c=mix(c,l,aa(abs(q.x)-w,px*1.5)*step(.001,w));
  }else if(id<10.5){ // miragem: dois sistemas de anéis
    float a=length(q-vec2(.22*sin(t*.5),.1)),b=length(q+vec2(.24*sin(t*.5),.12));
    c=vec3(.27,.09,.3);
    c=mix(c,vec3(.98,.62,.78),buril(a,px,.42,9.));c=mix(c,vec3(.45,.85,.85),buril(b,px,.36,9.)*.85);
  }else if(id<11.5){ // esquiva: rastro do próprio olho
    c=cTinta;for(int i=0;i<4;i++){float fi=float(i);float r=length((q-vec2(-.42+fi*.28,0.))*vec2(1.5,1.));
      c=mix(c,mix(cIrisEsc,cIris,fi/3.),buril(q.y,px,.25+.2*fi,7.)*aa(r-.5,px*1.5));}
  }else if(id<12.5){ // catarata: a pupila morta é um leite rachado
    float r=length(q);c=vec3(.80,.83,.74);c=mix(c,vec3(.36,.42,.36),buril(q.y+.25*fbm(q*2.5),px,.16+.6*smoothstep(.15,1.,r)*fbm(q*3.+4.),7.));
    float rx=abs(vn(q*3.1+2.)-.5);c=mix(c,vec3(.17,.2,.17),aa(rx-.012,px*3.));
  }
  return c;
}

// ---- pele de cada tipo de criatura. g: ao longo da pálpebra, para fora ----
// escama: xy no lugar dela, z distância até a beirada (negativo = dentro), w sorteio
vec4 escama(vec2 g,float R,float ponta){
  for(int j=0;j<2;j++){float ro=floor(g.y)+float(j),of=.5*mod(ro,2.),ce=floor(g.x-of)+.5+of;vec2 l=g-vec2(ce,ro);
    float d=ponta>.5?(abs(l.x)-.5*pow(clamp(1.-l.y/R,0.,1.),.62))*.8:max(length(l*vec2(1.,.9))-R,abs(l.x)-.5);
    if(d<0.||j==1)return vec4(l,d,h2(vec2(ce,ro)+3.));}
  return vec4(0);
}
vec4 cacos(vec2 g){ // voronoi: xy centro, z distância até a rachadura, w sorteio
  vec2 ip=floor(g),fp=fract(g),mo=vec2(0),mr=vec2(0);float md=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),r=o+vec2(h2(ip+o),h2(ip+o+9.))*.9-fp;float d=dot(r,r);if(d<md){md=d;mr=r;mo=o;}}
  float e=9.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 o=mo+vec2(i,j),r=o+vec2(h2(ip+o),h2(ip+o+9.))*.9-fp;if(dot(mr-r,mr-r)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(mr,e,h2(ip+mo+3.));
}
vec3 manto(vec3 b,vec2 g,float px,float luz){
  vec3 c=b;vec3 f=cPele,L=cPeleLuz,S=cPeleSombra,K=cTinta;
  if(uPel==1){ // dragão: escamas
    vec2 z=vec2(4.3,4.9);float w=px*4.6;vec4 e=escama(g*z,.74,0.);float m=length(e.xy);
    c=mix(S,f,smoothstep(.75,.15,m));c=mix(c,L,buril(e.x*1.2,w,luz*1.5*smoothstep(-.1,-.55,e.z)*(.6+.6*e.w),7.));
    c=mix(c,L,aa(abs(e.x)-.02,w*1.2)*step(0.,e.y)*step(e.y,.5)*.9);c=mix(c,K,aa(-(e.z+.085),w*1.4));
  }else if(uPel==2){ // morto-vivo: pele seca, rachada
    vec4 e=cacos(g*vec2(2.7,3.6)+.25*fbm(g*4.));float w=px*3.2;c=mix(b,S,.35*e.w);
    c=mix(c,K,aa(e.z-.055*(.3+e.w),w*1.4));c=mix(c,L,aa(abs(e.z-.13)-.012,w*1.4)*.7);
  }else if(uPel==3){ // fera: pelo
    c=mix(S,f,.5);for(int j=0;j<3;j++){float fj=float(j);vec2 q=vec2(g.x*13.+fj*.37+g.y*2.2*sin(g.x*1.3),g.y*3.4);float cx=floor(q.x),h=h1(cx+fj*51.);q.y+=h*3.;float cy=floor(q.y);vec2 l=vec2(fract(q.x)-.5,fract(q.y));
      float hh=h2(vec2(cx,cy)+fj);float d=abs(l.x+.35*(l.y-.5)*(hh-.5))-.34*(1.-l.y)*smoothstep(0.,.12,l.y);c=mix(c,j==0?K:hh>.55?L:f,aa(d,px*13.*1.2)*step(.002,d+.4));}
  }else if(uPel==4){ // planta: folhas com nervura
    vec2 z=vec2(1.7,1.9);float w=px*1.8;vec4 e=escama(g*z,1.45,1.);c=mix(S,f,.35+.65*e.w);
    c=mix(c,L,buril(e.y*1.1-abs(e.x)*1.5,w,.26+.3*luz,13.));c=mix(c,L,aa(abs(e.x)-.028*(1.4-e.y),w*1.3));c=mix(c,K,aa(-(e.z+.05),w*1.4));
  }else if(uPel==5){ // constructo: chapas e rebites
    vec2 z=g*vec2(1.55,2.3);float ro=floor(z.y);z.x+=.5*mod(ro,2.);vec2 l=fract(z)-.5;float h=h2(vec2(floor(z.x),ro));float w=px*1.9;
    c=mix(f,S,.55*h);c=mix(c,L,buril(z.x+z.y*(h>.5?1.:-1.),w,luz*.7,8.));vec2 a=abs(l);float bd=min(.5-a.x,(.5-a.y)*.8);c=mix(c,K,aa(bd-.022,w*1.3));c=mix(c,L,aa(abs(bd-.05)-.010,w*1.3));
    float rb=length((a-vec2(.385,.33))*vec2(1.,.72))-.045;c=mix(c,K,aa(rb-.02,w*1.3));c=mix(c,L,aa(rb,w*1.3));
  }else if(uPel==6){ // gosma: bolhas
    for(int j=0;j<2;j++){float es=j==0?2.3:4.4;vec2 z=g*es+float(j)*3.3,ip=floor(z);vec2 l=fract(z)-.5;float h=h2(ip+float(j)*7.),R=.16+.27*h;l-=(vec2(h2(ip+2.),h2(ip+5.))-.5)*(1.-2.*R);float w=px*es,m=length(l);
      c=mix(c,S,aa(m-R,w*1.3)*.85);c=mix(c,L,aa(abs(m-R+.03)-.018,w*1.4));c=mix(c,vec3(1.),aa(length(l-vec2(-.35,.35)*R)-R*.16,w*1.4)*.85);}
  }else if(uPel==7){ // ínfero: espinhos em brasa
    vec2 z=vec2(6.2,3.1);float w=px*5.;vec4 e=escama(g*z,1.5,1.);c=mix(K,f,smoothstep(0.,1.3,e.y+.4*e.w));c=mix(c,L,buril(e.x*1.4,w,luz*.8*smoothstep(1.3,.2,e.y),7.));c=mix(c,cBorda,aa(abs(e.z+.05)-.028,w*1.3)*smoothstep(1.7,.1,g.y));
  }else if(uPel==8){ // elemental: a pele corre
    vec2 q=g+vec2(.34*fbm(g*2.2+vec2(0.,-uT*.25)),.55*fbm(g*vec2(1.6,1.1)+5.));c=mix(S,f,.5);float n=fbm(q*3.);
    c=mix(c,L,buril(q.y+.22*sin(q.x*3.2),px*1.25,.25+.75*n*luz*1.6,10.));c=mix(c,cBorda,buril(q.y+.22*sin(q.x*3.2)+.012,px*1.25,smoothstep(.52,.75,n)*.7,14.));
  }else if(uPel==9){ // feérico: asa de mariposa, com ocelos
    vec2 z=g*vec2(1.15,1.5)+vec2(.2,.1);vec2 l=fract(z)-.5;float h=h2(floor(z)),m=length(l*vec2(1.,.8))/(.62+.4*h),w=px*2.2;c=mix(f,S,smoothstep(.2,.7,m));
    c=mix(c,L,buril(atan(l.y,l.x)/TAU*40.,40./TAU*px*1.3/max(length(l),.05),.5*smoothstep(.2,.7,m),7.));c=mix(c,cBorda,aa(m-.34,w));c=mix(c,S,aa(m-.26,w));c=mix(c,L,aa(m-.15,w));c=mix(c,K,aa(m-.09,w));
  }else if(uPel==10){ // celestial: penas
    vec2 z=vec2(3.1,1.75);float w=px*2.3;vec4 e=escama(g*z,1.75,1.);c=mix(S,f,.3+.7*smoothstep(1.5,.0,e.y));c=mix(c,L,buril(e.y*1.8-abs(e.x)*2.2,w*1.9,.3+.5*luz,8.));c=mix(c,L,aa(abs(e.x)-.02,w*1.3));c=mix(c,K,aa(-(e.z+.045),w*1.3));
  }else if(uPel==11){ // aberração: a pele também olha
    for(int j=0;j<2;j++){float es=j==0?1.35:2.7;vec2 z=g*vec2(es*.8,es*1.15)+float(j)*4.7,ip=floor(z);float h=h2(ip+1.+float(j)*9.);if(h<(j==0?.30:.52))continue;vec2 l=fract(z)-.5;l-=(vec2(h2(ip+2.),h2(ip+5.))-.5)*.3;l*=vec2(1.,1.35);float an=(h-.6)*1.4;l=mat2(cos(an),-sin(an),sin(an),cos(an))*l;
      float w=px*es,R=.34,al=.155*(1.-l.x*l.x/(R*R))*(.45+.8*h2(ip+8.)),d=abs(l.y)-al;c=mix(c,K,aa(d-.035,w*1.3)*step(abs(l.x),R+.02));float in_=aa(d,w*1.3)*step(abs(l.x),R);c=mix(c,cEscl,in_);vec2 o=l-vec2(.05*(h-.5),0.);c=mix(c,cIris,in_*aa(length(o)-.105,w*1.3));c=mix(c,K,in_*aa(length(o)-.052,w*1.3));}
  }else if(uPel==12){ // monstruosidade: couro de contas
    vec2 z=g*7.4;z.x+=.5*mod(floor(z.y),2.);vec2 l=fract(z)-.5;float h=h2(floor(z)),m=length(l)-(.30+.16*h),w=px*7.4;bool fa=fbm(g*2.1+3.)>.47;c=mix(S,K,.5);c=mix(c,fa?L:f,aa(m,w*1.3));c=mix(c,S,aa(m,w)*buril(l.x-l.y,w,.5*smoothstep(-.3,.1,l.x-l.y),5.));
  }else if(uPel==13){ // gigante: pedra lascada
    vec4 e=cacos(g*vec2(1.25,1.6)+2.);float w=px*1.4,an=e.w*PI;c=mix(S,f,.25+.75*e.w);c=mix(c,L,buril(dot(g,vec2(cos(an),sin(an)))*1.2,w,(.15+.75*h1(e.w*37.))*luz*1.8,9.));c=mix(c,K,aa(e.z-.028,w*1.5));c=mix(c,L,aa(abs(e.z-.055)-.010,w*1.5));
  }
  return c;
}

vec3 iris(vec2 q,float px){ // q em raios do globo
  float r=length(q),th=atan(q.y+(abs(q.y)<1e-5?2e-5:0.),q.x),u=th/TAU+.5; // na linha exata do centro o atan pode saltar
  u+=.010*(vn1(u*13.,13.)-.5)+.004*(vn1(u*29.+5.,29.)-.5);float n1=vn1(u*46.,46.),n2=vn1(u*110.+3.,110.),n3=vn1(u*17.,17.);
  float rp=raioPup(th)*uPupS;
  float ond=(vn(vec2(u*40.,r*5.))-.5)*.016+(vn(vec2(u*9.,r*3.))-.5)*.02;
  float c=(u+ond*(1.-r*.6))*64.,w=64./(TAU*max(r,.03))*px;
  vec3 k=cIris;
  // borda interna rasgada, como entalhe
  float col=.50+.10*(n1-.5)+.11*(n3-.5);
  float dentro=aa(r-col,px*1.6);
  k=mix(k,mix(cIris,cIrisLuz,.35),dentro);
  // fibras claras saindo da pupila, escuras vindo da borda
  float calmo=1.-uCalmo;
  k=mix(k,cIrisEsc,buril(c,w,(smoothstep(.42,1.,r+.16*(n2-.5))*.86+.1*(1.-dentro))*mix(.4,1.,calmo)*gQ,7.5));
  k=mix(k,cIrisLuz,buril(c+.5,w,smoothstep(.78,.3,r+.3*(n1-.5))*.52*calmo*smoothstep(rp-.03,rp+.12,r),7.5));
  k=mix(k,cIrisEsc,aa(abs(r-col)-.011*n3,px*1.6)*.8*calmo*gQ);
  // criptas: talhos fundos em forma de folha, irregulares
  for(int j=0;j<2;j++){float fj=float(j),nc=j==0?11.:17.;float cu=u*nc+fj*.37,ci=mod(floor(cu),nc),cf=fract(cu)-.5+.25*(h1(ci+fj*31.)-.5);
    float comp=(j==0?.15:.085)*(.6+.8*h1(ci+3.+fj*9.)),cr=(j==0?.63:.80)+.09*(h1(ci+5.)-.5);
    float ay=(r-cr)/comp,larg=(j==0?.040:.022)*(1.-ay*ay)*(1.-.35*ay);
    float ax=(cf*TAU/nc+ond*2.)*r;float fo=abs(ax)-larg;float fx=step(j==0?.38:.5,h1(ci+7.+fj*13.))*step(abs(ay),1.)*calmo*gQ;
    k=mix(k,mix(cIrisEsc,cTinta,.55),aa(fo,px*1.6)*fx);
    k=mix(k,cIrisLuz,aa(abs(ax-larg)-.004,px*1.4)*fx*.8);}
  if(uAnN>0){ // íris em anéis, como tronco: cada sessão deixou o seu
    vec2 dr=q/max(r,.01);float bo=smoothstep(.0,.12,r-rp)*smoothstep(0.,.10,1.-r),rr=r+((vn1(u*7.,7.)-.5)*.030+(vn1(u*23.+3.,23.)-.5)*.010)*bo;
    int b=uAnN;for(int i=0;i<uAnN;i++)if(rr<uAn[i].x){b=i;break;}
    float a0=b>0?uAn[b-1].x:rp,a1=b<uAnN?uAn[b].x:1.,g=max(a1-a0,.002),tt=clamp((rr-a0)/g,0.,1.),h=h1(float(b)*3.7+1.),lz=b<uAnN&&b>0?uAn[b].y:0.;
    vec3 fu=mix(cIris,cIrisEsc,b==0||b==uAnN?.62:.02+.80*h*h);k=mix(fu,cIrisLuz,lz*.92);if(b==uAnN)k=mix(cTinta,cIrisEsc,.38*(1.-tt));
    // lenho: claro onde nasceu, cerrado onde parou
    float cc=c*(b%2==0?1.:1.5)+h*9.,ww=w*(b%2==0?1.:1.5);
    k=mix(k,cIrisEsc,buril(cc,ww,smoothstep(.15,1.05,tt+.35*(n1-.5))*(.95-.55*lz)*mix(.75,1.,gQ),7.));
    k=mix(k,cIrisLuz,buril(cc+.5,ww,smoothstep(.55,.0,tt)*.42*(1.-lz)*gQ*(b==uAnN?.0:1.),7.));
    // rachaduras que cruzam os anéis
    for(int j=0;j<3;j++){float fj=float(j),ca=.13+fj*.31+.02*sin(r*9.+fj*4.),da=abs(fract(u-ca+.5)-.5)*TAU*r,cp=smoothstep(.22+.1*fj,.30+.1*fj,r)*smoothstep(.96-.1*fj,.70-.06*fj,r);k=mix(k,cTinta,aa(da-.0065*cp,px*1.5)*step(.01,cp)*gQ);}
    for(int i=0;i<uAnN;i++){if(abs(rr-uAn[i].x)>.03)continue;float lw=.0022+.0042*h1(float(i)*5.3)*(.5+n1);k=mix(k,cTinta,aa(abs(rr-uAn[i].x)-lw,px*1.5));}
  }
  // anel do limbo
  float lim=uAnN>0?.985:.925-.05*n2;k=mix(k,cTinta,max(buril(c*2.,w*2.,smoothstep(lim-(uAnN>0?.03:.07),lim+.02,r)*1.05,6.),aa(lim+.02-r,px*1.6)));
  // pupila
  float dp=(r-rp);
  for(int j=0;j<8;j++){vec4 e=uPx[j];if(e.z<.002)continue;dp=min(dp,(length((q/uPupS-e.xy)/e.zw)-1.)*min(e.z,e.w)*uPupS);}
  k=mix(k,cTinta,buril(c*2.,w*2.,smoothstep(mix(.10,.034,smoothstep(0.,.35,uCalmo)),.0,dp-.03*n2*(1.-smoothstep(0.,.35,uCalmo)*.6))*.95*gQ,6.)*step(0.,dp));
  float pa=aa(dp*.8,px*1.4);
  if(pa>0.){vec3 dn=cTinta;if(uMatA>.001){float e=max(uPupS,.01)*.92;dn=mix(dn,materia(q/e,px/e,uMat),uMatA);
     dn=mix(dn,cTinta,smoothstep(.93,1.,r/max(rp,1e-3)));}
    k=mix(k,dn,pa);}
  return k;
}

vec4 dado(vec2 q,float px,vec3 base){ // q em raios do dado; fac 0 = esfera, 1 = d20
  float rr=dot(q,q);if(rr>1.02)return vec4(0);
  float d=mix(1.0,.7947,uDado.w);
  float te=-9.,ts=9.;int f=-1;
  for(int i=0;i<20;i++){float nz=uN[i].z,b=d-uN[i].x*q.x-uN[i].y*q.y;
    if(abs(nz)<1e-4){if(b<0.)return vec4(0);continue;}
    float z=b/nz; // n·(q,z)=d
    if(nz>0.){if(z<ts){ts=z;f=i;}}else te=max(te,z);}
  float borda=1.-sqrt(rr);
  if(rr>1.)return vec4(0);
  float zs=sqrt(max(1.-rr,0.));
  float cob=1.;
  if(te>ts)return vec4(0);
  if(zs<ts)return vec4(base,aa(-borda,px*1.4)); // ainda esfera
  vec3 P=vec3(q,ts),n=uN[f],ex=uX[f],ey=cross(n,ex);
  vec2 l=vec2(dot(P,ex),dot(P,ey));
  float R3=.6071;                      // raio do triângulo da face
  float r=length(l),a=atan(l.y,l.x);
  vec3 LZ=normalize(vec3(-.45,.62,.65));float lum=clamp(dot(n,LZ),0.,1.);
  float ap=px/max(n.z,.12);
  vec3 c=mix(cIrisEsc,cIris,smoothstep(.1,.55,lum));
  float u=a/TAU+.5;
  c=mix(c,cIrisEsc,buril(u*32.,32./(TAU*max(r,.03))*ap,(1.-lum)*.75*smoothstep(.1,.5,r)+.08,6.));
  c=mix(c,cIrisLuz,buril(u*32.+.5,32./(TAU*max(r,.03))*ap,lum*.62*smoothstep(.62,.2,r),6.));
  // triângulo-pupila da face
  float tri=max(max(-l.y,dot(l,vec2(.8660,.5))),dot(l,vec2(-.8660,.5)));
  float ab=R3*.5;                      // apótema
  bool topo=f==uFace;
  float tp=topo?.255:.17;
  vec2 uv=l/(topo?.50:.46)*.5+.5;
  float num=0.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec2 cel=vec2(float(f%5),float(f/5));num=texture(uNum,(cel+vec2(uv.x,1.-uv.y))/vec2(5.,4.)).r;}
  if(topo){c=mix(c,cTinta,aa(tri-tp,ap*1.4));c=mix(c,vec3(.98,.93,.97),num);}
  else c=mix(c,cTinta,num);
  // arestas
  float ar=ab-tri;c=mix(c,mix(cIrisLuz,vec3(1.,.95,.93),.5),aa(ar-.012,ap*1.5));
  // máscara da silhueta
  float s=min(ts-te,1.);cob=smoothstep(0.,px*3.,s);
  return vec4(c,cob);
}

void main(){
  vec2 fr=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 p=(fr-uC)/uS;p.y=-p.y;
  float ct=cos(uTilt),st=sin(uTilt);p=mat2(ct,-st,st,ct)*p;
  float px=1./uS;
  float torto=1.+.16*p.x/uW;
  vec2 pu=p,pl=vec2(p.x,-p.y/torto);
  float kU=palp(pu,uHU),kL=palp(pl,uHL);
  bool cima=kU>kL;float k=max(kU,kL);
  vec3 cor;
  // escuro cheio não precisa de gravura: sai antes da conta cara
  float br=0.;if(uBreu>0.){float fb=fbm(p*3.4)-.5;br=uBreu*max(smoothstep(.10,.92,k*(cima?1.:1.75)+.34*fb),smoothstep(1.16,1.5,abs(p.x)/uW+.12*fb));if(br>=.999){saida=vec4(.090,.039,.110,1.);return;}}
  float qt=1.,dq0=1e6;for(int i=0;i<28;i++){if(i>=uQn)break;vec2 b=abs(fr-uQ[i].xy)-uQ[i].zw;dq0=min(dq0,length(max(b,0.))+min(max(b.x,b.y),0.));}
  if(uQn>0&&dq0<uQd*1.2)qt=smoothstep(-.15,1.,dq0/uQd+.25*(vn(fr/uQd*.9)-.5));
  qt=mix(1.,qt,uQf);gQ=qt;
  float grao=h2(floor(fr*.75))*.02-.01;

  // ---------- globo ----------
  vec3 dent=cEscl;
  if(k<px*3.){
    vec2 g=p-uGaze;
    // olhar: o globo encurta no sentido do desvio
    float gl=length(uGaze)*.32;vec2 gd=gl>1e-4?normalize(uGaze):vec2(1,0);
    vec2 q=g/uR;float along=dot(q,gd);q+=gd*along*(1./max(1.-gl,.5)-1.);
    float r=length(q);
    float dist=length(p*vec2(.62,1.));
    float sm=smoothstep(.95,1.9,length(p*vec2(1./uW*1.75,1.35)));
    float w=px/uR;
    float calmo=1.-uCalmo;
    dent=mix(dent,cEsclLinha,buril(length(g*vec2(1.,1.12))+.01*vn(p*5.),px,(sm*.55*mix(.5,1.,calmo)+.035*calmo)*qt,8.));
    // veias: abrem conforme os PV caem
    if(uSangue>.01){
      float lado=smoothstep(.35,1.,abs(p.x)/uW);
      float vv=1e3;for(int i=0;i<2;i++){float fi=float(i);vec2 z=p*vec2(1.3,3.4+fi*2.)+vec2(fi*7.3,fi*3.1);z.y+=1.6*vn(p*vec2(3.5,2.)+fi*5.);
        float nn=abs(vn(z)-.5);vv=min(vv,nn/(1.+fi*.6));}
      float th=.050*(uSangue>1.?(uSangue-1.)*.62:uSangue)*(.25+lado)*smoothstep(.5,1.4,length(g)/uR*.75)*qt;
      dent=mix(dent,uSangue>1.?vec3(.80,.10,.22):cIrisEsc,aa(vv-th,max(fwidth(vv)*1.3,1e-4))*step(.002,th));
    }
    // carúncula
    float car=length((p-vec2(-uW*.965,-.01))*vec2(.75,1.5))-.13;
    dent=mix(dent,mix(cBorda,cIris,.55),aa(car,px*1.5));
    dent=mix(dent,cIrisEsc,aa(car,px*1.5)*buril(p.y+p.x*.4,px,.35,6.));
    // sombra do globo na esclera
    float sg=smoothstep(1.13,1.0,length(q-vec2(.11,-.12)));
    dent=mix(dent,cEsclLinha,buril(atan(g.y,g.x)/TAU*64.,64./TAU*px/max(length(g),.05),sg*.6*qt,7.)*step(1.,r));
    if(r<1.03&&(uDadoOn<.999||uDado.z<uR*.9)){vec3 I=iris(q,w);dent=mix(dent,I,aa(r-1.,w*1.4));}
    if(uDadoOn>.001){
      vec2 dq=(g-uDado.xy)/uDado.z;float dw=px/uDado.z;
      // sombra do dado
      float so=length(dq-vec2(.1,-.13))-.93;
      dent=mix(dent,cTinta,buril(p.x-p.y,px,.62*uDado.w*smoothstep(.12,-.1,so),6.));
      vec3 b=cIris;if(length(dq)<1.02)b=iris(dq*(uDado.z/uR),w);
      vec4 D=dado(dq,dw,b);dent=mix(dent,D.rgb,D.a*uDadoOn);}
    // reflexo recortado
    if(uBrilho>.01){vec2 e=q-vec2(-.36,.42)+uGaze*.12;float an=.62;e=mat2(cos(an),-sin(an),sin(an),cos(an))*e;
      float hl=length(e*vec2(1.,2.1))-.2;float cort=abs(e.x+.055)-.014;
      hl=max(hl,-cort);
      float h=buril(e.y+e.x*.15,w,1.-smoothstep(-.12,.0,hl)*.55,6.);
      dent=mix(dent,vec3(1.,.985,1.),aa(hl,w*1.5)*mix(h,1.,step(hl,-.06))*uBrilho);
      float pt=length(q-vec2(.33,-.44)+uGaze*.12)-.045;dent=mix(dent,vec3(1.,.985,1.),aa(pt,w*1.5)*step(.95,uBrilho)*uBrilho*.9);}
    // sombra da pálpebra sobre o globo
    float su=-kU,sl=-kL;
    float som=smoothstep(.24,.0,su-.015*vn(p*9.));
    dent=mix(dent,cTinta,buril(kU,px,som*.72,7.)*.9);
    dent=mix(dent,cTinta,smoothstep(.05,.0,su)*.92);
    dent=mix(dent,cEsclLinha,buril(kL,px,smoothstep(.12,.0,sl)*.6,6.));
  }

  // ---------- pele ----------
  vec3 pele=cPele;
  if(k>-px*3.){
    float x=p.x/uW;
    float on=uOnda.y*exp(-pow((k-uOnda.x)*4.5,2.));
    float kk=k+on*.07+.022*(vn(p*vec2(2.1,3.2))-.5);
    float w=px*1.02;
    float lon=vn(vec2(p.x*7.+k*3.,k*22.));
    float vz=cima?uVinco:.3;          // vinco
    float canto=1.-smoothstep(.72,1.25,abs(x));
    float bojo=smoothstep(.03,vz*.42,k)*smoothstep(vz*1.0,vz*.55,k);
    float longe=smoothstep(2.1,.35,k);
    float luz=bojo*(cima?.62:.4)*(.6+.4*canto)*smoothstep(1.3,-.5,x*.8+.1)+smoothstep(vz,vz+.22,k)*longe*(cima?.40:.26)*(.75+.25*sin(p.x*1.3+1.));
    luz*=mix(.45,1.,1.-uCalmo)*(.72+.5*lon);
    luz*=qt;
    pele=mix(pele,cPeleSombra,smoothstep(vz*.5,vz*.98,k)*smoothstep(vz+.3,vz,k)*.75*canto);
    pele=mix(pele,cPeleLuz,buril(kk,w,luz+on*.7,11.));
    if(uPelA>.01)pele=mix(pele,manto(pele,vec2(p.x+(cima?0.:3.7),kk),px,clamp(luz+.12,0.,1.)),uPelA*smoothstep(.05,.13,k)*mix(.12,1.,qt));
    // vinco entalhado
    float gv=.05*canto*(cima?1.:.45)*(.7+.6*vn1(p.x*5.+9.,997.));
    pele=mix(pele,cTinta,aa(abs(k-vz+.012*sin(p.x*3.))-gv*.5,px*1.5)*step(.002,gv)*mix(.35,1.,qt));
    // segundo vinco, curto
    float v2=vz+.13;float g2=.022*smoothstep(.75,.1,abs(x-.25));
    if(cima)pele=mix(pele,cPeleSombra,aa(abs(k-v2-.03*x)-g2*.5,px*1.5)*step(.001,g2)*qt);
    // borda da pálpebra
    float eb=(cima?.055:.075)*(.55+.45*canto);
    float bd=aa(k-eb,px*1.5);
    vec3 cb=mix(cBorda,cPeleLuz,buril(p.x+(cima?-.3:.3)*k,px,.18+.3*abs(x),7.));
    pele=mix(pele,cb,bd);
    pele=mix(pele,cTinta,aa(abs(k-eb)-(cima?.020:.008)*(.3+canto),px*1.5));
  }
  cor=mix(dent,pele,aa(-k,px*1.4));
  cor=mix(cor,vec3(.090,.039,.110),br);
  saida=vec4(cor+grao*(1.-br),1.);
}
