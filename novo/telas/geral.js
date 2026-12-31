/* Tela sem composição própria: o conteúdo de sempre com a pele nova, e o olho espiando do alto. */
import{Olho,largo,RUBRO,PELE0}from'../base.js';
export const geral={
 html:l=>`<div class="ve geral">${l()}</div>`,
 cena(w,h){const L=largo(),s=L?Math.min(w*.2,h*.34):w*.4;Olho.pele(0);Olho.materia(0);Olho.cores({...PELE0,...RUBRO});Olho.pupila('fenda');Olho.camera({cx:L?w*.86:w*.72,cy:L?h*.3:112,s,tilt:.05,w:2.02,r:.6});Olho.vai({hu:.5,hl:.46,calmo:.4,brilho:1,vinco:.42,ps:1,sangue:0,gx:-.1,gy:-.05})}
};
