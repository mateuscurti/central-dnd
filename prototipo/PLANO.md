# Plano: levar o visual para o site real

Aprovado pelo Mateus em 31/12/2026: "pelos protótipos está tudo perfeito, vamos seguir com os próximos passos".

## Como trocar sem quebrar
- **Chave por aparelho.** O site ganha um "Visual novo", desligado para todo mundo. O Mateus liga no dele, testa com as fichas de verdade e desliga se algo falhar. Quem não ligou continua no site de hoje.
- **Mesmos dados, desenho novo.** As telas novas usam as funções que já existem no `index.html` (`salva`, `REG.calc`, `mz`, `poeDoc`, `rola`). Nenhuma conta e nenhum salvamento são reescritos. As contas do protótipo (`conta.js`, `dados.js`, `regras.js`, `magias.js`) não vão.
- **Uma tela por vez.** Tela que ainda não passou abre no visual de hoje, mesmo com a chave ligada.
- **Arquivos à parte.** O visual novo fica em `novo/` e só carrega com a chave ligada. No `index.html` entram a chave, a carga e um desvio em `draw()`.
- **Voltar atrás** é desligar a chave. Nada no banco muda de formato.

## O que o banco precisa
Nada nas regras do Firebase para as etapas abaixo:
- **Forma e cor do olho:** campos novos em `f.v`, que já é livre. Quem estiver com o site antigo aberto não apaga o que não conhece (conferir com o teste de versão antiga).
- **Arte:** já existe, é o retrato (`f.v.img`). As fichas de hoje entram na pupila com a imagem que já têm. O retrato de hoje é 300x400; imagem nova passa a 480x640 dentro do mesmo limite de 90 mil letras.
- **Paredes, portas e salas:** campos novos em `campanhas/{c}/mapas/{m}`, que só o mestre grava.
- **Turno junto:** o combate já é ao vivo (`combates/{c}`). O que faltava no protótipo se resolve ao ligar os dados.
- **Reação:** quando a criatura acerta, o mestre publica o ataque no combate e o jogador responde pelas rolagens dele. Conferir se cabe sem regra nova; se não couber, falar com o Mateus antes.

**Limite da sombra:** a imagem do mapa vai inteira para o aparelho do jogador, como hoje. A sombra esconde na tela, mas não segura quem souber fuçar no navegador. Criatura secreta continua protegida em `tokoc`, que só o mestre lê.

## Etapas
| # | Etapa | O que entra | Risco |
|---|---|---|---|
| 1 | Porta de entrada | chave, olho, topo, início, entrar na conta | baixo |
| 2 | Consulta | compêndio completo com todos os filtros de hoje, busca `/`, itens mágicos com a senha de hoje | baixo, só leitura |
| 3 | Fichas | frente, magias, características, mochila, editar, criar, olho e arte, pular níveis | **alto**: mexe nas fichas |
| 4 | Campanhas | lista, código, caderno, rolagens, gente, capa | médio |
| 5 | Combate | jogador e painel do mestre juntos, fila de dano, condições, reação | **alto**: ao vivo |
| 6 | Mapa | imagem, grade, tokens, sinal e, novo, a sombra | médio |
| 7 | Do mestre e do dono | monstros, itens, painel | médio |
| 8 | Virar o padrão | visual novo para todos; o antigo fica à mão por umas semanas e só depois sai | só com o sim do Mateus |

## O que o site faz hoje e o protótipo não desenhou
Cada item entra na etapa da sua tela. Nenhuma etapa fecha com item faltando.
- **Ficha:** Descanso Curto e Longo, Inspiração Heroica, rolador livre com últimas jogadas, efeitos ativos, "Falta escolher", ataque e magia à mão, lembretes, PDF, copiar como texto e por código, cartão com moldura, avisos em "Confira", XP, equipamento inicial.
- **Pular níveis:** escolher o nível final e resolver só o que falta. O motor já sabe listar isso (`R.falta`); o passo a passo de subir é que hoje vai de um em um.
- **Campanha:** capa e cor, post-its, limpar rolagens, transformar criatura em ficha, passar o mestre, mais de uma ficha por pessoa.
- **Combate:** prazos das condições, iniciativas que faltam, texto pronto para copiar, encontros montados.
- **Mapa:** vários mapas por campanha, mostrar para a mesa, esconder token, sinal, tela cheia, seguir a vez.
- **Compêndio:** todos os livros da mesa, as 396 magias, com os filtros de hoje (classe, círculo, escola, livro, dano, salvaguarda, concentração e ritual); salvos na conta de hoje (`central-salvos`).

## Como cada etapa é conferida
1. Os testes de hoje passam sem mudar nenhum, com a chave desligada.
2. Testes novos com a chave ligada, no emulador do Firebase: gravar, recarregar, dois aparelhos ao mesmo tempo, sem internet.
3. Mesma ficha nos dois visuais: PV, CA, CD, perícias, espaços e ataques iguais, nas 12 classes, do nível 1 ao 20.
4. 1440 e 390 px, teclado, "reduzir movimento", console limpo.
5. O Mateus usa no PC e no celular dele antes de ir ao ar. Publicar é sempre com o sim dele.
6. A pasta `prototipo/` não vai junto para o ar: só os prints somam 47 MB.
