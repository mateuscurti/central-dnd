/* A ficha da criatura do jeito que o site guarda (texto do livro) virando coisa de tocar:
   bônus, dado, tipo, salvaguarda, recarga. Só lê; quem rola e tira vida é o site. */
import{C}from'./base.js';
const LET='A-Za-zÀ-ÿ',NUM={um:1,uma:1,dois:2,duas:2,'três':3,quatro:4,cinco:5};
export const fichaCr=x=>{if(!x)return null;if(x.k)return x.k;const i=String(x.id||'');if(i.startsWith('f:')&&C.FIXA[i.slice(2)])return C.fixaK(C.FIXA[i.slice(2)]);return null};
export function lerAcao([n,t],mult=''){const T=String(t||''),N=String(n||''),a={n:N.replace(/\s*\([^)]*\)\s*$/,'').trim()||N,t:T};
 a.rc=+(/Recarga (\d)/i.exec(N)||[])[1]||0;a.dia=+(/(\d+)\s*\/\s*dia/i.exec(N)||[])[1]||0;
 a.at=+(/ataque[^.]{0,90}?\+(\d+)/i.exec(T)||[])[1]||0;const s=new RegExp(`Salvaguarda de (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)[^.]{0,14}CD (\\d+)`,'i').exec(T)||new RegExp(`CD (\\d+)[^.]{0,40}(Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)`).exec(T);
 if(s){a.sv=isNaN(s[1])?s[1]:s[2];a.cd=+(isNaN(s[1])?s[2]:s[1])}
 a.d=[...T.matchAll(new RegExp(`(\\d+d\\d+(?:\\s*[+−–-]\\s*\\d+)?)\\)?\\s*(?:de dano )?(?:de )?([A-ZÁÉÍ][${LET}]+)?`,'g'))].filter(m=>m[2]||/dano/i.test(T)).slice(0,3).map(m=>({d:m[1].replace(/[–-]/g,'−').replace(/\s*([+−])\s*/,' $1 '),tp:m[2]||''}));
 if(a.at&&a.cd)a.d=a.d.slice(0,2);a.meia=/metade/i.test(T)?1:0;a.cond=C.COND.filter(c=>c!='Concentração'&&new RegExp(`(^|[^${LET}])${c}([^${LET}]|$)`).test(T)).slice(0,1)[0]||'';
 a.alc=(/(?:alcance|distância)\s+(\d[\d,/]*\s*m)/i.exec(T)||/((?:Cone|Linha|Esfera|Cubo|Cilindro|Emanação) de [\d,]+ m)/i.exec(T)||[])[1]||'';
 a.v=1;if(a.at&&mult){const p=C.norm(mult),nm=C.norm(a.n),m=new RegExp(`(um|uma|dois|duas|tres|quatro|cinco) (?:ataques? )?(?:de |com )?(?:o |a |sua |seu )?${nm.replace(/[^a-z0-9 ]/g,'.')}`).exec(p),g=/(dois|duas|tres|quatro|cinco) ataques/.exec(p),q=(m||g||[])[1];a.v=NUM[q]||(q=='tres'?3:1)}
 a.usa=!!(a.at||a.cd);return a}
export function acoes(k){if(!k)return[];const m=(k.ac||[]).find(x=>/ataques? múltiplos?/i.test(x[0])),l=(s,g)=>(k[s]||[]).map(x=>({...lerAcao(x,m?m[1]:''),g}));return[...l('ac',''),...l('ab','bônus'),...l('le','lendária'),...l('re','reação')].map((a,i)=>({...a,i}))}
