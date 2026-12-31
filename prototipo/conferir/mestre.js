// painel do mestre: cliques, regras, teclado, celular e "reduzir movimento"
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let ok=0,ruim=0;const t=(n,v)=>{v?ok++:(ruim++,console.log('RUIM',n))};
const abre=async(w,h,o={})=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700,reducedMotion:o.rm?'reduce':'no-preference'});const p=await c.newPage();p.on('pageerror',e=>t('erro '+e.message,0));p.on('request',r=>/^(file|data|blob)/.test(r.url())||t('rede '+r.url(),0));if(o.semgl)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k=='webgl2'?null:g.call(this,k,...a)}});await p.addInitScript(()=>{const r=requestAnimationFrame;window.__n=0;window.requestAnimationFrame=f=>{window.__n++;return r(f)}});await p.goto('file:///home/user/central-dnd/prototipo/central-prototipo.html?fixo'+(o.q||'')+'#mestre');await p.waitForTimeout(1300);return p};
const K=async(p,s)=>{await p.click(s,{timeout:5000}).catch(()=>t('não clicou '+s,0))};
const partes={
async pc(){const p=await abre(1440,900),E=s=>p.evaluate(s);
 t('começa na Nara',await E(`Mestre.alvo=='nara'`));
 await K(p,'[data-ap="c2|f"]');t('resistente leva metade',await E(`GENTE.c2.pv==77&&MZ.pend.al.join()=='c1'`));
 await K(p,'[data-ap="c1|p"]');t('passou leva metade',await E(`GENTE.c1.pv==94&&MZ.pend===null`));
 await K(p,'[data-desfaz]');t('desfaz o último',await E(`GENTE.c1.pv==109&&MZ.pend.al.join()=='c1'`));
 await K(p,'[data-ignora]');t('ignora',await E(`MZ.pend===null`));
 await K(p,'.me [data-s=tessa]');await p.keyboard.type('24');await p.keyboard.press('Enter');t('dano pelo teclado',await E(`GENTE.tessa.pv==56`));t('avisa concentração CD 12',await E(`/CD 12/.test(document.querySelector('.faixa .recs').textContent)`));
 await p.keyboard.type('10');await K(p,'[data-gp=c]');t('cura',await E(`GENTE.tessa.pv==66`));
 await p.keyboard.type('8');await K(p,'[data-gp=t]');await p.keyboard.type('10');await p.keyboard.press('Enter');t('temporário absorve',await E(`GENTE.tessa.pv==64&&MZ.temp.tessa==0`));
 await p.keyboard.press('Escape');await E(`document.activeElement.blur()`);await K(p,'[data-prox]');t('próximo é o Brann',await E(`MZ.vez=='brann'&&Mestre.alvo=='brann'`));
 await p.keyboard.press('n');t('condição do Brann acabou no fim do turno',await E(`!MZ.cond.brann.length&&MZ.vez=='c1'&&/Envenenado acabou/.test(MZ.av.join())`));
 await K(p,'[data-mais]');await K(p,'.me [data-c=Surdo]');t('condição em 2 cliques',await E(`MZ.cond.c1.includes('Surdo')`));await K(p,'[data-pz=Surdo]');t('prazo muda',await E(`MZ.prazo.c1.Surdo=='ini'`));
 await K(p,'[data-aba=mesa]');await p.fill('#mpub','Homem do sino');await K(p,'[data-rev]');t('revela nome',await E(`MZ.mau.c1.pub=='Sineiro'`));
 await K(p,'[data-tira]');t('tirar pede confirmação',await E(`MZ.ord.length==6`));await K(p,'[data-menos]');
 for(let i=0;i<4;i++)await K(p,'[data-prox]');t('virou a rodada',await E(`MZ.rod==3&&MZ.vez=='nara'`));await K(p,'[data-ant]');t('volta turno',await E(`MZ.rod==2&&MZ.vez=='x1'`));
 await K(p,'.me [data-s=c1]');await p.keyboard.type('200');await p.keyboard.press('Enter');t('criatura morre e é pulada',await E(`GENTE.c1.pv==0&&!Mestre.vivo('c1')`));
 await K(p,'.me [data-s=nara]');await p.keyboard.type('70');await p.keyboard.press('Enter');t('caiu',await E(`GENTE.nara.pv==0&&!!document.querySelector('.mt')`));await K(p,'[data-mt=f]');t('falha contra a morte',await E(`MZ.morte.nara.f==1`));
 await p.waitForTimeout(900);const n0=await E('__n');await p.waitForTimeout(500);t('parado não gasta quadro',await E('__n')-n0<3)},
async enc(){const p=await abre(1366,768),E=s=>p.evaluate(s);await K(p,'[data-modo=enc]');t('XP 4800 baixa',await E(`Mestre.somaEnc().xp==4800&&Mestre.somaEnc().nome=='Baixa'`));
 await K(p,'[data-mm="mae|1"]');t('9800 alta',await E(`Mestre.somaEnc().xp==9800&&Mestre.somaEnc().nome=='Alta'`));await K(p,'[data-gr=tessa]');t('sem Tessa fica mortal',await E(`Mestre.somaEnc().nome=='Mortal'`));await K(p,'[data-gr=tessa]');
 await p.fill('#mb','carr');t('busca',await E(`[...document.querySelectorAll('.gen .mau b:first-of-type')].map(x=>x.textContent).join().includes('Carranca')&&document.activeElement.id=='mb'`));
 await K(p,'[data-poe]');t('4 entraram escondidas',await E(`MZ.ord.length==10&&Object.values(MZ.ex).filter(x=>x.oc).length==5&&MZ.modo=='mesa'`));t('nomes numerados',await E(`Object.values(MZ.ex).map(x=>x.n+'='+x.pub).join('|')`)=='Lodo Cego=Criatura 3|Sineiro 2=Criatura 4|Cão de Cinza 1=Criatura 5|Cão de Cinza 2=Criatura 6|Mãe do Lodo=Criatura 7');
 await p.waitForTimeout(800);await p.screenshot({path:process.argv[3]||'/tmp/x_cheio.png'});
 const cob=await E(`[...document.querySelectorAll('.gen .qm')].filter(e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.x+90,r.y+20);return !(q&&q.closest('.qm')==e)}).length`);t('nenhum coberto ('+cob+')',cob==0);
 await K(p,'[data-desfaz]');t('desfaz o encontro',await E(`MZ.ord.length==6`));
 await K(p,'[data-prepara]');await p.waitForTimeout(400);t('vai ao mapa',await E(`tela=='mapa'&&P.prep`))},
async cel(){const p=await abre(390,844),E=s=>p.evaluate(s);t('sem rolar de lado',await E(`document.documentElement.scrollWidth<=innerWidth`));await K(p,'.me [data-s=x1]');t('toca na lista',await E(`Mestre.alvo=='x1'`));await K(p,'[data-mais]');await p.waitForTimeout(400);await K(p,'.me [data-c=Cego]');t('condição no celular',await E(`MZ.cond.x1.includes('Cego')`));await K(p,'[data-aba=mesa]');await K(p,'[data-oc]');t('mostra na luta',await E(`!MZ.ex.x1.oc`));await K(p,'[data-menos]');
 await p.fill('#mq2','30');await K(p,'[data-gp=d]');t('dano no celular',await E(`MZ.ex.x1.pv==46`));await K(p,'[data-prox]');t('próximo',await E(`MZ.vez=='brann'`));await K(p,'[data-modo=enc]');await K(p,'[data-mm="cao|1"]');t('soma',await E(`MZ.enc.cao==3`));
 const pq=await E(`[...document.querySelectorAll('.me button,.me input')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<40&&e.getBoundingClientRect().height>0).map(e=>e.textContent.slice(0,14)+Math.round(e.getBoundingClientRect().height))`);t('alvos de toque '+pq,pq.length==0)},
async atk(){const p=await abre(1440,900,{q:'&dado=15'}),E=s=>p.evaluate(s),nerv=()=>E(`document.querySelector('.me .miolo').textContent`);
 await E(`void(MZ.pend=null,MZ.vez='c1',Mestre.pinta())`);t('ataques já no disco',(await nerv()).includes('Badalada'));
 await K(p,'.me [data-at="0"]');const pv=await E('GENTE.brann.pv');await K(p,'.me [data-s=brann]');t('ataque em 2 cliques',await E(`GENTE.brann.pv<${pv}&&MZ.res.tot==23&&MZ.res.ok&&MZ.arma.n==1`));t('dano na faixa do dado',await E(`${pv}-GENTE.brann.pv>=8&&${pv}-GENTE.brann.pv<=29`));
 const na=await E('GENTE.nara.pv');await K(p,'.me [data-s=nara]');t('segundo golpe em outro',await E(`GENTE.nara.pv<${na}&&!MZ.arma`));await K(p,'.me .miolo [data-desfaz]');t('desfaz o golpe',await E(`GENTE.nara.pv==${na}`));
 await E(`void(MZ.arma=null,MZ.res=null,history.replaceState(0,'','?fixo&dado=2#mestre'),Mestre.pinta())`);await K(p,'.me [data-at="0"]');await K(p,'.me [data-vt="-1"]');t('desvantagem',await E(`MZ.arma.vant==-1`));const b2=await E('GENTE.brann.pv');await K(p,'.me [data-s=brann]');t('errou não tira vida',await E(`GENTE.brann.pv==${b2}&&!MZ.res.ok`));await p.keyboard.press('Escape');t('esc larga o ataque',await E(`!MZ.arma&&!MZ.res`));
 await K(p,'.me [data-at="1"]');t('área pede salvaguarda',await E(`MZ.pend.mau&&MZ.pend.al.length==3&&MZ.pend.cd==16&&MZ.gasto.c1[1]==1`));t('recarga trava o botão',await E(`document.querySelector('.me [data-at="1"]')===null||document.querySelector('.me [data-at="1"]').disabled`));
 const te=await E('GENTE.tessa.pv');await K(p,'[data-ap="tessa|f"]');t('falhou: dano e condição',await E(`GENTE.tessa.pv==${te}-MZ.pend.v&&MZ.cond.tessa.includes('Surdo')`));await K(p,'[data-ap="nara|x"]');t('não pegou: nada',await E(`GENTE.nara.pv==${na}&&MZ.pend.al.join()=='brann'`));await K(p,'[data-ap="brann|p"]');t('área resolvida',await E(`!MZ.pend&&!MZ.res`));
 await K(p,'.me .miolo [data-mais=""]');t('ficha em Ataques',await E(`document.querySelector('.olhar .gp2 button:nth-of-type(1)')!=null&&!document.querySelector('.olhar').hidden`));await p.keyboard.press('ArrowDown');t('seta troca de ficha',await E(`Mestre.alvo=='c2'&&/Afogado/.test(document.querySelector('.olhar h2').textContent)`));await K(p,'.olhar [data-at="0"]');t('ataca pela ficha',await E(`!MZ.mais&&MZ.arma.k=='c2'`));await p.keyboard.press('Escape');
 await p.evaluate(()=>{location.hash='combate'});await p.waitForTimeout(500);t('pele volta ao roxo fora do mestre',await E(`tela=='combate'`))},
async resto(){const p=await abre(1280,800,{rm:1}),E=s=>p.evaluate(s);await K(p,'[data-todos]');await p.waitForTimeout(120);t('reduzir: vaso já no nível',await E(`Math.abs(Mestre.nv.c1-78/140)<.001&&!Mestre.pul.length`));
 const s=await abre(1280,800,{semgl:1});t('sem WebGL desenha',await s.evaluate(`document.querySelectorAll('.gen li').length==6`));await K(s,'[data-prox]')}};
const quais=(process.argv[2]||'').split(',').filter(x=>partes[x]);await Promise.all((quais.length?quais:Object.keys(partes)).map(k=>partes[k]()));await b.close();console.log('ok',ok,'ruim',ruim)})()
