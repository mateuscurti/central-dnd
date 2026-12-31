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
Situação: as etapas 1 a 7 estão feitas em `novo/`, sem publicar. Falta a 8 (virar o padrão), que depende do sim dele.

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
Conferido em 31/12/2026, passando por abas, janelas, formulários e botões do `index.html`. Cada item entra na etapa da sua tela, com desenho próprio. Nenhuma etapa fecha com item faltando.

**Telas inteiras sem desenho**
- **Entrar:** entrar, criar conta, trocar nome e senha, consultar sem conta, e as fichas que ficaram guardadas só no navegador. (etapa 1)
- **Criatura de magia:** a ficha do que a magia invoca (familiar, montaria, morto-vivo e outras), que muda com o círculo. (etapa 2, e de novo no combate)
- **Subir vários níveis:** escolher o nível final e resolver tudo do caminho. O motor já lista o que falta (`R.falta`); o passo a passo de hoje é que vai de um em um. (etapa 3)

**Por tela**
- **Compêndio:** as 447 magias, 70 subclasses, 145 talentos e 190 equipamentos de todos os livros; todos os filtros; salvos; maestrias e propriedades de arma.
- **Ficha, vida:** Descanso Curto e Longo, Dados de Vida, vida máxima que muda com motivo, exaustão, contra a morte, sangrando.
- **Ficha, jogar:** Inspiração Heroica, rolador livre com últimas jogadas, efeitos ativos que somam na conta, ações comuns, lembretes, vantagem marcada sozinha, "ver a conta" de cada número.
- **Ficha, montar:** as três formas de gerar atributo, "Falta escolher", avanços por nível, XP, equipamento inicial, ataque, item e magia à mão, avisos em "Confira", moedas, peso, idiomas e ferramentas.
- **Ficha, guardar:** história, aparência, alinhamento, cartão com moldura, PDF, texto, código, excluir.
- **Campanha:** capa e cor, post-its, limpar rolagens, passar o mestre, mais de uma ficha por pessoa, transformar criatura em ficha.
- **Combate:** iniciativas que faltam, voltar turno, fila de dano para o mestre aprovar, prazos, exaustão no d20, avisos de concentração e de morte.
- **Mapa:** vários mapas, mostrar ou esconder da mesa, token escondido, régua, sinal, tela cheia, tamanho do token, dado só do mestre.
- **Painel:** histórico completo, recursos gastos por jogador, abrir ficha só para ver.
- **Em toda tela:** desfazer, "Salvando", sem internet, "O site foi atualizado".

## Regras
As contas são as do site: classes, espécies, talentos, magias e efeitos continuam no mesmo motor, sem reescrever. O que **nem o site de hoje tem**:
- **Multiclasse:** só o texto de consulta. A ficha aceita uma classe.
- **O que cada condição faz:** o site marca Caído, Contido e as outras, mas não explica.

- **Trava de leitura (I4 nos testes):** as regras do Firebase deixam um jogador da campanha ler o mapa que o mestre ainda não mostrou e a ficha inteira de um colega. A tela não mostra; só quem fuçar no navegador vê. Fechar isso muda `regras-firestore.txt`, que o Mateus publica no Firebase. Antes da etapa 6, porque a sombra depende do mesmo cuidado.

Nenhum dos três é visual. Condições é texto curto e cabe na etapa 5. Multiclasse mexe em todas as contas: só com pedido do Mateus, e depois da troca.

## Como cada etapa é conferida
Ponto de partida em 31/12/2026: 98 testes do site de hoje no emulador, 97 passaram. O outro (C6, tirar ficha sem internet e recarregar) estourou o tempo com 3 testes ao mesmo tempo e passou 3 de 3 sozinho.

1. Os testes de hoje passam sem mudar nenhum, com a chave desligada.
2. Testes novos com a chave ligada, no emulador do Firebase: gravar, recarregar, dois aparelhos ao mesmo tempo, sem internet.
3. Mesma ficha nos dois visuais: PV, CA, CD, perícias, espaços e ataques iguais, nas 12 classes, do nível 1 ao 20.
4. 1440 e 390 px, teclado, "reduzir movimento", console limpo.
5. O Mateus usa no PC e no celular dele antes de ir ao ar. Publicar é sempre com o sim dele.
6. A pasta `prototipo/` não vai junto para o ar: só os prints somam 47 MB.
