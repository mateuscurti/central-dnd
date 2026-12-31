# Protótipo visual da central

Abra `central-prototipo.html` com dois cliques. É um arquivo só, sem internet, sem Firebase e com dados de exemplo.

**Ideia:** a central é um olho só, gravado a buril. Navegar é chegar mais perto dele.

| Tela | Onde você está | O que muda |
|---|---|---|
| Início | pálpebra | os nomes das telas dobram com ela |
| Campanhas | olhos entreabertos | cada campanha é uma íris em anéis, um por sessão jogada |
| Combate | olho aberto | iniciativa e ações são cílios; o olho vira o d20 |
| Magias | branco do olho | cada escola é uma forma de pupila; o efeito aparece dentro |
| Ficha | íris do personagem | cor e pupila próprias de cada um |
| Ficha nova | o olho nascendo | abre um pouco a cada escolha; formas e cores pendem dos cílios |
| Mapa | dentro da pupila | só aparece o que o grupo enxerga |
| Mestre | fundo do olho | cada um da luta é um vaso, e o sangue dentro dele é a vida |
| Livro dos monstros | olhos no escuro | cada tipo de criatura tem pupila, pele e cor próprias |
| Compêndio | olho composto | cada coisa do jogo é uma faceta; abrir uma é entrar na pupila dela |
| Itens mágicos | olho fechado | os itens são as luzes que se vê no escuro; pede senha |
| Painel | exame de vista | cada alerta da ficha é uma veia que desce até o texto |
| Itens | o olho segurando o choro | cada item é uma lágrima; quanto mais raro, mais pesada |

Direções descartadas: círculo arcano (óbvia) e teatro de papel recortado.

## Segunda versão: nível 11

**Combate.** Os cílios de baixo mostram só as fixadas (até 6), em 2 cliques. O resto fica nos grupos. Grupo pequeno troca os cílios; grupo grande, como Magias, abre a pupila e lista por círculo. Digitar qualquer letra já procura. Toque no olho de um aliado para jogar com ele.

**Ficha.** Frente, Magias, Características e Mochila. O botão `Editar ficha` fica dentro da pupila: atributos, perícias, talentos, nome e a subida de nível, com `Desfazer`. PV, CA, CD, salvaguardas e espaços saem de `src/conta.js`, conferidos com `REG.calc` da central.

**Mapa.** `Preparar mapa` é o lado do mestre: troca a imagem, acerta a grade e risca salas, paredes e portas, que fazem a sombra. A imagem não sai do aparelho e some ao recarregar.

**Mestre.** O disco do meio é quem joga, ou quem você tocar: digite o número e escolha Dano, Curar ou Temporário. Magia lançada por jogador chega com `Falhou` e `Passou` ao lado de cada alvo, já com resistência na conta. Na vez da criatura, o disco vira os ataques dela: toque no ataque e em quem ela vai acertar, e a conta sai com o d20, a CA e o dano. Ataque em área abre `Falhou` e `Passou` para cada um. `Ficha` abre o olho da criatura, com Ataques, Condições e Na mesa separados. `Montar encontro` enche o disco conforme a luta pesa. As criaturas são inventadas (`src/bichos.js`). A vida é a mesma da tela de combate, mas o turno do painel ainda não anda junto com o dela.

**Livro dos monstros.** Entra por `Monstros`, no rodapé do painel do mestre. São os 14 tipos de criatura, um olho para cada. Digitar fecha os olhos que não combinam e mostra os nomes embaixo dos que ficaram. A ficha tem Ataques, Corpo e as outras do mesmo tipo. `Pôr na luta` manda a criatura escondida para o painel. `Escrever um monstro` lê o texto linha por linha e troca o olho quando você digita o tipo; some ao recarregar. Na tela dos jogadores, a pupila do tipo só aparece depois que o mestre revela o nome.

**Itens.** Entra por `Itens`, no rodapé do painel do mestre. Só o mestre vê a lista. Tocar numa gota abre o item; tocar no olho de alguém manda, e ele aparece na Mochila da ficha em `Acabou de chegar`. O item continua na lista, com o nome de quem recebeu, então dá para mandar para mais de um. `Escrever um item` escolhe o desenho pelo nome (adaga, anel, bota, sino). No computador, `1`, `2` e `3` mandam para Nara, Brann e Tessa. O que você escrever some ao recarregar.

**Campanhas.** Combate, mapa e painel do mestre moram dentro de cada campanha, com grupo, luta e mapa próprios. Fora dela o topo tem Campanhas, Fichas, Compêndio e, só para o dono, Painel. São duas de exemplo com luta aberta ao mesmo tempo: em `O Poço de Baixo` você é o mestre; em `Sal e Osso` você joga com a Jurema. O código `R4T-9WB` abre uma terceira, ainda sem luta. Dentro da campanha, cada anel da íris é uma sessão, mais grosso quanto mais a mesa anotou: toque para ler. `Caderno` tem as notas e a busca, `Rolagens` as últimas jogadas, `Quem está` o código, as pessoas e a cor. O que você escrever some ao recarregar.

**Ficha nova.** `Nova ficha`, no alto das Fichas, ou `Criar personagem`, na campanha. Nome, classe, espécie, antecedente e nível; depois a pupila (16 formas), a cor (12 prontas ou qualquer uma) e a arte, que aparece dentro da pupila da ficha e abre inteira com um toque. Cor escura demais clareia sozinha, para o texto continuar legível. Atributos, perícias e magias saem prontos, pelo que a classe usa mais, e mudam em `Editar ficha`. Ali também ficam `Mudar o olho` e, nas criadas, `Apagar ficha`. Cada jogador só vê as fichas dele; o mestre vê as da mesa.

**Campanha nova.** `Combate` e `Mapa` ficam no alto da página da campanha, com o estado de cada um. Em mesa vazia o mestre cria um personagem ou chama três jogadores de teste, monta a luta (iniciativa rolada na hora), encerra quando quiser e cava o mapa sala por sala, ou usa uma imagem.

**Compêndio.** Magias, classes, subclasses, espécies, antecedentes, talentos, equipamento e invocações, com as regras de verdade (SRD). Uma faixa de cor para cada parte. Digitar procura em tudo e fecha as facetas que não servem. `Salvar` guarda em `Salvos` até recarregar. Item mágico não aparece nem é citado. A tela de Magias continua, aberta por `Rolar na tela de magias`.

**Itens mágicos.** Toque no olho do início e digite a senha de teste `pestana`. Não há aviso em lugar nenhum do site. Os 24 itens são inventados. Filtros por raridade, tipo, sintonia e evolução. O mestre dá o item a um personagem das campanhas dele, e ele cai na Mochila. A senha de teste fica escrita no código: no site real continua o cofre cifrado que já existe.

**Painel.** Só para o dono do site. Fichas com a pior primeiro, o que está errado, o que está certo e o que mudou; `Marcar como conferida`; `Abrir a ficha` só para ver. `Mudanças` junta tudo por data. `Acessos` diz quem vê o livro dos monstros e liga conteúdo opcional. `Ver o site como jogador` esconde o painel; o início tem a volta. Alertas e mudanças são de exemplo.

**Teclado:** letras abrem a busca de ações no combate, `1` a `6` escolhe a ação, `Enter` lança, `Esc` cancela, `/` procura qualquer regra em qualquer tela, setas andam na lista e no mapa. No mestre: números e `Enter` dão dano, `N` passa o turno, setas trocam de pessoa.

**Mexer:** edite `src/` e rode `python3 prototipo/montar.py`. `?dado=20` força o resultado do dado.

**Créditos:** magias, classes, espécies, antecedentes, talentos, equipamento e invocações do SRD 5.2.1, de Wizards of the Coast LLC (https://www.dndbeyond.com/srd), licença CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/legalcode), traduzidas e adaptadas. Características e talentos são os resumos que a própria central já usa. Fontes Rakkas e Alegreya Sans, licença OFL. Desenhos feitos para o site.
