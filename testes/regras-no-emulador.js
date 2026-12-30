// O emulador só aceita regras de dentro da própria pasta; aqui vai o mesmo arquivo que o site usa.
// REGRAS=arquivo testa o site com outras regras, como as que ainda estão publicadas.
const fs = require('fs'), path = require('path');
module.exports = async () => {
  const content = fs.readFileSync(process.env.REGRAS || path.join(__dirname, '..', 'regras-firestore.txt'), 'utf8');
  const r = await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-central:securityRules', {
    method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content }] } }),
  });
  if (!r.ok) throw new Error('O emulador recusou regras-firestore.txt: ' + await r.text());
};
