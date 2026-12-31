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
  [{ id: 'eq-couro', on: 1 }, { id: 'eq-espada-curta' }, { id: 'eq-arco-curto' }]);

// A ficha que a Marina cria pela tela no guia do jogador, já pronta para o guia do mestre
const NARA = () => ficha('f-nara', { nome: 'Nara Brisalume', classe: 'Clérigo', especie: 'Anão', antecedente: 'Eremita', 'e-ant': 'SAB2CON1', at0: '14', at1: '8', at2: '13', at3: '10', at4: '15', at5: '12', 'e-idi': 'draconico,elfico', 'e-cls-per': 'intuicao,persuasao', 'e-ordem': 'protetor', pv: '11', mpo: '23', iris: 'ambar', pup: 'invocacao' },
  [{ id: 'eq-cota-de-malha-parcial', on: 1 }, { id: 'eq-escudo', on: 1 }, { id: 'eq-maca' }, { id: 'eq-simbolo-sagrado' }, { id: 'eq-kit-de-sacerdote' }],
  [['luz', 'Luz'], ['orientacao', 'Orientação'], ['taumaturgia', 'Taumaturgia'], ['bencao', 'Bênção'], ['curar-ferimentos', 'Curar Ferimentos'], ['escudo-da-fe', 'Escudo da Fé'], ['raio-guia', 'Raio Guia']].map(([id, n], i) => ({ id, n, k: 'nm' + i })));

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
// Guia do mestre: a Helena já criou a campanha pela tela; aqui entram os três jogadores, cada um com a sua ficha
async function grupo(camp, helena) {
  const c = 'campanhas/' + camp, doc = await A.admin.le(c), g = await Promise.all(['Rafael', 'Diego', 'Marina'].map(conta));
  await A.admin.poe(c, { ...doc, mem: Object.fromEntries([helena, ...g].map(x => [x.uid, true])), ent: Object.fromEntries(g.map(x => [x.uid, COD])), nomes: Object.fromEntries([helena, ...g].map(x => [x.uid, x.nome])) });
  for (const [i, f] of [TOBIAS(), KESTRA(), NARA()].entries()) await A.admin.poe(`${c}/fichas/${f.id}`, { ...f, dono: g[i].uid, camp, cv: '3:inicio', cva: '' });
  return g;
}
// Criaturas inventadas, no formato que o site lê em Monstros > Adicionar monstros
const SALTEADOR = `Nome: Salteador da Ponte
Tipo: Humanoide Médio
CA: 12
Iniciativa: +2
PV: 16 (3d8 + 3)
Deslocamento: 9 m
FOR 13 | DES 15 | CON 12 | INT 10 | SAB 10 | CAR 11
Perícias: Furtividade +4
Sentidos: Percepção Passiva 10
Idiomas: Comum
ND: 1/4
TRAÇOS
- Conhece a Ponte: tem Vantagem em testes de Furtividade perto da água.
AÇÕES
- Ataque Múltiplo: o salteador faz dois ataques, de Facão ou Funda.
- Facão: Ataque Corpo a Corpo: +4, alcance 1,5 m. Acerto: 5 (1d6 + 2) de dano Cortante.
- Funda: Ataque à Distância: +4, alcance 9/36 m. Acerto: 4 (1d4 + 2) de dano Contundente.`;
const CAO = `Nome: Cão de Fuligem
Tipo: Monstruosidade Média
CA: 11
Iniciativa: +1
PV: 11 (2d8 + 2)
Deslocamento: 12 m
FOR 13 | DES 13 | CON 12 | INT 3 | SAB 12 | CAR 6
Resistências: Ígneo
Sentidos: Visão no Escuro 18 m, Percepção Passiva 13
Idiomas: nenhum
ND: 1/2
AÇÕES
- Mordida: Ataque Corpo a Corpo: +3, alcance 1,5 m. Acerto: 4 (1d6 + 1) de dano Perfurante.
- Bafo de Cinza (Recarga 5–6): Salvaguarda de Constituição CD 11, cada criatura em um Cone de 4,5 m. Falha: 7 (2d6) de dano Ígneo e fica Cego até o fim do próximo turno. Sucesso: metade do dano.`;

// A luta: criaturas inventadas, sem nada dos livros
const luta = (helena, fid) => A.admin.poe(`data/users/${helena.uid}/lists/mestre/${CAMP}`, { itens: [], cb: { rod: 1, vez: 'jf-kestra', log: [], ord: [
  { k: 'jf-kestra', t: 'j', fid: 'f-kestra', ini: '18', cond: [] },
  { k: 'j' + fid, t: 'j', fid, ini: '15', cond: [] },
  { k: 'm1', t: 'm', n: 'Salteador da Ponte', pub: 'Salteador da Ponte', pv: 16, pvm: 16, ca: '12', ini: '12', cond: [] },
  { k: 'jf-tobias', t: 'j', fid: 'f-tobias', ini: '9', cond: [] },
  { k: 'm2', t: 'm', n: 'Cão de Fuligem', pub: 'Cão de Fuligem', pv: 11, pvm: 11, ca: '11', ini: '6', cond: [] }] } });

module.exports = { ...A, limpa, conta, mesa, grupo, luta, SALTEADOR, CAO, CAMP, COD, CAMP_NOME, SENHA };
