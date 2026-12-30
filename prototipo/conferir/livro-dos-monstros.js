// livro dos monstros: um olho por tipo, busca, ficha, escrever e pôr na luta. node livro-dos-monstros.js [pc,novo,painel,cel,resto]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let ok=0,ruim=0;const t=(n,v)=>{v?ok++:(ruim++,console.log('RUIM',n))};
const abre=async(w,h,o={})=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700,reducedMotion:o.rm?'reduce':'no-preference'});const p=await c.newPage();p.setDefaultTimeout(9000);
 p.on('pageerror',e=>t('erro '+e.message,0));p.on('console',m=>m.type()=='error'&&t('console '+m.text(),0));p.on('request',r=>/^(file|data|blob)/.test(r.url())||t('rede '+r.url(),0));
 if(o.semgl)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k=='webgl2'?null:g.call(this,k,...a)}});
 await p.addInitScript(()=>{const r=requestAnimationFrame;window.__n=0;window.requestAnimationFrame=f=>{window.__n++;return r(f)}});
 await p.goto('file:///home/user/central-dnd/prototipo/central-prototipo.html?fixo#'+(o.t||'monstros'));await p.waitForTimeout(900);return p};
const K=async(p,s)=>{await p.click(s,{timeout:7000}).catch(()=>t('não clicou '+s,0))};
const partes={
async pc(){const p=await abre(1366,768),E=s=>p.evaluate(s);
 t('14 tipos, cada um com criatura e pupila só dele',await E(`NOMES.length==14&&NOMES.every(t=>BICHOS.some(b=>TIPO_DE(b)==t))&&new Set(NOMES.map(t=>Olho.caminhoPup(t))).size==14`));
 await p.keyboard.type('dra');t('busca fecha os outros',await E(`document.querySelectorAll('.bx .achou').length==1&&document.querySelectorAll('.bx .fecha').length==13`));
 await p.keyboard.press('Enter');t('Enter abre o primeiro',await E(`B.id=='seca'&&/Dragão da Seca/.test(document.querySelector('.bx .olhar h2').textContent)`));
 await p.keyboard.press('ArrowDown');t('seta vai ao próximo',await E(`B.id=='filhote'`));await K(p,'.bx [data-aba=corpo]');t('corpo tem 6 atributos',await E(`document.querySelectorAll('.atr2 li').length==6`));
 const n=await E('MZ.ord.length');await K(p,'.bx [data-luta]');t('entra escondida na luta',await E(`MZ.ord.length==${n}+1&&Object.values(MZ.ex).at(-1).oc==1&&Object.values(MZ.ex).at(-1).b=='filhote'`));
 await p.keyboard.press('Escape');t('Esc volta com a busca',await E(`!B.id&&document.querySelector('#bq').value=='dra'`));await p.fill('#bq','zzz');t('avisa quando não acha',await E(`!document.querySelector('.nada2').hidden`));await p.fill('#bq','');
 await K(p,'.bx [data-t=Gosma]');t('tipo com duas abre a lista',await E(`B.aba=='irm'&&document.querySelectorAll('.irm li').length==2`));await K(p,'.irm [data-b=mae]');t('troca de criatura em 1 clique',await E(`B.id=='mae'&&B.aba=='atq'`));await K(p,'.bx [data-fora]');
 await p.waitForTimeout(2600);const a=await E('__n');await p.waitForTimeout(500);t('parado não gasta quadro',await E('__n')-a<3)},
async novo(){const p=await abre(1366,768),E=s=>p.evaluate(s);
 await K(p,'.bx [data-novo]');await p.fill('#bn','Bicho <b>Mau</b>\nPlanta Grande, ND 5\nCA 15');t('mostra o que falta',await E(`/Falta os PV e um ataque/.test(document.querySelector('.lido').textContent)&&document.querySelector('[data-guarda]').disabled`));
 await p.fill('#bn','Bicho <b>Mau</b>\nPlanta Grande, ND 5\nCA 15, PV 90\nMordida +7, 2d10+4 perfurante\nGrito CD 14 Sabedoria, 4d8 psíquico');t('lê o texto e troca o olho',await E(`Olho.alvo.pel==4&&B.novo.b.ac.length==2&&B.novo.b.ac[1].sv=='Sabedoria'&&B.novo.b.ac[0].d.join()=='2,10,4'`));
 await K(p,'[data-guarda]');t('guarda sem HTML solto',await E(`BICHOS.at(-1).n=='Bicho bMau/b'&&B.id==BICHOS.at(-1).id&&!document.querySelector('.bx h2 b')`));await K(p,'.bx [data-luta]');t('o escrito também luta',await E(`Object.values(MZ.ex).at(-1).pv==90`));
 await p.keyboard.press('Escape');await K(p,'.bx [data-tela=mestre]');await p.waitForTimeout(500);t('volta ao painel com pele limpa',await E(`tela=='mestre'&&Olho.alvo.pelA==0&&Olho.alvo.breu==0`))},
async painel(){const p=await abre(1366,768,{t:'mestre'}),E=s=>p.evaluate(s);
 await K(p,'.me .faixa [data-tela=monstros]');t('painel leva ao livro',await E(`tela=='monstros'&&document.querySelector('#topo [aria-current]').textContent=='Mestre'`));
 await p.evaluate(()=>{MZ.pend=null;MZ.vez='c2';location.hash='mestre'});await p.waitForTimeout(500);await K(p,'.me .miolo [data-mais=""]');t('ficha do painel usa o olho do tipo',await E(`Olho.alvo.pel==2&&Olho.alvo.pelA==1`));
 t('nome visível na ficha do painel',await E(`document.querySelector('.me .olhar h2').getBoundingClientRect().height>30`));t('jogador não vê o tipo antes de revelar',await E(`GENTE.c2.pup=='redonda'`));await K(p,'.me [data-aba=mesa]');await K(p,'.me [data-rev]');t('revelou, o olho muda na mesa',await E(`GENTE.c2.pup=='Morto-vivo'`));await K(p,'.me [data-menos]');await K(p,'.me [data-desfaz]');t('desfazer esconde de novo',await E(`GENTE.c2.pup=='redonda'`));
 await p.evaluate(()=>{location.hash='combate'});await p.waitForTimeout(400);t('combate volta ao roxo',await E(`Olho.alvo.pelA==0`))},
async cel(){const p=await abre(390,844),E=s=>p.evaluate(s);t('sem rolar de lado',await E(`document.documentElement.scrollWidth<=innerWidth`));
 const pq=()=>E(`[...document.querySelectorAll('.bx button,.bx input')].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().height<40).map(e=>e.textContent.slice(0,14)+Math.round(e.getBoundingClientRect().height))`);let q=await pq();t('toque no índice '+q,!q.length);
 await E(`document.querySelector('.bx .indice').scrollTop=400`);await p.waitForTimeout(500);t('olho acompanha a rolagem',await E(`(()=>{const g=Monstros.gente.find(x=>x.t=='Planta').o,r=document.querySelector('[data-t=Planta] .vulto').getBoundingClientRect();return Math.abs(g.cy-r.y-r.height/2)<2})()`));
 await K(p,'.bx [data-t=Planta]');t('abre no toque',await E(`B.id=='figueira'`));await p.waitForTimeout(300);q=await pq();t('toque na ficha '+q,!q.length);await K(p,'.bx [data-fora]');t('volta',await E('!B.id'))},
async resto(){const p=await abre(1280,720,{rm:1}),E=s=>p.evaluate(s);t('reduzir: já aberto',await E(`Monstros.gente.every(g=>g.a==1)`));await K(p,'.bx [data-t=Fera]');t('reduzir: abre',await E(`B.id=='onca'&&Olho.E.breu==0`));
 const s=await abre(1280,720,{semgl:1});t('sem WebGL: olho em SVG',await s.evaluate(`document.querySelectorAll('.bx .vulto svg').length==14`));await K(s,'.bx [data-t=Celestial]');t('sem WebGL: ficha',await s.evaluate(`B.id=='recado'`))}};
const q=(process.argv[2]||'').split(',').filter(x=>partes[x]);await Promise.all((q.length?q:Object.keys(partes)).map(k=>partes[k]()));await b.close();console.log('ok',ok,'ruim',ruim)})()
