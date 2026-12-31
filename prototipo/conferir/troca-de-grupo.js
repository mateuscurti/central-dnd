// troca de grupo: não espera, aguenta clique rápido, respeita reduzir movimento, não deixa resto
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let ok=0,ruim=0;const t=(n,v)=>{v?ok++:(ruim++,console.log('RUIM',n))};
const abre=async(w,h,rm)=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700,reducedMotion:rm?'reduce':'no-preference'});const p=await c.newPage();p.on('pageerror',e=>t('erro '+e.message,0));await p.goto('file:///home/user/central-dnd/prototipo/central-prototipo.html?fixo#combate');await p.waitForTimeout(1500);return p};
const E=(p,s)=>p.evaluate(s);const G=g=>`document.querySelector('.grupos [data-g=${g}]').click()`;
await Promise.all([[1440,900],[390,844]].map(async([w,h])=>{const p=await abre(w,h);
 t(w+' botão vale no mesmo instante',await E(p,`${G('com')};const b=document.querySelector('.cb .acoes [data-ac]'),r=b.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);!!q&&q.closest('[data-ac]')==b`));
 t(w+' escolher no meio da animação',await E(p,`${G('atq')};const i=document.querySelector('.cb .acoes [data-ac]').dataset.ac;document.querySelector('.cb .acoes [data-ac]').click();C.sel==i&&document.querySelectorAll('.cb .acoes').length==1`));
 await E(p,`(async()=>{for(const g of ['bon','rea','com','fix','uso','atq','com']){document.querySelector('.grupos [data-g='+g+']')?.click();await new Promise(r=>setTimeout(r,45))}})()`);
 await p.waitForTimeout(1800);
 t(w+' sem resto',await E(p,`document.querySelectorAll('.cb .acoes').length==1&&!Combate.br&&C.grp=='com'`));
 t(w+' pálpebra voltou',await E(p,`Math.abs(Olho.alvo.hl-.68)<.001&&Math.abs(Olho.alvo.hu-.8)<.001`));
 if(w>700)t('cílios inteiros',await E(p,`Combate.gi.every(x=>x==1)`));
 t(w+' abrir lista logo depois',await E(p,`${G('fix')};${G('mag')};C.lista`));await p.waitForTimeout(500);
 t(w+' lista segue aberta',await E(p,`C.lista&&Olho.alvo.gy==0&&!document.querySelector('.acoes.sai')`));
 t(w+' sair da tela no meio',await E(p,`${G('fix')};vai('ficha');tela=='ficha'`));await p.waitForTimeout(900);}));
const p=await abre(1440,900,1);t('reduzir: sem animação',await E(p,`${G('com')};!Combate.br&&!document.querySelector('.acoes.sai')&&document.querySelectorAll('.cb .acoes button').length==6`));
await b.close();console.log('ok',ok,'ruim',ruim)})()
