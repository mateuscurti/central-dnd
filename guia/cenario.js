// O cenário do guia: nomes, fichas, campanha, mapa e luta inventados. Só fala com o emulador (projeto demo-central), nunca com o banco real.
const path = require('path');
const A = require('../testes/apoio');
const PROJETO = 'demo-central', SENHA = 'senha-de-teste';
const CAMP = 'c-lanternas', COD = 'FAROL7', CAMP_NOME = 'As Lanternas de Umbraval';

async function limpa() {
  const dono = { headers: { Authorization: 'Bearer owner' }, method: 'DELETE' };
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJETO}/accounts`, dono);
  await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJETO}/databases/(default)/documents`, dono);
  await require('../testes/regras-no-emulador')();
}
// conta com o nome puro ("Rafael"); o ajudante dos testes põe um número no fim, que ficaria feio no print
async function conta(nome) {
  const r = await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PROJETO}/accounts`, {
    method: 'POST', headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' },
    body: JSON.stringify({ email: nome.toLowerCase() + '@central-dnd.firebaseapp.com', password: SENHA, displayName: nome }),
  });
  if (!r.ok) throw new Error('conta: ' + await r.text());
  const c = { nome, uid: (await r.json()).localId };
  await A.admin.poe('jogadores/' + c.uid, { nome });
  return c;
}
const ficha = (id, v, eq, mag = [], extra = {}) => ({ id, at: Date.now(), atk: [], mag, eq: eq.map((e, i) => ({ q: '1', k: id + i, ...e })), v: { nivel: '1', met: 'padrao', eqini: true, ...v }, ...extra });

const TOBIAS = () => ficha('f-tobias', { nome: 'Tobias Ferrolho', classe: 'Guerreiro', especie: 'Humano', antecedente: 'Soldado', 'e-ant': 'FOR2CON1', at0: '15', at1: '13', at2: '14', at3: '8', at4: '12', at5: '10', pv: '9', mpo: '18', iris: 'mare', pup: 'sextavada' },
  [{ id: 'eq-cota-de-malha', on: 1 }, { id: 'eq-espada-longa' }, { id: 'eq-escudo', on: 1 }]);
const KESTRA = () => ficha('f-kestra', { nome: 'Kestra Nun', classe: 'Ladino', especie: 'Elfo', antecedente: 'Criminoso', 'e-ant': 'DES2CON1', at0: '8', at1: '15', at2: '13', at3: '14', at4: '10', at5: '12', pv: '7', mpo: '22', iris: 'orquidea', pup: 'fenda' },
  [{ id: 'eq-armadura-de-couro', on: 1 }, { id: 'eq-espada-curta' }, { id: 'eq-arco-curto' }]);

// Helena é a mestre; Rafael e Diego já estão na mesa. A Marina, que o guia acompanha, cria a conta e a ficha pela tela.
async function mesa() {
  const [helena, rafael, diego] = await Promise.all(['Helena', 'Rafael', 'Diego'].map(conta)), c = 'campanhas/' + CAMP;
  await A.admin.poe(c, { nome: CAMP_NOME, mestre: helena.uid, dono: helena.uid, at: Date.now(), cod: COD, cor: '',
    mem: Object.fromEntries([helena, rafael, diego].map(g => [g.uid, true])), ent: { [rafael.uid]: COD, [diego.uid]: COD },
    nomes: { [helena.uid]: 'Helena', [rafael.uid]: 'Rafael', [diego.uid]: 'Diego' } });
  await A.admin.poe('codigos/' + COD, { camp: CAMP });
  for (const [j, f] of [[rafael, TOBIAS()], [diego, KESTRA()]]) await A.admin.poe(`${c}/fichas/${f.id}`, { ...f, dono: j.uid, camp: CAMP, cv: '3:inicio', cva: '' });
  return { helena, rafael, diego };
}
// A luta: criaturas inventadas, sem nada dos livros
const luta = (helena, fid) => A.admin.poe(`data/users/${helena.uid}/lists/mestre/${CAMP}`, { itens: [], cb: { rod: 1, vez: 'jf-kestra', log: [], ord: [
  { k: 'jf-kestra', t: 'j', fid: 'f-kestra', ini: '18', cond: [] },
  { k: 'j' + fid, t: 'j', fid, ini: '15', cond: [] },
  { k: 'm1', t: 'm', n: 'Salteador da Ponte', pub: 'Salteador da Ponte', pv: 16, pvm: 16, ca: '12', ini: '12', cond: [] },
  { k: 'jf-tobias', t: 'j', fid: 'f-tobias', ini: '9', cond: [] },
  { k: 'm2', t: 'm', n: 'Cão de Fuligem', pub: 'Cão de Fuligem', pv: 11, pvm: 11, ca: '11', ini: '6', cond: [] }] } });

module.exports = { ...A, limpa, conta, mesa, luta, CAMP, COD, CAMP_NOME, SENHA };
