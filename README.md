# Central de D&D 5.5

Consulta, fichas automáticas e campanhas para a nossa mesa.

- `index.html`: o site inteiro.
- `config.js`: liga o site ao projeto do Firebase.
- `regras-firestore.txt`: regras de segurança do banco de dados.
- `testes/`: testes automáticos, com o emulador do Firebase e dados fictícios. Nunca usam o banco real.
- `guia/`: guia do jogador (`guia-do-jogador.html`), com imagens de um cenário inventado.

## Guia do jogador

O texto fica em `guia/texto.html` e o desenho da página em `guia/modelo.html`. Mudou só o texto: `node guia/monta.js`.

Mudou o visual do site: deixe `npm run emulador` aberto em `testes/`, rode `node guia/prints.js` (uns 5 minutos) e depois `node guia/monta.js`. Olhe os prints em `guia/prints/` antes de publicar.

## Testes

Precisa de Node 22 e Java 21. Na primeira vez, dentro de `testes/`: `npm ci` e `npx playwright install chromium`.

- Rodar tudo: `npm test`.
- Rodar só alguns: deixe `npm run emulador` aberto e, em outro terminal, `npx playwright test -g C4`.
- Testar o site com outras regras (as já publicadas, por exemplo): `REGRAS=/caminho/regras.txt npx playwright test campanha fichas mesa`.

Alguns testes abrem também o site como era em versões anteriores (commits `79bff31` e `d3b7c27`), então a cópia do repositório precisa ter o histórico.

Os testes em "Bug conhecido (falha esperada)" aparecem com ✘ e não reprovam a rodada. Quando o bug for corrigido, o teste reprova com "Expected to fail, but passed": apague a linha `test.fail(...)` dele.

Includes material from the System Reference Document 5.2.1 by Wizards of the Coast LLC, licensed under CC BY 4.0.
