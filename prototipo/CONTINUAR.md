# Para continuar em outra conversa

Leia este arquivo e o `LEIA-ME.md`. Todo o trabalho está na branch `claude/relaxed-bardeen-aka9uh`, na pasta `prototipo/`.

## Combinado com o Mateus
- Só protótipo, só em `prototipo/`, com dados inventados. Não mexer no `index.html`, nos testes nem nas regras da central. Sem Firebase, sem merge, sem publicar.
- Nada de monstros, itens secretos ou spoilers da campanha: tudo que aparecer é inventado.
- PC primeiro, celular funcionando bem. Agir no combate em até 2 cliques. Nenhuma animação faz esperar.
- Textos curtos, em português do Brasil, como um mestre falaria. Texto claro sobre fundo liso: ele achou a primeira versão do combate um pouco apagada e bagunçada. Também se perde quando a tela é muito texto do mesmo tamanho: precisa de hierarquia forte e uma coisa por vez.
- Não perguntar sobre gosto: decidir e mostrar. Não pode ter cara de IA nem clichê de fantasia (pergaminho, dourado, moldura medieval).
- Skills: `/impeccable` manda no visual, `/design-motion-principles` nas animações.

## Aprovado
Início, combate, magias, ficha e mapa, com o grupo no nível 11. O painel do mestre ele gostou, mas pediu ficha de criatura mais clara, ataques do mestre e cílios dentro do olho. Os três foram feitos. Depois ele pediu uma pupila para cada tipo de criatura, como nas escolas de magia: virou o livro dos monstros. Depois vieram os itens e as campanhas, que esperam a opinião dele. **Decisão dele: combate e mapa são de cada campanha, nunca do menu inicial, e pode haver várias campanhas com luta aberta ao mesmo tempo.** Último ajuste: ao trocar de grupo no combate, a pálpebra aperta, engole os cílios velhos e solta os novos em onda.

## Site real
Ele aprovou o protótipo inteiro. O plano está em `PLANO.md`: chave por aparelho, uma tela por vez, mesmos dados. Só começar a mexer no `index.html` depois do sim dele à etapa 1, e publicar sempre com o sim dele.

## Não perder na versão real
- Pular níveis de uma vez (ele citou do 1 ao 11). No protótipo a ficha criada só sobe de um em um. Na central de hoje, o campo Nível da ficha já vai de 1 a 20 direto, e o passo a passo de subir é de um em um. Na versão real: escolher o nível final e resolver as escolhas do caminho numa vez só.
- Tudo que a central de hoje já faz e o protótipo simplificou (magias completas, filtros, trocar classe e espécie, bônus de item na conta, capa da campanha, mais de um personagem por mesa, passar o mestre).
- O que só faz sentido com cada um no seu aparelho: turno do mestre junto com a tela dos jogadores e a pergunta de reação.

## O visual novo no site real (pasta `novo/`)
Feito, só nesta branch. Não teve merge nem publicação: ele pediu para esperar, porque há bugs de gravação para corrigir antes.
- **Desligado por padrão.** Liga por aparelho no botão do rodapé ou com `?visual=novo`; `?visual=velho` desliga. Virar o padrão de todos só com o sim dele.
- **Só desenho.** `index.html` ganhou linhas (o botão, dois links de CSS e a ponte `window.CENTRAL`), nenhuma linha antiga foi reescrita. Salvar, sincronizar, somar e desfazer são as funções de sempre, chamadas pelos mesmos `data-m`, `data-mx`, `data-form` e ids.
- **Campos novos no banco**, gravados pelas funções que já existiam: `v.pup` e `v.iris` na ficha; sombra, paredes e portas (`som`, `par`, `por`) no documento do mapa.
- Cada tela é um arquivo em `novo/telas/`. `novo.js` escolhe a tela; se uma falhar, entra a `geral.js`, que mostra a de sempre com a roupa nova.
- Usou um nome novo de `C.` (a ponte)? Rode `python3 novo/ponte.py`.
- Testes: `testes/visual.spec.js`, com o visual ligado. Os outros rodam com ele desligado.
- PDF, texto, código da ficha e a etiqueta 5E continuam; ele pediu atenção a esse tipo de detalhe.

Visto e não mexido (é do site de hoje): com o cursor num campo da ficha, as mudanças que chegam de outro aparelho só aparecem na tela quando o cursor sai. Depois de aplicar dano, o cursor volta para o campo sozinho, então o jogador pode ficar vendo PV velho. O banco está certo.

## Próximo passo
Por último ele pediu, e foi feito: criar combate e mapa em campanha nova, criar ficha escolhendo forma e cor da pupila e pondo a arte do personagem, cada jogador só ver as próprias fichas, e combate e mapa visíveis dentro da página da campanha. Espera a opinião dele.

Ele lembrou de três telas que faltavam: compêndio, itens mágicos com senha (toque no olho do início) e painel do dono. As três foram feitas e esperam a opinião dele. Não abrir o `cofre.json` nem copiar a senha ou o código de usuário de verdade: itens, senha (`pestana`) e alertas do protótipo são inventados. Falta a opinião dele e, só quando ele pedir, levar para o site real, uma tela por vez. Ficou de fora das campanhas: capa com imagem, entrar com mais de um personagem e passar o mestre para outra pessoa.

Itens e monstros são do mestre: entram por links na tela Mestre, para não encher o topo.

Antes de desenhar cada uma, ler no `index.html` só o trecho que mostra o que ela faz hoje, para não perder função. Conferir em 1440 e 390 px.

## Como o código está dividido (`src/`)
- `olho.js`: o olho em WebGL2. `Olho.camera`, `Olho.vai` (pálpebra, olhar, brilho), `Olho.pupila`, `Olho.materia`, `Olho.borda` (ponto na pálpebra), `Olho.rola` (d20), `Olho.pele` (pele do tipo, função `manto` no `olho.glsl`), `Olho.plateia` (vários olhos de uma vez, no escuro).
- `dados.js`, `livro.js`, `magias.js`: personagens e textos. `conta.js`: a conta da ficha.
- `app.js`: combate. `telas.js`: início, magias, ficha e mapa. `mestre.js`: painel do mestre (`MZ` é o estado). `tipos.js`: os 14 tipos (cor, pálpebra, pele). `bichos.js`: criaturas inventadas. `monstros.js`: livro dos monstros (`B` é o estado). `gravuras.js`: desenho dos itens e da gota. `itens.js`: itens do mestre (`I` é o estado). `masmorra.js`: desenho do mapa, paredes e visão. `nasce.js`: ficha nova, olho e arte (`O` é o estado; `fazFicha` monta a ficha). `mesas.js`: as campanhas; `meu`, `mexe` e `QUEM` dizem quem vê e joga com quem; `abreMesa(id)` guarda luta, painel e mapa da que estava aberta e põe os da outra em `C`, `MZ`, `P` e `Masmorra`. `campanhas.js`: lista, campanha (`K` é o estado) e aviso de mesa vazia. Os anéis são `Olho.aneis`. `regras.js`: regras do SRD tiradas do `index.html`. `compendio.js`: olho composto em Canvas 2D (`Facetas`; `CO` é o estado) e a lista `TUDO`, que a busca geral usa. `cofre.js`: senha e itens mágicos (`KO`). `exame.js`: painel do dono (`X`, `EXAME`, `DONO`). `casca.js`: topo, busca e troca de tela.
- `python3 prototipo/montar.py` junta tudo em `central-prototipo.html`.

## Conferir (`conferir/`)
- `node combate-ficha.js c` e `node combate-ficha.js f`: cliques do combate e da ficha.
- `node mestre.js`: painel do mestre, no PC e no celular.
- `node livro-dos-monstros.js pc,novo` e depois `cel,resto,painel`: livro dos monstros.
- `node itens.js pc,novo`, `node itens.js medidas` e `node itens.js cel,resto`: itens.
- `node campanhas.js lista,cad`, `mesa,gente`, `medidas` e `cel,resto`: campanhas, e uma mesa não mexe na outra.
- `node compendio-cofre-painel.js comp`, `cofre`, `painel` e `cel medidas`: as três telas novas.
- `node mesa-nova.js ficha`, `mesa`, `mapa`, `dono`, `classes`, `medidas` e `cel`: ficha nova, olho, arte e campanha do zero até a luta e o mapa.
- `node nitidez.js a` e `node nitidez.js b`: o olho não perde nitidez com mouse ou clique, e o redesenho em pedaços não deixa emenda. Ele pediu isso: nunca baixar a resolução para ganhar velocidade.
- `node troca-de-grupo.js`: a animação dos cílios não trava clique e respeita "reduzir movimento".
- `node prints.js lista.json`: tira vários prints de uma vez. O formato está na primeira linha do arquivo.
- Rodar no máximo 4 navegadores ao mesmo tempo: sem placa de vídeo, mais que isso dá falha falsa.
- `?fixo` desliga o movimento de fundo, `?dado=20` força o dado.
