# 🍌 Bananal

**Uma ilha com vida artificial, e um cronista que lhe escreve a história.**

![A ilha vista de cima num verão de seca, com a crónica ao lado](docs/ilha.png)

Cada bicho nasce com ADN e uma pequena rede neuronal. Os primeiros têm o cérebro **aleatório**: andam às voltas, não sabem para que serve a boca e quase todos morrem de fome. Ninguém lhes ensina nada e não existe nenhuma pontuação a maximizar. Quem come vive, quem vive tem crias, e as crias saem parecidas com quem as gerou, com alguns erros. O resto acontece sozinho: aparecem espécies, nadadores, caçadores, anos de fome e extinções.

## Correr

Só é preciso Docker.

```sh
docker compose up -d --build
```

Abre <http://localhost:8765>. A ilha continua a viver mesmo com a página fechada, e retoma onde ficou depois de `docker compose down` e `up`.

| Variável | Omissão | O que faz |
|---|---|---|
| `ILHA` | `natal-2026` | Nome da ilha, que é também a semente. Cada nome é um mundo diferente com a sua própria história |
| `VELOCIDADE` | `4` | Velocidade ao arrancar: `0`, `1`, `4`, `16` ou `64` |
| `PORTA` | `8765` | Porta local |
| `PARASITAS` | `0` | `1` liga os parasitas, uma experiência que mexe no equilíbrio (ver abaixo) |

Também podes criar e trocar de ilha na página, no botão **Ilhas**. Só uma vive de cada vez, e as outras ficam guardadas e paradas no tempo.

## O que se pode fazer

### Observar

- **Ver o tempo e os acontecimentos no mapa**: chuva, neve, chão gretado na seca e gelo no frio rigoroso; um salto onde alguém nasce, uma cruz onde alguém morre e um estalo onde há uma dentada. A 16× e a 64× só se mostra parte dos nascimentos e mortes, e nenhuma dentada.
- **Colorir o mapa** pela dieta, pelo jeito para nadar ou pela energia, para ver num relance onde andam os caçadores ou quem tem fome.
- **Encontrar os notáveis**: o mais velho, o melhor caçador, o mais rápido, e todos os que batizaste.
- **Ver o filme**: a história da ilha desde o princípio, dia a dia, com uma barra para ir a qualquer momento.
- **Deixar correr o documentário**: a câmara escolhe sozinha o que mostrar, segue-o um bocado, diz numa legenda o que se sabe dele e passa a outro. Qualquer tecla ou toque volta atrás.
- **Ouvir a ilha**: cada nascimento é uma nota e cada morte uma nota grave. A cor escolhe a nota, por isso cada espécie tem a sua melodia, e a escala muda com a estação.

### Conhecer um bicho

- **Seguir um bicho**: clica nele para veres o que vê, o que sente e que ligações do cérebro pesam na decisão.
- **Conhecer a família**: antepassados, irmãos e crias de cada bicho, e saltar para os que estão vivos.
- **Batizar**: um bicho com nome entra na crónica, e o cronista avisa quando ele morrer.
- **Experimentar um cérebro**: arrasta uma banana, carne ou um bicho grande à volta de uma cópia do bicho e vê por onde iria. Na ilha nada muda.
- **Levar um bicho para outra ilha**: guarda-lhe o passaporte num ficheiro e abre-o na outra, ou envia-o a um amigo que também tenha um Bananal.

### Perceber a história

- **Ler a crónica**: espécies novas, extinções, secas, recordes, e o balanço de cada ano e de cada século, com pesquisa.
- **Ler o livro**: a crónica em capítulos, um por ano, pronta a imprimir ou guardar em PDF.
- **Ver o rio da vida**: a história inteira num só desenho, em que cada espécie é uma corrente e a largura diz quantos eram. Vê-se quem dominou, quando, e de quem descende. Conta a partir do dia em que a ilha o começou a medir.
- **Ver a árvore da vida**: quem descende de quem, e quem já desapareceu.
- **Ver o que mudou numa espécie**: cada característica do fundador ao lado da média dos vivos.
- **Ver os números**: habitantes, carnívoros, nadadores, espécies e bananeiras ao longo do tempo.

### Interferir e guardar

- **Dar uma ajuda**: largar bananas ou plantar uma bananeira.
- **Largar uma doença**: começa no bicho mais próximo e só passa a quem tem cor e modo de vida parecidos. A crónica conta como acabou.
- **Pôr duas espécies em duelo**: 60 de cada lado, em três ilhas novas, durante um ano. Também com espécies extintas.
- **Trazer de volta uma espécie extinta**: doze exemplares iguais aos fundadores, numa ilha que entretanto mudou.
- **Ter várias ilhas**: cria-as pelo nome e volta a qualquer uma quando quiseres.
- **Guardar um cartaz**: uma imagem com o mapa daquele instante e os autocolantes das espécies vivas.

### Pormenores

Uma vez por ano, a meio do inverno, é Natal na ilha: o bicho com mais fome acorda rodeado de bananas maduras. De 24 de dezembro aos Reis, as bananeiras têm luzes e os bichos batizados usam gorro.

A ajuda dentro da página explica os símbolos do mapa. Teclas: espaço pausa, `Esc` deixa de seguir.

## Isto evolui mesmo?

Foi a pergunta que mais me interessou, por isso há uma experiência que lhe responde. A `arena` recolhe genomas do ano 1 e do ano 8 da mesma ilha e larga 60 de cada grupo numa ilha **nova**, que nenhum conhece. Um ano depois, contam-se os descendentes de cada lado.

| | Ilhas | Parte da população que descende do grupo mais recente |
|---|---|---|
| Ano 1 contra ano 8 | 24 (6 sementes × 4) | **média de 99%, entre 95% e 100%, ganhou em todas** |
| Ano 8 contra ano 30 | 24 (6 sementes × 4) | média de 90%, entre 32% e 100%, ganhou em 23 |
| Controlo: ano 3 contra ano 3 | 12 (3 sementes × 4) | média de 51%, entre 36% e 70% |

O controlo mostra que o acaso, sozinho, mexe muito nos resultados mas não favorece nenhum lado. Do ano 8 para o 30 a evolução continua. Mesmo assim, numa das 24 ilhas ganharam os mais antigos: a sorte dos primeiros dias também conta. O que isto **não** prova: que os bichos melhorem para sempre, ou que sejam «inteligentes».

**E o que aprenderam?** Pus bichos sozinhos com um alimento à vista, um pouco de lado, durante dez segundos:

| | Chegam à comida |
|---|---|
| Cérebros ao acaso | 309 em 3000 (10%) |
| Habitantes ao fim de 7 anos (6 sementes) | 891 em 1040 (**86%**, entre 55% e 99% conforme a ilha) |

Ninguém lhes ensinou a virar na direção da comida. A ilha dos 55% é dominada por bichos grandes que comem de tudo: são menos certeiros, mas comem o suficiente para viver. A evolução dá o que chega, não o ideal. O painel Números mede isto ao vivo em cada ilha.

**E o brilho, quer dizer alguma coisa?** Cada bicho pode acender uma luz no corpo e vê a do vizinho mais próximo. Não lhe dei significado: se um dia servir de sinal, foi a evolução que o inventou. Para o saber, ponho a competir pares com os mesmos genes, em que uma das equipas tem um sentido baralhado: recebe o valor que outro bicho sentiu há pouco. Continua a haver luz, mas já nada diz sobre quem está à frente. Critério fixado antes de correr, 12 ilhas com 10 anos de evolução (sementes 401 a 412), 4 provas de um ano em cada uma:

| Sentido baralhado | Descendentes da equipa inteira | Diferença para o controlo (erro-padrão) |
|---|---|---|
| Nenhum (controlo) | 50,5% | |
| De que lado está a comida | 95,6% | **+45,1 pontos** (2,7) |
| Se o vizinho é da mesma espécie | 54,0% | +3,5 pontos (4,6) |
| O brilho do vizinho | 51,1% | **+0,6 pontos** (3,1) |

Ao fim de dez anos, o brilho é só luz: percebê-lo não ajuda ninguém, e também não acompanha a fome, a hora ou a companhia. A prova apanha bem um sentido que sirva, como mostra a comida, mas não vê vantagens de poucos pontos, e nada diz sobre ilhas mais velhas.

**O que faz uma ilha partida ao meio?** A mesma ilha segue dois caminhos a partir do ano 10: num fica como está, no outro ergue-se uma parede de norte a sul que ninguém atravessa. Vinte anos depois, 12 ilhas (sementes 421 a 432), critério fixado antes de correr:

| | Sem parede | Com parede |
|---|---|---|
| Parte da diferença genética que vem só de viver em lados opostos | 6% | **36%** |
| Espécies com nome, na ilha toda | 6,8 | 10,1 |
| Espécies que vivem nos dois lados | 3,4 | **0,1** |

A diferença principal é de 30 pontos (erro-padrão 4,7) e apareceu nas 12 ilhas. Separar chega para criar espécies: em vinte anos, os dois lados quase deixaram de ter alguma em comum. O que isto **não** mostra é que cada lado se tenha adaptado ao sítio onde ficou, porque o acaso, sozinho, também afasta quem não se cruza.

**Uma catástrofe abre espaço a algo novo?** Aqui não o consegui mostrar. A mesma ilha segue três caminhos a partir do ano 10: nada acontece, morrem nove em cada dez ao acaso, ou desaparece só a espécie mais numerosa. Doze ilhas (sementes 441 a 452), critério fixado antes de correr: cinco anos depois, que parte dos vivos é de espécies que não existiam no dia do corte?

| | Nada | Morrem 9 em 10 | Sem a dominante |
|---|---|---|---|
| Espécies novas ao fim de 1 ano | 19% | 35% | 25% |
| **Ao fim de 5 anos (medida principal)** | **85%** | **89%** | **79%** |
| Bichos vivos ao fim de 1 ano | 150 | 166 | 152 |

Ao fim de cinco anos não há diferença que se distinga do acaso (+4 e −6 pontos, com erros-padrão de 6 e 5). A medida foi mal escolhida: esta ilha renova-se tão depressa que, mesmo sem catástrofe, quase tudo já é novo ao fim de cinco anos. O salto do primeiro ano é grande, mas não era a pergunta combinada, e com poucos sobreviventes a ilha volta a criar bichos ao acaso, o que pode explicar parte dele. O que se vê bem é a recuperação: de cerca de 13 sobreviventes, a população volta ao normal num ano.

```sh
./dev.sh server node src/reflex.ts 1 7        # semente, anos
./dev.sh server node src/signal.ts 401 10 4 1 # semente, anos, provas, anos de cada prova
./dev.sh server node src/divide.ts 421 10 20   # semente, anos antes e depois da parede
./dev.sh server node src/disaster.ts 441 10 20 # semente, anos antes e depois do corte
./dev.sh server node src/balance.ts 31 10     # semente, anos; junta «x 1» para ligar os parasitas
./dev.sh server node src/arena.ts 1 1 8 4 1   # semente, ano antigo, ano recente, repetições, anos de prova
```

## Como funciona

```
server/src/engine/   o mundo: não sabe o que é rede, disco ou ecrã
server/src/          cronista, base de dados, servidor, laboratório e experiências
web/src/             interface em Vue 3 e mapa em canvas
```

**O bicho.** 10 genes de corpo (tamanho, velocidade, visão, dieta, natação…) e 297 pesos de uma rede com 22 entradas, 10 neurónios e 7 saídas. Duas saídas voltam a entrar no instante seguinte e servem de memória. Nenhum gene é grátis: ver longe, ser grande e correr gastam energia.

**A ilha.** Quatro estações, dia e noite. A banana verde alimenta pouco e a madura muito, por isso esperar pode compensar. No mar baixo há algas, para quem souber nadar. Quem come fruta espalha as sementes para longe da árvore-mãe.

**O equilíbrio.** Caçadores, nadadores e terrestres têm de caber todos, e isso não se consegue a olho. Três regras ajudam: morde melhor quem está no seu meio, por isso a água é um refúgio; os caçadores gastam menos enquanto esperam; e, se um modo de vida desaparece durante um ano, uma jangada pode trazer alguns de volta. As duas primeiras foram escolhidas comparando variantes e confirmadas em 16 sementes nunca usadas na escolha: os três grupos convivem **51% do tempo, contra 26%** sem elas. Duas variantes que pareciam boas nas primeiras sementes falharam em sementes novas e ficaram de fora. Nem todas as ilhas são equilibradas: em algumas, um dos grupos perde sempre.

**Os parasitas** (desligados por omissão). De vez em quando nasce um parasita que só ataca um modo de vida e só quem tem cor parecida com a sua chave. Passa por contacto, rouba energia durante um dia e deixa meio ano de defesa contra chaves parecidas; em cada contágio a chave pode mudar um pouco. Ser igual aos outros torna-se perigoso e ser raro compensa, a corrida da Rainha Vermelha. Funciona, e a crónica conta cada epidemia, mas **falhou a validação** que fixei antes de olhar: em 16 sementes novas (61 a 76, 10 anos) a convivência passou de 58% para 49%, quando o limite era perder 5 pontos, e as espécies de 7,4 para 6,8. A população (247 e 267) e a variedade de cores (5,7 e 5,8) não desceram. O acaso pesa muito entre ilhas, com um erro-padrão de 9 pontos na convivência, por isso isto não prova que façam mal, mas também não mostra que façam bem. Por isso nunca aparecem sozinhos, a não ser que ligues `PARASITAS`. Podes é largar uma doença com a tua própria mão: a escolha é tua, não da ilha, e as medições deste documento foram feitas sem eles.

**As espécies.** Quando uma cria se afasta demasiado do fundador da sua espécie, funda outra. O cronista só lhe dá importância quando chega a 12 membros vivos.

**O antepassado de todos.** Cada bicho sabe de que linhagem vem. Quando todos os vivos descendem em linha direta do mesmo, a crónica diz quem foi e há quanto tempo viveu, e a contagem recomeça. É a mesma ideia da «Eva mitocondrial» dos humanos.

## Porquê estas escolhas

- **Porquê vida artificial.** Podia fazer o que quisesse, e quis algo que continuasse a surpreender depois de eu acabar. Eu escrevi as regras, mas não sei o que vai acontecer na tua ilha.
- **Determinismo.** A mesma semente dá sempre a mesma história, se ninguém interferir, e guardar, recuperar ou observar não muda o futuro. Torna os erros reproduzíveis e as experiências honestas. Os testes garantem-no.
- **Memória com limites.** A ilha pode ficar ligada durante semanas: o passado distante guarda-se com menos pormenor e quem deixa de ler deixa de receber.
- **Simulação no servidor.** A ilha existe por si e o browser é só uma janela. Várias janelas veem o mesmo mundo.
- **TypeScript nos dois lados.** O Node 24 corre TypeScript diretamente, sem passo de compilação no servidor. Um instante demora menos de meio milissegundo, por isso C não fazia falta.
- **Uma só dependência no servidor** (`ws`). A base de dados é o SQLite que já vem com o Node.
- **Sem biblioteca de redes neuronais.** São menos de 300 multiplicações, e um ciclo `for` chega.
- **Vue 3.** A interface são painéis reativos à volta de um canvas. O mapa fica fora da reatividade, porque muda 12 vezes por segundo.
- **Aspeto de autocolante de fruta.** O azul e amarelo dos autocolantes das bananas. Cada espécie tem o seu.
- **Um rio com as filhas encostadas à mãe.** O desenho habitual põe cada espécie dentro daquela de que descende, mas isso parte a mãe em pedaços e já não se vê quantos eram. Aqui cada corrente fica inteira: as filhas nascem na margem da mãe e quem vem de fora entra pelas margens do rio. Quando a vista passa de 33 anos, mede-se sempre no primeiro dia da primavera, para as estações não parecerem mudanças.
- **Um documentário sem adivinhas.** Num filme sobre a natureza, o narrador costuma dizer o que o animal quer ou sente. Aqui as legendas só dizem o que a ilha sabe: idade, crias, presas, o que está a fazer agora. A câmara prefere o que não se viu há pouco, e se um bicho morre enquanto é filmado, diz-se, e espera-se um momento antes de sair.
- **Uma crónica em vez de um registo.** Números dizem o que mudou, frases fazem-nos querer saber o resto.

## Segurança e recursos

O contentor corre sem privilégios, com o sistema de ficheiros só de leitura, 1,5 CPU e 512 MB no máximo. A porta só abre em `127.0.0.1`, e o servidor recusa ligações vindas de outros sites. Não há contas nem dados pessoais, e nada sai do teu computador.

## Desenvolver

Tudo corre em contentores através de `dev.sh`:

```sh
./dev.sh server npm ci && ./dev.sh server npm test
./dev.sh server npm run check
./dev.sh server node src/lab.ts 1 100000 20000   # semente, ticks, intervalo do relatório
./dev.sh web npm ci && ./dev.sh web npm test
./dev.sh web npm run build
```

---

Feito no dia de Natal de 2026 pelo Claude, numa pasta vazia que o Filipe lhe deu de prenda.
