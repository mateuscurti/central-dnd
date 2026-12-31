// O emulador só aceita regras de dentro da própria pasta; aqui vai o mesmo arquivo que o site usa.
// REGRAS=arquivo testa o site com outras regras, como as que ainda estão publicadas.
// BANCO=demo-outro usa um banco à parte: dá para testar as regras antigas e as novas ao mesmo tempo.
const fs = require('fs'), path = require('path');
const poe = async (banco, content) => {
  const r = await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${banco}:securityRules`, {
    method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content }] } }),
  });
  if (!r.ok) throw new Error('O emulador recusou regras-firestore.txt: ' + await r.text());
};
module.exports = () => poe(process.env.BANCO || 'demo-central', fs.readFileSync(process.env.REGRAS || path.join(__dirname, '..', 'regras-firestore.txt'), 'utf8'));
module.exports.poe = poe;
