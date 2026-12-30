// node lote.js arquivo.json  -> [{out,w,h,url,ac:[...]}], em paralelo. ac: numero = espera ms; "shot:nome"; "c:sel"; "k:tecla"; "t:sel|texto"; resto = js
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const L=JSON.parse(fs.readFileSync(process.argv[2]));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all(L.map(async j=>{const mob=j.w<700;const c=await b.newContext({viewport:{width:j.w,height:j.h},hasTouch:mob,isMobile:mob,deviceScaleFactor:j.d||1,reducedMotion:j.rm?'reduce':'no-preference'});const p=await c.newPage();
p.on('console',m=>/ReadPixels/.test(m.text())||console.log(j.out,'console',m.type(),m.text()));p.on('pageerror',e=>console.log(j.out,'ERRO',e.message));
await p.goto('file:///home/user/central-dnd/prototipo/central-prototipo.html'+j.url);await p.waitForTimeout(j.t||2200);
for(const a of j.ac||[]){if(typeof a=='number')await p.waitForTimeout(a);else if(a.startsWith('shot:'))await p.screenshot({path:a.slice(5)});else if(a.startsWith('c:'))await p.click(a.slice(2),{timeout:4000}).catch(e=>console.log(j.out,'CLIQUE FALHOU',a,e.message.split('\n')[0]));else if(a.startsWith('k:'))await p.keyboard.press(a.slice(2));else if(a.startsWith('t:')){const[s,t]=a.slice(2).split('|');await p.fill(s,t)}else console.log(j.out,JSON.stringify(await p.evaluate(a)))}
await p.screenshot({path:j.out});await c.close()}));await b.close()})();
