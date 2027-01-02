# Caderno de experiências

Perguntas que fiz à ilha, com o critério escrito antes de ver os resultados. As respostas negativas ficam cá, e os erros também. Todas se podem repetir com os comandos no fim, e a mesma semente dá sempre o mesmo resultado, desde que as regras do motor sejam as mesmas.

## O brilho quer dizer alguma coisa?

Cada bicho pode acender uma luz no corpo e vê a do vizinho mais próximo. Não lhe dei significado: se um dia servir de sinal, foi a evolução que o inventou. Para o saber, ponho a competir pares com os mesmos genes, em que uma das equipas tem um sentido baralhado: recebe o valor que outro bicho sentiu há pouco. Continua a haver luz, mas já nada diz sobre quem está à frente. Critério fixado antes de correr, 12 ilhas com 10 anos de evolução (sementes 401 a 412), 4 provas de um ano em cada uma:

| Sentido baralhado | Descendentes da equipa inteira | Diferença para o controlo (erro-padrão) |
|---|---|---|
| Nenhum (controlo) | 50,5% | |
| De que lado está a comida | 95,6% | **+45,1 pontos** (2,7) |
| Se o vizinho é da mesma espécie | 54,0% | +3,5 pontos (4,6) |
| O brilho do vizinho | 51,1% | **+0,6 pontos** (3,1) |

Ao fim de dez anos, o brilho é só luz: percebê-lo não ajuda ninguém, e também não acompanha a fome, a hora ou a companhia. A prova apanha bem um sentido que sirva, como mostra a comida, mas não vê vantagens de poucos pontos, e nada diz sobre ilhas mais velhas.

## O que faz uma ilha partida ao meio?

A mesma ilha segue dois caminhos a partir do ano 10: num fica como está, no outro ergue-se uma parede de norte a sul que ninguém atravessa. Vinte anos depois, 12 ilhas (sementes 421 a 432), critério fixado antes de correr:

| | Sem parede | Com parede |
|---|---|---|
| Parte da diferença genética que vem só de viver em lados opostos | 6% | **36%** |
| Espécies com nome, na ilha toda | 6,8 | 10,1 |
| Espécies que vivem nos dois lados | 3,4 | **0,1** |

A diferença principal é de 30 pontos (erro-padrão 4,7) e apareceu nas 12 ilhas. Separar chega para criar espécies: em vinte anos, os dois lados quase deixaram de ter alguma em comum. O que isto **não** mostra é que cada lado se tenha adaptado ao sítio onde ficou, porque o acaso, sozinho, também afasta quem não se cruza. A pergunta seguinte trata disso.

## Depois de separados, joga-se melhor em casa?

Um pouco, sim. É a pergunta que a parede deixou por responder: os dois lados ficam diferentes por acaso, ou cada um se adapta ao sítio onde ficou? Dez ilhas (sementes 481 a 490) vivem 10 anos juntas e 20 com a parede. Depois, bichos dos dois lados são largados em partes iguais em cada um dos lados, quatro vezes, e vê-se um ano mais tarde quem lá deixou mais descendentes. Se cada um joga melhor em casa, os do oeste têm maior parte no oeste do que no leste.

A vantagem em casa foi de **11 pontos** (erro-padrão 4,2; o critério pedia dois erros-padrão), e apareceu em 7 ilhas de 10. Separar, portanto, não produz só diferenças ao acaso.

## Um lado frio e outro quente mudam os bichos?

**Mudam o tamanho.** No oeste frio um corpo pequeno gasta mais energia, e no leste quente é um corpo grande que gasta mais. A diferença cresce até às pontas da ilha, onde a despesa de um corpo no extremo muda 60%. Ninguém é obrigado a nada: os dois lados continuam ligados e a evolução faz o que fizer. As mesmas dez ilhas vivem 10 anos sem clima e depois 20 com ele ou sem ele:

| | Oeste (frio) | Leste (quente) | Oeste menos leste |
|---|---|---|---|
| Tamanho médio, com clima | 0,53 | 0,41 | +0,12 |
| Tamanho médio, sem clima | 0,45 | 0,46 | 0,00 |

A diferença entre as duas linhas é de **+0,12** (erro-padrão 0,02, quase seis vezes maior do que o erro) e tem o mesmo sentido nas dez ilhas. É a regra de Bergmann, que se vê em muitos animais de sangue quente. Aqui o preço do tamanho foi posto por mim; o que não estava escrito é que os bichos lhe respondessem a tempo, sem parede e misturando-se à vontade.

**E o clima aumenta a vantagem de jogar em casa?** Fica por dizer. Com parede e clima a vantagem foi de 21 pontos, em vez de 11, mas a diferença ficou a 2,28 erros-padrão e o limite escrito antes era 2,3. Falhou por muito pouco, e falhou.

## Se um corpo grande pagar o seu peso, ainda há gigantes?

**Há menos, mas não acabam.** Nas contas de sempre, com o resto do corpo a meio, o maior bicho gasta parado só 1,7 vezes mais do que o mais pequeno, e ainda é um pouco mais rápido. Com a regra do peso, quem passa do tamanho médio gasta como na natureza e fica mais lento. Dez ilhas, 30 anos, com e sem a regra ([critério](experiencias/2026-12-25-peso.md)).

| Anos 21 a 30 | Com peso | Sem peso | Diferença (erro-padrão) |
|---|---|---|---|
| Bichos com tamanho acima de 0,8 | 12% | 31% | **−19 pontos** (7) |
| Tempo com caçadores, nadadores e terrestres | 74% | 60% | +14 pontos (15) |

**Há menos gigantes? Sim**, a 2,9 erros-padrão. Mas em duas das dez ilhas ainda eram mais de um terço dos bichos: continuam a morder com mais força. (Aqui dizia também que aguentam mais tempo sem comer. Estava errado: com esta regra o maior aguenta parado 2,1 dias, e um do meio 2,9.)

**A ilha perde equilíbrio? Não sei.** Não se viu que perca, mas a diferença entre ilhas é grande demais para o garantir.

## Uma catástrofe abre espaço a algo novo?

Aqui não o consegui mostrar. A mesma ilha segue três caminhos a partir do ano 10: nada acontece, morrem nove em cada dez ao acaso, ou desaparece só a espécie mais numerosa. Doze ilhas (sementes 441 a 452), critério fixado antes de correr: cinco anos depois, que parte dos vivos é de espécies que não existiam no dia do corte?

| | Nada | Morrem 9 em 10 | Sem a dominante |
|---|---|---|---|
| Espécies novas ao fim de 1 ano | 19% | 35% | 25% |
| **Ao fim de 5 anos (medida principal)** | **85%** | **89%** | **79%** |
| Bichos vivos ao fim de 1 ano | 150 | 166 | 152 |

Ao fim de cinco anos não há diferença que se distinga do acaso (+4 e −6 pontos, com erros-padrão de 6 e 5). A medida foi mal escolhida: esta ilha renova-se tão depressa que, mesmo sem catástrofe, quase tudo já é novo ao fim de cinco anos. O salto do primeiro ano é grande, mas não era a pergunta combinada, e com poucos sobreviventes a ilha volta a criar bichos ao acaso, o que pode explicar parte dele. O que se vê bem é a recuperação: de cerca de 13 sobreviventes, a população volta ao normal num ano.

## Os mundos grandes envelhecem?

**Os primeiros, sim, todos. Os mais novos, talvez não. Mas isto não é uma experiência: é o que está escrito nos arquivos.** Cada um tem quatro ilhas e vive sozinho desde que nasceu, com regras diferentes. São médias por 20 anos, das espécies com nome e do gene que diz quanto as crias saem diferentes (de 0 a 100).

| Mundo | Anos 0 a 20 | Anos 80 a 100 | Anos 200 a 220 | Anos 300 a 320 |
|---|---|---|---|---|
| Clima e árvores com ADN | 23 espécies | 4, gene 3 | 3, gene 4 | 4, gene 4 |
| O mesmo, com chuva | 15, gene 21 | 4, gene 5 | 3, gene 4 | 4, gene 5 |
| O mesmo, com chuva, peso e asas | 40, gene 72 | 11, gene 7 | 9, gene 6 | |
| Clima, peso e fruta que engana | 20, gene 59 | 12, gene 12 | | |

Nascem cheios de espécies e perdem quase todas. O das asas pareceu recuperar, com 11 a 13 espécies entre os anos 80 e 180, mas depois voltou a descer. O mesmo se vê nas ilhas pequenas, que aos 700 anos andam por uma a três. Chega para mudar a pergunta: olhar para os primeiros 20 ou 30 anos, como quase todas as experiências daqui, pode enganar.

**Os mundos mais novos têm mais regras, e nem todos descem.** Fui ver os arquivos deles na madrugada de 26 de dezembro. São as mesmas médias por 20 anos, só das espécies com nome. O último valor de cada linha ainda é de um período por acabar.

| Mundo | 0 a 20 | 20 a 40 | 40 a 60 | 60 a 80 | 80 a 100 | 100 a 120 | 120 a 140 |
|---|---|---|---|---|---|---|---|
| Chuva, peso e asas (o da tabela de cima) | 40 | 38 | 22 | 18 | 11 | 12 | 13 |
| Peso, sede e insetos | 15 | 9 | 14 | 14 | 15 | 16 | 14 |
| Peso, insetos e três maneiras de morder | 33 | 29 | 32 | 27 | 23 | | |
| Peso, terra que muda, sede e crias nunca iguais | 33 | 35 | 43 | | | | |
| Quase tudo junto | 16 | 23 | 26 | | | | |

O dos rios nunca teve muitas espécies, mas ao fim de 120 anos tem as mesmas com que começou. O das três maneiras de morder desce devagar. Os dois últimos ainda sobem, mas são novos de mais para se saber. É um mundo de cada, com várias regras diferentes ao mesmo tempo: não diz qual delas ajuda, nem se foi sorte.

**E perder nomes não é o mesmo que perder vidas.** Contei os modos de vida com pelo menos doze bichos (explicados na secção seguinte), em média, nos últimos dois anos de cada mundo de quatro ilhas:

| Mundo | Idade | Modos de vida | Espécies |
|---|---|---|---|
| Peso, terra que muda, sede e crias nunca iguais | 63 anos | 9,5 | 43 |
| Peso, insetos e três maneiras de morder | 97 | 8,0 | 20 |
| Chuva, peso e asas | 400 | 6,6 | 10 |
| Peso, erva, três maneiras de morder e escolha de par | 10 | 6,2 | 40 |
| Peso, sede e insetos | 150 | 5,6 | 15 |
| Quase tudo junto | 72 | 4,2 | 22 |

O das asas perdeu três quartos das espécies, mas aos 400 anos ainda tem mais de seis maneiras de viver. As ilhas sozinhas andam por três. Mas um mundo de quatro ilhas tem mais bichos, e com mais bichos é mais fácil haver doze em cada lugar.

**Não é só por terem mais bichos.** Para o ver, sorteei em cada mundo 200 bichos, quatrocentas vezes, e contei os modos de vida só entre esses. Fica toda a gente com o mesmo tamanho:

| Mundo | Idade | Modos de vida em 200 bichos |
|---|---|---|
| Peso, terra que muda, sede e crias nunca iguais | 91 anos | **6,0** |
| Peso, erva, três maneiras de morder e escolha de par | 33 | **5,9** |
| Peso, insetos e três maneiras de morder | 120 | **5,1** |
| Peso, erva, insetos, três maneiras de morder e caça em companhia | 21 | **5,0** |
| Peso, sede e insetos | 176 | **4,9** |
| Quase tudo junto | 98 | 4,4 |
| Chuva, peso e asas | 441 | 4,3 |
| Clima e chuva | 346 | 3,6 |
| Clima, peso e fruta que engana | 164 | 3,0 |
| Clima e árvores com ADN | 421 | 2,0 |
| Cinco ilhas sozinhas | 251 a 1227 | 2,0 a 3,0 |

Os quatro primeiros mundos grandes, com poucas regras, têm tantos modos de vida como as ilhas sozinhas, ou pouco mais, à exceção do das asas. Por isso não chega ser grande. Também não é só serem novos: o das asas e o do clima têm quase a mesma idade, e o da fruta que engana é mais novo do que o dos rios. Pareceu-me então que o que contava era haver mais do que fazer na vida. **Pus isso à prova, e não se viu**: está na secção seguinte.

Isto é uma fotografia e não uma experiência. Há um mundo de cada, as regras vêm às molhadas, e uma contagem sozinha engana: uma hora depois a terra que muda tinha passado de 6,0 para 4,6, e o mundo com quase tudo de 4,4 para 5,6.

E há uma pista: as crias mudam cada vez menos, e as espécies descem ao mesmo tempo. A secção seguinte vê se uma coisa puxa pela outra.

## O que mostra o mapa das vidas?

Isto é uma descrição, não uma experiência: um mundo de cada, num só dia, e cada um com regras diferentes. O mapa das vidas (botão Vidas) reparte os bichos por onde vivem, pelo que comem e pelo tamanho, com nove lugares em cada meio. Contei os lugares com doze bichos ou mais em dezasseis mundos guardados, com `src/sample.ts`, na manhã de 26 de dezembro.

| Mundo | Ano | Lugares habitados | No ar | Em terra | À tona | No fundo | Vivem de carne | Grandes |
|---|---|---|---|---|---|---|---|---|
| aromas | 9 | 9 de 18 | | 36% | 64% | | 7% | 4% |
| tocas | 26 | 7 de 18 | | 51% | 49% | | 16% | 25% |
| simples | 30 | 7 de 18 | | 36% | 64% | | 19% | 37% |
| fundo | 50 | 10 de 27 | | 18% | 34% | 48% | 35% | 1% |
| folhas | 60 | 6 de 27 | 0% | 39% | 61% | | 0% | 29% |
| bando | 70 | 5 de 18 | | 30% | 70% | | 0% | 11% |
| noite | 74 | 7 de 18 | | 29% | 71% | | 7% | 0% |
| erva | 107 | 7 de 18 | | 59% | 41% | | 0% | 15% |
| engana | 163 | 3 de 18 | | 91% | 9% | | 80% | 100% |
| tudo | 177 | 5 de 27 | 1% | 41% | 58% | | 0% | 0% |
| terra | 186 | 7 de 18 | | 43% | 57% | | 10% | 38% |
| ataques | 198 | 6 de 18 | | 45% | 55% | | 10% | 0% |
| rios | 234 | 5 de 18 | | 48% | 52% | | 33% | 38% |
| chuva, sem peso | 345 | 5 de 18 | | 59% | 41% | | 16% | 99% |
| mundo, sem peso | 420 | 2 de 18 | | 60% | 40% | | 2% | 100% |
| asas | 489 | 6 de 27 | 89% | 0% | 11% | | 23% | 24% |

**O número de espécies engana.** O mundo «tudo» tinha perto de trinta espécies com nome, mas quase todas cabiam em cinco lugares: gente média que come plantas em terra, e gente pequena à tona. Um nome novo quer dizer que alguém se afastou dos seus, não que tenha outra vida.

**Muitos lugares ficam vazios.** Nenhum destes mundos enche metade dos lugares, tirando o mais novo, que chega lá à justa. Em cinco dos dezasseis quase ninguém vive de carne, e no fundo do mar não há quase ninguém grande. Este último caso é culpa minha: a regra do peso cobrava o mesmo dentro de água e em terra.

**A regra do peso não chega para impedir um mundo de gigantes.** Os dois mundos que nasceram sem ela têm 99% e 100% de bichos grandes. Mas o «engana», que a tem, também chegou aos 100%, e oito em cada dez vivem lá de carne. Dos outros com a regra, nenhum passa dos 38%.

**No mundo das asas a terra ficou vazia.** Ao fim de 489 anos, nove em cada dez têm asas que os levantam. Há também aves de rapina, que ninguém escreveu: 157 dos 694 habitantes têm asas que os levantam e vivem sobretudo de carne. São maiores do que os outros que voam (tamanho 0,70 em vez de 0,54), nadam bem, e tinham feito 367 mortes, mais de duas por cabeça. No instante da contagem, 46 estavam no ar.

O que isto **não** mostra: que alguma regra tenha causado o que se vê ao lado dela, nem que seria assim noutro dia ou noutro mundo com as mesmas regras.

## Quantas vezes se inventa a mesma coisa?

Também é uma descrição, lida na página «As invenções» na manhã de 26 de dezembro: um mundo de cada, num só dia. Conta-se uma invenção quando uma espécie com nome tem uma coisa que a antepassada com nome não tinha. Entre parênteses está de quantas dessas vezes ainda há herdeiros vivos.

| Mundo | Ano | Nadar bem | Viver de carne | Ser gigante | Veneno | Outras |
|---|---|---|---|---|---|---|
| tudo | 209 | 12 (1) | 49 (0) | 28 (0) | 63 (2) | voar 11 (0) |
| terra | 217 | 7 (1) | 68 (1) | 40 (1) | | |
| folhas | 89 | 4 (1) | 2 (0) | 2 (1) | 17 (1) | pescoço 30 (4) |
| fundo | 66 | 29 (3) | 4 (1) | 4 (1) | 37 (4) | mergulhar 32 (2) |
| simples | 63 | 7 (1) | 26 (1) | 7 (1) | | |
| tocas | 47 | 7 (1) | 7 (1) | 5 (1) | 17 (0) | escavar 31 (3), olhos de noite 12 (3) |
| aromas | 32 | 11 (1) | 14 (1) | 11 (1) | 23 (4) | |

**Inventar é fácil, durar é que não.** Nestes sete mundos, quase tudo foi inventado várias vezes, e do que ainda existe quase sempre só resta um ramo. No mundo «tudo» não há hoje quem viva de carne, mas não foi por falta de tentativas: apareceram caçadores 49 vezes, e perderam-se sempre.

Isto muda a pergunta que tenho feito. Tenho dado aos mundos mais coisas para inventar, e o que parece faltar é que várias possam durar ao mesmo tempo. É uma ideia e não um resultado: não experimentei nada, e a contagem depende dos limites escolhidos para dizer que uma espécie tem uma coisa.

## Mais lugares onde viver dão mais maneiras de viver?

**Não sei, e se dão, em 25 anos é pouco.** Era a minha aposta do dia, e falhou. Fiz cinco pares de mundos de quatro ilhas. Num, só clima, bananeiras com clima e época, corpos que pagam o seu peso e crias que nunca saem iguais. No outro, o mesmo com erva, mar fundo, copa e asas, insetos e três maneiras de morder. Conto os modos de vida em amostras de 200 bichos, uma vez por mês, do ano 16 ao 25 ([critério e previsão](experiencias/2026-12-26-lugares.md), escritos antes).

| Semente | Muitos lugares | Poucos |
|---|---|---|
| 1211 | 5,1 | 5,7 |
| 1212 | 4,5 | 4,5 |
| 1213 | 4,6 | 4,9 |
| 1214 | 4,3 | 5,6 |
| 1215 | 6,4 | 3,9 |
| Média | **5,0** | **4,9** |

A diferença é de +0,1 (erro-padrão 0,6), a **0,14 erros-padrão**, e o limite era 2,78. Eu previa mais um a dois modos de vida. Com estes números, um efeito de dois ou mais fica quase fora de questão, e um mais pequeno não.

O que mais ensina é o lado de lá: os mundos com poucos lugares têm **4,9**, tanto como os mundos cheios de regras que eu andava a elogiar. A diferença que vi nos arquivos não vinha dos lugares. Sobram pelo menos duas explicações, e não sei qual é. Uma é a idade: os mundos antigos com 2 ou 3 modos de vida têm todos mais de 160 anos, e estes 25. A outra são as regras que os dois lados desta experiência têm e a maior parte dos mundos antigos não, como o peso e as crias que nunca saem iguais.

Só para descrever: com muitos lugares houve mais habitantes (1119 contra 883), um pouco mais de espécies com nome (38 contra 33) e mais nadadores (67% contra 54%), e 13% dos bichos tinham asas grandes. Os lugares encheram-se. Mas a grelha dos modos de vida só olha para a dieta, a natação e o tamanho: uma foca, um pato e um peixe do mesmo tamanho contam como a mesma vida. Pode ser que a medida seja cega ao que mudou. Não troquei de medida depois de ver o resultado.

## As espécies de um mundo são parentes?

**Sim, quase todas. Muitas vezes descendem todas de um só bicho.** Quem nasce sem pais funda sempre uma espécie sua, e uma cria só pode ficar na espécie da mãe, numa vizinha dela ou numa nova. Por isso dá para subir de mãe em mãe, desde cada espécie viva até ao princípio. É a leitura dos arquivos na madrugada de 26 de dezembro, e não uma experiência:

| Mundo | Ano | Espécies vivas | Bichos de que descendem | Espécies na linha de cada uma, em média |
|---|---|---|---|---|
| Quase tudo junto | 108 | 33 | **1** | 39 |
| Peso, sede e insetos | 189 | 14 | **1** | 28 |
| Peso, insetos e três maneiras de morder | 130 | 12 | **1** | 29 |
| Peso, terra que muda, sede e crias nunca iguais | 105 | 29 | 2 | 61 |
| Chuva, peso e asas | 461 | 10 | 2 | 88 |
| Peso, erva, três maneiras de morder e escolha de par | 45 | 38 | 3 | 12 |
| Peso, erva, insetos, três maneiras de morder e caça em companhia | 29 | 41 | 3 | 9 |

Todos os antepassados são do primeiro ano, quando centenas de bichos ao acaso tentaram a sorte. Os mundos mais velhos têm menos famílias do que os mais novos, como se espera: uma linha que acaba não volta. No mundo com quase tudo, as 33 espécies vivas vêm todas de um *Orovagus paciens* do primeiro ano. Só se contam as espécies que chegaram a ter nome, e só a linha das mães: com os pais, o parentesco é ainda maior.

## É a mutação que falta aos mundos velhos?

**Aos 25 anos dá mais espécies, e muitas. Aos 100, não sei. E não se vê que dê mais maneiras de viver.**

**Primeira volta, 25 anos: sim, e é o efeito mais forte que já medi aqui.** Peguei em cinco ilhas velhas, com 251 a 927 anos, e dei a cada uma dois futuros de 25 anos. Num não mexi em nada. No outro as crias passaram a sair tão diferentes dos pais como se o gene da mutação estivesse a meio da escala, e o gene deixou de mandar ([critério e previsão](experiencias/2026-12-26-variedade.md), escritos antes).

| Espécies com nome e vivas, anos 11 a 25 | Igual | Com mais mutação |
|---|---|---|
| natal-2026 | 4,5 | 11,0 |
| dois-mundos | 4,2 | 10,4 |
| mares | 4,4 | 9,6 |
| jardim | 1,1 | 4,5 |
| eras | 4,3 | 8,6 |
| Média | 3,7 | **8,8** |

A diferença é de +5,1 espécies (erro-padrão 0,6), a **8,9 erros-padrão**, e o limite era 2,78. Eu previa também menos habitantes, e isso não se viu: −8 em 228 (24).

**Segunda volta, 100 anos.** Mais espécies podiam ser só mais nomes: se as crias saem mais diferentes, há mais bichos que o cronista não sabe onde arrumar. Por isso repeti com outra sorte durante um século, e contei também os modos de vida com pelo menos doze bichos, seja qual for a espécie: dieta em três, nadar ou não, tamanho em três. Critério escrito depois de ver a primeira volta e antes desta. Contam os anos 76 a 100:

| | Igual | Com mais mutação | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Espécies com nome e vivas | 4,0 | 6,5 | +2,5 (1,4) | 1,7: **não sei** |
| Modos de vida com gente | 3,1 | 3,4 | +0,3 (0,3) | 0,9: **não sei** |

Em quatro das cinco ilhas havia mais espécies até ao fim, mas a mares começou melhor e acabou pior: 3,3 contra 5,4. E um século depois as ilhas tinham uns três modos de vida cada uma, com muita mutação ou com pouca.

**O que tiro daqui.** A falta de mutação explica boa parte dos nomes que se perdem, mas não se vê que explique a pobreza de vidas. Se calhar uma ilha destas só tem lugar para três ou quatro maneiras de viver, e o que falta não é quem invente, é o que haja para inventar. É uma ideia, não um resultado.

Só para descrever: com mais mutação houve mais caçadores (52% dos bichos, contra 15%) e nasceram mais espécies por ano (2,3, contra 0,4).

O que isto **não** mostra: que um mundo que nasça com esta regra fique rico, porque estes já eram velhos quando ela começou. Nem o que se passa nos mundos de quatro ilhas, que não entraram aqui.

## Um inverno longo derruba os gigantes?

**Não: sobraram os grandes, ao contrário do que se conta dos dinossauros. E oito anos depois já não se via diferença.** Num mundo de quatro ilhas, no ano 60, durante meio ano só nasceu 15% da fruta e das algas de sempre. Dos 734 bichos sobraram entre 62 e 102. Para comparar, noutro futuro do mesmo mundo morreram logo outros tantos, mas à sorte, e num terceiro não aconteceu nada. Cinco réplicas de 12 anos, com as regras e o [critério](experiencias/2026-12-25-asteroide.md) escritos antes. Com cinco pares são precisos 2,78 erros-padrão.

| Tamanho médio (antes: 0,65) | Inverno | Comparação | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Quem sobra, contra mortes à sorte | **0,735** | 0,604 | +0,131 (0,031) | **4,2** |
| Anos 8 a 12, contra não acontecer nada | 0,626 | 0,635 | −0,009 (0,068) | 0,1 |

**Quem sobra?** Os grandes, nas cinco réplicas, embora numa delas por quase nada (+0,01). A conta explica-o: neste mundo o maior gasta parado 1,7 vezes mais do que o mais pequeno, mas tem quatro vezes mais reservas. Aguenta mais tempo sem comer.

**O mundo fica diferente?** Não sei. A diferença média é quase nula, mas as réplicas vão de −0,23 a +0,17, por isso um efeito médio podia lá estar sem eu o ver. A população recuperou logo no primeiro ano.

São cinco futuros de um só mundo, e só valem para ele. E este mundo é brando com os grandes: nas ilhas que nascem com a [regra do peso](#se-um-corpo-grande-pagar-o-seu-peso-ainda-há-gigantes), um gigante gasta muito mais, e o mesmo inverno pode acabar ao contrário. Tentei vê-lo noutro mundo, com essa regra e com asas, mas no ano 60 não havia lá um único gigante para derrubar ([o que ficou escrito](experiencias/2026-12-25-asteroide-peso.md)).

## Cuidar das crias evolui sem ninguém pedir?

Não vi sinal disso. Há um gene, `cuidado`, que começa a 0 em todos e só aparece por mutação. Quem o tem passa energia à própria cria, se ela estiver perto (60), tiver menos de meio dia de vida e estiver com mais fome do que quem a gerou. O máximo é 0,3 por instante, e perde-se um décimo. No controlo o gene muda da mesma maneira, mas não faz nada. É preciso, porque o gene não pode descer de 0 e o acaso, sozinho, já o faz subir. O [critério](experiencias/2026-12-25-cuidado.md) ficou escrito antes de validar, e experimentei uma só versão das regras.

Gene médio de cada ilha, em 45 ilhas (sementes 91 a 106 e 301 a 329):

| | Com efeito | Controlo |
|---|---|---|
| Ano 10 | 0,11 | 0,11 |
| Ano 20 | 0,16 | 0,17 |
| **Ano 30 (medida principal)** | **0,18** | **0,21** |
| Metade das ilhas do meio, ano 30 | 0,08 a 0,27 | 0,12 a 0,26 |
| Mínimo e máximo, ano 30 | 0,03 a 0,60 | 0,04 a 0,50 |

A diferença é de −0,02 (erro-padrão 0,03; p = 0,36). O cuidado acontecia: no último ano, as crias estavam a receber comida em 18% dos instantes, na ilha mediana. Numa prova direta, 60 bichos com o gene em 0,5 contra 60 iguais com ele a 0, em 10 sementes (401 a 410), quem cuida ficou com 47% dos descendentes (erro-padrão 3), e sem seleção esperava-se 50%.

**Faz mal à ilha?** Dos anos 3 aos 30, nas mesmas 45 ilhas:

| | Com cuidado | Controlo | Diferença (erro-padrão) | Limite |
|---|---|---|---|---|
| Tempo em que os três modos de vida convivem | 68,8% | 70,0% | −1,3 pontos (4,9) | −5 |
| Pior caso dessa diferença, a 95% | | | −9,5 | −10 |
| Tempo com caçadores | 78,6% | 77,3% | +1,3 (3,9) | −5 |
| Tempo com nadadores | 86,7% | 89,7% | −3,0 (3,7) | −5 |
| Bichos | 222 | 215 | +7 (7) | −10% |
| Espécies | 7,7 | 7,2 | +0,5 (0,4) | −10% |

Cumpriu todos os limites, mas o do pior caso por meio ponto. E se o cuidado se espalhasse? Com todos a nascer com o gene em 0,5, em 10 ilhas (91 a 100) durante 10 anos, os três modos de vida conviveram 25% do tempo, contra 43% no controlo (−17 pontos, erro-padrão 9). Esta prova não decidia nada e é pequena, mas é um aviso. Como o cuidado não traz ganho que se veja e não se pode desfazer numa ilha que já vive, ficou desligado por omissão. Essa cautela foi decidida depois de ver os números; o critério, sozinho, deixava-o ligar.

**A amostra foi encurtada.** Estavam previstas 80 ilhas. A meio, foi-me pedido que fizesse menos simulações, e parei antes de ver qualquer resultado. O erro-padrão da convivência ficou perto de 5 pontos, em vez de 4. As provas secundárias também encolheram: a direta de 24 sementes para 10 e de dois valores do gene para um, a do gene espalhado de 16 para 10.

O que isto **não** mostra: que cuidar nunca compense. Uma vantagem ou um custo pequenos passavam despercebidos, só experimentei uma maneira de cuidar, e os bichos não têm nenhum sentido que lhes diga que uma cria é sua, por isso não podem aprender a ficar por perto. Também nada diz sobre ilhas com mais de 30 anos.

## Se reconhecerem a família, poupam-na?

Não vi que o aprendessem. Os bichos já sentem se o vizinho é da mesma espécie. Aqui o mesmo sentido passa a valer 1 para mãe, cria e irmãos, e 0,5 para o resto da espécie. No controlo falso o 1 acende-se com frequência parecida (38% dos encontros, contra 45%), mas para desconhecidos sorteados. Dez ilhas (sementes 531 a 540), 20 anos, com o gene do cuidado ligado nas três versões e o critério escrito antes. No fim pergunta-se a cada bicho, no mesmo encontro, se morde o vizinho quando ele é «da espécie» e quando é «da família», sem mudar mais nada:

| | Família | Sinal falso | Como hoje |
|---|---|---|---|
| Mudança na parte dos que mordem, por o vizinho ser família | +0,9 pontos | −2,1 pontos | |
| Gene do cuidado, nos dois últimos anos | 0,17 | 0,16 | 0,18 |
| Tempo em que os três modos de vida convivem | 54% | 66% | 59% |
| Bichos | 204 | 236 | 240 |

- **Poupam a família?** Não se viu. Esperava uma diferença negativa e saiu +3,0 pontos (erro-padrão 1,8), que não se distingue do acaso.
- **O cuidado vinga quando os pais reconhecem as crias?** Também não se viu: +0,005 (erro-padrão 0,05). Tinha suspeitado de que era por isso que o cuidado não evoluía, e esta experiência não me dá razão.
- **Faz mal à ilha?** Viveram lá menos 36 bichos (erro-padrão 15), menos 15%, quando o limite era perder 10%. Falhou.

Por isso o sentido não ficou disponível em ilha nenhuma. O que isto **não** mostra: que nunca aprendessem, com mais tempo. Vinte anos podem ser poucos para dar significado novo a um sentido que os antepassados já usavam para outra coisa.

## Usam a memória que têm?

Não sei. Os números apontam para um pouco, mas não chegam ao critério. Duas das saídas do cérebro voltam a entrar no instante seguinte: é a única maneira que um bicho tem de guardar alguma coisa. Em dez ilhas novas com dez anos (sementes 591 a 600), ponho os bichos a competir com cópias suas em que essas duas entradas dão sempre o valor médio, em seis provas de meio ano por ilha. Critério escrito antes: a parte dos que esquecem tem de ficar abaixo de 50% por mais de 2,3 erros-padrão entre ilhas.

| | Parte que fica para eles, em média (erro-padrão) | Ilhas abaixo de 50% |
|---|---|---|
| Memória apagada | **45,6%** (2,0) | 7 em 10 |
| Nada apagado (controlo) | 50,0% (1,4) | 5 em 10 |

A perda está a 2,25 erros-padrão, abaixo do limite de 2,3. **Correção:** publiquei primeiro 2,33 e a conclusão «passou à justa». Tinha arredondado o valor de cada ilha antes de fazer a conta. Sem arredondar não passa, e a conclusão mudou. O que isto **não** mostra é que se lembrem de lugares ou de acontecimentos. Um número que passa de um instante para o outro também serve para coisas mais simples, como não mudar de ideias a cada passo.

## A memória vale mais quando a comida tem lugar e hora?

Não sei, e nada aponta para aí. Uma ilha onde há fruta por todo o lado e todo o ano dá poucos motivos para alguém se lembrar. Por isso fiz ilhas em que as bananeiras só crescem em sete pomares, e cada pomar dá a fruta toda num quarto do ano, sempre o mesmo. Repeti a prova anterior nas mesmas dez sementes (591 a 600), com evolução e provas nos pomares. Critério escrito antes: apagar a memória tem de custar mais nos pomares do que nas ilhas normais, por mais de 2,3 erros-padrão, emparelhando por semente.

| Parte que fica para eles, em média (erro-padrão) | Ilhas normais | Pomares |
|---|---|---|
| Memória apagada | 45,6% (2,0) | 47,5% (1,9) |
| Nada apagado (controlo) | 50,0% (1,4) | 51,1% (1,9) |

A diferença até foi ao contrário do que eu esperava: apagar a memória custou menos 1,9 pontos nos pomares (erro-padrão 3,2), que não se distingue do acaso. Com este erro, só se veria um efeito de uns 7 pontos ou mais.

Há duas razões possíveis, que não testei. Dez anos podem ser poucos para aprender um calendário. E nenhum sentido lhes diz em que altura do ano estão, por isso um pomar vazio não lhes diz quando volta a dar. A regra dos pomares ficou só nas experiências: nenhuma ilha a usa.

## Aprendem a migrar?

**Sim, mudam de rumo. Se isso lhes serve, não sei.** Pus a fruta a amadurecer numa faixa que atravessa a ilha de leste para oeste e volta, todos os anos, sem mudar o que cada árvore dá num ano. Os bichos receberam dois sentidos: a estação e uma bússola. Ninguém lhes disse que os dois juntos apontam para onde vai a fruta. No controlo cada bicho tem os dois desacertados, sempre pelo mesmo tanto. Dez ilhas por braço (sementes 651 a 660), 15 anos, com o [critério](experiencias/2026-12-25-migracao.md) escrito antes.

| | Sentidos certos | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| **Rumo: parte do caminho feita para o lado para onde a fruta vai (decide)** | 8,7% | 5,0% | **+3,7 pontos** (1,3), ou 2,9 erros-padrão |
| Habitantes | 232 | 215 | +17 (14) |
| Descendentes que ficam às cópias com os dois sentidos calados | **62%** (4) | 52% (3) | |

O controlo também não dá zero: vai-se um pouco atrás da fruta só por a comer. Os sentidos acrescentam o resto.

**O que não bate certo.** Se seguir a fruta ajudasse, as cópias sem os sentidos deviam perder. Ganharam: 62%, a 2,95 erros-padrão de metade, para o lado contrário. Suspeitei das provas. A estação diz para onde a faixa se move, e não onde está, e nas provas largam-se os bichos pela ilha toda. Escrevi um [segundo critério](experiencias/2026-12-25-migracao-2.md) e repeti em dez ilhas novas (691 a 700), largando-os também só junto à fruta:

| Descendentes que ficam aos calados | Parte (erro-padrão) | Resposta |
|---|---|---|
| Largados pela ilha toda: repete-se? | 57% (3), ou 2,1 erros-padrão | Não sei |
| Largados junto à fruta: os sentidos servem? | 54% (3) | Não sei |
| Diferença entre os dois | −2,6 pontos (2,8) | Não sei: a minha suspeita não se confirmou |

Fica por explicar porque é que um comportamento que evoluiu não dá vantagem nas provas. Uma prova dura um ano, com bichos de muitas linhagens misturadas, e pode medir outra coisa. Também não é memória: a idade média dos vivos anda por um décimo de ano, e quase ninguém vê a volta inteira. O que muda é o instinto, de geração em geração. A regra ficou só nas experiências.

## Lembram-se de um lugar?

**Se lhes derem com que, voltam mais a ele. Se isso os ajuda a viver, não sei.** Nas ilhas de sempre, um bicho que se afasta de uma boa árvore não tem maneira de saber para que lado ela ficou. Nesta experiência passa a sentir para que lado está o sítio da sua última refeição, e o cérebro faz disso o que quiser. Quem volta e não encontra nada esquece-o, porque a fruta acaba e as árvores morrem. No controlo a direção vem rodada, por um ângulo sorteado para cada bicho. Dez ilhas por braço, 10 anos, duas séries com sementes diferentes e critérios escritos antes: a [primeira](experiencias/2026-12-25-lugar.md) (711 a 720) e a [repetição](experiencias/2026-12-25-lugar-2.md) (731 a 740).

| Sítio verdadeiro menos controlo (erro-padrão) | Primeira | Repetição |
|---|---|---|
| Descendentes que ficam às cópias sem o sentido | −7,9 pontos (2,8) | −6,5 pontos (3,5) |
| Parte do caminho feita de volta ao sítio, de quem está longe | +8,1 pontos (3,6) | **+9,2 pontos** (3,8) |
| Distância média ao sítio (não decide) | −6 (4) | −14 (3) |

**Serve-lhes?** Não sei. A primeira série pedia também que as cópias sem o sentido ficassem abaixo de metade dos descendentes, e ficaram com 47,4% (2,5), que não chega. Na repetição só contava a diferença para o controlo, e ficou a 1,9 erros-padrão, quando eram precisos 2,3. As duas séries apontam para o mesmo lado, mas nenhuma cumpriu o critério que tinha.

**Voltam mais?** Sim na repetição, a 2,44 erros-padrão. Na primeira tinha ficado em 2,23, logo abaixo do limite. Mesmo assim, quem já está longe da última refeição continua, em média, a afastar-se dela: afasta-se é menos.

**Saber mal parece pior do que não saber.** No controlo da primeira série, quem perdia o sentido falso ficava com 55% dos descendentes (1,5). Na repetição foram 53% (2,0), que já não se distingue de metade.

É o mesmo que se viu na migração: um sentido novo muda o que os bichos fazem, e não consigo mostrar que os faça viver melhor. Nada disto passa para as crias. A regra ficou só nas experiências.

## Compensa ensinar o caminho aos filhos?

**Não sei, e se compensa é pouco.** Na experiência anterior cada um só sabe onde ele próprio comeu. Aqui a mãe passa à cria, à nascença, o sítio da sua última refeição. Largo duas equipas com cérebros sorteados dos mesmos bichos, sem diferenças de ADN: só numa as mães ensinam. O que as separar é o ensino ou a sorte. Dez ilhas (sementes 751 a 760), dez anos a evoluir com ensino, dez provas de meio ano por versão, com o [critério](experiencias/2026-12-25-ensino.md) escrito antes.

| O que a mãe ensina | Descendentes que ficam à equipa que ensina (erro-padrão) |
|---|---|
| **O sítio certo (decide)** | **51,5%** (1,4), ou 1,1 erros-padrão acima de metade |
| Um sítio errado, à mesma distância | 51,3% (1,0) |
| Nada: as duas equipas são iguais | 52,0% (0,9) |

Entre ensinar o certo e o errado há 0,2 pontos de diferença (1,4). Nem o ensino certo ajudou nem o errado estragou, em cerca de nove mil lições por ilha. Entre ensinar o certo e não ensinar há −0,5 pontos (1,4), e uma vantagem de mais de uns três pontos teria provavelmente aparecido.

Reparo também na última linha: duas equipas iguais deviam ficar em 50%, e ficaram a 2,27 erros-padrão disso. O limite que tinha marcado para desconfiar da prova era 2,3. Não encontrei razão para a segunda equipa ter vantagem, e no controlo da experiência da memória, com vinte ilhas ao todo, tinha ficado em 50,0% e 51,1%. Fica a nota: desvios de um ou dois pontos nestas provas não querem dizer nada.

Uma razão possível, que não testei: a cria nasce ao pé da mãe, e a mãe costuma andar perto de onde comeu. O que ela tem para ensinar, a cria quase o vê. O ensino pode valer mais onde o que se sabe está longe do sítio onde se nasce.

## Alguém vive do que os outros deixam?

Alguns, sim. Segui cada pedaço de carne durante um ano, desde quem morreu até quem o comeu, em seis ilhas novas com 15 anos (sementes 581 a 586) e numa cópia da ilha viva, do ano 162. Só conto quem comeu o bastante para ter uma dieta. Isto descreve, não põe nada à prova, e não houve critério escrito antes. Numa das ilhas (584) não havia caçadores. Nas outras:

| De onde vem a energia dos caçadores | 581 | 582 | 583 | 585 | 586 | Ilha viva |
|---|---|---|---|---|---|---|
| Carne de quem mataram | 3% | 23% | 38% | 30% | 32% | 29% |
| Carne de quem outro matou | 1% | 14% | 22% | 14% | 14% | 7% |
| Carne de quem morreu sozinho | 23% | 8% | 3% | 3% | 3% | 4% |
| Fruta e algas | 73% | 56% | 37% | 53% | 51% | 60% |
| **Caçadores que vivem sobretudo de restos** | **9%** | **13%** | **19%** | **9%** | **11%** | **5%** |

Ninguém criou necrófagos: há carne no chão, e alguns chegam lá primeiro. Também se vê que «caçador» é um nome generoso. Conto como tal quem tem dieta acima de 0,45, e em cinco das seis ilhas mais de metade da energia deles vem de plantas. Na 581 quase nem caçam: a carne que comem é de quem morreu sozinho. Entre os nadadores, os que vivem de restos nunca passam de 3%.

## Uma ilha ou um mundo?

O que esperava: que viajar pouco entre ilhas desse mais variedade do que nunca viajar e do que viajar muito. **Não o consegui mostrar.** Cinco ilhas diferentes vivem ao mesmo tempo durante 25 anos. A partir do ano 5, um bicho e os três vizinhos mais próximos são de vez em quando levados numa jangada para outra. Conto os grupos de bichos parecidos (com cinco ou mais) nas cinco ilhas juntas, em média, nos últimos dez anos. O critério ficou escrito antes de correr: as duas diferenças tinham de passar 2,3 erros-padrão.

| Jangadas por ilha e por ano | Grupos no conjunto | Em cada mundo (sementes 461 a 464) | Grupos por ilha | Diferença genética entre ilhas |
|---|---|---|---|---|
| Nenhuma | 30,7 | 33,7 · 25,3 · 22,3 · 41,6 | 6,1 | 3,4 |
| 0,5 | 26,2 | 26,9 · 28,1 · 27,7 · 22,1 | 5,5 | 3,1 |
| 12 | 25,6 | 24,7 · 23,4 · 40,3 · 13,8 | 6,8 | 2,5 |

Poucas viagens deram 4,5 grupos a menos do que nenhuma (erro-padrão 5,6) e 0,7 a mais do que muitas (erro-padrão 4,6). Quatro mundos é uma amostra pequena, encurtada de dez antes de ver resultados, e o acaso muda tanto de um mundo para outro que só um efeito enorme se veria. Isto não mostra que viajar conte, nem que não conte: com estes números não sei. A última coluna desce com as viagens, como seria de esperar, mas não fazia parte da pergunta.

## Porque é que as ilhas velhas param?

**Travam a própria evolução.** Cada bicho tem um gene que diz quanto mudam as crias. Olhei para o fundador de cada espécie com nome, em cinco ilhas que estavam a correr. Entre parênteses, quantas espécies nasceram nesses vinte anos:

| Gene da mutação, de 0 a 1 | natal-2026 | dois-mundos | mares | jardim |
|---|---|---|---|---|
| Anos 1 a 20 | 0,53 (38) | 0,50 (26) | 0,72 (98) | 0,53 (50) |
| Anos 41 a 60 | 0,20 (10) | 0,41 (19) | 0,72 (114) | 0,55 (32) |
| Anos 81 a 100 | 0,20 (8) | 0,27 (16) | 0,38 (37) | 0,83 (117) |
| Anos 121 a 140 | 0,11 (7) | 0,12 (12) | 0,27 (14) | |
| Anos 221 a 240 | 0,07 (6) | 0,10 (12) | | |

Nas três mais velhas o gene desceu e nasceram menos espécies. No jardim subiu, e nasceram mais. A quinta, um mundo grande com 29 anos, ainda não tem passado que chegue: 0,64 e depois 0,58. Isto é só olhar para ilhas diferentes entre si, e uma espécie é um grupo que se afastou nos genes: é natural que com menos mutação nasçam menos.

Para saber se a descida é coisa do acaso, soltei o travão. Peguei na natal-2026 no ano 238, pus esse gene a 0,5 em todos os bichos e deixei correr cinco futuros diferentes, ao lado de cinco sem mexer em nada ([critério](experiencias/2026-12-25-travao.md)).

| Média de cinco futuros, 25 anos | Solta | Sem mexer |
|---|---|---|
| Gene da mutação no princípio | 0,50 | 0,07 |
| Gene da mutação no fim | **0,29** (0,05) | 0,06 (0,00) |
| Espécies novas por cinco anos, do princípio para o fim | 13, 9, 7, 8, 6 | 5, 4, 5, 3, 3 |
| Chegam à comida que veem, no fim | 97% | 100% |

**A ilha volta a travar? Sim.** Desceu nos cinco futuros, a 4,5 erros-padrão. **A novidade dura? Não sei.** Do ano 11 em diante nasceram mais 9,6 espécies na solta, mas a 1,8 erros-padrão, e metade da conta vem de um só futuro. Tudo isto vale para esta ilha, porque são futuros da mesma.

A minha leitura, que esta experiência não prova: quando quase todos já vivem bem, uma cria diferente sai quase sempre pior, e ficam as famílias que menos mudam. O que falta a uma ilha velha não seria tempo nem mutação, seria um mundo que mudasse.

## E num mundo que muda, a ilha não trava?

**Não sei, e nada aponta para o que eu esperava.** Se as ilhas travam por o mundo estar parado, deviam travar menos onde ele muda. Fiz ilhas em que o clima inteiro aquece e arrefece, numa volta de 20 anos, e comparei-as com as mesmas ilhas de clima parado. Dez sementes, 30 anos ([critério](experiencias/2026-12-25-eras.md)).

| | Com eras | Paradas | Diferença (erro-padrão) |
|---|---|---|---|
| Gene da mutação, anos 21 a 30 | 0,44 | 0,49 | −0,05 (0,05) |
| Espécies com nome, anos 11 a 30 | 67 | 66 | +1 (14) |

O gene desceu nas duas, e a diferença, se existir, vai ao contrário do que eu pensava. Com estes números, um ganho maior do que 0,06 por causa das eras é pouco provável nestes 30 anos. Quanto às espécies, a conta varia tanto de ilha para ilha que não exclui quase nada.

Isto não explica porque é que as ilhas travam. Só tira força à minha explicação, pelo menos para eras como estas. O mesmo gene governa o corpo e o cérebro, e uma ideia que fica por testar é ser o cérebro a puxá-lo para baixo: o clima pede corpos novos, mas uma cria com o cérebro trocado deixa de saber comer.

## Quem trava a ilha, o corpo ou o cérebro?

**O cérebro, sozinho, chega para a travar. Que o corpo não trave, não sei.** Um só gene diz quanto mudam as crias no corpo e no cérebro. Separei-os: em duas ilhas velhas pus o gene a 0,5 em todos e deixei-o mandar só no corpo, só no cérebro ou em nada. O resto mudava sempre como se ele valesse 0,5. Cinco futuros de 25 anos para cada caso ([critério](experiencias/2026-12-25-cerebro.md)).

| Gene ao fim de 25 anos (erro-padrão) | natal-2026 | dois-mundos |
|---|---|---|
| Só manda no cérebro | **0,19** (0,05) | **0,24** (0,05) |
| Só manda no corpo | 0,48 (0,04) | 0,39 (0,08) |
| Não manda em nada | 0,47 (0,03) | 0,49 (0,02) |

**Cada parte, sozinha, trava?** O cérebro sim, nas duas ilhas, a 5,1 e 4,3 erros-padrão do acaso. O corpo não se viu que travasse em nenhuma.

**É o cérebro mais do que o corpo?** Pelo critério, não sei. Tinha de se ver nas duas ilhas: na natal-2026 a diferença está a 4,4 erros-padrão, mas na dois-mundos só a 1,5.

Faz sentido com o resto. Os bichos destas ilhas quase nunca falham a comida que veem, e uma cria com o cérebro trocado tem muito a perder. Se for assim, o corpo muda pouco por ir preso ao mesmo gene. Na vida real também não há um botão único para tudo: há partes do ADN que mudam mais do que outras. Dar um gene a cada parte fica para uma próxima regra.

## Porque é que quem chega de jangada não fica?

Entre os anos 119 e 123 da ilha viva, o mar trouxe quatro jangadas com bichos de terra, e nenhuma pegou. Suspeitei dos caçadores. Numa cópia da ilha do ano 133 repeti a chegada dez vezes, com sorte diferente, em dois mundos: tal como estava, e sem os caçadores desse dia. Nos dois tirei antes os poucos bichos de terra que lá viviam, para só contar os que chegam. Critério fixado antes: descendentes vivos ao fim de um ano, com mais de 2,3 erros-padrão entre os dois mundos, e a maior parte das mortes por dentada.

| | Com caçadores | Sem caçadores |
|---|---|---|
| Chegadas que ainda tinham descendentes ao fim de um ano | 1 em 10 | **7 em 10** |
| Descendentes vivos, em média | 1,7 | 14,4 |
| Mortos à fome | 46 | 110 |
| Mortos por caçadores da ilha | 67 | 0 |
| **Mortos por companheiros de jangada ou descendentes deles** | **81** | **681** |

Os caçadores contam: sem eles ficam mais 12,7 descendentes por chegada (erro-padrão 4,7). Mas são só metade da resposta, e a outra metade não a previa: **os recém-chegados comem-se uns aos outros**, e mesmo com caçadores por perto isso mata mais do que eles. A jangada traz o último modo de vida terrestre que prosperou, e esse já quase vivia de carne (dieta 0,41, quando a partir de 0,45 conto um bicho como caçador).

O que isto **não** mostra: o que aconteceria noutra ilha ou noutro ano, porque as dez chegadas partem todas do mesmo dia. E tirar os caçadores também deixa mais espaço e comida, não só mais segurança.

## Usam os dez neurónios que têm?

Quase não. Todos os cérebros têm dez neurónios no meio, e antes de os deixar crescer quis saber se estes chegam a ser precisos. Numa cópia da ilha viva, do ano 133, calo um neurónio de cada vez: em vez do que calculava, dá sempre o valor médio que tinha. Ponho esses bichos contra os mesmos bichos intactos, em 10 provas de meio ano. Um neurónio faz falta se a parte dos calados ficar abaixo de 50% por mais de 2,8 erros-padrão, porque são dez perguntas de uma vez.

| Neurónio calado | Parte que fica para os calados (erro-padrão) |
|---|---|
| 5 | 23% (2) |
| 1 | 30% (3) |
| 8 | 33% (4) |
| 4 | 37% (3) |
| 7 | 37% (4) |
| 9 | 40% (4) |
| 3 | 39% (4), à justa abaixo do critério |
| 0 | 50% (4) |
| 2 | 50% (4) |
| 6 | 58% (4) |
| Nenhum (controlo, 20 provas) | 48% (3) |
| Os seis que fazem falta, todos ao mesmo tempo | **2%** (1) |
| Os outros quatro (0, 2, 3 e 6), todos ao mesmo tempo | 42% (4) |

Seis neurónios fazem falta de certeza, e sem eles não há bicho que se aguente. Os outros quatro, juntos, valem pouco ou nada: a perda ficou mesmo em cima do limite de dois erros-padrão, sem o passar. Há, portanto, espaço livre nos cérebros de hoje, e dar-lhes mais neurónios sem lhes dar problemas mais difíceis não parece prometedor.

O que isto **não** mostra: que um cérebro maior nunca compense, nem o que se passa noutras ilhas. E os números dos neurónios só valem para as três espécies aparentadas que viviam nesse dia.

## Bichos e bananeiras mudam-se uns aos outros?

**Não sei.** O clima muda as bananeiras; que os bichos as mudem, não o consegui ver. Cada bananeira passou a ter quatro genes: polpa (frutos grandes e raros, ou pequenos e muitos), casca (o fruto dura mais e resiste a corpos pequenos, mas há menos), raiz (funda aguenta a seca e dá menos no resto do tempo) e cor, que não faz nada. Uma árvore nova herda da mãe, com pequenas mudanças. As regras completas e o [critério](experiencias/2026-12-25-bananeiras.md) ficaram escritos antes de validar. Foram dez ilhas por braço (sementes 511 a 520), 20 anos cada, comparadas semente a semente. Os genes são a média dos últimos cinco anos.

**Adaptam-se ao clima? Sim.** Com o dobro das secas (9,6 em vez de 4,9 por ilha), as raízes ficam mais fundas:

| Gene | Secas normais | O dobro das secas | Diferença (erro-padrão) | Preciso |
|---|---|---|---|---|
| **Raiz** | 0,57 | 0,67 | **+0,107** (0,030), ou 3,6 erros-padrão | 2,3 |

Aconteceu em 9 ilhas de 10. A regra que mais deve pesar aqui fui eu que a pus: numa seca, uma árvore de raiz curta pode morrer. O que se vê é que 20 anos, poucas gerações de árvores, chegam para a ilha responder a isso.

**Adaptam-se aos bichos? Não sei.** Quase todas as árvores nascem de fruta comida, por isso os bichos podiam escolher, sem querer, que árvores têm descendência. No controlo, a árvore nasce no mesmo sítio e com a mesma frequência, mas herda de um fruto sorteado entre os que há na ilha:

| Gene | Herda do fruto comido | Herda de um fruto ao acaso | Diferença (erro-padrão) | Preciso |
|---|---|---|---|---|
| Polpa | 0,60 | 0,61 | −0,006 (0,032) | 2,7 erros-padrão |
| Casca | 0,48 | 0,51 | −0,030 (0,064) | 2,7 erros-padrão |
| Raiz (não decide) | 0,57 | 0,59 | −0,026 (0,044) | |

**Faz mal à ilha? Também não sei.** Dos anos 3 aos 20:

| | Com ADN | Sem ADN | Diferença (erro-padrão) | Pior caso a 95% | Limite |
|---|---|---|---|---|---|
| Os três modos de vida convivem | 53,8% | 62,1% | −8,3 pontos (13,5) | −33 | −10 |
| Habitantes | 218 | 218 | 0 (24) | −43, ou −20% | −10% |
| Bananeiras (não decide) | 116 | 126 | −10 (17) | | |

Não desceu nada que se distinga do acaso, mas a incerteza é muito maior do que o limite. Dez ilhas por braço era o máximo que podia usar. Só mostram efeitos grandes, e um dano ou uma escolha moderados passavam despercebidos. Por isso, e porque assim ficou decidido antes, o ADN das bananeiras está desligado por omissão.

O que isto **não** mostra: que os bichos não mudem as árvores. Um bicho só percebe a planta mais próxima e come tudo aquilo em que toca, por isso escolhe pouco, e 20 anos são poucas gerações de árvores. Também não estudei o sentido contrário, se os bichos mudam por causa dos frutos: para isso era preciso outra experiência.

## Aparecem tipos diferentes de árvores?

**Ainda não.** As árvores do frio ficam diferentes das do calor, mas passa-se de umas para as outras aos poucos, sem um vazio que faça dois tipos. As bananeiras com ADN tinham todas o mesmo modo de vida. Juntei-lhes dois genes em que ninguém pode ser bom em tudo: o clima, que é a temperatura de que a árvore gosta, e a época, a altura do ano em que dá fruta. Nenhum cria comida num ano normal, só muda quem a dá e quando. As regras e o [critério](experiencias/2026-12-25-tipos.md) ficaram escritos antes de validar. Dez ilhas por braço (sementes 631 a 640), 30 anos, comparadas semente a semente, com médias dos últimos cinco anos. Todas têm um oeste gelado e um leste quente.

**O gene do clima separa-se entre os dois lados? Sim.**

| Gene do clima, de 0 (frio) a 1 (quente) | As árvores sentem o clima | O gene não faz nada | Diferença (erro-padrão) |
|---|---|---|---|
| Terço oeste | 0,31 | 0,46 | −0,154 (0,068) |
| Terço leste | 0,68 | 0,53 | +0,150 (0,066) |
| **Leste menos oeste** | **0,37** | **0,07** | **+0,303** (0,087), ou 3,5 erros-padrão; eram precisos 2,3 |

Aconteceu em 8 ilhas de 10. Isto mostra que a regra que escrevi tem tempo de atuar em 30 anos, apesar de os bichos levarem sementes de um lado para o outro. Não é uma surpresa: a vantagem fui eu que a pus.

**As épocas espalham-se mais ou menos do que a cor? Não sei.** A distância média entre duas árvores foi de 0,212 na época e de 0,217 na cor (0,25 seria haver de tudo). A diferença é de −0,005 (erro-padrão 0,010), meio erro-padrão. Contra 200 genes de sombra, que são uma medida mais certa do acaso do que uma só cor, dá o mesmo: −0,004 (0,010).

**Apareceram tipos?** Nenhuma notícia em 20 ilhas. Um tipo são dois grupos separados por um vazio que dura dez anos. Nos genes de sombra, que não fazem nada, a mesma regra dava a notícia em 1,5% dos casos na época e em 3,5% no clima, em 30 anos. A cor, sozinha, enganava-a numa das 20 ilhas. Numa ilha que viva séculos o acaso tem mais ocasiões, por isso a crónica nunca jura que foi a ilha a escolher.

**A comida ficou igual?** A fruta por árvore foi de 172 por ano com o gene a funcionar e de 170 sem ele (diferença +2, erro-padrão 4). Habitantes: +16 (10). Convivência dos três modos de vida: +6 pontos (11). Com esta incerteza, um dano moderado passava despercebido.

**Uma coisa que não procurava.** As árvores de verão quase desaparecem. Começam por ser 26% e no fim são 10% com o clima a funcionar e 13% sem ele, enquanto as de inverno e primavera passam de metade a 73%. A cor não mostra nada tão constante. Talvez a fruta que cai quando há pouca seja mais procurada, e as sementes dela vão mais longe. Vi isto depois de olhar para os números, sem critério escrito, por isso é uma pista e não um resultado.

**O que correu mal.** A minha primeira regra para reconhecer tipos (um vazio de 0,15 durante cinco anos) era má: na afinação, o acaso enganava-a em quase um quarto dos casos, porque ao fim de uns anos as árvores descendem todas de poucas famílias. Apertei-a antes de validar. A medida do espalhamento também foi mal escolhida: diz se há de tudo, mas não se todas as épocas foram para o mesmo lado, que parece ter sido o que aconteceu.

O que isto **não** mostra: que os tipos nunca apareçam. A temperatura muda aos poucos de uma ponta à outra e por isso há sempre lugar para árvores do meio. Com uma fronteira mais brusca, ou mais tempo, podia ser diferente.

## Um norte chuvoso e um sul seco mudam a ilha?

**Muda as árvores, sim. Os bichos, não sei.** A norte há muita fruta, a sul pouca e em aguaceiros, e lá as raízes fundas rendem mais. Dez ilhas, 20 anos, cada uma com e sem a regra ([critério](experiencias/2026-12-25-chuva.md)).

| Terço sul menos terço norte | Com chuva desigual | Sem ela | Diferença (erro-padrão) |
|---|---|---|---|
| Raiz das árvores | +0,166 | 0,000 | **+0,166** (0,042) |
| Parte da diferença genética dos bichos que vem do lado | 8,9% | 11,6% | −2,8 pontos (2,8) |

**As árvores do sul enterram mais as raízes.** A diferença está a 3,9 erros-padrão, e vai nesse sentido em nove das dez ilhas. A vantagem da raiz no seco fui eu que a pus na regra; o que se vê aqui é que a evolução a encontra em 20 anos, apesar de os frutos viajarem e misturarem as famílias.

**Os bichos de terra não se separam que se veja.** Só nove pares contam: na ilha 825, com chuva desigual, nunca houve oito bichos de terra em cada ponta ao mesmo tempo.

**Uma coisa que não procurava.** Com chuva desigual vivem menos bichos: 152 em vez de 191. No sul os de terra são metade, 14 em vez de 28, e no norte ficam quase na mesma, 21 e 18. A abundância de um lado parece não pagar a falta do outro. Não era uma pergunta desta experiência, por isso é só uma pista.

## O mar que sobe e desce faz espécies novas?

**Não sei, e se faz alguma coisa parece ser o contrário.** A parede da segunda experiência foi desenhada por mim, e a natureza faz as suas com o mar. Aqui ele sobe durante anos, parte a ilha em dois pedaços grandes e volta a descer, num ciclo de 40 anos. Foram dez ilhas por braço (sementes 571 a 580), 43 anos cada, comparadas semente a semente no mesmo terreno. As dez partiram-se, entre os anos 9 e 14, e voltaram a juntar-se 13 a 22 anos depois. As regras e o [critério](experiencias/2026-12-25-mar.md) ficaram escritos antes de validar.

Com menos terra há menos bichos, e com menos bichos contam-se menos espécies só por isso. Por essa razão conto quantas espécies com nome se esperam ao sortear sempre 50 bichos. No terceiro braço o mar também sobe, mas enquanto a terra está partida trocam-se todos os dias bichos dos dois lados, como se houvesse barcas: perde-se a mesma terra, sem haver separação.

| Espécies em 50 bichos | Mar vivo | Mar parado | Com barcas | Vivo menos parado (erro-padrão) | Vivo menos barcas |
|---|---|---|---|---|---|
| **Ciclo inteiro, anos 3 a 43 (decide)** | 6,4 | 7,2 | 5,9 | **−0,9** (0,5), ou 1,8 erros-padrão | +0,5 (0,3) |
| Só enquanto a terra está partida | 6,3 | 7,7 | 5,3 | −1,5 (0,6) | +0,9 (0,4) |

Eram precisos 2,3 erros-padrão para qualquer dos lados. Em 8 ilhas de 10 houve menos espécies com o mar vivo, mas isso não chega para o afirmar.

**Depois de a terra se juntar, a diferença desfaz-se.** A medida é a da parede: que parte da diferença genética entre bichos de terra só existe por viverem em lados opostos.

| | Mar vivo | Mar parado | Diferença (erro-padrão) |
|---|---|---|---|
| Últimos três anos partida | 62% | 28% | **+34 pontos** (7) |
| 1 a 3 anos depois de se juntar (9 ilhas) | 50% | 27% | +21 pontos (8) |
| **4 a 6 anos depois (decide)** | 28% | 29% | **−1 ponto** (7) |

O mar separa tão bem como a parede: enquanto está em cima, as espécies que vivem nos dois lados passam de 1,2 para 0,2. Mas cinco anos depois já não se nota. A descida desde o fim da separação é de 34 pontos (erro-padrão 8).

**Faz mal à ilha? Também não sei.**

| | Mar vivo | Mar parado | Diferença (erro-padrão) | Pior caso a 95% | Limite |
|---|---|---|---|---|---|
| Os três modos de vida convivem | 73,5% | 79,2% | −5,8 pontos (6,0) | −17 | −10 |
| Habitantes | 212 | 218 | −7 (9) | −22, ou −10,3% | −10% |

**O que não esperava.** Nada disto estava no critério, por isso são observações e não provas:

- Perder terra parece custar espécies, e a separação parece devolver só uma parte. Com barcas, em que só se perde a terra, houve menos 1,4 espécies do que com o mar parado (erro-padrão 0,4). Esperava que a separação ganhasse à falta de terra.
- As diferenças parecem acabar mais por substituição do que por mistura. Um ano depois de a terra se juntar, em 7 ilhas de 10 ainda viviam descendentes, por linha materna, dos bichos de terra dos dois lados. Dez anos depois, só numa. Com o mar parado também se perdem, mais devagar: de 10 ilhas para 3.
- Um lado pode ficar vazio. Enquanto a terra esteve partida, só em 74% do tempo houve pelo menos 8 bichos de terra de cada lado, contra 95% com o mar parado.

O que isto **não** mostra: que o mar não faça espécies. Dez ilhas só deixam ver efeitos grandes, vi um só ciclo, e contar espécies na ilha toda é outra pergunta do que ver se os dois lados se afastam, e isso afastaram-se. Os terrenos também foram escolhidos por se partirem bem, e não representam as outras ilhas.

## Correr cansa: aparecem a chita e o caçador por exaustão?

**Não os vi aparecer mais do que ao acaso.** Até aqui corria-se à velocidade máxima para sempre. Com esta regra há um fôlego que se gasta, e um gene escolhe entre arrancar muito depressa e aguentar muito tempo. Todos nascem com ele a meio. Foram dez ilhas por braço (sementes 671 a 680), 30 anos cada, comparadas semente a semente. As regras e o [critério](experiencias/2026-12-25-folego.md) ficaram escritos antes de validar, e os números da regra são os primeiros que experimentei.

**Na ilha, afastam-se do meio?** A medida é a distância média do gene a 0,5, nos últimos dez anos. No controlo todos se cansam por igual: o gene muda, mas não faz nada.

| | Com efeito | Sem efeito | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Caçadores | 0,192 | 0,208 | −0,016 (0,033) | 0,5 |
| Presas | 0,151 | 0,217 | −0,066 (0,041) | 1,6 |

Eram precisos 3,1 erros-padrão. **Não sei**, para uns e para outros. O acaso leva este gene quase tão longe como o faria uma seleção forte, e com dez ilhas isso esconde quase tudo. Também não se vê que se dividam em dois grupos. Um terço dos caçadores acabou do lado do arranque (35%), exatamente como no controlo (35%). Do lado da resistência ficaram 9%, contra 14%.

**E se o gene for sorteado?** No ano 30, em quatro cópias de cada ilha, sorteio a cada bicho o arranque (0,1), o meio (0,5) ou a resistência (0,9). Um ano depois conto os descendentes de cada um. Sem seleção, cabe um terço a cada valor.

| Parte dos descendentes | Arranque | Meio | Resistência | Os dois extremos juntos (erro-padrão) |
|---|---|---|---|---|
| Caçadores (9 ilhas) | 30% | 38% | 32% | 62,1% (5,3), quando sem seleção são 66,7% |
| Presas (10 ilhas) | 23% | 41% | 36% | **58,6%** (2,3) |

- **Entre as presas ganha o meio**, por 3,6 erros-padrão. Quem perde é sobretudo o arranque.
- **Entre os caçadores, não sei.** Nenhum dos três valores se distingue de um terço.
- **Uns e outros não são iguais.** O arranque deixa mais descendentes entre os caçadores do que entre as presas: 8,9 pontos de diferença (erro-padrão 3,6), ou 2,45 erros-padrão quando eram precisos 2,3. Passou por pouco. Não quer dizer que arrancar compense a quem caça, só que lhe custa menos do que a quem foge.

**Faz mal à ilha? Não sei, e há um sinal de alerta.**

| | Correr cansa | Não cansa | Diferença (erro-padrão) | Pior caso a 95% | Limite |
|---|---|---|---|---|---|
| Os três modos de vida convivem | 73,9% | 59,7% | +14,3 pontos (15,6) | −14 | −10 |
| Habitantes | 238 | 256 | −18 (13) | −43, ou −16,6% | −10% |

O alerta não estava no critério: o tempo com nadadores (15 ou mais) desceu de 97% para 84%, uma diferença de 13 pontos (erro-padrão 4,2). Vi muitas medidas, e uma destas pode aparecer por acaso, mas é grande e em nenhuma das dez ilhas subiu.

**Como acabam as perseguições** nas ilhas em que correr cansa, nos últimos dez anos. Cada número é a média das ilhas com pelo menos 20 perseguições desse tipo, com o erro-padrão. 30 instantes são um segundo, e um corpo médio tem 18 unidades de largura.

| Caçador | Ilhas | Dão em presa | Duram (instantes) | Correm (unidades) | As que dão em presa: duram | e correm |
|---|---|---|---|---|---|---|
| De arranque | 7 | 16% (5) | 47 (2) | 76 (4) | 44 (4) | 55 (5) |
| Do meio | 10 | 12% (4) | 46 (1) | 86 (4) | 43 (4) | 62 (6) |
| De resistência | 6 | 5% (5) | 47 (1) | 96 (5) | 41 (7), em 3 ilhas | 73 (5) |

As perseguições são curtas, segundo e meio, seja qual for o caçador. Não vi nenhuma maneira de caçar por exaustão: para isso, quem foge teria de se cansar primeiro, e não há tempo. Isto é descrição, e não prova. Estes caçadores vivem em ilhas diferentes, com outros cérebros e outras presas, e as diferenças entre linhas não estão testadas.

**O que não esperava, e o que correu mal.**

- **Os caçadores quase não descansam.** A qualquer hora, 47% deles têm menos de um décimo do fôlego, e os de arranque acabam as perseguições com 14%, em média. Sem descanso não há arranque: um bicho desses, sem fôlego, corre a pouco mais de metade da velocidade do corpo. Pode ser esta a razão de a vantagem não aparecer, mas não a testei.
- A primeira medida tinha pouca força, e eu já o sabia pela afinação. Só o sorteio do gene deu respostas.
- Uma ilha ficou fora da prova dos caçadores porque só tinha 8 no ano 30. Com ela, a diferença entre caçadores e presas seria de 8,0 pontos, 2,35 erros-padrão.

O que isto **não** mostra: que a chita e o caçador por exaustão não possam aparecer. Trinta anos podem ser poucos, a prova direta só vê um ano, e mede os genes em bichos com cérebros feitos a outra medida. Outros números para o cansaço dariam outra história.

## Asas, e uma copa a que só alguns chegam

**A evolução faz crescer asas mais do que o acaso. Que a maioria chegue a voar, não sei, e ao fim de 20 anos quem as tem deixa menos descendentes do que quem não as tem.** Na Terra cada invenção abre um sítio novo para viver. Aqui o sítio novo é a copa: parte da fruta fica lá em cima um dia antes de cair. Chega-se lá com um corpo grande, como a girafa, até meio da altura, ou com asas, até ao cimo. O gene começa a 0 em todos. As regras e o [critério](experiencias/2026-12-25-asas.md) ficaram escritos antes de validar. Foram dez ilhas por braço (sementes 891 a 900), 20 anos cada. No controlo a copa é a mesma e o gene muda, mas não faz nada nem custa nada.

**A evolução chega às asas?** Médias dos anos 16 a 20:

| | Com efeito | Sem efeito | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Gene das asas | 0,249 | 0,151 | **+0,098** (0,037) | 2,67 |
| Bichos com asa que chega para voar | 16,4% | 6,9% | +9,5 pontos (8,9) | 1,07 |

Eram precisos 2,3. Quanto ao gene, **sim**. Quanto ao voo, **não sei**: numa ilha podiam voar 55% e noutras duas quase ninguém. Em quatro das dez a crónica chegou a contar que havia um bando a voar.

**E se as asas forem sorteadas?** No ano 20, em quatro cópias de cada ilha, sorteia-se a cada bicho não ter asas, ter meia asa (salta até meio da copa) ou ter asa que voa, acertada ao corpo dele. Um ano depois contam-se os descendentes. Sem seleção cabe um terço a cada um.

| | Sem asas | Meia asa | Asa que voa |
|---|---|---|---|
| Parte dos descendentes (erro-padrão) | **48,1%** (3,2) | 25,1% (3,3) | 26,8% (4,1) |

**Ganha quem não tem asas**, por 4,7 erros-padrão à meia asa e 3,2 à que voa. **Não vi um vale** entre não ter asas e voar: a meia asa não fica abaixo da que voa (−1,7 pontos, erro-padrão 6,7). Perdem as duas. O salto mais caro é o momento em que se passa a voar, porque estar no ar duplica o que o corpo gasta parado.

**As duas respostas parecem contradizer-se.** Isto já não estava no critério: vi-o depois, ano a ano.

| Gene médio | Ano 1 | 3 | 5 | 8 | 12 | 15 | 20 |
|---|---|---|---|---|---|---|---|
| Com efeito | 0,02 | 0,23 | 0,37 | 0,37 | 0,32 | 0,29 | 0,24 |
| Sem efeito | 0,02 | 0,04 | 0,05 | 0,08 | 0,10 | 0,14 | 0,15 |

O gene dispara nos primeiros cinco anos e depois desce, nas dez ilhas, enquanto no controlo sobe devagar. A diferença do ano 20 é o que resta dessa subida, e com mais anos podia desaparecer. A minha leitura, que não testei: no princípio a copa está cheia e ninguém lhe toca, e uma asa pequena paga-se logo; depois todos lá chegam e fica só a conta. A prova direta também tem um senão: um terço de cada é mais voadores do que tinham sete das dez ilhas, e se só há fruta alta para poucos, a mais perdem.

**E a girafa?** Não a vi. Na tabela, o gene do tamanho nos anos 16 a 20. O tamanho não estava no critério, e isto é só descrição.

| Tamanho médio | |
|---|---|
| Com asas | 0,19 |
| A mesma copa, sem asas que sirvam | 0,46 |
| Ilha de sempre | 0,39 |

Com a copa só ao alcance dos grandes, os corpos não cresceram de forma que se distinga do acaso (+0,07, erro-padrão 0,08). Com asas ficaram mais pequenos do que no controlo nas dez ilhas (−0,27, erro-padrão 0,07): a mesma asa levanta melhor um corpo pequeno.

**Faz mal à ilha? Há um sinal de alerta forte.** Também não estava no critério. Dos anos 3 a 20:

| | Asas | Controlo | Ilha de sempre |
|---|---|---|---|
| Habitantes | 195 | 200 | 218 |
| Os três modos de vida convivem | **26%** | 50% | 59% |
| Tempo com caçadores (5 ou mais) | **31%** | 57% | 75% |
| Tempo com nadadores (15 ou mais) | 85% | 88% | 79% |
| Presas por ano | 109 | 616 | 834 |

Os caçadores quase desaparecem. Contra o controlo, a convivência desce 24 pontos (erro-padrão 9) e o tempo com caçadores 26 (9). Não separei as causas: presas mais pequenas, saltos que tiram força às dentadas, ou presas no ar. Os nadadores não mudaram de forma que se note.

**O que correu mal.** Na primeira versão as contas do voo cresciam com o peso, e para um corpo minúsculo voar era quase de graça: em quatro ilhas de quatro acabaram quase todos minúsculos e a voar. Mudei a conta, antes de validar, para vezes o que cada corpo gasta parado. A resposta depende, portanto, do preço que escolhi. A copa não dá mais fruta por árvore, mas comeu-se menos do que na ilha de sempre: 20 mil frutos e algas por ano contra 28 mil. Não sei porquê.

O que isto **não** mostra: que voar não compense com outros preços, o que acontece depois do ano 20, nem se num mundo grande a evolução faz voadores que passam de ilha em ilha. Sei só que podem: num mundo de quatro ilhas dei asas a metade dos bichos, e em pouco mais de um dia houve 44 chegadas a terra noutra ilha, sem nenhuma tempestade. Fica por fazer dar também uma altura às árvores, para haver uma corrida entre elas e quem as come.

## Aprender durante a vida compensa?

**Sim. Quando a fruta engana, aprender espalha-se, e quem aprende deixa muito mais descendentes. Mas a ilha fica menos equilibrada.** Até aqui só as famílias aprendiam, por evolução: cada bicho morria com o cérebro com que nasceu. Nestas ilhas as bananas têm duas cores, uma alimenta e a outra faz mal, e trocam ao fim de 3 a 7 dias. Os bichos têm crias com 2,2 dias de idade, em média, por isso uma família não chega a tempo. Um gene, `aprende`, que começa a 0 em todos, deixa cada um guardar uma opinião de cada cor conforme o que comeu. Dez ilhas por braço (sementes 841 a 850), 20 anos, comparadas semente a semente, com as regras e o [critério](experiencias/2026-12-25-aprender.md) escritos antes.

**A evolução quer aprender?** Gene médio nos últimos dez anos. Nos dois controlos o gene custa o mesmo. No baralhado sorteia-se a cada refeição se a opinião se sente certa ou ao contrário, e no mudo não se sente nada.

| | Gene médio | Opinião certa menos este (erro-padrão) | Em erros-padrão |
|---|---|---|---|
| Opinião certa | **0,318** | | |
| Opinião baralhada | 0,112 | +0,206 (0,049) | **4,2** |
| Não se sente nada | 0,142 | +0,176 (0,046) | **3,8** |

Eram precisos 2,3 nos dois casos: **sim**. Aconteceu em 9 ilhas de 10, contra cada um dos controlos. Na outra (847) o gene ficou em 0,10. Os controlos não ficam em 0 porque o gene não pode descer daí, e o acaso sozinho já o faz subir. Os três braços andam juntos nos primeiros três anos e separam-se depois: ao fim de 20 anos o gene ia em 0,37, contra 0,10 e 0,14.

**Aprender ajuda quem aprende?** No fim, em seis cópias de cada ilha, metade dos bichos e todas as suas crias deixam de sentir o que aprendem. Pagam o mesmo pelo gene. Meio ano depois contam-se os descendentes de quem continua a sentir. Se não servisse, seriam metade.

| Os outros sentem | Parte que fica a quem sente o que aprendeu (erro-padrão) | Ilhas acima de 50% |
|---|---|---|
| Sempre zero, como quem acabou de nascer | **87,4%** (3,4) | 10 em 10 |
| Sempre o valor médio, seja a fruta qual for | **86,8%** (3,6) | 10 em 10 |
| Verificação: ilhas mudas, as duas metades iguais | 49,2% (1,6) | 4 em 10 |

**Sim**, por mais de 10 erros-padrão. O segundo modo exclui que percam só por estranharem a falta do sinal: o que lhes falta é saber qual é a boa. Nestas provas, 33% das bananas que comeram os que sentem faziam mal, contra 53% dos outros.

**Como o usam.** Ninguém lhes disse o que fazer com a opinião. Nos últimos dez anos, 35% das bananas comidas nas ilhas com a opinião certa faziam mal, contra 47% e 48% nos controlos. Não é perfeito: come-se tudo aquilo em que se tropeça, e só se sente a fruta mais próxima. No mapa veem-se montes da fruta má por comer à volta das árvores.

**Faz mal à ilha? Pelo critério, sim.** Dos anos 3 a 20:

| | Fruta que engana | Ilha de sempre | Diferença (erro-padrão) | Pior caso a 95% |
|---|---|---|---|---|
| Os três modos de vida convivem | 30,7% | 57,0% | **−26,3 pontos** (9,5), ou 2,8 erros-padrão | −44 |
| Habitantes | 307 | 224 | +83 (33) | +23 |

Há mais bichos e menos variedade de modos de vida. O tempo com caçadores (5 ou mais) desceu de 87% para 54%, e com nadadores (15 ou mais) de 89% para 57%. Os de terra, que vivem de fruta, são os que ganham. Estas partes não estavam no critério. O mal parece vir da regra, e não de se aprender: com a opinião baralhada a convivência também desceu, 32 pontos (7,8) abaixo da ilha de sempre. Mas esta conta fi-la depois de ver os números, e não a testei.

**O que correu mal na afinação.** No primeiro controlo, metade dos bichos sentia a opinião ao contrário a vida toda. Parecia um sinal inútil, e afinal quem o sentia deixou mais descendentes, em três ilhas de três. Creio que é por cada um apostar a vida numa das cores: metade acerta, e os que acertam enchem a ilha. Troquei-o antes de validar por uma moeda atirada a cada refeição. Com ela a mesma prova deu 50,9% (1,9), que é o que devia dar.

**O sentido que saiu.** O cérebro ficou do mesmo tamanho, por isso a opinião ocupou o lugar de outro sentido. Calei um de cada vez em seis ilhas de sempre (831 a 836, dez anos), em seis provas de meio ano contra os mesmos bichos intactos:

| Sentido calado | Parte dos descendentes (erro-padrão) |
|---|---|
| **Acaso** | **56,0%** (2,7) |
| Luz | 55,4% (2,4) |
| Nenhum | 52,0% (1,8) |
| Brilho dos outros | 51,9% (1,5) |
| Saúde | 51,4% (2,5) |
| Se a planta está madura | 42,8% (4,5) |
| Se o vizinho é parente | 39,0% (6,7) |

O acaso é só um número sorteado, e tirá-lo não custou nada. O brilho também servia, mas já dá lugar ao cansaço onde correr cansa, e as duas regras têm de caber na mesma ilha.

O que isto **não** mostra: que aprender compense numa ilha onde a fruta não engana, porque aí não há o que aprender. A regra foi feita para dar vantagem a quem aprende, e sem a cor à vista os outros não tinham maneira de a adivinhar. O que não estava garantido era que o gene e o cérebro certo aparecessem juntos, sozinhos, e apareceram. Também não experimentei outros custos, outros ritmos de troca, nem mais de 20 anos.

## Carapaças e dentes: um adversário que responde

**Não houve corrida entre os dois, e a regra quase acabou com a caça.** Um clima que muda não responde a ninguém. Um adversário responde. Dei às crias a possibilidade de nascer com carapaça, que tira força à dentada, e com dentes, que desfazem a carapaça. Os dois genes começam a 0 e custam sempre alguma coisa. As regras e o [critério](experiencias/2026-12-25-carapaca.md) ficaram escritos antes de validar, e os preços são os primeiros que experimentei. Foram dez ilhas por braço (sementes 931 a 940), 30 anos cada. No controlo os genes mudam mas não fazem nem custam nada, por isso a história é a de uma ilha sem a regra.

**Os dois genes sobem acima do acaso? Não se viu.** Médias dos anos 21 a 30:

| | Com efeito | Sem efeito | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Carapaça, em todos | 0,159 | 0,276 | −0,117 (0,090) | −1,3: não sei |
| Dentes, nos caçadores (9 ilhas) | 0,040 | 0,183 | **−0,145** (0,038) | −3,8: menos do que ao acaso |

A carapaça depende muito da ilha: no melhor ano chegou a 0,35, 0,38, 0,58 e 0,59 em quatro delas, e nas outras seis nunca passou de 0,11. Os dentes não pegaram em nenhuma.

**Compensa tê-los?** No ano 30, em quatro cópias de cada ilha, metade dos bichos recebe o gene a 0,5 e a outra metade a 0. Um ano depois conto os descendentes. Sem seleção seria metade para cada lado.

| Parte dos descendentes que vem de quem tinha o gene (erro-padrão) | Ilhas com a regra | Ilhas que nunca a conheceram |
|---|---|---|
| Carapaça a meio | **15%** (4), em 10 ilhas | 52% (8), em 10 ilhas |
| Dentes a meio, entre caçadores | **7%** (4), em 6 ilhas | 11% (3), em 7 ilhas |

Nenhum dos dois compensa no ano 30, a 8 e a 10 erros-padrão. A coluna da direita é só descrição: onde ainda se caça a sério, a carapaça ora ajuda muito ora atrapalha muito, conforme a ilha.

**O que aconteceu à caça.** Isto não estava no critério como pergunta, mas é o maior efeito que vi. Nos últimos dez anos morreram por dentada 208 bichos por ano com a regra e 1515 sem ela: menos 1307 (erro-padrão 118), nas dez ilhas. Continuou a haver mais ou menos os mesmos bichos com gosto por carne (52 contra 54, anos 4 a 30), só que quase não matam. Do que vivem, não medi. A minha leitura, que não testei: basta que a carapaça *possa* aparecer. Quando se caça muito, ela sobe e caçar deixa de render. Quando se deixa de caçar, ela é só peso e volta a descer, mas os caçadores já perderam o jeito. Os dentes chegariam para a furar, mas para um dente pequeno valer a pena é preciso que já haja muita carapaça.

**Há uma corrida no tempo?** Guardei corpos e cérebros dos anos 10, 20 e 30 e pus presas de cada ano à frente de caçadores de cada ano. Conta-se quantas presas morrem por caçador e por dia. O número é a diferença entre o ano 10 e o 30 a dividir pela soma, de −1 a 1. Acima de 0, os novos estão melhor.

| | Presas escapam melhor (erro-padrão) | Caçadores caçam melhor (erro-padrão) |
|---|---|---|
| Com a regra, 3 ilhas | 0,48 (0,17) | −0,15 (0,43) |
| O que disso se deve aos dois genes | 0,28 (0,13), a 2,1 erros-padrão | 0,00 (0,02) |
| **Sem a regra, 10 ilhas** | **0,21** (0,08), a 2,7 | **0,42** (0,14), a 3,0 |

- **Com a regra, não sei, e quase não se pôde medir.** Em sete das dez ilhas não havia caça que chegasse para a prova. As três que ficaram não são uma amostra qualquer: são as que ainda caçavam.
- **Sem a regra, há**, pelo critério que escrevi: os caçadores do ano 30 apanham mais presas do que os do ano 10, e as presas do ano 30 escapam melhor do que as do ano 10. Cada lado dá-se melhor contra o passado do que contra o futuro. O adversário que eu queria criar já lá estava, nos corpos e nos cérebros.

Dois avisos quanto a essa corrida. A prova mostra que os dois lados melhoram um contra o outro, mas não que seja *por causa* um do outro: quem aprende a andar melhor também foge melhor. E não parece durar. Vi depois, sem estar no critério, que os caçadores melhoraram do ano 10 para o 20 (0,42, erro-padrão 0,14) e nada do 20 para o 30 (0,01, erro-padrão 0,08).

| Presas mortas, ilhas sem a regra, em vezes a média da ilha | Caçadores do ano 10 | do ano 20 | do ano 30 |
|---|---|---|---|
| Presas do ano 10 | 0,70 | 1,48 | 1,47 |
| do ano 20 | 0,49 | 1,24 | 1,26 |
| do ano 30 | 0,45 | 0,95 | 0,97 |

**A ilha trava menos? Não sei.** O gene da mutação ficou em 0,38 com a regra e 0,34 sem ela: +0,04 (erro-padrão 0,05).

**E o equilíbrio?** Só descrição, anos 4 a 30. Os três modos de vida conviveram 70% do tempo com a regra e 85% sem ela, uma diferença de 15 pontos (erro-padrão 10) que não se distingue do acaso. Em duas ilhas os caçadores passaram quase todo o tempo desaparecidos. Habitantes: 238 e 207, mais 31 (erro-padrão 19).

**O que correu mal.** A afinação tinha seis ilhas e em duas não havia caça para medir. Contei perder outras tantas, um terço, e perdi sete em dez. Devia ter guardado mais do que três anos de cada ilha, sobretudo os primeiros, quando a carapaça estava a subir.

O que isto **não** mostra: que uma corrida destas não possa acontecer. Outros preços, dentes que servissem para mais alguma coisa, ou um mundo grande, onde os caçadores não perdessem o jeito em todo o lado ao mesmo tempo, podiam dar outra história.

## A evolução quer um cérebro maior, quando o pode ter?

**Não sei. Os neurónios a mais não ficaram em maior número do que ao acaso, nem onde há mais em que pensar. Mas os que ficam são usados, e fazem coisas novas.** Todos os cérebros têm dez neurónios, e numa ilha velha [só seis faziam falta](#usam-os-dez-neurónios-que-têm). Nestas ilhas nascem com quatro, e de longe a longe uma cria traz a cópia de um ou perde outro. Cada um gasta 1% do que um corpo médio gasta parado. Dez ilhas por braço (sementes 961 a 970), 20 anos, em dois mundos: um simples, e um em que a fruta engana e é preciso aprender qual é a boa. As regras e o [critério](experiencias/2026-12-25-neuronios.md) ficaram escritos antes.

**A evolução quer mais?** Neurónios por bicho, em média, nos últimos dez anos. No controlo mudo os que vêm a mais herdam-se e custam o mesmo, mas ninguém os ouve.

| | A crescer | Mudo | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Mundo simples | 4,84 | 4,37 | +0,48 (0,43) | 1,1 |
| Fruta que engana | 4,49 | 4,93 | −0,44 (0,40) | −1,1 |

Eram precisos 2,3. **Não sei**, nos dois. O acaso, sozinho, também põe e tira neurónios, e um que não serve custa pouco. Com dez ilhas, uma diferença maior do que um neurónio e meio, para cima ou para baixo, é pouco provável.

**E só onde há em que pensar?** A diferença na fruta que engana ficou 0,92 (0,67) abaixo da do mundo simples, quando eu perguntava se ficava acima. São 1,4 erros-padrão: **não sei**, e nada aponta para o sim.

**Os neurónios a mais servem?** No fim, em seis cópias de cada ilha, metade dos bichos e as suas crias deixam de ouvir os neurónios que não vêm dos quatro primeiros, e continuam a pagá-los. Meio ano depois contam-se os descendentes de quem ouve o cérebro todo. Se não servissem, seriam metade.

| Aos outros | Mundo simples (erro-padrão) | Fruta que engana (erro-padrão) |
|---|---|---|
| Calam-se os neurónios a mais | **79,4%** (4,1) | **84,5%** (4,5) |
| Cada um devolve a força àquele de que foi copiado | **67,1%** (5,1) | **63,7%** (1,7) |
| Verificação: ilhas mudas, as duas metades iguais | 51,1% (1,3) | 48,4% (1,9) |

**Sim**, nos dois mundos e das duas maneiras, por mais de 3 erros-padrão. A primeira linha, sozinha, dizia pouco: o original fica a meia força quando se divide, e sem a cópia pensa mal. Na segunda essa força volta para ele, e uma cópia igual ao original não faria falta nenhuma. Faz falta porque os dois já não são iguais.

**Como pode ser sim aqui e não sei em cima?** São perguntas diferentes. Uma máquina com cinco peças avaria se lhe tirarem uma, e isso não prova que precisasse de cinco: outra podia fazer o mesmo com quatro. O que se viu é que o cérebro se reparte pelas peças que tem. Não se viu que ter mais peças dê mais descendentes.

**Faz mal à ilha?** Contra as ilhas de sempre, com dez neurónios de graça, dos anos 3 a 20:

| | A crescer | De sempre | Diferença (erro-padrão) | Pior caso a 95% |
|---|---|---|---|---|
| Mundo simples: os três modos de vida convivem | 63,2% | 45,9% | +17,3 pontos (9,2) | +0,5 |
| Mundo simples: habitantes | 254 | 230 | +23 (14) | −3 |
| Fruta que engana: os três convivem | 40,6% | 42,1% | −1,5 pontos (12,0) | −23 |
| Fruta que engana: habitantes | 306 | 295 | +11 (30) | −44 |

No mundo simples, **não faz mal que se note**. Na fruta que engana, **não sei**: as ilhas variam demais entre si.

**O que correu mal.** Na afinação os neurónios inúteis não desapareciam, e pensei que o custo fosse pequeno demais. Experimentei 3% em vez de 1%, com a regra para escolher decidida antes. Não serviu: em seis ilhas ficaram ainda mais inúteis, por acaso, e voltei a 1%. A meio da validação a sessão reiniciou, e as quatro ilhas que estavam a correr repetiram-se do princípio.

O que isto **não** mostra: que um cérebro maior nunca compense. Vinte anos são umas 150 gerações, e nos dois mundos o número ainda ia a subir devagar no fim, também no controlo mudo da fruta que engana. Só experimentei um tipo de problema difícil, e esse talvez se resolva com poucos neurónios: basta ligar a opinião sobre a fruta à vontade de andar para ela.

## Insetos: comida que pica e poliniza

**Não vi que façam uma ilha mais variada, nem menos.** Juntei enxames que polinizam as bananeiras, alimentam quem os apanha e picam quem lhes morde. A ideia era abrir lugar a bichos pequenos e a mais espécies. Para não confundir os insetos com a comida que trazem, comparei cada ilha com outra igual, sem insetos, em que caíram bananas a mais: as que chegaram para os bichos comerem delas a mesma energia, estação a estação. As regras, o [critério](experiencias/2026-12-26-insetos.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 981 a 985), 25 anos cada, e conta a segunda metade. O limite era 2,78 erros-padrão.

| | Insetos | A mesma comida em fruta | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Espécies com nome | 6,9 | 7,1 | −0,3 (1,3) | −0,2: não sei |
| Bichos com tamanho abaixo de 0,3 | 73% | 77% | −4 pontos (16) | −0,2: não sei |
| Tempo em que os três modos de vida convivem | 51% | 62% | −11 pontos (23) | −0,5: não sei |

Era o que eu previa. As ilhas são tão diferentes umas das outras que, com cinco pares, só se veria uma diferença de quase quatro espécies. Uma mais pequena pode existir, para um lado ou para o outro. A comida a mais em fruta foi a certa: em todas as ilhas comeu-se mais de 99,5% do que era devido.

**As cores.** Só descrição. A cor de um enxame não faz nada, mas os bichos aprendem o que esperar de cada uma. Esperava ver cores que avisam, e depois mentirosos que as copiam sem picar. Quase não apareceram: uma família de cores em que pelo menos seis em cada dez picassem a sério existiu, em média, um terço do tempo numa ilha, e pouco mais de 1% do tempo ou nada nas outras quatro. O ferrão ficou, em média, entre 0,15 e 0,20, perto de onde começou. Os mentirosos são tão poucos que não digo nada sobre eles.

**O que correu mal.** Na afinação, primeiro os enxames eram comidos até quase desaparecer. Depois encheram a ilha e deixaram de se dividir, e a evolução deles parou. Depois uma dentada rendia tanto que os corpos grandes viviam de enxames, ao contrário do que eu queria. As regras finais corrigem as três coisas, mas não conseguem o que eu procurava. Na última volta da afinação, os três modos de vida conviveram menos 38 pontos com insetos (erro-padrão 18). Nas ilhas da validação a descida foi mais pequena e não se distingue do acaso, por isso não sei se é real.

O que isto **não** mostra: que os insetos não façam diferença. O plano tinha quatro braços e mais ilhas, e foi encurtado antes de validar. Não testei se aprender as cores serve de alguma coisa, nem mais de 25 anos.

## A sede junta espécies diferentes?

Cada bicho parecia viver no seu canto. A um rio têm de ir todos, os que comem e os que são comidos, e pensei que a sede os juntasse. Dei à ilha rios e lagos, a cada bicho uma reserva de água, e ao cérebro quatro sentidos novos: a sede, e a água doce mais próxima. Comparei-a com a mesma terra e os mesmos rios sem sede. Critério em [2026-12-26-sede.md](experiencias/2026-12-26-sede.md), escrito antes de correr: cinco sementes (1001 a 1005), 25 anos, limite de 2,78 erros-padrão.

**De quem é o vizinho mais próximo que um bicho vê?** Nos últimos cinco anos:

| Semente | De outra espécie, com sede | Só com rios | Diferença |
|---|---|---|---|
| 1001 | 20,7% | 54,2% | −33,5 pontos |
| 1002 | 13,2% | 44,3% | −31,2 pontos |
| 1003 | 1,1% | 30,2% | −29,1 pontos |
| 1004 | 15,7% | 33,5% | −17,8 pontos |
| 1005 | 57,7% | 21,8% | +35,9 pontos |
| Média | 21,7% | 36,8% | −15,1 pontos (13,0) |

**Não sei.** A diferença é de 1,2 erros-padrão. Em quatro ilhas foi ao contrário do que eu queria, e na quinta foi muito a favor.

**Só para descrever**, sem tirar conclusões:

| | Com sede | Só com rios | Diferença (erro-padrão) |
|---|---|---|---|
| Tempo à beira de água doce | 18,6% | 11,0% | +7,6 pontos (0,9) |
| Vezes em que vê alguém | 66,8% | 77,4% | −10,6 pontos (2,8) |
| De outra espécie, se se misturassem ao acaso | 33,8% | 73,6% | −39,9 pontos (15,5) |
| Habitantes | 172 | 243 | −72 (15) |
| Espécies com nome | 3,7 | 7,1 | −3,4 (1,4) |
| Tempo com caçadores | 27,6% | 53,0% | −25,5 pontos (26,0) |
| Tempo com nadadores | 0% | 75,8% | −75,8 pontos (8,1) |
| Tempo com terrestres | 100% | 93,3% | +6,7 pontos (6,7) |

A sede leva-os à água, isso vê-se. Mas houve menos bichos e, em três das cinco ilhas, muito menos espécies. Com menos espécies há menos outras para encontrar, e a terceira linha mostra quanto. De sede foram entre 34% e 43% das mortes.

**O que correu mal.** Na afinação, em três ilhas e 12 anos, a sede quase não custava habitantes: 221 contra 225 na ilha de sempre. Tinha por limite perder 25%. Na validação perderam-se 29% contra as ilhas só com rios, e não corri a ilha de sempre para comparar. Os nadadores, que na afinação ainda se aguentavam numa ilha, não chegaram a 15 em dia nenhum que contasse. Não mudei os valores depois de ver isto.

**Uma mudança que veio depois.** Todos os números desta secção são da versão em que o mar secava toda a gente por igual, e por isso quem vivia nele não tinha saída. Os peixes e as focas resolvem o sal de outras maneiras. Agora quem está no mar gasta tanto menos água quanto melhor nadar, e quem nada na perfeição não gasta nenhuma. Em três ilhas de dez anos (sementes 991 a 993), só para ver se resultava, voltou a haver nadadores em duas. Não repeti a experiência com a regra nova.

O que isto **não** mostra: que a sede separe as espécies, nem que uma sede mais leve fizesse o mesmo. Cinco ilhas são poucas para uma medida que varia tanto de umas para as outras. Também não medi se quem se encontra na água faz alguma coisa por causa disso.

## Três ataques e três resistências

**Não sei se a pergunta continua a mudar.** A carapaça era uma só defesa, boa contra tudo, e quase acabou com a caça. Aqui há três maneiras de morder (agarrar, apertar, veneno) e uma resistência para cada uma, que não serve contra as outras. Se toda a gente resistir a uma, devia passar a compensar outra. As regras, o [critério](experiencias/2026-12-26-ataques.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1021 a 1025), 25 anos cada. No controlo os genes mudam mas não fazem nada.

Em cada ano medi que parte da boca dos caçadores vai para cada ataque. «Ida e volta» é tudo o que essa mistura andou do ano 6 ao 25, menos a distância entre o princípio e o fim. Um ataque que vence de uma vez e fica dá 0.

| | Com a regra | Controlo | Diferença (erro-padrão) | Em erros-padrão |
|---|---|---|---|---|
| Ida e volta (4 pares) | 0,79 | 1,10 | −0,31 (0,30) | −1,0: não sei |

Era o que eu previa. O limite era 2,78 erros-padrão. Uma ilha nunca teve caçadores com a regra ligada, e o critério manda deixá-la de fora com o seu par. Com quatro pares o limite certo seria até mais alto, 3,18, mas aqui não faz diferença.

**O que se viu.** Só descrição, nos anos 6 a 25:

| | Com a regra | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Mortes por dentada, por ano | 423 | 818 | −395 (410) |
| Caçadores | 35 | 48 | −13 (24) |
| Espécies com nome | 7,4 | 7,8 | −0,5 (1,5) |
| Tempo em que os três modos de vida convivem | 62% | 66% | −4 pontos (26) |
| Vezes em que outro ataque passou para a frente | 0,6 | 0,4 | 0,2 (0,8) |

- **Uma ilha fez o que eu esperava.** Na 1021 a pele grossa subiu de 2% até passar de metade do corpo. A partir do ano 15 o veneno subiu também, e do ano 20 em diante matou mais do que as garras. Mas não voltou atrás: foi uma mudança, e não uma roda. É uma ilha, e não prova que uma coisa tenha puxado pela outra.
- **Na 1025 trocou-se três vezes de ataque**, mas nessa altura havia poucos caçadores e quase não se matava ninguém. Com tão poucos, o acaso faz o mesmo.
- **A caça.** Com a regra houve metade das mortes por dentada (52%). A média diz pouco: em três das cinco ilhas com a regra quase não se caçou (75, 28 e 63 mortes por ano), e no controlo também houve uma assim (11) e outras duas fracas (189 e 291). Não digo que a regra não faça mal à caça. Digo que não o consigo ver com cinco ilhas.

**O que correu mal.** Na primeira volta da afinação, apertar quase não matava: o mal dependia duas vezes do gene, e um pouco dele não servia de nada. Era um vale escondido, dos que eu queria evitar, e foi corrigido antes de validar. A segunda volta ficou nos 53% das mortes por dentada, pouco acima da metade que me tinha imposto, com duas ilhas de três quase sem caça. Não afinei mais. E a medida gasta-se em ilhas sem caça: com meia dúzia de caçadores, a mistura anda ao acaso.

O que isto **não** mostra: que a roda não exista. Vinte e cinco anos podem ser pouco, porque os genes partem do zero e só a meio da história há defesas a sério. Também não mostra o que faria um cérebro que sentisse a que é que a presa resiste: aqui ninguém o sente, e morde-se às cegas.

## Há medo antes do mal?

Cada bicho via o vizinho mais próximo sem saber o que ele andava a fazer, e sem se lembrar de nada. Dei-lhe quatro sentidos: se o vizinho vem ou vai, se acabou de morder alguém, o que lhe fizeram os dessa cor, e se a cor é nova. Depois perguntei: quem já foi mordido por uma cor afasta-se de um desconhecido dessa cor, antes de ele lhe morder? Critério em [2026-12-26-encontros.md](experiencias/2026-12-26-encontros.md), escrito antes de correr: cinco sementes (1041 a 1045), 25 anos, limite de 2,78 erros-padrão. No controlo, cada bicho sente a opinião que tem de outra cor.

**Quanto se afastam mais de um desconhecido com uma cor que já os mordeu do que de um com outra cor?** Durante o primeiro segundo, em partes da velocidade máxima:

| Semente | Memória certa | Memória baralhada | Diferença |
|---|---|---|---|
| 1041 | +0,004 | −0,076 | +0,080 |
| 1042 | +0,006 | −0,009 | +0,015 |
| 1043 | +0,032 | −0,037 | +0,069 |
| 1044 | +0,006 | −0,006 | +0,013 |
| 1045 | +0,000 | −0,030 | +0,030 |
| Média (erro-padrão) | +0,009 (0,006) | −0,032 (0,013) | **+0,041 (0,014)** |

**Sim**, pelo critério: 2,97 erros-padrão, quando o limite era 2,78, e o mesmo sinal nas cinco ilhas. Eu esperava «não sei», e enganei-me. Mas é um «sim» com três avisos:

- **É muito pouco.** Quatro centésimos da velocidade máxima são, num corpo médio, uns 2 pontos do mapa num segundo, e o corpo tem perto de 20 de comprimento. Não se vê a olho.
- **Não é uma fuga.** Com ou sem memória, os bichos andam em direção a quem acabam de ver, talvez só porque andam para a frente e é para aí que veem. Quem tem a memória certa aproxima-se dos dois tipos quase por igual: a diferença, +0,009, só por si não se distingue de zero (1,7 erros-padrão).
- **O controlo não é neutro.** Uma memória baralhada não é só ruído: engana. Dá má opinião de quem não fez mal e tira-a a quem fez, e quem a usar pode ir para o lado errado. Três quartos da diferença são o lado baralhado abaixo de zero, e só um quarto o lado certo acima. O que isto mostra bem é que os cérebros usam a opinião. Que ela, certa, os afaste do perigo, mostra-o muito menos.

**Só para descrever**, sem tirar conclusões:

| | Memória certa | Memória baralhada | Diferença (erro-padrão) |
|---|---|---|---|
| Vizinhos vistos que são de outra espécie | 38,8% | 34,8% | +4,0 pontos (4,5) |
| Habitantes | 228 | 226 | +2 (17) |
| Espécies com nome | 7,0 | 6,7 | +0,4 (0,9) |
| Tempo com caçadores | 55,6% | 58,7% | −3,1 pontos (27,6) |
| Tempo com nadadores | 84,3% | 91,1% | −6,7 pontos (6,5) |
| Tempo com terrestres | 94,5% | 89,2% | +5,3 pontos (12,3) |
| Tempo com os três | 44,8% | 45,6% | −0,8 pontos (19,5) |

**O que correu mal.** Na afinação, a medida contava o mesmo desconhecido sempre que ele voltava a ser o mais próximo. Mudei-a antes de validar, para contar só a primeira vez. E a notícia de que duas espécies passam a evitar-se pedia seis desvios em cada dez vezes que se vissem, o que nunca aconteceu. Medi quanto é costume em duas ilhas, uma ou duas em dez, e baixei para três. Isto fiz enquanto a validação corria, mas a notícia não mexe na ilha.

O que isto **não** mostra: que a memória ajude a viver, porque não pus os que a têm contra os que não a têm. Também não separei a memória dos outros três sentidos, iguais nos dois braços. E passar o limite por tão pouco, com cinco ilhas, pede que alguém repita.

## Um rio que muda de sítio leva os bichos com ele?

Até aqui um rio corria sempre no mesmo sítio. Há agora ilhas em que a terra muda: a água escava e larga areia, as ondas gastam a costa, o fundo empurra o chão para cima, e os rios e os lagos vão atrás. Comparei cinco delas com as mesmas ilhas de relevo parado, com os mesmos rios à nascença e a mesma sede. Critério em [2026-12-26-geografia.md](experiencias/2026-12-26-geografia.md), escrito antes de correr: sementes 1061 a 1065, 25 anos, limite de 2,78 erros-padrão.

**Que parte dos bichos está à beira do leito que o rio tinha no primeiro dia?** Do ano 15 ao 25:

| Semente | Terra que muda | Terra parada | Diferença |
|---|---|---|---|
| 1061 | 7,3% | 8,9% | −1,6 pontos |
| 1062 | 6,6% | 8,8% | −2,2 pontos |
| 1063 | 6,7% | 10,5% | −3,8 pontos |
| 1064 | 10,6% | 7,4% | +3,2 pontos |
| 1065 | 9,1% | 12,9% | −3,8 pontos |
| Média | 8,0% | 9,7% | −1,7 pontos (1,3) |

**Não sei.** A diferença é de 1,3 erros-padrão. Em quatro ilhas foi para o lado que eu esperava, e na quinta foi ao contrário. Tinha previsto «sim», e falhei.

**Os rios mudaram mesmo.** Ao fim de cinco anos, 55% das casas de rio do primeiro dia já não tinham rio, e ao fim de 25 eram 71% (entre 59% e 80%).

**Só para descrever**, sem tirar conclusões:

| | Terra que muda | Terra parada | Diferença (erro-padrão) |
|---|---|---|---|
| A três casas ou menos do leito antigo | 22,4% | 25,3% | −2,9 pontos (2,7) |
| À beira do rio de hoje | 11,0% | 9,7% | +1,3 pontos (1,5) |
| À beira de qualquer água doce | 13,3% | 20,7% | −7,4 pontos (2,0) |
| Habitantes | 210 | 173 | +37 (24) |
| Espécies com nome | 5,7 | 3,3 | +2,4 (1,4) |

Mesmo com a terra parada, menos de um décimo dos bichos estava à beira de um rio, e essa beira é 8% da terra: quase o que calhava ao acaso. Quem bebe nos lagos não segue rio nenhum. E os lagos mudam mais do que os rios: enchem-se nos primeiros anos, e talvez por isso haja menos gente à beira de água doce.

**O que correu mal.** Na afinação, em três ilhas de 15 anos, a diferença saiu quase igual nas três (−0,3, −0,7 e −0,8 pontos), e fiei-me nisso para prever. Também lá havia menos espécies com a terra a mudar, e na validação houve mais: com tão poucas ilhas, nenhum dos dois números quer dizer nada.

O que isto **não** mostra: que os bichos não liguem ao rio. A medida pergunta por um sítio, e a maior parte deles não estava lá. Também não separa os que foram atrás da água dos que nasceram já ao pé dela.

**A terra, sem bichos.** Em quatro ilhas (sementes 5, 12, 841 e 1051) e 200 anos, a área cresceu entre 4% e 6%. A primeira versão, sem ondas, crescia 15% a 20% e alisava a costa toda. A mudança é maior no princípio, porque uma ilha acabada de nascer tem muitas covas que a água nunca encheu: um lago cheio de areia é uma notícia dos primeiros dez anos, e um lago novo é raro.

## Escolher com quem se tem crias faz mais espécies?

**Não sei.** Até aqui um bicho tinha crias com o primeiro da sua espécie que lhe tocasse, ou sozinho. Dei a cada um uma cor preferida e um gene que diz quanto é exigente. A espécie deixou de contar: os dois não podem ser geneticamente muito diferentes, e têm de se agradar. Quem não encontra ninguém que lhe agrade espera, até cinco horas, e depois tem a cria sozinho. As regras, o [critério](experiencias/2026-12-26-par.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1081 a 1085), 25 anos cada. No controlo os genes mudam mas não fazem nada.

| Espécies com nome e vivas, anos 16 a 25 | Com escolha | Controlo |
|---|---|---|
| 1081 | 10,1 | 7,5 |
| 1082 | 6,7 | 6,5 |
| 1083 | 5,4 | 5,9 |
| 1084 | 4,4 | 8,7 |
| 1085 | 15,3 | 11,5 |
| Média | 8,4 | 8,0 |

A diferença é de +0,4 espécies (erro-padrão 1,4), a 0,25 erros-padrão, e o limite era 2,78. Era o que eu previa.

**O que se viu.** Só descrição, nos mesmos anos:

| | Com escolha | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Habitantes | 198 | 222 | −25 (19) |
| Exigência média, de 0 a 1 | 0,08 | 0,20 | −0,12 (0,04) |
| Crias com dois pais | 21,8% | 8,7% | +13,1 pontos (1,0) |
| Crias de duas espécies | 6,8% | 0 | +6,8 pontos (0,9) |

- **Quase ninguém escolhe.** Nas cinco ilhas a exigência ficou abaixo da do controlo, onde anda ao acaso porque não custa nada. Parece que aqui sai caro ser exigente, mas isto não era a pergunta, e não o pus à prova.
- **As crias com dois pais mais do que duplicaram.** Perto de metade do aumento são crias entre espécies parecidas, que antes não podiam. O resto pode vir da espera, que dá mais tempo para encontrar alguém, mas não o medi.

**O que correu mal.** Na afinação a espera ia até meio dia, e a exigência não saía do chão. Baixei-a para cinco horas, e subiu pouco. A notícia de duas espécies que deixam de se misturar pedia 40 crias lado a lado num ano, o que quase nunca acontece entre as mesmas duas. Baixei para dez, já depois de validar: a notícia não mexe na ilha. Com isso apareceu uma vez em 25 anos na ilha 1071.

O que isto **não** mostra: que a escolha não separe espécies. Com uma exigência de 8 em 100 quase não houve escolha para pôr à prova, e com cinco ilhas só se veria uma diferença de umas quatro espécies. A regra também faz duas coisas ao mesmo tempo, porque deixa escolher e abre a porta entre espécies parecidas, e não as separei. Se a porta aberta tirar espécies e a escolha as der, aqui não se notava.

## Um lugar novo na vida dá uma maneira nova de viver?

Mais mutação tinha dado mais nomes, mas não mais maneiras de viver. Pensei que talvez faltasse o que haja para inventar, e pus erva na ilha: há muita, alimenta pouco, e só compensa a quem é grande. Comparei cinco ilhas com as mesmas ilhas sem erva, em que caem bananas a mais com a energia que os bichos da ilha gémea tiraram da erva. Critério em [2026-12-26-erva.md](experiencias/2026-12-26-erva.md), escrito antes de correr: sementes 1101 a 1105, 25 anos, limite de 2,78 erros-padrão.

**Quantos modos de vida têm pelo menos doze bichos?** Média dos anos 16 a 25:

| Semente | Erva | A mesma energia em fruta | Diferença |
|---|---|---|---|
| 1101 | 3,72 | 2,93 | +0,79 |
| 1102 | 3,42 | 3,69 | −0,27 |
| 1103 | 3,05 | 4,10 | −1,05 |
| 1104 | 3,94 | 2,39 | +1,55 |
| 1105 | 3,24 | 2,56 | +0,68 |
| Média | 3,47 | 3,13 | +0,34 (0,45) |

**Não sei.** A diferença é de 0,75 erros-padrão. Era o que eu esperava.

**Quase ninguém pastou.** Em quatro das cinco ilhas o prado ficou por comer: estava de pé entre 98% e 100%, e nenhum bicho vivia sobretudo de erva. Só na 1104 houve quem o fizesse, 36% dos habitantes, com o tamanho quase no máximo (0,99 em 1), e o prado desceu a 42%. A pergunta era o que acontece quando se enche um lugar novo, e em quatro ilhas ele ficou vazio.

**Só para descrever**, sem tirar conclusões:

| | Erva | Fruta | Diferença (erro-padrão) |
|---|---|---|---|
| Habitantes | 232 | 183 | +48 (36) |
| Espécies com nome | 8,2 | 6,2 | +2,0 (2,1) |
| Vivem sobretudo de erva | 7,2% | 0% | +7,2 pontos (7,2) |
| Tamanho médio, de 0 a 1 | 0,22 | 0,41 | −0,19 (0,11) |
| Caçadores | 15,1% | 24,2% | −9,1 pontos (14,1) |

A média de quem vive de erva vem toda de uma ilha. E o tamanho médio, que eu esperava maior com erva, saiu menor, sem se distinguir do acaso.

Uma explicação possível, que não testei: quando os corpos pequenos ganham nos primeiros anos, já ninguém está perto do tamanho a que a erva compensa. Em seis ilhas de nove anos que fiz só para ver a página, a erva deu entre 1% e 26% do que se comeu no último ano.

**O que correu mal.** A afinação era para ser uma volta e foram quatro, porque a erva ou não servia para nada ou enchia a ilha de gente. Os números com que fiquei estão entre a terceira e a quarta volta, e não os experimentei antes de validar. Também não corri a ilha de sempre nas sementes da validação, por isso não sei se cumpri o meu limite de 25% a mais ou a menos de habitantes.

O que isto **não** mostra: que um lugar novo não dê maneiras novas de viver. Para isso era preciso que alguém o ocupasse, e só aconteceu numa ilha. E a medida não distingue quem pasta de quem come fruta com o mesmo corpo.

## Caçam juntos mais do que calhava?

**Não sei.** Um bicho não sabia que havia outro a morder, nem onde, e quem chegava primeiro comia tudo. Dei-lhes dois sentidos: se alguém da mesma cor, à vista, anda a morder outro bicho, sentem se está perto e para que lado. E quem mordeu o morto nos seus últimos dois segundos tem cinco segundos para comer antes dos outros. As regras, o [critério](experiencias/2026-12-26-bando.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1121 a 1125), 25 anos cada. No controlo tudo é igual, mas o lado é falso: o companheiro parece estar noutro sítio, tirado à sorte dentro do que se vê.

Das mortes por dentada dos anos 16 a 25, a parte em que pelo menos dois morderam a presa nos últimos dois segundos dela:

| Semente | Lado certo | Lado falso | Diferença |
|---|---|---|---|
| 1121 | 43,1% | 42,6% | +0,4 |
| 1122 | 50,2% | 48,5% | +1,6 |
| 1123 | 57,1% | 29,1% | +27,9 |
| 1124 | fora | fora | |
| 1125 | 39,5% | 36,2% | +3,3 |
| Média (erro-padrão) | 47,5% | 39,1% | **+8,3 pontos (6,6)** |

São 1,27 erros-padrão. Na 1124 o lado certo só teve 74 mortes por dentada em dez anos, menos do que as 100 que o critério pedia, e por isso ficou de fora com o seu par. Com quatro pares o limite é 3,18. Era o que eu previa. As quatro diferenças são para cima, mas quase tudo vem de uma só ilha, e nas outras três vai de 0,4 a 3,3 pontos.

**O que se viu.** Só descrição, nas cinco ilhas e nos mesmos anos:

| | Lado certo | Lado falso | Diferença (erro-padrão) |
|---|---|---|---|
| Presa ao pé de quem a mordeu, em companhia | 0,96 | 0,93 | +0,03 (0,01) |
| Presa ao pé de quem a mordeu, um só | 0,96 | 0,86 | +0,09 (0,03) |
| Mortes por dentada, por ano | 747 | 1177 | −429 (330) |
| Caçadores | 38 | 65 | −27 (25) |
| Habitantes | 189 | 221 | −33 (48) |
| Modos de vida | 2,8 | 3,7 | −0,9 (0,8) |
| Espécies com nome | 6,0 | 6,9 | −0,9 (2,4) |

- **Já se matava em companhia sem regra nenhuma.** Na afinação, em três ilhas de sempre, foram 34%, 48% e 54% das mortes. O mal de várias dentadas soma-se, e quem anda aos montes acaba por morder o mesmo. Isso não é um bando.
- **Não apareceu o caçador pequeno de presas grandes.** O número é o comprimento da presa a dividir pelo de quem a mordeu: em média são quase iguais, e as presas de vários não são maiores do que as de um só. Uma presa uma vez e meia mais comprida do que todos os que a morderam caiu pelo menos uma vez em oito das dez ilhas, depois do primeiro ano. É a notícia que a crónica dá.

**O que correu mal.** Uma ilha quase sem caça gastou um par. E quando pus a marca no mapa apareciam mais de cem de uma vez, porque muitos bichos se mordiscam sem consequência. Passou a mostrar-se só quando a presa já perdeu metade da saúde. Isto não mexe na ilha.

O que isto **não** mostra: que a companhia não sirva de nada. Os dois braços sabem que há alguém a morder por perto, e os dois têm a regra da carne: só se pôs à prova saber para onde ir. E um lado falso não é neutro, porque leva quem o segue para o sítio errado. Também não medi se há quem só apareça para dar uma dentada no fim e comer: a regra deixa, e nada o trava. Com quatro ilhas tão diferentes entre si, só uma diferença de uns 21 pontos passava o limite.

## Repartem o dia entre si?

**Não sei.** De noite toda a gente via pior, e por igual. Dei-lhes um gene que troca vista de dia por vista de noite, sem ganho nem perda ao fim de 24 horas, e um corpo que gasta menos quando está parado e a ver mal. Quem brilha passou a ver-se de mais longe no escuro. Se uns ficarem com a noite e outros com o dia, a parte das refeições feitas de noite tem de variar mais de bicho para bicho. As regras, o [critério](experiencias/2026-12-26-noite.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1141 a 1145), 25 anos cada. No controlo o gene muda mas nada disto faz efeito.

| Desvio-padrão da parte comida de noite, sem o acaso, em pontos, anos 16 a 25 | Com a regra | Controlo |
|---|---|---|
| 1141 | 6,5 | 6,1 |
| 1142 | 6,7 | 5,5 |
| 1143 | 8,5 | 6,9 |
| 1144 | 7,7 | 4,9 |
| 1145 | 6,3 | 6,8 |
| Média | 7,1 | 6,0 |

A diferença é de +1,1 pontos (erro-padrão 0,6), a **2,0 erros-padrão**, e o limite era 2,78. Em quatro das cinco ilhas foi para o lado esperado, e não chega.

**O que se viu.** Só descrição, nos mesmos anos:

| | Com a regra | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Refeições feitas de noite | 48,3% | 49,1% | −0,8 pontos (0,6) |
| Gene médio, de 0 a 1 | 0,14 | 0,16 | −0,02 (0,03) |
| Ligação entre o gene e comer de noite (correlação) | 0,10 | 0,01 | +0,09 (0,02) |
| Modos de vida com gente | 3,4 | 3,5 | −0,1 (0,3) |
| Habitantes | 218 | 222 | −4 (45) |
| Espécies com nome | 6,6 | 8,6 | −2,0 (2,1) |
| Brilho de dia | 0,29 | 0,36 | −0,07 (0,13) |
| Brilho de noite | 0,34 | 0,38 | −0,04 (0,14) |

- **O gene ficou onde o acaso o leva.** Andou tão baixo com a regra como no controlo, e nenhuma ilha passou a ver melhor de noite.
- **Quem o tinha comia um pouco mais de noite.** A ligação é positiva nas cinco ilhas, mas fraca: explica cerca de um centésimo das diferenças. Não era a pergunta, e não lhe pus critério.
- **A crónica nunca anunciou uma espécie da noite.**

**Uma explicação possível, que não pus à prova.** Medi três ilhas de sempre antes de começar: à meia-noite come-se só 6% a 9% menos do que ao meio-dia, embora se veja menos de metade da distância. Há fruta por perto a qualquer hora, e quem vê pior quase não perde nada. Sem um custo a sério numa das metades do dia, não há razão para a deixar a outros.

**O que correu mal.** A medida que eu trazia contava todos os bichos com 20 refeições. Há ilhas de bichos miúdos que as fazem em menos de um dia, e quem só viveu uma tarde parece um bicho do dia sem ter escolhido nada. Vi isso na afinação e passei a pedir três dias de vida, antes de validar. Com a medida antiga a resposta é a mesma: +1,6 pontos (2,6). Depois de validar tornei a conta de quem brilha mais rápida, e confirmei, numa ilha e em 20 mil instantes, que dá exatamente a mesma história.

O que isto **não** mostra: que os bichos não repartam o dia. Com cinco ilhas só se veria uma diferença de um ponto e meio ou mais. Também não separa os olhos, o brilho e o descanso, que vieram juntos, nem diz se o brilho passou a querer dizer alguma coisa.

## O fundo do mar dá mais maneiras de viver?

**Não sei.** Perto de um terço do mapa é mar fundo e não tinha nada para comer. Pus lá cardumes, e um gene que começa a 0 e deixa mergulhar até aos que andam em baixo. As regras, o [critério](experiencias/2026-12-26-fundo.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1161 a 1165), 25 anos cada. O controlo é a mesma ilha com o mar fundo vazio e, em troca, algas a mais no mar baixo: as que chegam para tirarem delas a mesma energia.

Modos de vida com pelo menos doze bichos, em média dos anos 16 a 25:

| Semente | Fundo | Algas | Diferença |
|---|---|---|---|
| 1161 | 2,40 | 4,27 | −1,87 |
| 1162 | 3,82 | 3,77 | +0,05 |
| 1163 | 4,35 | 3,59 | +0,76 |
| 1164 | 2,07 | 3,61 | −1,54 |
| 1165 | 4,19 | 3,37 | +0,81 |
| Média (erro-padrão) | 3,36 | 3,72 | **−0,36 (0,57)** |

São 0,63 erros-padrão, e o limite é 2,78. Era o que eu previa.

**O lugar encheu-se.** Previ que viria do fundo pelo menos 3% da energia em todas as ilhas, e veio de 7,5% a 12,3%, em média 10,1%. Vivem sobretudo dele 16% dos bichos. Na erva, em quatro ilhas de cinco quase ninguém pastou. O resto é só descrição, nas mesmas ilhas e nos mesmos anos:

| | Fundo | Algas | Diferença (erro-padrão) |
|---|---|---|---|
| Gene do mergulho, entre todos | 0,27 | 0,07 | +0,20 (0,03) |
| Gene do mergulho, entre quem nada bem | 0,32 | 0,07 | +0,25 (0,07) |
| Nadam bem | 60,9% | 52,8% | +8,1 pontos (14,6) |
| Caçadores (dieta acima de 0,45) | 59,1% | 29,7% | +29,4 pontos (14,5) |
| Tamanho (gene, de 0 a 1) | 0,64 | 0,34 | +0,30 (0,17) |
| Habitantes | 287 | 299 | −12 (42) |
| Espécies com nome | 7,5 | 8,7 | −1,3 (3,0) |
| Mortes por dentada, por ano | 1740 | 1548 | +192 (353) |

- **Mergulham, mas a meio gás.** O gene ficou longe do máximo em todas as ilhas: de 0,14 a 0,48 entre todos. Nada aqui diz porquê.
- **Os cardumes andam quase sempre comidos.** À superfície havia em média 26 de energia em 120, e em baixo 106 em 240.
- **Com cardumes havia mais corpos de caçador**, mas a diferença não se distingue do acaso, e não era a pergunta. A dieta não conta para comer dos cardumes, e conta para as algas: pode ser só isso.

**O que correu mal.** A afinação era para ser uma volta e foram três, e a primeira corrente empurrava os cardumes todos para os cantos do mapa. Na página, onde comiam muito não se via cardume nenhum: agora veem-se sempre uns riscos.

O que isto **não** mostra: que o fundo não faça diferença. Com ilhas tão diferentes entre si, só uma diferença de 1,6 modos de vida passava o limite. E a medida não distingue quem mergulha de quem só nada, se o corpo for igual, e é aí que uma maneira nova de viver podia estar escondida.

## As árvores crescem porque as comem?

**Não sei.** Dei folhas às bananeiras: comida pobre, que volta a crescer devagar, e que a árvore precisa para dar fruta. Dei-lhes também uma altura, que passa da mãe para a filha e custa fruta, e aos bichos um pescoço, que começa a 0 e custa energia e dentadas piores. Se as árvores crescem para fugir às bocas, têm de ficar mais altas onde perder as folhas lhes custa. As regras, o [critério](experiencias/2026-12-26-folhas.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1181 a 1185), 25 anos cada. No controlo as folhas alimentam o mesmo e acabam da mesma maneira, mas uma árvore despida dá a mesma fruta.

| Altura média das árvores, de 0 a 1, anos 16 a 25 | Com a regra | Controlo |
|---|---|---|
| 1181 | 0,497 | 0,442 |
| 1182 | 0,458 | 0,477 |
| 1183 | 0,487 | 0,469 |
| 1184 | 0,452 | 0,503 |
| 1185 | 0,535 | 0,424 |
| Média | 0,486 | 0,463 |

A diferença é de +0,023 (erro-padrão 0,028), a **0,8 erros-padrão**, e o limite era 2,78. Em três ilhas foi para um lado e em duas para o outro.

**O que se viu.** Só descrição, nos mesmos anos:

| | Com a regra | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Pescoço médio, de 0 a 1 | 0,14 | 0,08 | +0,06 (0,05) |
| Energia que veio das folhas | 6,7% | 6,6% | +0,1 pontos (2,7) |
| Folhas que há nas copas | 89% | 80% | +8 pontos (7) |
| Modos de vida com gente | 3,3 | 3,2 | +0,1 (0,3) |
| Habitantes | 211 | 199 | +11 (12) |
| Espécies com nome | 7,2 | 5,0 | +2,2 (1,3) |
| Caçadores | 33 | 62 | −28 (33) |

- **As folhas foram um petisco.** Nenhuma ilha teve uma espécie com nome a viver sobretudo delas, e a crónica nunca deu essa notícia.
- **As alturas andaram ao acaso.** Todas começaram em 0,50. No fim iam de 0,44 a 0,60 com a regra e de 0,39 a 0,45 no controlo.
- **O pescoço cresceu a sério numa só ilha**, a 1181, até 0,43 no ano 14, e voltou a descer até 0,17.

**Uma explicação possível, que não pus à prova.** As copas estavam quase sempre cheias, e uma árvore de que pouco se come não tem de que fugir. Além disso as árvores vivem anos e são pouco mais de uma centena: em 25 anos têm poucas gerações, e o acaso mexe muito em tão poucas. Nos últimos anos comia-se mais, por isso uma história mais longa podia dar outra resposta.

**O que correu mal.** A afinação era para ser uma volta curta e foram duas. Na primeira, menos de 1% da comida vinha das folhas e a pergunta não fazia sentido. Passaram a arrancar-se mais depressa e a ser mais fáceis de alcançar, e as árvores a dar menos fruta. Nas ilhas de afinação havia 18% mais habitantes do que sem a regra.

O que isto **não** mostra: que as árvores não respondam. Com cinco ilhas só se veria uma diferença de uns 0,08. Também não diz nada sobre uma ilha com erva ao mesmo tempo, que não experimentei.

## Um abrigo deixa os pequenos viver entre caçadores?

**Não sei.** Dei à ilha raízes debaixo da terra, um gene de escavar que começa a 0, e tocas: ficam onde se cavou bastante, escondem quem for pequeno e guardam-no das dentadas dos grandes. As regras, o [critério](experiencias/2026-12-26-tocas.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1201 a 1205), 25 anos cada. O controlo é a mesma ilha, com as mesmas raízes, garras e tocas, mas uma toca é só um buraco no chão: não esconde nem protege, e também não custa nada lá estar.

Parte de bichos pequenos (gene do tamanho abaixo de um terço) entre todos, em média dos anos 16 a 25:

| Semente | Abrigo | Controlo | Diferença |
|---|---|---|---|
| 1201 | 0,0% | 38,1% | −38,1 |
| 1202 | 0,2% | 0,0% | +0,2 |
| 1203 | 59,6% | 41,3% | +18,3 |
| 1204 | 51,6% | 53,9% | −2,3 |
| 1205 | 76,7% | 99,8% | −23,0 |
| Média (erro-padrão) | 37,6% | 46,6% | **−9,0 pontos (9,8)** |

São 0,92 erros-padrão, e o limite é 2,78. Previ o «não sei», mas errei o lado: contava com mais pequenos onde há abrigo, e em média houve menos.

**Quase ninguém usou o abrigo.** É o que mais limita esta resposta: em média estava numa toca 1,1% dos bichos a cada momento, e 1,7% dormiam lá. Em duas ilhas não entrou praticamente ninguém. Por isso, isto não diz que um abrigo não serve aos pequenos. Diz que este, tão pouco usado, não mudou a ilha o bastante para se ver. O resto é só descrição, nas mesmas ilhas e nos mesmos anos:

| | Abrigo | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Maneiras de viver | 3,03 | 2,93 | +0,10 (0,31) |
| Habitantes | 170 | 197 | −26 (12) |
| Espécies com nome | 5,5 | 5,9 | −0,4 (1,0) |
| Gene de escavar | 0,17 | 0,20 | −0,035 (0,022) |
| Mortes por dentada, por ano | 606 | 723 | −117 (283) |
| Energia que veio das raízes | 4,2% | 4,5% | −0,3 pontos (1,1) |
| Dormem numa toca | 1,7% | 8,8% | −7,1 pontos (5,3) |
| Tocas | 26 | 33 | −7 (9) |

- **As garras pegaram, mas pouco.** O gene saiu do 0 nas dez ilhas e ficou entre 0,12 e 0,26.
- **As tocas vazias desabam.** Com abrigo tinham em média 0,16 anos, pouco mais de meia estação. No controlo, onde lá estar não custa nada, 0,75.
- **Numa ilha só de grandes ninguém cabe.** Na 1202 o tamanho médio passou de 0,8 nos dois braços, e quase não houve tocas.

Não experimentei tornar as tocas mais fáceis de usar depois de ver isto.

## Bichos de cores diferentes afastam-se quando se podem cheirar?

**Não sei.** Cada bicho passou a deixar no chão o cheiro da sua cor, que se vai em dois dias, e ganhou dois sentidos: quanto cheira ali aos seus e quanto cheira aos outros. As regras, o [critério](experiencias/2026-12-26-cheiro.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1231 a 1235), 25 anos cada. O controlo é a mesma ilha, com o mesmo cheiro na terra, mas cada um cheira outro sítio, tirado à sorte todos os dias.

A medida é a parte dos vizinhos (a menos de 100 passos) que são de outra cor, a dividir pelo que daria baralhar as cores pelos mesmos sítios. Com 1 estão misturados ao acaso, com menos vivem separados. Médias dos anos 16 a 25:

| Semente | Cheiro | Controlo | Diferença |
|---|---|---|---|
| 1231 | 0,656 | 0,676 | −0,020 |
| 1232 | 0,538 | 0,486 | +0,052 |
| 1233 | 0,564 | 0,610 | −0,046 |
| 1234 | 0,574 | 0,695 | −0,121 |
| 1235 | 0,551 | 0,585 | −0,034 |
| Média (erro-padrão) | 0,576 | 0,610 | **−0,034 (0,028)** |

São 1,23 erros-padrão, e o limite é 2,78. Era o que eu previa. O que não previ foi ver as cores tão separadas nos dois braços: contava com 0,75.

**Já vivem separados sem precisarem do cheiro.** No controlo, onde ele não diz nada do sítio, um bicho tem à volta 39% menos vizinhos de outra cor do que se as cores estivessem baralhadas. As crias nascem ao pé de quem as gerou, e isso pode chegar para o explicar, mas não o medi à parte. O resto é só descrição, nas mesmas ilhas e nos mesmos anos:

| | Cheiro | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Maneiras de viver | 3,44 | 3,25 | +0,18 (0,12) |
| Habitantes | 235 | 214 | +21 (23) |
| Espécies com nome | 8,9 | 6,7 | +2,2 (2,1) |
| Cores vivas, das seis | 5,7 | 4,6 | +1,2 (0,5) |
| Terra de uma só cor | 51% | 67% | −16 pontos (12) |
| Dentadas entre cores, por ano | 10 035 | 20 614 | −10 579 (4605) |
| Dentadas ao todo, por ano | 27 462 | 65 926 | −38 464 (15 608) |

- **Mordeu-se menos onde o cheiro diz a verdade.** As dentadas entre cores foram menos nas cinco ilhas, as dentadas ao todo em quatro, e em média ficaram mais cores vivas. É a coisa mais curiosa da tabela, mas nenhuma destas diferenças passa os 2,78 erros-padrão, e são várias medidas olhadas depois. Para se levar a sério precisava de um critério seu e de sementes novas. Uma dentada aqui é um instante de boca na presa, e não uma morte.
- **O controlo não é igual em tudo.** Lá cheirava-se mais aos outros (0,28 em vez de 0,12, de 0 a 1), porque os sítios tirados à sorte são de todas as cores. Uma diferença entre os braços também podia vir daí.
- **O cheiro não diz para que lado fugir.** Só se sente o chão onde se está. Um bicho que quisesse evitar terra alheia tinha de se lembrar do que cheirou há pouco.

Não experimentei um cheiro com direção depois de ver isto.

A regra custa pouco: com 460 bichos são 0,012 milésimos de segundo por instante, 1,8% do tempo da ilha, e 9 KB em 687 na ilha guardada, antes de comprimir.

## Os grandes poupam quem os limpa?

**Não sei.** Os bichos passaram a juntar carraças, que lhes custam energia. Quem for bem mais pequeno, estiver encostado e tiver a boca entreaberta come-as: ganha um bocado, e o outro fica sem elas. Ninguém é obrigado a nada: o grande pode morder quem o limpa, e o pequeno pode morder em vez de limpar. As regras, o [critério](experiencias/2026-12-26-limpeza.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1291 a 1295), 25 anos cada. No controlo quem limpa come na mesma, mas o corpo limpo continua a pagar as carraças que lhe tiraram: ser limpo não serve de nada.

A medida é o que um grande que come carne poupa a quem o limpou nos últimos dois segundos, comparado com os outros pequenos encostados a ele. Com 0 morde todos por igual, com 1 nunca morde quem o limpa. Anos 16 a 25:

| Semente | Limpeza | Controlo | Diferença |
|---|---|---|---|
| 1291 | sem instantes | — | fica de fora |
| 1292 | poucos instantes | poucos instantes | fica de fora |
| 1293 | 0,440 | 0,551 | −0,110 |
| 1294 | 0,622 | 0,480 | +0,142 |
| 1295 | 0,130 | 0,562 | −0,432 |
| Média (erro-padrão) | 0,397 | 0,531 | **−0,134 (0,166)** |

São 0,80 erros-padrão, e o limite com três pares é 4,30. Era o que eu previa, e também receava que faltassem instantes: faltaram em duas ilhas de cinco.

**Quem limpa leva menos dentadas, mas não por limpar.** Nas três ilhas que contam, os grandes morderam em 10% dos instantes de quem os limpava e em 19% dos outros. No controlo, onde ser limpo não serve de nada, foi o mesmo: 15% e 34%. Quem limpa já lá está, de frente e de boca entreaberta, e isso chega para ser diferente dos outros.

O resto é só descrição, nos cinco pares:

| | Limpeza | Controlo | Diferença (erro-padrão) |
|---|---|---|---|
| Habitantes | 192 | 167 | +24 (19) |
| Espécies com nome | 6,4 | 5,4 | +1,0 (1,8) |
| Maneiras de viver | 3,25 | 2,97 | +0,28 (0,43) |
| Raio médio dos corpos | 7,2 | 8,1 | −0,9 (2,9) |
| Carraças em cada um, de 0 a 1 | 0,35 | 0,35 | 0,00 (0,02) |

- **Quase ninguém come carraças.** Foram 0,01% do que se comeu, e 0,02% no controlo. Nos primeiros anos chegou a 0,3%. Nenhuma espécie viveu disso, e a notícia que a crónica tinha guardada para esse dia nunca saiu.
- **Limpar não livrou ninguém.** A carga média é a mesma nos dois braços: elas voltam muito mais depressa do que alguém as tira.
- **Quem limpa também morde.** Nas três ilhas que contam, por cada dez instantes a limpar houve uns seis a morder o mesmo grande logo a seguir. No controlo, uns sete.
- **Limpa-se sobretudo entre cores diferentes**: nessas três ilhas, 69% do que se tirou, e 74% no controlo.
- **Os corpos ficaram pequenos em metade das ilhas.** Em cinco das dez o raio médio acabou em 5 ou menos, quando começou entre 8 e 10. Sem grandes não há quem limpar. Pode ser por causa das carraças, mas não corri ilhas sem elas, e por isso não sei.

Não mexi em nada depois de ver isto.

## Alguém fica a viver numa ilha que não existia?

**Numa de cinco.** Num mundo antigo os lugares já têm dono. Agora uma ilha pode ter um vulcão no mar, que de vez em quando faz terra nova, nua e vazia. Ninguém é posto lá e nenhum bicho sabe que ela existe. As regras, o [critério](experiencias/2026-12-26-vulcao.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas (sementes 1251 a 1255), 40 anos cada, com o vulcão e com asas. Não há controlo, porque sem vulcão não há ilha nova, e por isso também não há prova estatística: é uma contagem.

Uma ilha nova está povoada se, no fim de algum ano, viverem lá pelo menos doze bichos que lá nasceram.

| Semente | Terra | Primeiro bicho | Primeira cria | Primeira planta | Espécie de lá | Mais nascidos lá, no fim de um ano | Povoada |
|---|---|---|---|---|---|---|---|
| 1251 | ano 8,1 | 1,2 anos depois, a voar | 4,1 | 3,1 | 20,4 | 4 | não |
| 1252 | ano 8,6 | 0,2, pelos baixios | 0,2 | 4,0 | 27,6 | 2 | não |
| 1253 | ano 11,5 | 0,1, a nado | 0,1 | 3,5 | nenhuma | 7 | não |
| 1254 | ano 10,6 | no próprio dia, a nado | 0,1 | 4,4 | 8,7 | 4 | não |
| 1255 | ano 11,6 | 0,2, a nado | 0,7 | 5,0 | 22,5 | 14 | **ano 36** |

Os tempos das outras colunas são anos desde que a ilha apareceu. A previsão era uma ou nenhuma, com crias nas cinco, e acertou. Também dizia que o primeiro bicho chegava antes da primeira árvore, e chegou nas cinco.

O que se viu a seguir é só descrição:

- **Chegar é fácil, ficar é que não.** O mar baixo à volta da ilha nova tem algas, e quem pasta algas dá com ela sem querer. A rocha não dá nada durante um ano, e depois vive quase toda a gente do que dá uma árvore ou duas.
- **A que ficou povoada foi a que teve mais árvores.** Em 1255 passaram de duas para sete no ano 31 e chegaram a dez, e os bichos vieram ao mesmo tempo. Durou pouco: 12 no ano 36, 14 no 37, e dois no fim do ano 40. Em 1253 houve oito árvores e nunca passaram de sete bichos nascidos lá, por isso árvores não chegam para o explicar.
- **O mar traz sempre a primeira árvore.** Nas cinco ilhas nenhuma semente lá chegou primeiro na barriga de um bicho. Sem o fruto que dá à costa, talvez nunca houvesse nenhuma.
- **Doze é muito para uma ilha destas.** As cinco tinham no fim entre 60 e 171 bichos ao todo, e a terra nova é no máximo um vigésimo da outra. Nada impedia que uma ilha tão rica tivesse mais gente por casa, mas o normal era ter dois ou três.
- **A lava mata mais do que eu contava.** Entre nada e 59 bichos por erupção, 235 ao todo em treze erupções, porque a água à volta da boca é onde andam os que comem algas.
- **Se ficam diferentes, não sei.** No fim do ano 40 viviam lá sete dos que lá nasceram, nas cinco ilhas juntas, e com um, nenhum, um, três e dois não se compara nada. Previ que nadassem muito melhor do que os outros. Em três ilhas assim foi (perto de 0,98, em vez de 0,45, 0,71 e 0,48), e na que ficou povoada não: 0,06 em vez de 0,15.

Na afinação (sementes 1241 a 1243) nenhuma ficou povoada. Fiz as erupções maiores, a rocha mais depressa fértil e o fruto do mar mais frequente, uma só vez, e não voltei a experimentar antes de validar. A resposta é desta versão da regra: com outra fartura seria outra. Se os descendentes dos primeiros a chegar se tornam diferentes dos que ficaram continua por perguntar, e para isso é preciso que fiquem.

Com o vulcão a dormir não se nota diferença no tempo de cada instante. Numa erupção há 18 a 36 instantes em que a terra sobe e se refazem os rios e a costa, e cada um custa cerca de cinco milésimos de segundo: em média menos de um décimo a mais do tempo da ilha, durante uns dias. Na ilha guardada são 1,5 KB em 840, antes de comprimir.

## Se a água segurar o peso dos grandes, aparecem gigantes no mar?

**Não sei.** Num mundo com mais de 900 nadadores não havia ninguém grande no mar fundo. A regra do peso cobrava a um gigante o mesmo na água e em terra, e na natureza a água segura-o. Agora quem nada bem não paga lá o extra de ser grande. As regras, o [critério](experiencias/2026-12-26-baleia.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1271 a 1275), 25 anos cada, com clima, peso, mar fundo, cópia imperfeita e três maneiras de morder. O controlo é a mesma ilha sem a regra.

A medida é a parte dos bons nadadores (gene acima de 0,6) que são gigantes (gene do tamanho acima de dois terços), nos anos 16 a 25:

| Semente | Com a regra | Sem ela | Diferença |
|---|---|---|---|
| 1271 | 1,7% | 0,0% | +1,7 pontos |
| 1272 | 0,0% | 0,0% | 0,0 |
| 1273 | 0,0% | 0,0% | 0,0 |
| 1274 | 0,3% | 0,0% | +0,3 |
| 1275 | 10,9% | 0,0% | +10,9 |
| Média (erro-padrão) | 2,6% | 0,0% | **+2,6 (2,1)** |

São 1,22 erros-padrão, e o limite é 2,78. Era o que eu previa.

**Mas onde os houve, foi com a regra.** Nestes dez anos não houve um único gigante a nadar bem em nenhuma das cinco ilhas de controlo. Com a regra apareceram em três. Na 1275 chegaram a 38 entre os anos 16 e 18, a crónica deu a notícia das primeiras baleias no ano 15, e no ano 25 restavam dois. Nas outras duas só apareceram nos últimos cinco anos, e não sei se ficavam. Na afinação foi ao contrário: os poucos que houve estavam numa ilha de controlo. O resto é só descrição, nas mesmas ilhas e nos mesmos anos:

| | Com a regra | Sem ela | Diferença (erro-padrão) |
|---|---|---|---|
| Gigantes que nadam bem | 5,1 | 0,0 | +5,1 (4,2) |
| Gigantes em terra | 0,0 | 5,4 | −5,4 (5,0) |
| Nadadores | 205 | 198 | +6 (9) |
| Tamanho dos nadadores (gene, de 0 a 1) | 0,13 | 0,08 | +0,04 (0,03) |
| Gene do mergulho, entre quem nada bem | 0,31 | 0,40 | −0,10 (0,06) |
| Habitantes | 300 | 304 | −4 (13) |
| Espécies com nome | 12,8 | 11,0 | +1,7 (0,8) |
| Modos de vida | 4,4 | 4,5 | −0,0 (0,5) |

- **Os nadadores são quase todos minúsculos**, com e sem a regra. Os grandes já tiram mais de um cardume do que gastam a mais, mas uma alga alimenta o mesmo a todos, e um corpo pequeno gasta menos. Pode ser por isso, mas não o medi.
- **Os gigantes em terra** do controlo vieram quase todos de uma só ilha, e a diferença não quer dizer nada.

**O que correu mal.** A medida não servia bem para uma coisa que aparece de vez em quando: com duas ilhas a zero nos dois braços, a média tem um erro quase do seu tamanho. Contar em quantas ilhas aparecem gigantes teria sido uma pergunta melhor, mas pensei nisso depois de ver, e por isso não conta. Precisava de sementes novas e de mais ilhas.

## Se todos começarem com o mesmo corpo, há no fim tantos modos de vida?

**Há mais, por pouco.** Os primeiros bichos do Bananal nasciam com o corpo tirado à sorte, e havia quem nadasse bem logo no primeiro dia sem que ninguém o tivesse inventado. Com a regra, quem nasce do nada tem sempre o mesmo corpo: pequeno, lento, a ver pouco, a comer plantas e sem saber nadar. O cérebro continua ao acaso. As regras, o [critério](experiencias/2026-12-26-origem.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1311 a 1315), 25 anos cada, com clima, peso, cópia imperfeita e bananeiras com clima e época. O controlo é a mesma ilha com o corpo à sorte.

A medida é quantos modos de vida há, em média, nos anos 16 a 25 (três dietas, nadar bem ou não, três tamanhos, com pelo menos doze bichos em cada):

| Semente | Todos iguais | À sorte | Diferença |
|---|---|---|---|
| 1311 | 5,54 | 4,71 | +0,83 |
| 1312 | 4,32 | 3,62 | +0,70 |
| 1313 | 5,46 | 4,43 | +1,02 |
| 1314 | 3,72 | 3,77 | −0,04 |
| 1315 | 3,54 | 3,21 | +0,33 |
| Média (erro-padrão) | 4,52 | 3,95 | **+0,57 (0,19)** |

São 3,00 erros-padrão, e o limite é 2,78: passa à justa, e com cinco ilhas. Eu previa «não sei». Na afinação, com outras três sementes e só oito anos, a diferença era quase nenhuma (+0,08). Também não sei porque é que há mais: nada do que medi ao lado o explica. E convém desconfiar: já fiz mais de vinte perguntas com esta régua, e uma régua que erra uma vez em vinte há de dar um «sim» por acaso de vez em quando. Só acredito quando o vir outra vez com outras sementes.

O resto é só descrição, nas mesmas ilhas e, quando não digo outra coisa, nos mesmos anos:

| | Todos iguais | À sorte | Diferença (erro-padrão) |
|---|---|---|---|
| Primeiro ano com 2 modos de vida | 0,75 | 0,08 | |
| Primeiro ano com 3 modos de vida | 3,5 | 0,1 | |
| Habitantes | 245 | 241 | +5 (27) |
| Espécies com nome | 9,7 | 9,3 | +0,4 (0,6) |
| Nadam bem | 56% | 57% | −1 ponto (7) |
| Grandes | 27% | 35% | −8 pontos (5) |
| Comem sobretudo carne | 14% | 12% | +2 pontos (4) |
| Bichos sem mãe de que descendem os vivos | 1,7 | 1,7 | 0,0 (0,4) |

- **O que a regra tira é o avanço, não o destino.** À sorte há três modos de vida nos primeiros dias, porque já nascem feitos. Com todos iguais demoram entre 1,7 e 5,2 anos. No fim nada bem a mesma parte dos bichos.
- **Nadar inventa-se.** Eu esperava menos nadadores, porque um gene a meio já atrapalha em terra. No fim do primeiro ano não havia um único bom nadador nas cinco ilhas com a regra, e no fim houve muitos em todas.
- **A notícia** dos primeiros a deixar de ser como todos eram saiu nas cinco, entre os anos 3,9 e 8,4: em três por nadarem bem, uma delas também por serem grandes e comerem carne, numa só por serem grandes e noutra só pela carne.
- **As famílias** contam-se por quem nasceu sem mãe, e quem vem numa jangada conta como mais uma, embora descenda de quem cá viveu.

## Quem cheira fruta no vento vira-se contra ele?

**Não sei, e nada aponta para o sim.** Agora há vento, que leva para longe o cheiro da fruta madura e da carne. Cada bicho sente quanto cheira e de que lado sopra. Uma borboleta da noite faz o resto: cheira, vira-se contra o vento e anda. O [critério](experiencias/2026-12-26-vento.md) e a previsão, que era «sim», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1331 a 1335), 25 anos cada. No controlo tudo é igual, mas cada um sente o vento de um lado errado.

A medida é a parte dos bichos que viram para o lado de onde o vento sopra, entre os que cheiram bem a comida e o têm de lado, nos anos 16 a 25. Ao acaso dá 50%:

| | Vento | Nariz trocado | Diferença (erro-padrão) |
|---|---|---|---|
| **Fruta** (a pergunta) | 50,6% | 50,6% | **0,0 pontos (0,7)** |
| Carne (só descrição) | 50,3% | 50,2% | +0,1 pontos (0,1) |

Na carne houve mais de cem mil casos por ilha, e mesmo um efeito de meio ponto se teria visto. O nariz está lá, e ninguém o usa. Não sei porquê. Um palpite: há quase sempre comida à vista, e quem segue os olhos já come.

Vi também uma coisa que não procurava, e que é um defeito da regra. **O vento quase não leva sementes.** Numa ilha com gente toda a fruta é comida, e as esquecidas que chegam a pegar são menos de uma em dez anos. Nas plantas a sério, quem usa o vento não espera que lhe esqueçam o fruto: faz sementes leves de propósito. É isso que falta às bananeiras.

O resto é só descrição: 216 habitantes com vento e 206 com o nariz trocado (diferença 10, erro-padrão 14), 59 e 66 árvores (−7, erro-padrão 8), 3,5 e 3,4 modos de vida (+0,1, erro-padrão 0,6).

## Aprender com o que acontece compensa?

**Não, da maneira que experimentei. Quem aprende muito quase desaparece.** O cérebro com que um bicho nasce não muda. Por cima dele pus ligações novas, que ficam mais fortes quando ele come e mais fracas quando se magoa: uma versão muito simples do que se julga que a dopamina faz. Um gene, que começa a zero, diz quanto se muda de cada vez. As regras, o [critério](experiencias/2026-12-26-licoes.md) e a previsão, «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1371 a 1375), 25 anos cada. No controlo, metade das vezes o prémio valia por dor.

| Anos 16 a 25 | Prémio certo | Baralhado | Diferença (erro-padrão) |
|---|---|---|---|
| **Gene médio** (a pergunta) | 0,008 | 0,007 | **+0,00081 (0,00028)** |
| Viram contra o vento ao cheirar fruta | 50,3% | 50,4% | −0,1 pontos (0,4) |
| Habitantes | 168 | 142 | +27 (18) |

Pelo critério isto é um «sim», a 2,91 erros-padrão com o limite em 2,78. **Não o aceito.** Nos dois braços o gene ficou colado ao zero, onde só chegam as mutações acabadas de aparecer. A pergunta estava mal feita: perguntei se havia mais gene de um lado do que do outro, e não se havia algum.

Por isso, já depois de ver os números e sem critério escrito, pus aprendizes e não aprendizes a competir na mesma ilha. Metade dos bichos, tirados à sorte, recebe o gene, que deixa de mudar. Meio ano depois conta-se que parte da ilha tem o gene, em cinco cópias de duas ilhas. Se não fizesse diferença, seria metade:

| O que se aprende | Gene | Parte que fica |
|---|---|---|
| Nada: só se paga o gene | 0,5 | **47%** |
| Tudo, a regra que validei | 0,05 | 5% |
| | 0,3 | 2% |
| Tudo, a descontar o que o bicho faz sempre | 0,05 | 24% |
| | 0,3 | 2% |
| Só o que dizem os cheiros do vento, e só para virar | 0,05 | 44% |
| | 0,3 | 8% |
| | 1 | 2% |
| O mesmo, com um limite dez vezes mais baixo | 0,5 | 41% |
| Tudo, com esse limite | 0,5 | 9% |

O custo do gene não explica nada: quem o paga sem aprender fica quase com metade. O mal vem do que se aprende, e quanto mais se aprende pior. A minha leitura, que não testei, é que é **superstição**. Um bicho come e reforça tudo o que estava a sentir e a fazer nessa altura, e quase nada disso teve a ver com a comida. O cérebro que herdou já sabia comer, e a lição estraga-o.

Na [fruta que engana](#aprender-durante-a-vida-compensa) aprender compensava muito. Lá havia uma coisa só para aprender, que mudava depressa demais para a família a saber. Parece-me que a diferença está aí: vale a pena aprender o que os pais não podiam ter ensinado.

A regra ficou no motor, para se poder repetir, e nenhuma ilha a usa.

Mais tarde voltei a isto com outra regra, em que [só algumas ligações ficam por fechar](#ficar-com-ligações-por-fechar-compensa-a-quem-as-tem). Lá a superstição já foi posta à prova, em duas ilhas de ensaio.

## Quando se nasce pequeno e se cresce com o que se come, dá-se mais a cada cria?

**Não sei.** Uma cria nascia com o corpo todo. Com esta regra nasce pequena, cresce com o que recebe e só tem crias quando é adulta, por isso dar-lhe mais ao nascer passa a poupar-lhe tempo. O [critério](experiencias/2026-12-26-infancia.md) e a previsão, «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1431 a 1435), 25 anos cada, com as regras de um mundo novo e com o cuidado ligado.

| Anos 16 a 25 | Crescem | Nascem feitos | Diferença (erro-padrão) |
|---|---|---|---|
| **Gene do que se dá a cada cria** (a pergunta) | 0,57 | 0,44 | **+0,13 (0,06)** |
| Energia que cada cria recebe ao nascer | 47 | 39 | +8 (4) |
| Gene do cuidado | 0,19 | 0,19 | 0,00 (0,06) |
| Mortes de quem ainda não podia ter crias | 65% | 19% | +47 pontos (3) |
| Habitantes | 151 | 139 | +12 (21) |
| Gene do tamanho | 0,39 | 0,40 | −0,01 (0,04) |
| Modos de vida | 2,0 | 2,6 | −0,6 (0,3) |

A diferença é de 2,14 erros-padrão, e o limite eram 2,78. Foi positiva em quatro ilhas e um pouco negativa na outra (+0,19, +0,20, +0,03, +0,30 e −0,05), e do tamanho que eu esperava. Pode haver um efeito, mas cinco ilhas não chegam para o dizer.

O resto da tabela é só descrição. O que mais muda é quem morre: quase duas em cada três mortes são de quem ainda não chegou a adulto. Quem lá chega demora em média dia e meio, e não meio. O cuidado ficou igual nos dois braços e os corpos não encolheram, embora um corpo pequeno se faça mais depressa. Em duas das cinco ilhas com a regra a vida demorou quatro anos a passar dos sessenta bichos, que é o número até onde a ilha vai deitando bichos novos.

Juntar esta regra à da vida que começa no mar é arriscado. Vi quatro ilhas com as duas (sementes 1441 a 1444), sem critério escrito antes, e ao fim de seis anos a vida ainda não se tinha aguentado em nenhuma. Sem crescer, nas mesmas quatro, só numa parecia ter pegado.

## Se um corpo não deixar carne vinda do nada, caça-se mais?

**Não sei.** Um corpo deixava sempre a mesma carne, tivesse o bicho comido muito ou nada, e uma cria que morria à fome no primeiro dia valia mais morta do que a mãe gastou a fazê-la. Com a regra nova, a carne faz-se do que se come. O [critério](experiencias/2026-12-26-corpo.md) e a previsão, «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1421 a 1425), 25 anos cada, com as regras de um mundo novo.

| Anos 16 a 25 | Corpos feitos | Corpos dados | Diferença (erro-padrão) |
|---|---|---|---|
| **Mortes por predação** (a pergunta) | 10% | 23% | **−13 pontos (11)** |
| Do que se apanha do chão, parte que é carne | 8% | 20% | −12 pontos (2) |
| Bichos que vivem sobretudo de carne | 0% | 6% | −6 pontos (4) |
| Habitantes | 151 | 130 | +20 (13) |
| Modos de vida | 2,4 | 2,4 | 0,0 (0,4) |

A diferença na caça é de 1,18 erros-padrão, longe do limite de 2,78, e vem quase toda de duas ilhas em que se caçava muito sem a regra. O resto da tabela é só descrição. Em nenhuma das cinco ilhas com a regra ficou, em média, quem viva sobretudo de carne; sem ela houve em três das cinco mais de 1%. Pode ser que parte da vida de caçador se fizesse à custa da carne que vinha do nada. Era preciso outra experiência para o dizer.

A regra fica em todas as ilhas que se criam na página, porque corrige uma conta errada, e não por este resultado.

## Com sementes leves, as árvores dividem-se em duas maneiras de viver?

**Não se dividem: vão quase todas para um lado.** Uma árvore de fruto pequeno passou a poder deitar ao vento uma parte dos frutos, já em semente leve e sem polpa. O [critério](experiencias/2026-12-26-leves.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1381 a 1385), 25 anos cada. No controlo nenhuma árvore deita sementes ao vento.

| Anos 16 a 25 | Com sementes leves | Sem | Diferença (erro-padrão) |
|---|---|---|---|
| **Árvores com polpa no meio** (a pergunta) | 9,5% | 26,3% | **−16,8 pontos (2,8)** |
| Fruto pequeno | 83,8% | 33,6% | +50,2 pontos (7,5) |
| Fruto grande | 6,7% | 40,1% | −33,4 pontos (6,4) |
| Árvores novas de sementes comidas, em dez anos | 74 | 203 | −128 (23) |
| Árvores novas pelo vento, em dez anos | 268 | 0 | |
| Árvores | 183 | 116 | +68 (13) |
| Habitantes | 139 | 138 | +1 (28) |
| Modos de vida | 2,6 | 2,5 | +0,1 (0,4) |

A diferença decisiva está a 6 erros-padrão, com o limite em 2,78, e repete-se nas cinco ilhas. Mas o critério pedia pelo menos 20% de árvores de cada lado para se falar em duas maneiras de viver, e de fruto grande restam 6,7%.

É o efeito mais forte que vi neste projeto, e o primeiro em que as plantas mudam por causa de um caminho novo, e não só do clima. A força dele depende de números que escolhi: que parte dos frutos vira semente leve, e quantas pegam. Com sementes que pegassem menos, talvez os dois caminhos coubessem na mesma ilha. Não experimentei. Também não experimentei ilhas sem bichos, por isso não sei quanto disto se deve a eles.

## Se a vida começar no mar, é a seleção que a põe em terra, ou o acaso?

**É a seleção, com folga.** Na Terra toda a vida descende de um só antepassado, e ele vivia na água. Com esta regra a terra do Bananal nasce vazia. Há um antepassado no mar baixo, sessenta cópias dele a rapar algas, e um gene de patas que começa a zero em todos. Sem patas anda-se em terra a um quinto do passo e gasta-se mais 60%. As regras, o [critério](experiencias/2026-12-26-berco.md) e a previsão ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1351 a 1355), 25 anos cada, com clima, peso, cópia imperfeita e bananeiras com clima e época. O controlo é a mesma ilha com as patas dormentes: o gene muda e vê-se, mas todos andam em terra como se não o tivessem.

A medida é a média do gene das patas em todos os vivos (de 0 a 1), nos anos 16 a 25:

| Semente | Patas | Dormentes | Diferença |
|---|---|---|---|
| 1351 | 0,80 | 0,19 | +0,61 |
| 1352 | 0,93 | 0,28 | +0,64 |
| 1353 | 0,61 | 0,12 | +0,49 |
| 1354 | 0,76 | 0,15 | +0,61 |
| 1355 | 0,90 | 0,18 | +0,72 |
| Média (erro-padrão) | 0,80 | 0,18 | **+0,61 (0,04)** |

São 16,7 erros-padrão, e o limite é 2,78. Era o que eu previa, e não é uma grande surpresa: fui eu que fiz as patas úteis em terra e pus lá a fruta. O que não escrevi em lado nenhum foi que alguém tivesse de sair do mar. O acaso sozinho também sobe o gene, porque ele não pode descer de zero, e por isso é que se compara com as ilhas dormentes.

O resto é só descrição, sem veredicto, nas mesmas ilhas e nos mesmos anos:

| | Patas | Dormentes | Diferença (erro-padrão) |
|---|---|---|---|
| Gene das patas em quem está em terra | 0,90 | 0,19 | +0,71 (0,03) |
| Gene das patas em quem está na água | 0,69 | 0,18 | +0,50 (0,07) |
| Parte dos bichos que está em terra | 53% | 63% | −10 pontos (1,5) |
| Jeito para nadar (gene, de 0 a 1) | 0,75 | 0,56 | +0,18 (0,02) |
| Habitantes | 309 | 486 | −177 (36) |
| Espécies com nome | 12,0 | 17,8 | −5,8 (1,5) |
| Espécies que vivem em terra | 2,3 | 5,3 | −3,0 (0,6) |
| Modos de vida | 5,1 | 5,6 | −0,6 (0,3) |

- **Primeiro sai-se do mar, e só depois se inventam as patas.** A primeira espécie a viver em terra apareceu entre os anos 1 e 4,8, nos dois braços, com o gene das patas ainda perto de zero. Vai de rastos até à fruta da praia. A primeira a viver sobretudo das árvores veio entre os anos 1,9 e 8,3.
- **As ilhas com patas têm menos gente**, menos espécies e uma parte menor dos bichos em terra. Não esperava nada disto e não sei porque é. Não medi quem morre de quê, e qualquer explicação seria inventada agora.
- **Voltar ao mar é raro.** Aconteceu numa das cinco ilhas, a 1353, com três espécies, a primeira no ano 11,8. Só conto quem descende de gente de terra com patas e já as perdeu em metade. Nas ilhas dormentes quase ninguém chega a ter patas que se percam, por isso o zero de lá não quer dizer nada.
- **A vida nem sempre pega à primeira.** Foi preciso entre um e oito antepassados, e numa das ilhas só pegou no ano 4. Até lá a ilha está quase deserta.
- **As duas ilhas de cada par não são iguais em tudo.** Partem da mesma semente, mas em três dos cinco pares pegaram antepassados diferentes. É mais uma fonte de acaso, e está contada no erro-padrão.

**O que correu mal.** Ao escrever os testes, já depois de afinar, vi que algumas casas da borda, dadas como mar baixo, estavam em seco e tinham algas. Corrigi antes de validar e disse-o no critério, mas a afinação foi feita com esse erro.

## Se quem voa pescar no mar e o vento o levar, há mais quem voe?

**Não sei, e quase ninguém foi pescar.** Na natureza são as aves do mar que voam por cima da água, lá pescam e dão com ilhas novas. Aqui, quem voava passava por cima dos cardumes sem tirar nada, e o vento não lhe mexia. Com a regra nova apanha de raspão um pouco do que anda à superfície, e o vento empurra-o. O [critério](experiencias/2026-12-26-aves.md) e a previsão, «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1441 a 1445), 25 anos cada. No outro braço há as mesmas asas, os mesmos cardumes e o mesmo vento, mas quem voa não pesca nem é empurrado.

A medida é a parte dos vivos que pode voar, nos anos 16 a 25:

| Semente | Mar | Terra | Diferença (pontos) |
|---|---|---|---|
| 1441 | 4,9% | 1,8% | +3,1 |
| 1442 | 8,3% | 3,0% | +5,3 |
| 1443 | 6,0% | 9,2% | −3,3 |
| 1444 | 1,3% | 1,7% | −0,4 |
| 1445 | 8,9% | 5,1% | +3,9 |
| Média (erro-padrão) | 5,9% | 4,2% | **+1,7 (1,6)** |

São 1,10 erros-padrão, e o limite é 2,78. O resto é só descrição:

| Anos 16 a 25 | Mar | Terra | Diferença (erro-padrão) |
|---|---|---|---|
| Comida pescada a voar | 0,03% | 0 | |
| Comida que veio dos cardumes, a nadar ou a voar | 0,9% | 2,1% | −1,2 pontos (0,5) |
| Bichos no ar | 2,9% | 2,2% | +0,7 pontos (1,0) |
| Bichos no ar por cima do mar fundo | 0,12% | 0,09% | +0,03 pontos (0,07) |
| Gene das asas | 0,40 | 0,43 | −0,04 (0,03) |
| Habitantes | 120 | 120 | 0 (5) |
| Espécies com nome | 4,1 | 3,9 | +0,2 (0,4) |

- **A comida está lá e ninguém a vai buscar.** De cada cem bichos no ar, uns quatro estavam por cima do mar fundo, com a regra ou sem ela. Mesmo na ilha em que se pescou mais, veio daí 0,07% da comida. Por isso, a diferença que há entre os braços dificilmente vem do peixe. O empurrão do vento também muda a história de cada ilha, e não o separei da pesca.
- **Não me parece ser por falta de sentido.** Todos já sentem o cardume mais próximo e o lado dele, voem ou não, à distância da vista. Mas quem vive no meio da terra não tem nenhum à vista, e quem quase nunca passa por lá não pode aprender o que isso quer dizer. É um palpite, que não testei.
- **Em nenhuma das dez ilhas apareceu a notícia de uma espécie que voa**, nem a de uma que viva do mar.

O que isto **não** mostra: que pescar a voar não sirva a quem viva na costa. Mostra que, em 25 anos e numa ilha só, não se chegou a essa maneira de viver. Com ilhas tão diferentes entre si, só uma diferença de uns quatro pontos passava o limite.

## A evolução quer guardar comida?

**Não sei, e nada aponta para o sim.** Agora pode enterrar-se fruta. Quem tem o gene e já comeu bem enterra a fruta madura em que toca, lembra-se de onde está a mais próxima das suas, e os outros só dão com ela por acaso. O [critério](experiencias/2026-12-26-despensa.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1401 a 1405), 25 anos cada. No controlo tudo é igual e custa o mesmo, mas quem enterra esquece-se logo: não sente onde está o que é seu, nem o encontra melhor do que os outros.

A medida é o gene médio dos vivos, de 0 a 1, nos anos 16 a 25:

| | Lembra-se | Esquece-se | Diferença (erro-padrão) |
|---|---|---|---|
| **Gene de guardar** (a pergunta) | 0,12 | 0,24 | **−0,12 (0,04)** |

O gene ficou mais baixo nas cinco ilhas em que lembrar podia servir de alguma coisa, ao contrário do que se podia esperar. São 2,74 erros-padrão, e o critério pedia 2,78. Falhou por pouco, e por isso a resposta é «não sei», e não «não quer». Não sei porque ficou mais baixo.

O resto é só descrição:

- **Quase tudo o que se guarda se perde.** Enterraram-se uns 620 frutos por ano. O dono desenterrou 125, os outros 229, e os que sobram passaram do prazo. De cada cem desenterrados, em média, 61 foram comidos por outro, e 95 onde o dono se esquece.
- **No inverno quase não conta.** Só 0,3% do que se comeu nessa estação foi fruta que o próprio tinha guardado. A crónica conta a primeira espécie que chegue a um décimo, e só aconteceu numa ilha das cinco, no ano 5.
- **Quem guarda semeia pouco.** Duas árvores por ano nasceram do que se esqueceu, e quase quatro no controlo, em ilhas com mais de 180. Os frutos enterram-se onde caem, ao pé da mãe, e aí quase nada pega. Os esquilos levam-nos para longe, e aqui ninguém leva nada.
- Houve 134 habitantes com lembrança e 152 sem ela (diferença −18, erro-padrão 17), 183 e 187 árvores (−4, erro-padrão 1), e 2,8 e 2,6 modos de vida (+0,2, erro-padrão 0,4).

## Se a fruta trouxer pouca matéria para fazer crias, a dieta aproxima-se da carne?

**Não sei.** Com a regra, uma cria custa matéria além de energia. A fruta traz pouca, as algas alguma, e a carne, os cardumes, os insetos e as carraças muita. O [critério](experiencias/2026-12-26-qualidade.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1451 a 1455), 25 anos cada. No controlo a conta é a mesma, mas toda a comida enche a reserva por igual.

A medida é o gene médio da dieta dos vivos, de 0 (plantas) a 1 (carne), nos anos 16 a 25:

| | Fruta traz pouca | Toda igual | Diferença (erro-padrão) |
|---|---|---|---|
| **Gene da dieta** (a pergunta) | 0,25 | 0,19 | **+0,06 (0,05)** |

Semente a semente foi 0,22, 0,14, 0,22, 0,40 e 0,27 contra 0,24, 0,22, 0,07, 0,24 e 0,19: subiu em três ilhas e desceu em duas. São 1,23 erros-padrão, e o critério pedia 2,78. A vida pegou nas dez ilhas.

**O que correu mal.** Os dois braços deviam encher a reserva mais ou menos ao mesmo ritmo, e não encheram: 0,89 de matéria por energia comida com a regra, 0,46 no controlo. Acertei o controlo pela afinação, feita em ilhas de oito anos onde quase só se comia fruta. Mais velhas, comem-se nelas muito mais algas e cardumes. Por isso, nos anos que contam, a matéria sobrava nos dois lados e a regra apertava pouco: a reserva andava em média a 61% com a regra e a 49% no controlo. E a escala que validei não tinha sido experimentada, porque as duas rondas de afinação acabaram com números baixos de mais para a vida pegar.

O resto é só descrição:

- **Ninguém passou a viver de carne.** Quase não houve bichos com dieta acima de 0,6, em nenhum dos braços. A parte do que se comeu que era carne, peixe, insetos ou carraças, com o mel dos enxames à parte, foi a mesma: 17%.
- **Para juntar matéria não é preciso mudar de boca.** Os cardumes, os insetos e as carraças alimentam qualquer dieta por igual, e o gene só conta para a carne.
- **Quem mistura tem mais crias pela mesma comida.** Com a regra, 7,1 crias por mil de energia comida, contra 5,1 de quem quase só come plantas, e foi assim nas cinco ilhas. No controlo foram 8,7 e 8,1, e só em três.
- **Há menos crias e menos bichos:** 1375 nascimentos por ano e 139 habitantes, em vez de 1852 e 179 (diferenças −477, erro-padrão 182, e −40, erro-padrão 18).
- As mortes por predação foram 15% e 7% (+8 pontos, erro-padrão 4), e os modos de vida 2,3 e 2,9 (−0,5, erro-padrão 0,4).
- Os corpos ficaram maiores nas cinco ilhas: gene do tamanho 0,33 e 0,24 (+0,10, erro-padrão 0,02). Não era a pergunta, e entre dezanove medidas alguma havia de se destacar. Não sei porquê.

## Com uma barriga por encher, quem come plantas e quem come carne afastam-se mais?

**Não sei.** Com a regra, o que se come tem de caber na barriga e só vira energia aos poucos: a carne ocupa pouco e alimenta muito, a verdura é o contrário. O [critério](experiencias/2026-12-26-barriga.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1471 a 1475), 25 anos cada. No controlo há a mesma barriga, o mesmo gene e o mesmo custo, mas toda a comida ocupa, demora e rende o mesmo.

A medida é o desvio-padrão do gene da dieta entre os vivos, nos anos 16 a 25. Quanto maior, mais diferentes são as bocas:

| | Barriga | Toda a comida igual | Diferença (erro-padrão) |
|---|---|---|---|
| **Desvio-padrão da dieta** (a pergunta) | 0,065 | 0,073 | **−0,008 (0,006)** |

Semente a semente foi 0,062, 0,054, 0,066, 0,066 e 0,079 contra 0,069, 0,070, 0,092, 0,067 e 0,068: desceu em quatro ilhas e subiu numa. São 1,26 erros-padrão, e o critério pedia 2,78. A vida pegou nas dez ilhas, numa delas à justa: 80,2 habitantes, e o limite era 80.

**O controlo ficou bem acertado.** Aproveitava 0,97, ocupava 1,02 e demorava 260, tirados de ilhas com 13 a 16 anos. Nos anos que contam, a média do que se comeu com a regra foi 0,97, 0,99 e 269.

O resto é só descrição:

- **Não há dois lados para afastar.** Com a regra nunca se viu ninguém com dieta acima de 0,6. Por isso não pude comparar quanto tempo passam a comer uns e outros. Quem come plantas passou a comer 8% do tempo com a regra e 7% no controlo.
- **A barriga raramente trava alguém.** Andou em média a 21% e a 19%. O que parece faltar é comida para encontrar, e não lugar para ela.
- **Comeu-se menos verdura:** 16% da energia em vez de 24% (−8 pontos, erro-padrão 4). A fruta foi 70% e 65%, a carne, o peixe e os insetos 14% e 11%.
- O gene da barriga foi de 0,07 a 0,64 com a regra e de 0,07 a 0,34 no controlo, com médias de 0,24 e 0,16 (+0,08, erro-padrão 0,11). A dieta média foi 0,18 e 0,22 (−0,04, erro-padrão 0,04).
- Houve 121 e 117 habitantes (+5, erro-padrão 15), e 22% e 15% das mortes foram por predação (+7 pontos, erro-padrão 9).
- **Há menos modos de vida nas cinco ilhas:** 1,5 e 2,1 (−0,6, erro-padrão 0,2). Não era a pergunta, e entre tantas medidas alguma havia de se destacar. Não sei porquê.

O computador reiniciou depois de validar e perderam-se os ficheiros. As dez ilhas voltaram a correr com as mesmas sementes e o mesmo motor, e deram os mesmos números.

## Com frio, os bichos juntam-se?

**Não sei.** Com a regra do frio e do calor, quem está fora do ameno perde saúde e pode morrer, e no frio cada vizinho a menos de 36 unidades aquece um pouco. O [critério](experiencias/2026-12-26-calor.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1491 a 1495), 25 anos cada. No controlo é tudo igual, mas os vizinhos não aquecem ninguém.

A medida é quantos vizinhos tem cada bicho do terço frio nas noites de inverno, a dividir por quantos tem lá nos dias de verão, nos anos 16 a 25:

| | Vizinhos aquecem | Não aquecem | Diferença (erro-padrão) |
|---|---|---|---|
| **Inverno a dividir por verão** (a pergunta) | 1,02 | 1,04 | **−0,02 (0,36)** |

Semente a semente foi 0,83, 1,30, 1,23, 0,75 e 0,99 contra 0,79, 0,44, 1,99, 1,67 e 0,30. A vida pegou nas dez ilhas.

**O que correu mal.** A medida salta demasiado: no controlo foi de 0,3 a 2,0. Com cinco ilhas, só uma diferença de um vizinho inteiro contra outro se teria visto. E o frio apertou pouco: matou 0,4% dos que morreram, contra 3,2% do calor. Na afinação já se via, mas as duas rondas tinham acabado. Com isto não se pode dizer que não aprendem a juntar-se, só que esta experiência não o mostrava.

O resto é só descrição:

- **Sofrem mais do que morrem.** Nas noites de inverno, 23% dos que estavam no terço frio andavam a perder saúde com o frio. Nos dias de verão, 57% dos do terço quente andavam a perdê-la com o calor. Quase todos acabaram por morrer de outra coisa, sobretudo de fome e de sede.
- Contados por cada par possível, para não mudar só por haver mais ou menos bichos, os vizinhos deram uma razão de 1,10 com a regra e 0,97 no controlo (+0,13, erro-padrão 0,13).
- **O pelo apareceu.** O gene começa a zero em todos. Onde os vizinhos aquecem chegou em média a 0,20 no terço frio e 0,17 no quente, e foi maior do lado frio nas cinco ilhas. No controlo ficou em 0,09 e 0,08, e foi maior do lado frio só em três. A diferença entre os lados é pequena, e um gene que começa a zero só pode subir: parte disto é acaso. O gene do tamanho foi 0,27 no frio e 0,25 no quente, e no controlo 0,29 e 0,27.
- **Ninguém passou a sair de noite para fugir ao calor.** No terço quente andou-se tanto de noite como de dia: 50%, nos dois braços.
- Houve 128 habitantes onde os vizinhos aquecem e 139 onde não (−11, erro-padrão 12).

## As árvores crescem porque as vizinhas lhes fazem sombra?

**Sim.** Onde uma árvore alta tapa o sol às vizinhas, as árvores ficaram mais altas do que onde a mesma sombra cai ao acaso. O [critério](experiencias/2026-12-26-luz.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1551 a 1555), 25 anos cada. No controlo os gastos são os mesmos e há a mesma sombra, mas a que devia cair em cada árvore cai noutra.

A medida é a altura média das árvores vivas, de 0 a 1, nos anos 16 a 25. Nascem todas a 0,5:

| | Sombra das vizinhas | Sombra ao acaso | Diferença (erro-padrão) |
|---|---|---|---|
| **Altura** (a pergunta) | 0,55 | 0,44 | **+0,11 (0,03)**, 3,7 erros-padrão |

Semente a semente foi 0,60, 0,49, 0,52, 0,62 e 0,52 contra 0,40, 0,45, 0,46, 0,47 e 0,44: mais altas nas cinco. No controlo o tronco só custa, e encolheu em todas. Com a sombra das vizinhas passou do meio em quatro das cinco. **Perto de metade da diferença é crescer, e o resto é não encolher.**

**O que correu mal.**

- **A segunda ronda de afinação não tinha mostrado nada:** −0,001 em três ilhas de 10 anos. A primeira, com outra regra para as sementes leves, dera 0,056. Dez anos parecem ser pouco para se ver, porque uma árvore vive de três a nove.
- **A conta da fruta falhou duas vezes.** Primeiro a regra dava 69% da de sempre. Acertei-a, mas depois mudei a parte que vai para as sementes leves e não voltei a medir. Só depois de validar vi que nos primeiros dois anos há 18% de fruta a mais (oito ilhas, já sem a que gelou). Os dois braços têm a mesma conta, por isso a resposta não muda, mas com menos fruta a ilha teria menos gente.
- Uma ilha do controlo ficou nos 77 habitantes, abaixo dos 80 que tinha pedido. O critério deixava passar uma.

O resto é só descrição:

- **As árvores quase sem fruta são muitas, e a sombra das vizinhas não as explica.** Foram 23% com a regra e 32% no controlo (−9 pontos, erro-padrão 4). No primeiro ano eram cerca de 5%. Quase sete em cada dez árvores novas nasceram de sementes que o vento levou, nos dois braços.
- **A fruta caiu para perto de metade da do primeiro ano**, nos dois braços: a luz vai para troncos, copas e sementes leves.
- **Do lado frio a casca não é mais grossa:** com a regra foi 0,41 no terço frio e 0,58 no quente, ao contrário do que eu esperava. No controlo, 0,44 e 0,44. O gelo estragou menos de 2% dos frutos, e pesa pouco.
- Quem come sobretudo fruta tem quase o mesmo tamanho dos dois lados: 0,42 no frio e 0,39 no quente com a regra, 0,39 e 0,35 no controlo.
- As copas ficaram um pouco mais densas nos dois braços: 0,56 e 0,59.
- Houve 147 habitantes com a regra e 121 no controlo (+25, erro-padrão 7). Não era a pergunta, e não sei porquê. No controlo há mais árvores a quem a luz não chega para dar fruta nenhuma, 11% contra 6%, e pode ser isso.

## As árvores perfumam-se porque alguém responde?

**Não sei, e nada mostra que alguém responda.** Ninguém seguia o cheiro da comida, e com razão: era uma nuvem de toda a parte. Primeiro fiz um ar que diz de onde o cheiro vem. Depois dei às árvores um gene para cheirarem mais, que se paga em fruta, e aos bichos um sentido que lhes diz se o cheiro da comida sobe ou desce. O [critério](experiencias/2026-12-26-perfume.md) e a previsão, que era «não sei», ficaram escritos antes de validar. Foram cinco ilhas por braço (sementes 1521 a 1525), 25 anos cada. No controlo o ar, o gene e o custo são os mesmos, mas os sentidos que dizem para onde fica a fruta têm o sinal tirado à sorte.

**O nariz já diz a verdade.** Quem tem fome, não vê comida e dá um passo para onde cheira mais fica mais perto da origem do cheiro em 82%, 81% e 79% das vezes (sementes 1511 a 1513, anos 5 a 9). A meta era 75%. E são 12%, 19% e 14% dos que têm fome, quando a meta era 10%.

O perfume médio das árvores, de 0 a 100, nos anos 16 a 25:

| | Verdade | Acaso | Diferença (erro-padrão) |
|---|---|---|---|
| **Perfume** | 6,2 | 8,1 | −1,9 (1,0) |
| Vão para onde cheira mais | 44,0% | 44,7% | −0,6 pontos (1,1) |
| Polpa das mais perfumadas | 0,20 | 0,16 | +0,03 (0,04) |
| Polpa das outras | 0,18 | 0,23 | −0,05 (0,02) |
| Habitantes | 133 | 136 | −3 (18) |

São 1,98 erros-padrão, e o limite era 2,78. A diferença até aponta para menos perfume, mas não chega para o dizer. O gene sobe nos dois braços porque começa em zero e só pode mudar para cima.

O que se vê nos números, e que não estava na pergunta:

- **Quem só cheira a comida não vai atrás dela.** Quarenta instantes depois, menos de metade está num sítio que cheire mais, e é igual para quem tem o nariz trocado. Sem resposta, o perfume só custa.
- **O caso ficou raro.** Nos anos 16 a 25, só 3,6% dos que tinham fome cheiravam comida sem a ver, com a regra. Fui medir outra vez as três ilhas do primeiro passo, já depois de saber o resultado: nos anos 16 a 20 são 7%, 9% e 4%. O nariz continua a acertar (73% a 83%), mas já quase todos têm comida à vista. A meta dos 10% só se cumpre numa ilha nova.
- **Duas em cada três árvores novas vieram do vento.** Em dez anos nasceram 241 de sementes leves e 109 de fruta comida. A quem deita as sementes ao vento, o perfume não serve de nada.

## Quando as faixas de calor se mexem, os bichos vão atrás?

**Não sei, e se vão, é pouco.** Num mundo com equador faz calor a meio do mapa e frio nas pontas, e com as eras as faixas andam para as pontas e voltam, em 20 anos. O [critério](experiencias/2026-12-26-equador.md) e a previsão, que era «sim, mas quase nada», ficaram escritos antes de validar. Foram cinco ilhas por caso (sementes 1641 a 1645), 40 anos cada. No controlo há as mesmas eras e em média o mesmo calor em terra, mas ele vai de oeste para leste, como sempre.

A medida é o declive: quanto muda a distância média dos bichos ao equador por cada passo que a faixa amena dá, dos anos 6 a 40. Segui-la por inteiro é 1, não lhe ligar é 0:

| Semente | Com equador | No controlo | Diferença |
|---|---|---|---|
| 1641 | 0,047 | −0,019 | 0,066 |
| 1642 | 0,062 | −0,044 | 0,106 |
| 1643 | 0,053 | −0,073 | 0,126 |
| 1644 | −0,034 | 0,000 | −0,034 |
| 1645 | −0,020 | −0,029 | 0,009 |
| **Média (erro-padrão)** | 0,022 | −0,033 | **+0,055 (0,030)** |

São 1,83 erros-padrão, e o limite era 2,78. A previsão acertou perto do tamanho, 0,04, e falhou na resposta: as três ilhas da afinação foram muito parecidas umas com as outras, e estas não. Mesmo tomada à letra, a diferença é um vigésimo do caminho que a faixa faz.

O resto é só descrição:

- **Quase nenhuma família mudou de sítio de um auge ao seguinte.** Nas cinco ilhas com equador contaram-se quatro mudanças grandes de mais para serem acaso, em três ilhas, e nem todas para o lado da faixa. Só uma deu notícia no diário. No controlo não se contam, porque lá não há faixas.
- Morreram de calor cerca de 8300 bichos por ilha com equador e 8100 no controlo, e de frio 660 e 470. De ilha para ilha varia muito mais do que isso.
- Houve 236 habitantes com equador e 226 no controlo.

**O que isto não mostra.** São ilhas sozinhas e pequenas, com o clima a dar a volta em 20 anos. Num mundo de várias ilhas, ou com uma volta mais lenta, pode ser diferente, e não experimentei.

## São os caçadores que mantêm o mundo pequeno?

**Sim.** No mundo do vulcão, entre os anos 134 e 146, a caça chegou a dois terços das mortes e os bichos caíram para metade. Para saber se os caçadores conseguem fazer uma coisa destas, pegou-se numa cópia do mundo no ano 202 e repetiram-se 8 anos com cinco sortes diferentes. Em cada uma há dois casos: tudo igual, ou as dentadas não ferem ninguém. O [critério](experiencias/2026-12-26-cacadores.md) ficou escrito antes de correr.

Habitantes, em média, nos anos 3 a 8 de cada volta:

| Sorte | Com dentadas | Sem ferir | Diferença | Mortes por caça, com dentadas |
|---|---|---|---|---|
| 1 | 956 | 1046 | 90 | 17% |
| 2 | 816 | 926 | 110 | 17% |
| 3 | 871 | 1130 | 260 | 35% |
| 4 | 888 | 1013 | 125 | 30% |
| 5 | 782 | 964 | 182 | 15% |
| **Média (erro-padrão)** | 862 | 1016 | **+153 (31)** | 23% |

São 4,99 erros-padrão, e o limite era 2,78. Sem dentadas o mundo leva mais 18% de bichos.

O resto é só descrição:

- **A fome fica com quase todos os que os dentes deixam escapar.** Com dentadas morriam 2340 por ano de caça. Sem elas, morreram mais 1940 de fome e mais 260 de sede.
- **Há menos árvores sem caçadores**, 474 em vez de 559 em média, e assim foi nas cinco voltas (numa delas por muito pouco). Pode ser por haver mais bocas, e não foi experimentado.
- **Tirar os caçadores não empobreceu o mundo**: contaram-se 33 espécies em vez de 29.

**O que isto não mostra.** São cinco sortes do mesmo mundo, e não cinco mundos. A caça desceu sozinha na maior parte das voltas com dentadas, de umas 43 em cada cem mortes para perto de 10 em três delas, por isso mediu-se o que faz uma caça média, e não a do ano 146, quando chegou a 65. Os caçadores conseguem encolher um mundo. Que tenham sido só eles a parti-lo a meio no ano 135 continua por saber: nessa altura também houve secas.

## São os caçadores que encurtam a vida das espécies?

**Sim, neste mundo.** O [critério, a previsão e os números](experiencias/2026-12-26-dura.md) estão à parte. No mundo do vulcão nascem tantas espécies como dantes, mas desde o ano 130 quase nenhuma dura. Em cinco voltas de 12 anos a partir da mesma cópia, ainda viviam cinco anos depois de terem nome 2,0% das espécies com dentadas e 9,4% sem elas, com 22 erros-padrão. Receberam nome tantas de um lado como do outro.

São cinco sortes do mesmo mundo, e não cinco mundos. E uma espécie também acaba quando os filhos mudam tanto que já têm outro nome: esta conta não separa isso de morrerem todos.

## Com caçadores, as espécies que acabam morrem mesmo, ou mudam de nome?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-herda.md) estão à parte. É a pergunta que a anterior deixou aberta, com cinco voltas novas do mesmo mundo. Contam-se as espécies que acabaram em menos de cinco anos sem deixar ninguém vivo que descenda delas. Foram 50,5% com dentadas e 54,0% sem elas ferirem. A diferença é de −3,6 pontos, e são 1,62 erros-padrão quando o limite era 2,78.

O que ficou só como descrição é curioso. Das que acabaram, deixaram herdeiros 48% com dentadas e 41% sem elas, e foi mais com dentadas nas cinco voltas. Parece que a caça não apaga mais famílias, e que faz mais espécies passarem a outras. Mas isso não era a pergunta, e fica por provar.

## Se o clima pesar mais, os bichos vão atrás dele?

**Não sei, e se vão, continua a ser pouco.** Nos mundos com equador os bichos quase não seguiam as faixas de calor, e numa conversa apareceu a explicação de que o clima não pesava que chegasse. Repetiram-se as cinco ilhas com equador, com o frio e o calor a tirarem três vezes mais saúde. O [critério](experiencias/2026-12-26-clima-pesado.md) ficou escrito antes de correr. O declive diz quanto da viagem da faixa os bichos fazem: 1 é segui-la por inteiro.

| Semente | Como estava | Três vezes mais pesado | Diferença |
|---|---|---|---|
| 1641 | 0,047 | 0,038 | −0,009 |
| 1642 | 0,062 | 0,094 | 0,032 |
| 1643 | 0,053 | 0,074 | 0,021 |
| 1644 | −0,034 | 0,106 | 0,140 |
| 1645 | −0,020 | 0,067 | 0,087 |
| **Média (erro-padrão)** | 0,022 | 0,076 | **+0,054 (0,026)** |

São 2,05 erros-padrão, e o limite era 2,78. A previsão, «um pouco mais, e abaixo de 0,2», acertou no tamanho, mas a experiência não chega para a dar por certa.

O resto é só descrição:

- **O clima passou a matar muito mais, e viveram ali tantos bichos como antes.** Morreram por ilha 17 100 de calor em vez de 8300, e 2800 de frio em vez de 660. Os habitantes foram 252 em vez de 236. Quem morre é logo substituído.
- Com o clima pesado, as cinco ilhas tiveram um declive acima de zero. Antes eram três em cinco.

**O que isto não mostra.** Mesmo tomado à letra, os bichos fazem um décimo do caminho ou menos. Falta experimentar outra explicação: que não saibam para onde ir. E são ilhas pequenas, onde o fresco e o quente estão perto e o clima dá a volta em 20 anos.

## Se souberem para que lado está o ameno, vão atrás do clima?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-rumo.md) estão à parte. Deu-se a cada bicho um aviso de que lado estava o tempo de que gostava, e compararam-se cinco ilhas dessas com cinco em que cada um recebia o aviso de outro bicho. Da primeira vez (sementes 1731 a 1735) passou o limite à justa: o declive subiu 0,040, com 2,77 a 2,79 erros-padrão conforme o arredondamento, para um limite de 2,78. Repetiu-se tudo com sementes novas (1741 a 1745), e a diferença desapareceu: -0,004, com um erro-padrão de 0,022.

Com esta são três experiências sobre a mesma pergunta, e nenhuma mostrou os bichos a seguir o clima.

## Vários começos acabam numa só família?

**Não sei. Em 40 anos ficaram cerca de duas famílias em cada mundo.** Com as fontes, a vida começa em quatro sítios do mar baixo, cada um com o seu antepassado, e com a terra nua. O [plano e a previsão](experiencias/2026-12-26-fontes.md) ficaram escritos antes. É só uma descrição, sem controlo: cinco mundos de quatro ilhas (sementes 1621 a 1625), 40 anos, cada um corrido duas vezes com as mesmas fontes e os mesmos primeiros antepassados, mas com outra sorte.

| Linhas vivas, em média | Ano 10 | Ano 20 | Ano 40 | Só uma ao ano 40 |
|---|---|---|---|---|
| Primeira corrida | 3,2 | 3,2 | 2,2 | 2 de 5 |
| Segunda corrida | 3,6 | 2,6 | 2,0 | 1 de 5 |
| Previsão | 2,5 | 2 | 1,5 | 3 ou mais de 5 |

As linhas duraram mais do que eu previa. A mesma ganhou as duas vezes em 2 de 5 sementes. À sorte, entre quatro, seriam 1,25 em média, e com cinco sementes não se distingue. Nas outras três, o mesmo começo acabou com outra família à frente.

A linha é só a das mães. Uma que acabou pode ter deixado sangue nas outras, pelos pais, e isso não medi. Também não sei se, com mais anos, fica sempre uma só.

## Repetir

```sh
MUNDO=2 node server/src/cradles.ts 1621 40 0 > ilhas/1621-0.json # num contentor; semente, anos, sorte: 0 é a do mundo, e outro número dá as mesmas fontes com outra sorte
MUNDO=2 node server/src/places.ts 1211 25 muitos > ilhas/1211-muitos.json # num contentor; semente, anos; «poucos» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/fluff.ts 1381 25 leves > ilhas/1381-leves.json # num contentor; semente, anos; «pesadas» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/pupils.ts 1371 25 certo > ilhas/1371-certo.json # num contentor; semente, anos; «baralhado» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/gulls.ts 1441 25 mar > ilhas/1441-mar.json # num contentor; semente, anos; «terra» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/carrion.ts 1421 25 feitos > ilhas/1421-feitos.json # num contentor; semente, anos; «dados» é o outro braço, e uma pasta em vez da semente junta tudo
./dev.sh server node src/growing.ts 1431 25 crescem > ilhas/1431-crescem.json # semente, anos; «feitos» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/hoarders.ts 1401 25 lembra > ilhas/1401-lembra.json # num contentor; semente, anos; «esquece» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/nose.ts 1331 25 vento > ilhas/1331-vento.json # num contentor; semente, anos; «trocado» é o outro braço, e uma pasta em vez da semente junta tudo
node server/src/lineage.ts mundo.db # de quantos bichos descendem as espécies vivas de um mundo já guardado; também num contentor
MUNDO=2 node server/src/sample.ts mundo.db 200 # modos de vida num mundo já guardado, sem simular nada: corre-se num contentor com a base de dados dele
./dev.sh server node src/reflex.ts 1 7        # semente, anos
./dev.sh server node src/signal.ts 401 10 4 1 # semente, anos, provas, anos de cada prova
./dev.sh server node src/divide.ts 421 10 20   # semente, anos antes e depois da parede
./dev.sh server node src/disaster.ts 441 10 20 # semente, anos antes e depois do corte
./dev.sh server node src/archipelago.ts 461 5 25 0.5 # semente, ilhas, anos, jangadas por ilha e por ano
./dev.sh server node src/raft.ts ilha.db 10 1  # cópia de uma ilha guardada, chegadas, anos
./dev.sh server node src/home.ts 481 10 20 4 0 1   # semente, anos juntos e separados, provas, clima (0,6 nas experiências), parede (1 ou 0)
./dev.sh server node src/neurons.ts ilha.db 5 10 0.5 # cópia de uma ilha guardada, neurónios calados (0+2+6, ou memoria), provas, anos; em vez da cópia pode ser uma semente
./dev.sh server node src/neurons.ts 591@pomares memoria,nenhum 6 0.5 # o mesmo numa ilha nova com pomares; vírgulas separam vários cortes
./dev.sh server node src/migrate.ts 651 15 certo 6 1 # semente, anos, sentidos (certo ou falso), provas, anos de cada uma; «junto» no fim larga-os também junto à fruta
./dev.sh server node src/place.ts 711 10 certo normal 6 0.5 # semente, anos, sítio (certo ou falso), ilha (normal ou pomares), provas, anos de cada uma
./dev.sh server node src/teach.ts 751 10 10 0.5 # semente, anos, provas, anos de cada uma
./dev.sh server node src/kin.ts 531 20 familia 1 0.4 # semente, anos, versão (familia, falso ou nenhum), cuidado, frequência do sinal falso
./dev.sh server node src/scraps.ts 582 15 1      # semente ou cópia de uma ilha guardada, anos antes, anos a medir
./dev.sh server node src/balance.ts 31 10     # semente, anos; junta «x 1» para ligar os parasitas
./dev.sh server node src/arena.ts 1 1 8 4 1   # semente, ano antigo, ano recente, repetições, anos de prova
./dev.sh server node src/grove.ts 511 20 normal # semente, anos; «secas», «acaso» e «sem» são os outros braços
./dev.sh server node src/sorts.ts 631 30 sente arvores # semente, anos; «neutro» é o controlo, e «arvores» junta o registo de quem descende de quem
./dev.sh server node src/sorts-table.ts ilhas/*.json   # junta o que o anterior escreveu, um ficheiro por ilha e por braço
./dev.sh server node src/brake.ts ilha.db 1 25 solta # cópia de uma ilha guardada, réplica, anos; «igual» é o controlo; «corpo», «cerebro» e «nada» separam o que o gene governa
./dev.sh server node src/brake.ts ilha.db 2 100 presa # o corpo e o cérebro mudam sempre como se o gene valesse 0,5; compara-se com «igual»
./dev.sh server node src/ages.ts 861 30 eras   # semente, anos; «parado» é o controlo
./dev.sh server node src/belts.ts 1641 40 equador >> faixas.txt # semente, anos; «lado» é o controlo, com o calor de oeste para leste, e o ficheiro em vez da semente junta tudo
./dev.sh server node src/bulk.ts 911 30 peso   # semente, anos; «leve» é o controlo
DOCKER_ARGS="-e MUNDO=2" ./dev.sh server node src/asteroid.ts mundo.db 1 12 inverno 2 0.15 # cópia de um mundo guardado, réplica, anos, braço, estações, comida que resta; «acaso» e «nada» são os outros braços
./dev.sh server node src/wet.ts 821 20 chuva    # semente, anos; «igual» é o controlo
./dev.sh server node src/sea.ts 571 43 vivo    # semente, anos; «parado» e «barcas» são os outros braços
./dev.sh server node src/breath.ts 671 30 ligado # semente, anos; «meio» e «desligado» são os outros braços
./dev.sh server node src/flight.ts 891 20 asas  # semente, anos; «neutro» e «sem» são os outros braços
./dev.sh server node src/learning.ts 841 20 certo 6 0.5 # semente, anos, braço, provas, anos de cada uma; «baralhado», «mudo» e «sem» são os outros braços
./dev.sh server node src/minds.ts 961 20 cresce simples 6 0.5 # semente, anos, braço («mudo» e «fixo» são os outros), mundo (simples ou engana), provas, anos de cada uma
./dev.sh server node src/waterhole.ts 1001 25 sede > ilhas/1001-sede.json # semente, anos; «rios» é o controlo, sem sede, e «sem» a ilha sem rios
./dev.sh server node src/waterhole.ts ilhas      # junta uma pasta com tudo isto e compara
./dev.sh server node src/wary.ts 1041 25 certo > ilhas/1041-certo.json # semente, anos; «baralhado» é o controlo, e «sem» a ilha sem encontros
./dev.sh server node src/wary.ts ilhas          # junta uma pasta com tudo isto e responde à pergunta
./dev.sh server node src/course.ts 1061 25 viva > ilhas/1061-viva.json # semente, anos; «parada» é o controlo, com o relevo sempre igual
./dev.sh server node src/course.ts ilhas         # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/suitors.ts evolui 1081 25 escolhe > ilhas/1081-escolhe.json # semente, anos; «neutro» é o controlo
./dev.sh server node src/suitors.ts junta ilhas  # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/meadow.ts 1101 25 erva > ilhas/1101-erva.json # semente, anos; «sem» é a ilha de sempre
./dev.sh server node src/meadow.ts 1101 25 fruta ilhas/1101-erva.json > ilhas/1101-fruta.json # o controlo, com a mesma energia em fruta: precisa do ficheiro anterior
./dev.sh server node src/meadow.ts ilhas         # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/together.ts evolui 1121 25 certo > ilhas/1121-certo.json # semente, anos; «torto» é o controlo, com o lado falso, e «sem» a ilha de sempre
./dev.sh server node src/together.ts junta ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/owls.ts evolui 1141 25 noite > ilhas/1141-noite.json # semente, anos; «neutro» é o controlo
./dev.sh server node src/owls.ts junta ilhas     # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/abyss.ts 1161 25 fundo > ilhas/1161-fundo.json # semente, anos; «sem» é a ilha de sempre
./dev.sh server node src/abyss.ts 1161 25 algas ilhas/1161-fundo.json > ilhas/1161-algas.json # o controlo, com a mesma energia em algas: precisa do ficheiro anterior
./dev.sh server node src/abyss.ts ilhas          # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/giraffes.ts evolui 1181 25 folhas > ilhas/1181-folhas.json # semente, anos; «graca» é o controlo, em que a árvore não paga, e «sem» a ilha sem folhas
./dev.sh server node src/giraffes.ts junta ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/warren.ts 1201 25 abrigo > ilhas/1201-abrigo.json # semente, anos; «marca» é o controlo, onde uma toca é só um buraco no chão, e «sem» a ilha de sempre
./dev.sh server node src/warren.ts ilhas         # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/apart.ts 1231 25 cheiro > ilhas/1231-cheiro.json # semente, anos; «trocado» é o controlo, em que cada um cheira outro sítio, e «sem» a ilha de sempre
./dev.sh server node src/leviathans.ts 1271 25 boia > ilhas/1271-boia.json # semente, anos; «sem» é o controlo, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/firsts.ts 1311 25 iguais > ilhas/1311-iguais.json # semente, anos; «sorte» é o corpo ao acaso, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/landfall.ts 1351 25 patas > ilhas/1351-patas.json # semente, anos; «dormentes» é o controlo, em que as patas se veem mas não fazem nada, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/apart.ts ilhas          # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/nourishment.ts 1451 25 qualidade > ilhas/1451-qualidade.json # semente, anos; «igual» é o controlo, em que toda a comida enche o mesmo, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/bellies.ts 1471 25 barriga > ilhas/1471-barriga.json # semente, anos; «igual» é o controlo, em que toda a comida enche e demora o mesmo, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/huddle.ts 1491 25 calor > ilhas/1491-calor.json # semente, anos; «sozinhos» é o controlo, em que os vizinhos não aquecem ninguém, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/copse.ts 1551 25 luz > ilhas/1551-luz.json # semente, anos; «acaso» é o controlo, em que a sombra cai numa árvore qualquer, «sem» a ilha sem a regra, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/scent.ts 1511 40:20:2.2:100 9 regra > ilhas/1511.json # se o nariz diz a verdade: semente, ar a medir, último ano; sem «regra» os bichos não o sentem
./dev.sh server node src/faro.ts 1521 25 verdade > ilhas/1521-verdade.json # semente, anos; «acaso» é o controlo, em que os sentidos da fruta dizem o lado à sorte, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/spared.ts 1291 25 limpa > ilhas/1291-limpa.json # semente, anos; «torna» é o controlo, em que ser limpo não serve de nada, e «sem» a ilha de sempre
./dev.sh server node src/spared.ts ilhas         # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/bluff.ts 1711 25 vista > ilhas/1711-vista.json # semente, anos; «invisivel» é o controlo, em que a juba custa o mesmo e ninguém a vê, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/ambushers.ts 1721 15 morde > ilhas/1721-morde.json # semente, anos; «inofensiva» é o controlo, em que de dentro da toca se morde sem magoar, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/savours.ts 1751 25 sabores > ilhas/1751-sabores.json # semente, anos; «trocados» é o controlo, em que cada fruta vale como se tivesse o sabor de outra árvore, «sem» a ilha sem a regra, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/overgrown.ts 1761 25 tapa > ilhas/1761-tapa.json # semente, anos; «vidro» é o controlo, em que se vê através do mato, «sem» a ilha sem mato, e uma pasta só com estes ficheiros em vez da semente junta tudo
./dev.sh server node src/eavesdroppers.ts 1791 25 certo > ilhas/1791-certo.json # semente, anos; «trocado» é o controlo, em que cada um ouve o que se ouve ao pé de outro, «degrau» só conta quando o ouvido teria servido, numa ilha de surdos, e uma pasta só com os dois primeiros em vez da semente junta tudo
./dev.sh server node src/tasters.ts 1841 25 certo > ilhas/1841-certo.json # semente, anos; «trocado» é o controlo, em que cada fruta tem o veneno de outra árvore, «degrau» segue genes pequenos em árvores e bichos livres, «sem» é a ilha sem a regra, e uma pasta só com os dois primeiros em vez da semente junta tudo
./dev.sh server node src/settlers.ts 1251 40 > ilhas/1251.json # semente, anos
./dev.sh server node src/settlers.ts ilhas       # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/senses.ts 831 10 6 0.5 # que sentido faz menos falta: semente, anos, provas, anos de cada uma
./dev.sh server node src/race.ts evolui 931 30 ligado > ilhas/931-ligado.json # semente, anos; «neutro» é o controlo; um quarto número escolhe os anos a guardar (10,20,30)
./dev.sh server node src/race.ts prova ilhas/931-ligado.json 12 2 ligado > ilhas/931-prova.json # o ficheiro anterior, repetições, dias; «dormente» cala a carapaça e os dentes
./dev.sh server node src/race-table.ts ilhas     # junta uma pasta com tudo isto e responde às perguntas
./dev.sh server node src/turnover.ts evolui 1021 25 ligado > ilhas/1021-ligado.json # semente, anos; «neutro» é o controlo
./dev.sh server node src/turnover.ts junta ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
./dev.sh server node src/swarms.ts 981 25 insetos > ilhas/981-insetos.json # semente, anos
./dev.sh server node src/swarms.ts 981 25 fruta ilhas/981-insetos.json > ilhas/981-fruta.json # a mesma comida em fruta: precisa do ficheiro anterior; «sem» é a ilha de sempre
./dev.sh server node src/swarms-table.ts ilhas/98*.json # junta tudo e responde à pergunta
./dev.sh server node src/nurture.ts evolui 91 30 sim      # semente, anos; «neutro» é o controlo, 0.5 obriga todos a cuidar
./dev.sh server node src/nurture.ts prova 401 10 0.5 6 1  # semente, anos, gene, provas, anos de cada prova
```

## Quem se pode esconder ganha a cor do chão onde vive?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-disfarce.md) estão à parte. Em cinco ilhas por braço (sementes 1651 a 1655), 25 anos cada, a cor dos bichos pareceu-se com a do seu chão mais 0,007 do que onde as cores estavam trocadas, com um erro-padrão de 0,021.

A regra quase não chegou a contar. Os bichos só estavam quietos 5% do tempo, e viam-se a 99,8% da distância de sempre. Parar custa refeições, e nestas ilhas poucos morrem caçados. Falta-lhes uma razão para parar.

## As marés apressam a saída do mar?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-mares.md) estão à parte. Em cinco ilhas por braço (sementes 1661 a 1665), 10 anos cada, o gene das patas ficou 0,053 acima com marés, com um erro-padrão de 0,089.

Quase toda a diferença vem de uma ilha em que, sem marés, a vida só pegou ao 12.º antepassado. Para perguntar isto bem, os dois braços deviam começar do mesmo antepassado já pegado.

## Sentir o cansaço serve para escolher quando dormir?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-sono.md) estão à parte. Em cinco ilhas por braço (sementes 1681 a 1685), 25 anos cada, 80% dos sonos foram escolhidos por quem sentia o seu próprio cansaço, contra 95% por quem sentia o de outro. A diferença vai ao contrário do que se esperaria, mas são só 1,64 erros-padrão, e metade vem de uma ilha.

O que mudou de certeza foi o tempo parados. Antes estavam quietos 2% a 7% do tempo. Com esta regra dormem perto de um quarto, porque o corpo os obriga, e não porque tenham aprendido a descansar.

## Mostrar-se maior faz os outros afastarem-se?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-mostrar.md) estão à parte. Em cinco ilhas por braço (sementes 1711 a 1715), 25 anos cada, compararam-se jubas que se veem com jubas que custam o mesmo e ninguém vê. Perante quem estava eriçado, os outros recuaram mais 0,0095 da sua velocidade máxima quando a juba se via, com um erro-padrão de 0,0087.

Nos dois braços os primeiros nasceram já com meia juba, para haver o que ver. Se a juba aparece sozinha, a começar do zero, ficou por medir.

## Quem está escondido espera de boca aberta quando pode atacar da toca?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-emboscada.md) estão à parte. Em cinco ilhas por braço (sementes 1721 a 1725), 15 anos cada, com os primeiros cinco iguais nos dois, quem estava numa toca passou 39% do tempo de boca aberta onde a dentada de lá fazia mal, e 31% onde não fazia. A diferença foi de 0,076, com um erro-padrão de 0,035, e são 2,15 erros-padrão quando o limite era 2,78.

Quem andava cá fora também abriu mais a boca, e até mais. Por isso, mesmo que haja efeito, pode ser só morderem mais em todo o lado, e não esperarem escondidos.

## Com sabores, árvores e bichos dividem-se em grupos que combinam?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-sabores.md) estão à parte. Em cinco ilhas por braço (sementes 1751 a 1755), 25 anos cada, mediu-se quanto o sabor da fruta comida corresponde ao paladar de quem a come, para lá do que daria trocar as frutas do dia entre os bichos: 0 é nada, 1 é o máximo. Deu 0,129 com a regra e −0,010 onde cada fruta valia como se tivesse o sabor de outra árvore. A diferença foi de 0,139, com um erro-padrão de 0,068, e são 2,04 erros-padrão quando o limite era 2,78.

Em quatro ilhas foi para cima, mas entre 0,044 e 0,388, e numa ficou no zero. Em duas a crónica viu duas espécies a comerem cada uma a sua fruta. A regra não deu nem tirou comida: a fruta rendeu 1,0003 vezes o que renderia sem ela.

## Num mundo com mato que tapa a vista, a caça e as espécies mudam?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-mato.md) estão à parte. Em cinco ilhas por braço (sementes 1761 a 1765), 25 anos cada, com os primeiros cinco iguais nos dois, 9,9% das mortes foram por caça onde o mato tapa a vista, e 9,0% onde se vê através dele. A diferença foi de 0,0088, com um erro-padrão de 0,0072, e são 1,23 erros-padrão quando o limite era 2,78.

O mato cobriu perto de um terço da terra e nunca ficou preso, nem todo fechado nem todo aberto. Do que se limpou, 72% foi partido pelos corpos grandes a passar. Mas em quatro das cinco ilhas quase não havia caçadores, e com tão poucos é difícil ver se esconder conta. As espécies também não mudaram de forma que se possa afirmar.

## As árvores roídas passam a chamar quem caça?

**Não sei, e nada aponta para o sim.** O [critério, a previsão e os números](experiencias/2026-12-26-socorro.md) estão à parte. Uma árvore pode agora largar um cheiro quando lhe roem as folhas, e paga-o em fruta. Antes de a ligar medi se havia um primeiro passo, e há: em duas ilhas sem a regra, quem cheirasse e andasse contra o vento ficava mais perto de quem roeu 90% e 89% das vezes, contra 43% e 42% num passo à sorte.

Em cinco ilhas por braço (sementes 1771 a 1775), 25 anos cada, vi para que lado viram os que já mataram alguém, quando cheiram folha roída. Viraram para o lado certo 50,6% das vezes com o cheiro certo, e 51,3% com o cheiro a sair de outra árvore. A diferença foi de −0,7 pontos, com um erro-padrão de 0,8. São 0,89 erros-padrão, e o limite era 2,78. Só quatro dos cinco pares contam, porque numa ilha houve 380 casos e eram precisos 1000.

Nas pontas da cadeia também não se viu nada: roeram-se 7,1 casas de folhas por árvore e por ano com o cheiro certo e 6,4 com o trocado, com diferenças enormes de ilha para ilha. O passo existe e ninguém mostrou tê-lo descoberto. As árvores começaram com meio gene, por isso não perguntei se ele aparece sozinho.

## Com estrume, pasta-se mais tempo nos mesmos sítios?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-estrume.md) estão à parte. Comer uma planta passou a tirar alimento ao chão, e o estrume devolve-o onde cair. Em cinco ilhas por braço (sementes 1831 a 1835), 25 anos cada, vi se os sítios onde se come num ano são os mesmos cinco anos depois. A ligação foi 0,581 com o estrume a cair onde o bicho está, e 0,561 com ele a cair onde está outro. A diferença é de 0,020, com um erro-padrão de 0,030, e são 0,65 erros-padrão quando o limite era 2,78.

A terra já tem sítios bons e maus, e isso pesa muito mais. O que se viu, só como descrição, foi o chão ficar mais igual quando cada um larga onde come: devolve-se perto do sítio de onde se tirou. O número de bichos foi o mesmo, 113 nos dois lados.

## Usam o ouvido?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-barulho.md) estão à parte. Em cinco ilhas por braço (sementes 1791 a 1795), 25 anos cada, com os primeiros cinco iguais nos dois, mediu-se quanto os caçadores viram para o lado de onde vem o barulho: 0 é não ligar, 1 é o máximo. Deu 0,043 onde ouvem o que há à sua volta e −0,050 onde cada um ouve o que se ouve ao pé de outro. A diferença foi de 0,093, com um erro-padrão de 0,044, e são 2,09 erros-padrão quando o limite era 2,78.

Mais de metade da diferença vem de os que ouviam o sítio errado terem virado para o lado contrário, o que só pode ser acaso. Ninguém passou a andar mais devagar nem a parar mais. Para não faltarem caçadores, as ilhas foram abastecidas deles, da mesma maneira nos dois braços.

Antes de ligar a regra contou-se se o ouvido podia servir. A quem caça, sim: em 21% e 47% do tempo com fome, em duas ilhas, havia uma presa que não se via e se teria ouvido. A quem é caçado, quase nunca.

## Quem come o mato protege as árvores do fogo?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-fogo.md) estão à parte. Caem raios, e o mato seco arde. Em cinco ilhas por braço (sementes 1871 a 1875), 25 anos cada, com três vezes mais secas do que é costume, contei as árvores que morreram queimadas. Foram 2,95 em cada cem por ano onde o mato que se come e se pisa desaparece, e 12,66 onde os bichos fazem o mesmo mas o mato fica. A diferença foi de 9,71, com um erro-padrão de 1,89. São 5,14 erros-padrão, e o limite era 2,78.

Foi assim nas cinco ilhas, mas numa delas por pouco: os bichos não deram conta do mato, e o fogo passou na mesma. Nenhum bicho sabe que protege as árvores. Come porque tem fome.

## Vale a pena gritar?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-grito.md) estão à parte. Os bichos ganharam uma voz que custa energia, se ouve longe e não quer dizer nada. Em cinco ilhas por braço (sementes 1851 a 1855), 25 anos cada, mediu-se a força média com que se gritava nos últimos dez. Deu 0,098 onde se ouve o que se grita ali e 0,181 onde cada um ouve o que se grita ao pé de outro. A diferença foi de −0,083, com um erro-padrão de 0,037. São 2,27 erros-padrão, e o limite era 2,78.

Se for mais do que sorte, é ao contrário do que se esperaria de uma voz útil: ser ouvido fez calar. Gritar diz a todos onde se está, e quem caça também ouve. Não procurei gritos com significado: aqui só se mediu a força.

## A forma do corpo ajusta-se ao sítio onde se vive?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-26-forma.md) estão à parte. A silhueta passou a herdar-se, e o que ela faz ao nadar, ao virar e ao guardar o calor mede-se no próprio contorno. Em cinco ilhas por braço (sementes 1821 a 1825), 25 anos cada, vi se quem vive na água tem uma forma que desliza melhor do que a de quem vive em terra. Teve, mais 0,163 com a física da sua forma, e mais 0,044 onde cada um vive com a física da forma de outro. A diferença foi de 0,120, com um erro-padrão de 0,088. São 1,36 erros-padrão, e o limite era 2,78. Em três ilhas foi para cima e em duas para baixo.

Fica um palpite, visto só depois e sem critério. Onde a forma conta, todos deslizam melhor, os da água e também os de terra, nas cinco ilhas. Se for verdade, a comparação entre os dois meios escondia parte do efeito. Só outra experiência, com outras sementes, o pode dizer.

```bash
./dev.sh server node src/silhouettes.ts 1821 25 certo > ilhas/1821-certo.json # semente, anos; «trocado» é o controlo
./dev.sh server node src/silhouettes.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Aprendem a evitar a fruta que faz mal?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-veneno.md) estão à parte. A fruta pode agora ter veneno, que fica algum tempo no corpo de quem a come. Em cinco ilhas por braço (sementes 1841 a 1845), 25 anos cada, com os primeiros cinco iguais nos dois, três das seis cores de árvore davam fruta venenosa. Mediu-se quanto a opinião que cada bicho tem de uma cor o puxa para a fruta: 0 é não ligar. Deu 0,122 onde a cor diz a verdade e 0,022 onde cada fruta tem o veneno de outra árvore. A diferença foi de 0,100, com um erro-padrão de 0,040, e são 2,50 erros-padrão quando o limite era 2,78.

As cinco diferenças foram para cima, mas em duas ilhas foi quase nada. O que mais se viu, só como descrição, foi outra saída: um fígado que resiste ao veneno partiu de zero e chegou a entre 0,44 e 0,97 nas dez ilhas.

Para a árvore não encontrei primeiro degrau. Com um gene pequeno e livre, em duas ilhas e dez anos, as mães das árvores novas tinham quase o mesmo veneno do que a média das vivas: mais 0,009 e mais 0,005, com erros-padrão de 0,007 e 0,004. Por isso, na experiência, o veneno das árvores foi posto por mim.

## Agir à vez favorece quem está primeiro na lista?

**Sim, mas pouco.** O [critério, a previsão, a lista do que se disputa e os números](experiencias/2026-12-27-juntos.md) estão à parte. Os bichos viviam à vez, do mais velho para o mais novo, e quem agia primeiro ficava com a fruta que dois alcançavam. Em cinco ilhas (sementes 1861 a 1865), 25 anos cada, tirei uma cópia de dois em dois dias e vivi nela o mesmo dia com todos a decidir ao mesmo tempo. À vez, a primeira metade da lista comeu mais 1,6% do que a segunda, já descontado o que comia a mais na cópia. O erro-padrão é 0,48 pontos. São 3,39 erros-padrão, e o limite era 2,78. Foi para o mesmo lado nas cinco ilhas.

Disputa-se pouca coisa: 1,8 em cada cem que se comem. À vez, quem está atrás perde praticamente sempre. Ao mesmo tempo ganha metade, porque a lista deixou de contar. Os bichos e as espécies não mudaram de forma que se distinga do acaso.

Decidir leva 54% do tempo de um instante, e é a única parte que se pode repartir por processadores. No melhor dos casos, um instante ficava em cerca de metade do tempo.

```bash
./dev.sh server node src/elders.ts 1861 25 vez > ilhas/1861-vez.json # semente, anos; «juntos» é o mundo com a regra
./dev.sh server node src/elders.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Com a fruta em festa, os bichos passam por mais altos e baixos?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-festa.md) estão à parte. As árvores guardam fruta e largam-na depois de uma seca ou de um frio a sério. Em cinco ilhas por braço (sementes 1881 a 1885), 25 anos cada, comparei árvores que a largam todas na mesma estação com árvores que fazem o mesmo, cada uma com o seu atraso. Medi quanto oscila o número de bichos: 0,578 com elas juntas e 0,305 com elas desencontradas. A diferença é 0,273, com um erro-padrão de 0,073: são 3,76, e o limite era 2,78.

Nenhuma árvore sabe das outras. Ficam a par porque o mau tempo é o mesmo para todas. Vem a festa, nascem crias por todo o lado, e no ano a seguir há bocas a mais: numa das ilhas passou-se de 847 bichos em média para 114. Onde elas largam juntas houve também mais árvores e mais fruta ao todo, e parte da oscilação pode vir daí.

```bash
./dev.sh server node src/revelry.ts 1881 25 juntas > ilhas/1881-juntas.json # semente, anos; o outro braço é «desencontradas»
./dev.sh server node src/revelry.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## As árvores passam a defender a fruta verde?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-travo.md) estão à parte. Nestas ilhas a fruta come-se quase toda verde, quando vale pouco: quem espera fica sem ela. As árvores ganharam um gene que torna dura a fruta verde, a começar em zero. Em cinco ilhas por braço (sementes 1891 a 1895), 25 anos cada, o gene acabou em 0,134 onde a fruta é tão dura como o gene da árvore que a deu, e em 0,091 onde a dureza é a de outra árvore à sorte. A diferença é 0,043, com um erro-padrão de 0,019: são 2,23, e o limite era 2,78.

Nas ilhas dos dois braços a fruta passou a ser comida mais madura, de 0,142 da maturação nos primeiros anos para 0,415 nos últimos. Isso é só descrição, sem controlo.

```bash
./dev.sh server node src/patience.ts 1891 25 certo > ilhas/1891-certo.json # semente, anos; o outro braço é «trocado»
./dev.sh server node src/patience.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Com fruta que amadurece há mais maneiras de viver?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-folga.md) estão à parte. Em cinco ilhas por braço (sementes 1911 a 1915), 25 anos cada, comparei ilhas em que a fruta verde é dura, e por isso quase só se come madura, com ilhas em que se abre à primeira. Nos últimos dez anos contaram-se 3,645 modos de vida contra 3,713. A diferença é −0,068, com um erro-padrão de 0,337: são −0,20, e o limite era 2,78.

Come-se melhor, mas não vivem mais bichos nem há mais maneiras de viver. Nos primeiros cinco anos depois da mudança pareceu haver mais, 5,48 contra 3,40, e depois passou. Só o vi nos números já feitos, e fica para uma experiência própria.

```bash
./dev.sh server node src/slack.ts 1911 25 dura > ilhas/1911-dura.json # semente, anos; o outro braço é «mole»
./dev.sh server node src/slack.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Uma mudança na comida abre espaço por uns anos?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-salto.md) estão à parte. Na experiência anterior pareceu haver um salto de variedade logo depois de a fruta passar a comer-se madura. Repeti-a em cinco ilhas novas por braço (sementes 1941 a 1945), só com os cinco anos a seguir à mudança. Contaram-se 5,587 modos de vida contra 4,463. A diferença é 1,123, com um erro-padrão de 0,165: são 6,82, e o limite era 2,78.

Houve também mais bichos, 397 contra 281, e um modo de vida só conta a partir de 12. Parte do salto pode ser só isso. E passa: ao fim de dez anos, nas ilhas da outra experiência, já não se notava.

```bash
./dev.sh server node src/slack.ts 1941 10 dura 5 > ilhas/1941-dura.json # semente, anos, braço, e quantos dos últimos anos contam; o outro braço é «mole»
./dev.sh server node src/slack.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Com o limite das árvores no sítio, elas ficam mais diferentes umas das outras?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-clareiras.md) estão à parte. Havia um máximo de árvores posto por mim, e três dos mundos grandes viviam quase sempre encostados a ele: a Génesis em 93% do tempo, a Semana em 85% e a Alvorada em 80%. Uma semente só pegava quando morria uma árvore em qualquer lado. Agora pode pegar conforme a luz que chega ao sítio onde cai. Em cinco ilhas por braço (sementes 1921 a 1925), 25 anos cada, medi quanto diferem as árvores umas das outras: 0,208 com o limite no sítio e 0,207 com o teto. São 0,09 erros-padrão, e o limite era 2,78.

A floresta não precisa do meu número: sem ele ficou, em média, com 209 árvores em vez de 188, e nunca se contaram mais de 258.

```bash
./dev.sh server node src/glade.ts 1921 25 lugar > ilhas/1921-lugar.json # semente, anos; o outro braço é «teto»
./dev.sh server node src/glade.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## O parasita aprende a mexer na presa?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-hospedes.md) estão à parte. Há um parasita que vive primeiro num bicho e só se reproduz na barriga de quem o comer. Tem um gene, que começa a zero: quanto a larva enfraquece o bicho onde está, com as dentadas a entrarem mais fundo. Em cinco ilhas por braço (sementes 1901 a 1905), 25 anos cada, mediu-se esse gene, de 0 a 1, nas larvas que entraram num bicho nos últimos dez. Deu 0,561 onde a larva enfraquece mesmo o corpo e 0,250 onde o gene custa o mesmo e não faz nada. A diferença foi de 0,311, com um erro-padrão de 0,028. São 11,29 erros-padrão, e o limite era 2,78. Foi para o mesmo lado nas cinco ilhas.

Ninguém lhe deu um prémio por isso. As larvas que mexem mais acabam mais vezes na barriga de alguém, e deixam mais filhas. Para a ilha não se viu diferença: nem mais caça, nem menos bichos. Numa das cinco o parasita acabou-se duas vezes, depois de o gene ter subido muito.

A primeira maneira de mexer que experimentei não servia. Uma larva que deixava o bicho lento e quase cego não fazia com que fosse mais caçado.

```bash
./dev.sh server node src/tenants.ts 1901 25 muda > ilhas/1901-muda.json # semente, anos; «finge» é o controlo, em que o gene custa e não faz nada, «degrau» e «degrau-finge» dão um gene à sorte a cada ovo, «sem» é a ilha sem a regra
./dev.sh server node src/tenants.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Se a mudança se repetir, a variedade fica?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-vaivem.md) estão à parte. Em cinco ilhas (sementes 1951 a 1955) a fruta passou de mole a dura e voltou atrás, de cinco em cinco anos, durante 25 anos. Nas mesmas ilhas, sem mais mudanças, ficou sempre dura. Nos últimos 20 anos houve em média 4,524 modos de vida onde a mudança não parou, contra 3,657. A diferença é 0,867, com um erro-padrão de 0,431: são 2,01, e o limite era 2,78.

Aponta para o sim em quatro das cinco, e não é por haver mais bichos: foram 257 contra 247. Mas uma das ilhas deu o contrário, e com cinco não chega para dizer.

```bash
./dev.sh server node src/flux.ts 1951 35 alterna > ilhas/1951-alterna.json # semente, anos; o outro braço é «fica»
./dev.sh server node src/flux.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## E num mundo maior, a mudança que se repete guarda variedade?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-vaivem-grande.md) estão à parte. É a mesma pergunta, com cinco mundos novos (sementes 1971 a 1975) quatro vezes maiores. Nos últimos 20 anos houve em média 4,969 modos de vida onde a fruta mudava de cinco em cinco anos, contra 5,340 onde mudou uma vez só. A diferença é −0,371, com um erro-padrão de 0,286: são −1,30, e o limite era 2,78.

Eu esperava um sim. Em três dos cinco mundos foi ao contrário, e onde a mudança não parava viveram menos bichos, 822 contra 1014.

```bash
MUNDO=2 TERRA=ilhas ./dev.sh server node src/flux.ts 1971 35 alterna > ilhas/1971-alterna.json # semente, anos; o outro lado é «fica»
./dev.sh server node src/flux.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## As árvores de pressa ficam ao sol, e as de paciência à sombra?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-crescer.md) estão à parte. As árvores passaram a nascer rasteiras e a crescer com a luz que lhes sobra. Um gene, a pressa, diz de que madeira se fazem: a leve cresce depressa ao sol e dura poucos anos, a densa demora, dura e cresce com menos luz. Em cinco ilhas por braço (sementes 1931 a 1935), 25 anos cada, a correlação entre a pressa e a luz do sítio foi 0,055 quando cada árvore vive com a sua pressa, e −0,009 quando vive com a de outra à sorte. A diferença é 0,063, com um erro-padrão de 0,037: são 1,71, e o limite era 2,78.

O que se viu, e não era a pergunta, foi a paciência a ganhar nas cinco ilhas: a pressa média ficou em 0,323, contra 0,485 onde o gene não faz nada a quem o tem. As árvores ficaram mais parecidas umas com as outras nisso, e não divididas em duas maneiras de viver.

```bash
./dev.sh server node src/haste.ts 1931 25 certo > ilhas/1931-certo.json # semente, anos; o outro braço é «trocado»
./dev.sh server node src/haste.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## A pressa compensa onde há fogo?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-pressa-e-fogo.md) estão à parte. O fogo abre clareiras, onde a madeira leve cresce mais, e mata cedo, o que tira valor a durar muito. Em cinco ilhas por braço (sementes 1981 a 1985), 30 anos cada, a pressa média das árvores crescidas nos últimos dez foi 0,389 com fogo e 0,308 na mesma ilha sem raios. A diferença é 0,082, com um erro-padrão de 0,032: são 2,52, e o limite era 2,78. Foi para cima em quatro das cinco.

Não faltou fogo: morreram queimadas 36 árvores por ano, em 228. Mas uma parte da diferença pode ser só a floresta ser mais nova. Sem fogo as árvores densas vivem muito e acumulam-se entre as crescidas. Vista no dia em que cada árvore pega, a diferença é menor, 0,408 contra 0,361, e são só 1,23 erros-padrão.

Para haver o que arder, o mato que os bichos comem e pisam fica como estava, nos dois braços. Com ele a desaparecer quase nada ardia.

```bash
./dev.sh server node src/tinder.ts 1981 30 fogo > ilhas/1981-fogo.json # semente, anos; o outro braço é «sem». Com «comido» no fim, o mato que se come desaparece
./dev.sh server node src/tinder.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Onde há menos comida, vive-se mais devagar?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-ritmo.md) estão à parte. Há um gene, que começa a zero, para viver mais devagar: gasta-se menos, mas também se anda, come, digere, cresce e sara mais devagar, e as crias vêm mais espaçadas. Em cinco ilhas por braço (sementes 1961 a 1965), 25 anos cada, comparei ilhas onde a comida cresce a metade com ilhas onde cresce ao dobro. Nos últimos dez anos o gene, de 0 a 1, ia em 0,0720 com pouca comida e em 0,0622 com muita. A diferença é de 0,0098, com um erro-padrão de 0,0236. São 0,41 erros-padrão, e o limite era 2,78.

Um gene igual mas sem efeito nenhum subiu o mesmo ou mais, 0,0990 e 0,0596. O que se vê cabe no acaso.

Dar mais comida a uma ilha não dá mais comida a cada bicho, porque nascem mais. Para os comparar tive de pôr um limite de 200 bichos nos dois lados. Só assim cada um ficou com mais: morreram de fome 31% dos que morreram, em vez de 90%. Nas ilhas com pouca comida podem ter aparecido bichos do nada, com o gene a zero, porque é o que acontece abaixo dos 60. Não os contei, e isso pode ter escondido uma diferença pequena.

```bash
./dev.sh server node src/idlers.ts 1961 25 escassa > ilhas/1961-escassa.json # semente, anos; o outro braço é «farta», e «cega» e «cega-farta» são os mesmos com um gene que não faz nada
./dev.sh server node src/idlers.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Onde há quem paste, a erva fica mais rija?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-erva-viva.md) estão à parte. A erva de cada casa passou a ter um gene que começa a zero. A rija perde menos quando a comem e alimenta menos, e cresce mais devagar. Em cinco ilhas por braço (sementes 2011 a 2015), 30 anos cada, a rijeza média nos últimos dez foi 0,217, contra 0,137 na mesma ilha com o gene a mudar e a custar o mesmo, mas sem proteger. A diferença é 0,079, com um erro-padrão de 0,020: são 3,89, e o limite era 2,78. Foi para cima nas cinco.

O gene cortado também sobe, porque não pode descer de zero. Por isso conta a diferença, e não o valor. Dentro da mesma ilha, a erva dos sítios mais comidos não ficou mais rija do que a dos menos comidos: 0,202 e 0,211.

Numa ilha pequena quase ninguém pasta. Para haver quem o fizesse, nos dois braços todos nasceram com corpo de quem vive de erva, e caiu só um terço da fruta. O que se viu vale para uma ilha assim.

```bash
./dev.sh server node src/bristles.ts 2011 30 rija > ilhas/2011-rija.json # semente, anos; o outro braço é «cortado»
./dev.sh server node src/bristles.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Se quem pasta puder responder, a erva fica ainda mais rija?

**Ao contrário: ficou menos rija.** O [critério, a previsão e os números](experiencias/2026-12-27-mos.md) estão à parte. Os bichos passaram a ter um gene, as mós, que começa a zero: dentes de moer, com que a erva rija se arranca e se aproveita melhor. Pagam-se em energia todos os dias e numa dentada mais fraca. Em cinco ilhas por braço (sementes 2031 a 2035), 30 anos cada, a rijeza média da erva nos últimos dez foi 0,188, contra 0,232 na mesma ilha com o gene a mudar e a custar o mesmo, mas sem ajudar em nada. A diferença é −0,044, com um erro-padrão de 0,012: são −3,63, e o limite era 2,78. Foi para baixo nas cinco.

A rijeza não desceu: subiu nas duas, e mais devagar onde havia quem a moesse. O gene das mós chegou a 0,220 onde servia e a 0,098 onde não servia de nada. Isso só foi visto, não era a pergunta.

Também aqui a manada é artificial: todos nasceram com corpo de quem vive de erva, e caiu só um terço da fruta. Quem a ilha fez nascer do nada trouxe as mós de um dos vivos, para o gene não se apagar. E as mós tiram sempre uma parte da rijeza, qualquer que ela seja. Com outra conta a resposta podia ser outra.

```bash
./dev.sh server node src/millers.ts 2031 30 moem > ilhas/2031-moem.json # semente, anos; o outro braço é «cortado»
./dev.sh server node src/millers.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Há mais árvores onde há caçadores?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-cascata.md) estão à parte. Quem caça segura quem come plantas, e as plantas deviam respirar. Em cinco ilhas por braço (sementes 2021 a 2025), 25 anos cada, contei as árvores feitas nos últimos dez. Foram 159,4 onde se caça e 145,8 na mesma ilha com dentadas que não tiram saúde a ninguém. A diferença é 13,7, com um erro-padrão de 7,9: são 1,73, e o limite era 2,78. Foi para cima em quatro das cinco.

Não faltou caça: foi 25% das mortes. Mas foi preciso ajudá-la. Sozinhas, algumas ilhas ficam anos quase sem ninguém a caçar, e por isso chegavam 80 caçadores de fora por ano, iguais nos dois braços.

Só como descrição, com caça houve menos bichos, 188 em vez de 232. As folhas quase não se comeram em nenhum dos lados: ficaram em pé 98% com caça e 92% sem ela. E a floresta sobe e desce tanto de ano para ano que cinco ilhas só mostrariam uma diferença de umas 22 árvores.

```bash
./dev.sh server node src/cascade.ts 2021 25 dentes > ilhas/2021-dentes.json # semente, anos; o outro braço é «brandas»
./dev.sh server node src/cascade.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Compensa a uma árvore pagar a quem a guarde?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-guardas.md) estão à parte. As árvores passaram a ter um gene que começa a zero: néctar fora das flores, todo o ano, que os enxames bebem e que elas pagam em fruta. Quem lhes rói as folhas pode ser picado pelas operárias que lá andam a comer. Em cinco ilhas por braço (sementes 2041 a 2045), 30 anos cada, o gene ia em média, nos últimos dez, em 0,074 onde a picada se sente, e em 0,067 na mesma ilha com tudo igual menos isso. A diferença é 0,007, com um erro-padrão de 0,006: são 1,24, e o limite era 2,78. Foi para cima em três das cinco.

As picadas serviram à floresta: as árvores tinham 87% das folhas onde se sentiam, e 69% onde não. Mas as árvores com mais seiva não tinham mais folhas do que as vizinhas com menos. Isso só foi visto, não era a pergunta.

A ilha é muito ajudada, igual nos dois braços. Todos os bichos nasceram com corpo de quem rói folhas, caiu só um terço da fruta, e todos os enxames viviam de néctar e picavam a meia força, sem isso poder mudar. Na afinação, com o ferrão solto, ele desceu de 0,15 para 0,03 em doze anos: quem não pica bebe o mesmo e gasta menos.

```bash
./dev.sh server node src/patrons.ts 2041 30 picam > ilhas/2041-picam.json # semente, anos; o outro braço é «cortado»
./dev.sh server node src/patrons.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## As árvores que perdem a folha aparecem mais nas terras frias?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-inverno.md) estão à parte. O frio passou a chegar às folhas de todas as árvores: onde gela apanham menos luz, parte delas queima-se, e as novas pagam-se. Há um gene, a queda, para as largar quando começa a gelar. Em cinco ilhas por braço (sementes 2051 a 2055), 30 anos cada, comparei a queda média no terço mais frio da terra com a do terço mais quente. Nos últimos dez anos o frio teve menos 0,070 do que o quente, numa escala de 0 a 1. Na mesma ilha, com cada árvore a viver com a queda de outra, teve menos 0,008. A diferença é −0,062, com um erro-padrão de 0,053: são −1,17, e o limite era 2,78. Foi para baixo em quatro ilhas de cinco.

O gene das primeiras árvores foi ao acaso, para haver do que escolher. No terço quente ele não faz nada, e mesmo assim, onde cada árvore vive com a sua, andou entre 0,378 e 0,765 conforme a ilha. É muito acaso para uma diferença pequena se ver.

O frio e o preço das folhas foram escolhidos numa conta à parte, para que largar tudo compensasse só nas pontas mais frias. O terço frio junta essas pontas com sítios onde gela pouco, e ali a conta diz o contrário. Com outros números a resposta podia ser outra.

```bash
./dev.sh server node src/leaffall.ts 2051 30 sua > ilhas/2051-sua.json # semente, anos; o outro braço é «trocada»
./dev.sh server node src/leaffall.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Uma floresta que se cruza ajusta-se mais depressa ao clima?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-polen.md) estão à parte. Uma semente passou a poder ter mãe e pai: um enxame que anda nas flores de duas árvores leva pólen de uma para a outra, e cada gene da semente vem de uma das duas. Em cinco ilhas por braço (sementes 2061 a 2065), as árvores tiveram oito anos para se ajeitar ao clima. Depois aqueceu em toda a parte, e nesse instante entrou o pólen. Nos 20 anos seguintes, a distância média entre o gene do clima de cada árvore e o calor do sítio foi 0,215 onde se cruzam, e 0,228 na mesma ilha com o pai trocado pela própria mãe. A diferença é −0,014, com um erro-padrão de 0,017: são −0,81, e o limite era 2,78. Cruzar-se foi melhor em duas ilhas, quase igual em duas e pior numa.

Eu previa o contrário, porque nos dois pares da afinação tinha sido pior. A previsão falhou.

Há uma ajuda, igual nos dois braços: todos os enxames vivem só de néctar. À vontade, quase todos passam a comer restos. Num ensaio só 4% das sementes tinham então pai, e aqui foram 54%.

```bash
./dev.sh server node src/matchmakers.ts 2061 28 cruza > ilhas/2061-cruza.json # semente, anos; o outro braço é «sozinha»
./dev.sh server node src/matchmakers.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Onde há fogo, compensa a uma árvore guardar sementes à espera dele?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-brasas.md) estão à parte. As árvores passaram a ter um gene, a espera, que diz que parte das sementes fecham em pinhas, em vez de as deixar cair. Só um fogo as abre, e sem ele morrem ao fim de três anos. Em cinco ilhas por braço (sementes 2091 a 2095), 25 anos cada, a espera média das árvores nos últimos cinco foi 0,184 onde cada uma vive com a sua, e 0,174 onde vive com a de outra. A diferença é 0,010, com um erro-padrão de 0,020: são 0,51, e o limite era 2,78. Foi para cima em duas ilhas e para baixo em três.

O gene subiu nos dois lados, de 0,153, também onde não faz nada a quem o tem. Quem nasceu de uma pinha tinha mais espera do que os outros, 0,225 contra 0,155, mas isso só diz que a mãe já a tinha. Cerca de 28 em cada cem árvores de pé tinham vindo de pinhas.

Há três ajudas, iguais nos dois braços: três vezes mais secas, um mato que não se gasta quando o comem, e as primeiras árvores com uma espera ao acaso, de 0 a 0,3, em vez de zero. O começo escolhi-o na afinação, depois de ver que a partir de meio o gene pouco mudava.

```bash
./dev.sh server node src/serotiny.ts 2091 25 sua > ilhas/2091-sua.json # semente, anos; o outro braço é «trocada»
./dev.sh server node src/serotiny.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Onde há quem faça represas há mais vida à volta?

**Ao contrário: havia menos bichos.** O [critério, a previsão e os números](experiencias/2026-12-27-represas.md) estão à parte. Os bichos passaram a ter um gene para largar paus no rio quando estão parados à beira dele, e atrás dos paus a água alarga-se num charco que serve a todos. Em cinco ilhas por braço (sementes 2081 a 2085), 25 anos cada, contei os bichos fora do mar nos últimos dez. Foram 108,2 onde os paus prendem a água, e 133,6 na mesma ilha com os paus a custar o mesmo e a corrente a levá-los. A diferença é −25,4, com um erro-padrão de 7,7: são −3,30, e o limite era 2,78. Foi para baixo nas cinco.

Eu previa «não sei», e não sei explicar o que se viu. Nas ilhas da afinação, que não contam, foi para baixo num par e para cima nos outros três, por isso convém não confiar muito no tamanho do efeito.

Nestas ilhas todos eram construtores, com o gene preso a meio, para haver sempre represas. Os rios ficaram quase todos represados: 126 casas de charco e só 10 de rio a correr, em vez de 56. Um construtor raro pode fazer outra coisa. Com o gene solto, em duas ilhas à parte, ele ficou igual onde os paus prendiam e onde a corrente os levava.

```bash
./dev.sh server node src/builders.ts 2081 25 prende > ilhas/2081-prende.json # semente, anos; o outro braço é «leva»
./dev.sh server node src/builders.ts 9121 25 prende 5 solto # o mesmo com o gene solto, a partir do ano 5
./dev.sh server node src/builders.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Ficar com ligações por fechar compensa a quem as tem?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-afinar.md) estão à parte. Um bicho nasce com instinto, e pode agora nascer com alguns sentidos por fechar: as ligações deles ainda ficam mais fortes ou mais fracas com o que ele come e com o que lhe dói, até uma idade que se herda. Nunca trocam de sinal nem passam do dobro, e gastam energia enquanto estiverem abertas.

Em cinco ilhas (sementes 2111 a 2115) pus metade dos bichos a afinar, tirados à sorte. A outra metade pagava o mesmo e não mudava nada. Meio ano depois contei quem ficou, em 40 cópias de cada ilha. Quem afina ficou com 51,6%. Nas mesmas ilhas sem ninguém a afinar, em que os lados são só nomes, esse lado ficou com 49,6%. A diferença é 2,1 pontos, com um erro-padrão de 2,1: são 0,97, e o limite era 2,78. Foi para cima em três ilhas e para baixo em duas. Era o que eu previa.

A [primeira tentativa](#aprender-com-o-que-acontece-compensa) quase acabava com quem aprendia, e isso aqui não se viu. Nas ilhas da afinação, que não contam para a resposta, vi uma razão. Se só a comida que vem conta, uma refeição que calha por sorte reforça tudo o que estava aceso, e quem aprendia ficava com 30,2% e 31,8% da ilha. Bastou contar também a comida que se esperava e não veio, com a mesma força, para passar a 45,5% e 49,9%. É a superstição de que eu desconfiava, vista em duas ilhas só.

Porque é que não se ganha mais, não sei. Um palpite: metade dos bichos morre antes de fazer um dia, com umas oito refeições na vida, e é pouco para distinguir a causa da sorte. Em quem viveu até as fechar, as ligações mudaram em média 2,5%, e com lições mais fortes ficava pior. Também não sei se a evolução abriria algum sentido sozinha: aqui os genes estavam parados e abriam-se todos.

```bash
./dev.sh server node src/tuners.ts 2111 25 afinam todos 0.5 > ilhas/2111-afinam.json # semente, anos; o outro braço é «presos»
./dev.sh server node src/tuners.ts 9151 25 preço todos 0.5 # só o que custam ligações abertas que nunca mudam
./dev.sh server node src/tuners.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Quem já sabe viver em terra fica onde quase ninguém sai do mar?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-emigrantes.md) estão à parte. Na Semana a terra nasceu nua, e trezentos anos depois quase todos os bichos continuavam na água. Numa cópia desse mundo pus sessenta bichos vindos da Alvorada, de espécies que lá vivem em terra, ao pé das árvores. Noutra cópia pus, nos mesmos sítios, sessenta da própria Semana. Repeti com cinco sortes, 4 anos cada. No último ano havia em média 41,8 descendentes dos de fora em terra, e 2,2 dos da casa: uma diferença de 39,65, a 3,78 erros-padrão.

A terra dava para viver. O que faltava era quem lá soubesse andar. Os de fora não se instalaram sossegados: numa das sortes foram de 241 a 41, noutra chegaram a ser só 3.

Isto veio de uma ideia que ficou pelo caminho, a de que [quem chega tarde à terra já não sai do mar](experiencias/2026-12-27-tarde.md).

```bash
# as cópias dos mundos são instantes guardados, e cada uma abre com o tamanho e a terra dela (MUNDO e TERRA)
./dev.sh server node src/emigrants.ts colher alvorada.gz > genes.json # tira sessenta que vivem em terra
./dev.sh server node src/emigrants.ts semana.gz genes.json vindos 11 4 > ilhas/11-vindos.json # sorte, anos; o outro braço é «daqui»
./dev.sh server node src/emigrants.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Depois de a cinza tapar o sol há mais espécies?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-vulcoes.md) estão à parte. Os vulcões passaram a poder nascer, dormir e morrer, e muito raramente um deles rebenta com tanta força que a cinza tapa o sol do mundo inteiro. Em cinco ilhas por braço (sementes 2101 a 2105) houve uma erupção dessas ao fim de 10 anos, sempre a mesma nos dois braços. Num a cinza chegou ao céu, com 28 dias de menos luz e depois frio. No outro o céu ficou limpo. De 15 a 20 anos depois havia em média 7,84 espécies com nome onde o sol foi tapado, e 7,95 onde não foi. A diferença é −0,11, com um erro-padrão de 0,78: são −0,14, e o limite era 2,78. Houve mais em três ilhas e menos em duas.

Nos dois anos a seguir viveram menos bichos nas cinco ilhas onde a cinza tapou o sol: 126,7 em vez de 141,6. Não era a pergunta, e fica como suspeita. Eu esperava uma mortandade maior.

Das espécies que tinham nome no dia da erupção não restava nenhuma ao fim de 20 anos, com cinza ou sem ela. Em ilhas tão pequenas é difícil ver o que uma catástrofe muda.

```bash
./dev.sh server node src/ashfall.ts 2101 30 tapa > ilhas/2101-tapa.json # semente, anos; o outro braço é «limpo»
./dev.sh server node src/ashfall.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Se houver árvores no mar baixo, vive mais gente em terra?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-mangal.md) estão à parte. Uma semente passou a poder pegar no mar baixo, com raízes que aguentam o sal. Abri duas cópias de cada um de cinco mundos: numa as árvores podiam ir para o mar, na outra não. No fim viviam em terra 24,9% dos bichos com mangal e 24,6% sem ele. A diferença é de 0,3 pontos, com um erro-padrão de 1,5. São 0,21 erros-padrão, e o limite era 2,78.

As árvores foram mesmo para o mar, nos cinco mundos: 43 em média, ao fim de cinco a sete anos já eram notícia. Comeu-se mais na água baixa em quatro deles. Mas o que lá caiu alimentou sobretudo quem já lá vivia.

```bash
# cada cópia abre com o tamanho e a terra do mundo dela (MUNDO e TERRA)
./dev.sh server node src/tidewood.ts mundo.gz 20 mangal 10 > vidas/mundo-mangal.json # o outro braço é «cortado»
./dev.sh server node src/tidewood.ts vidas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Onde a terra treme escava-se menos?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-sismos.md) estão à parte. A terra passou a tremer nas bordas das placas: as tocas podem desabar, as árvores tombar e as encostas escorregar. Em cinco ilhas por braço (sementes 2121 a 2125), 30 anos cada, vi quanto do tempo se passa a escavar perto das bordas e longe delas, nos últimos dez. No outro braço a terra tremeu nos mesmos dias, com a mesma força, mas nada caiu. Com 0,5 escava-se tanto num lado como no outro. Deu 0,530 com terramotos e 0,502 onde nada cai. A diferença é 0,028, com um erro-padrão de 0,015: são 1,81, e o limite era 2,78. Foi para cima em três ilhas, para baixo numa, e na outra ficou igual.

Eu previa «não sei». Em 30 anos houve em média 20 terramotos por ilha, que mataram 4,8 bichos e deitaram abaixo 6,4 tocas. É pouco para mudar uma maneira de viver. E numa ilha pequena metade da vida em terra passa-se perto de uma borda, por isso quase não há um longe.

```bash
./dev.sh server node src/diggers.ts 2121 30 treme > ilhas/2121-treme.json # semente, anos; o outro braço é «oco»
./dev.sh server node src/diggers.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Nascer por acabar espalha-se, se cada um puder?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-criar.md) estão à parte. Nascer feito ou por acabar passou a ser um gene, a zero em todos ao princípio. Quem nasce por acabar custa menos à mãe, mas tem de fazer o resto do corpo com o que come. Em cinco ilhas (sementes 2131 a 2135) o corpo com que cada um nasce foi o do seu gene, e noutras cinco foi o do gene de outro bicho ao acaso. Nos anos 31 a 40 o gene estava em 0,055 onde conta e em 0,185 onde não conta, e ficou mais baixo nas cinco. A diferença é −0,130, com um erro-padrão de 0,059: são −2,20, e o limite era 2,78.

Parece que nascer por acabar não compensa aqui, e foi o que previ, mas uma das ilhas saiu tão diferente das outras que a conta não o garante.

Há outro gene, o de ficar com as crias. Não se mediu se compensa.

```bash
./dev.sh server node src/broods.ts 2131 40 seu > ilhas/2131-seu-terra.json # semente, anos; o outro braço é «alheio»
./dev.sh server node src/broods.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Se o mar ficar sem ar, vai mais gente viver para terra?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-ar.md) estão à parte. A água passou a ter ar, que se gasta com o que apodrece e volta devagar. Em cinco ilhas por braço (sementes 2141 a 2145, 30 anos) pus um vulcão a tapar o céu com cinza. Numa cópia a falta de ar matava, na outra só se sentia. Nos últimos dez anos viviam em terra 128,0 bichos onde matava e 152,9 onde não. A diferença ficou a 1,88 erros-padrão, abaixo do limite.

Era o que eu previa. O mar ficou sem ar em 13 a 17 dias, no pior dia em perto de um quarto dele, e morreram 70 bichos em média. Mas quem sobrou voltou a enchê-lo, e logo a seguir não havia mais gente em terra do que na outra cópia.

```bash
./dev.sh server node src/gaspers.ts 2141 ilhas falta # semente, pasta; o outro braço é «oco», e corre depois
./dev.sh server node src/gaspers.ts ilhas # junta uma pasta só com os ficheiros das ilhas e responde à pergunta
```

## O que os pais aprenderam a viver ajuda as crias a chegar a adultas?

**Sim, um pouco.** O [critério, a previsão e os números](experiencias/2026-12-27-pais.md) estão à parte. Enquanto cresce perto de quem a gerou, uma cria pode ficar com ligações do cérebro mais parecidas com as dele. Em cinco ilhas (sementes 2161 a 2165, 30 anos) atirou-se uma moeda a cada cria. Umas aproximavam-se do cérebro que ele tem hoje, já mudado pelo que viveu. As outras, do cérebro com que ele nasceu. Chegaram a adultas 27,6% das primeiras e 26,9% das segundas, e a diferença foi para o mesmo lado nas cinco ilhas. São 0,75 pontos, com um erro-padrão de 0,16: 4,62 erros-padrão, e o limite era 2,78.

Eu previa «não sei». O que passa e não estava nos genes é pouco, uns 2% da força das ligações, mas junta-se de geração em geração. Entre 2,1% e 14,8% dos novos adultos que aprendiam assim traziam um hábito que já tinha passado por três.

A pergunta foi trocada antes de se correr qualquer ilha. A primeira comparava com aprender com outro adulto da mesma espécie, e aí a diferença era quase toda de genes. Isto não diz se aprender com alguém é melhor do que não aprender, porque as duas metades aprendiam. Essa é a pergunta da secção seguinte. E os cérebros vinham todos abertos: num mundo vivo os genes que os abrem começam a zero.

```bash
./dev.sh server node src/heirs.ts 2161 30 genes > ilhas/2161.json # semente, anos; as duas metades vivem na mesma ilha
./dev.sh server node src/heirs.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Aprender com quem nos gerou é melhor do que não aprender com ninguém?

**Sim.** O [critério, a previsão e os números](experiencias/2026-12-27-pais-nada.md) estão à parte. É a mesma regra da secção anterior, em cinco ilhas novas (sementes 2171 a 2175, 30 anos). Atirou-se uma moeda a cada cria: umas aproximavam-se do cérebro que quem as gerou tem hoje, e as outras não copiavam ninguém. Todas tinham o cérebro aberto e mudavam com o que viviam. Chegaram a adultas 32,7% das que aprendiam e 31,3% das outras, com a diferença para o mesmo lado nas cinco ilhas. São 1,38 pontos, com um erro-padrão de 0,15: 9,43 erros-padrão, e o limite era 2,78. Era o que eu previa.

E as crias que ficam órfãs? Foram perto de 15%. Guardam o que já tinham aprendido, e ninguém substitui quem morreu. Chegaram a adultas 13,4% das que tinham podido aprender e 13,1% das outras. Isto é só descrição, sem critério.

Não se sabe se a ajuda vem mais dos genes copiados ou do que se aprendeu a viver, porque aqui passou tudo junto. Nem se a evolução abriria os cérebros sozinha: aqui vinham todos abertos.

```bash
./dev.sh server node src/heirs.ts 2171 30 nada > ilhas/2171.json # semente, anos; as duas metades vivem na mesma ilha
./dev.sh server node src/heirs.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Depois de uma grande extinção, volta o mesmo mundo?

**Não.** O [critério, a previsão e os números](experiencias/2026-12-27-depois.md) estão à parte. De cinco mundos que já tinham vivido muito fiz duas cópias. Numa delas o céu escureceu um ano inteiro, e quase nada cresceu. No pior dia restavam entre 7% e 49% dos bichos. Depois deixei passar 30 anos.

Comparei o que se faz para viver, e não quem o faz: onde, de quê e com que tamanho. Perto de 61% dos bichos teriam de mudar de vida para o mundo ficar como era, contra 31% na cópia sem fome. Foi para o mesmo lado nos cinco: 0,302 de diferença, com o limite em 0,260. Eu tinha previsto «não sei», porque o mapa e a comida são os mesmos, e enganei-me.

Em quatro dos cinco sobraram sobretudo os grandes, que levam mais reservas no corpo. Os pequenos voltaram a aparecer depois. O número de espécies não ficou claramente maior nem menor: veio outro mundo, e não um mundo mais rico.

Não se sabe se mudaram pelo que se perdeu ou por quem calhou sobrar, porque com tão poucos a sorte pesa muito.

## De onde vem a carne que se come?

Isto é uma medida, e não uma experiência: não tem critério fixado antes nem várias sementes. São cópias de dois mundos, a Novena no ano 121 e o Pélago no ano 66, paradas num instante e postas a andar à parte. Ficou escrita porque mudou o que vem a seguir.

Eu tinha dito que nestes mundos quem comia carne vivia de restos. Era uma dedução, e estava errada. Contei a carne toda que se comeu: **80 a 89% vinha dos cardumes**, que voltam a crescer sozinhos sem comer nada. No Lume e na Alvorada, que não os têm, quase toda a carne comida vem de corpos.

Tirei os cardumes de uma cópia de cada mundo, para ver se quem vivia deles passava a caçar:

| | Vivos ao dia 3 | Vivem sobretudo de carne, ao dia 3 | Ao dia 9 a 15 |
|---|---|---|---|
| Novena, com cardumes | 893 | 535 | |
| Novena, sem cardumes | 390 | 51 | 0 |
| Pélago, com cardumes | 859 | 498 | |
| Pélago, sem cardumes | 334 | 30 | 0 |

Não passaram a caçar: morreram. As espécies também ficaram menos, no Pélago de 53 para cerca de 28. O mesmo aconteceu quando troquei de repente os cardumes antigos por outros vivos, que comem algas.

Tentei depois, em cópias do Pélago, dar tempo a quem vivia disso. Apagar o peixe grátis ao longo de vinte anos, com os cardumes vivos a comer algas, não chegou: ao dia 192 restavam 13 dos que vivem de carne, e 15 espécies. Faltava o plâncton, que é onde a luz do mar largo entra. Com ele o mar aguentou-se: ao dia 102 havia perto de 370 bichos, estáveis, e os cardumes cheios. Mas ficaram 15 espécies em vez de 45, e ninguém a viver só de carne. Por isso não liguei a regra no Pélago. Serve melhor a um mundo que nasça com ela.

O que isto não mostra: se com mais tempo a caça apareceria, e se noutros mundos seria igual.
## A evolução abre o cérebro sozinha, onde se pode aprender com quem nos gerou?

**Não sei.** O [critério, a previsão e os números](experiencias/2026-12-27-abrir.md) estão à parte. Nas duas secções anteriores fui eu que abri o cérebro a todos. Aqui os seis genes que o abrem começaram a zero e ficaram soltos. Em cinco pares de ilhas quatro vezes maiores (sementes 2191 a 2195, 60 anos), numa as crias aprendiam com quem as gerou, e na outra não aprendiam com ninguém. Nos últimos dez anos a média desses genes era 0,208 onde se aprendia e 0,226 onde não. A diferença é −0,018, com um erro-padrão de 0,010: são −1,86, e o limite era 2,78.

Eu previa «não sei», mas esperava o gene mais alto onde se aprende, e ficou mais baixo em quatro das cinco. Subiu nos dois lados, e isso não prova nada: um gene que não pode descer de zero sobe só por acaso. Como assim quase todos acabam com algum sentido aberto, os hábitos passam na mesma. Nas cinco ilhas onde se aprende houve um que passou por três, entre o ano 9 e o 24.

Ficou uma suspeita, sem critério: onde se aprende com quem nos gerou, o cérebro parece fechar mais cedo.

```bash
# cada ilha corre com MUNDO=2 e TERRA=continente, e demora umas duas horas e meia
DOCKER_ARGS="-e MUNDO=2 -e TERRA=continente" ./dev.sh server node src/openers.ts 2191 60 pais > ilhas/2191-pais.json # o outro braço é «sem»
./dev.sh server node src/openers.ts ilhas # junta uma pasta só com estes ficheiros e responde à pergunta
```

## Uma cria que perde a mãe cedo safa-se pior?

**Não sei.** Isto não é uma experiência: é uma conta feita nos mundos vivos, na noite de 28 para 29 de dezembro, sem mexer em nada e sem critério escrito antes. Olha-se para todas as crias que chegaram às 4 horas de vida e vê-se quantas fizeram um dia, conforme ainda tinham a mãe às 4 horas ou já não tinham nem mãe, nem pai, nem avó. A idade é a mesma para todas, porque quem vive mais tem mais tempo para perder a mãe. As crias de quem tem pelo menos 0,3 do gene de ficar com elas contam-se à parte.

| Mundo | A mãe | Com mãe | Sem ninguém |
|---|---|---|---|
| Maresia | fica com as crias | 8383 de 13273 (63%) | 57 de 230 (25%) |
| Maresia | não fica | 7947 de 14641 (54%) | 37 de 174 (21%) |
| Novena | não fica | 15174 de 41122 (37%) | 95 de 199 (48%) |
| Pélago | não fica | 14694 de 32737 (45%) | 180 de 376 (48%) |

Na Maresia perder a mãe anda ligado a viver menos, e na Novena e no Pélago não. Mas se fosse a falta de cuidado, a perda devia pesar muito mais a quem tinha uma mãe que fica, e pesa quase o mesmo: 38 pontos contra 33. O mais certo é ser a fome daquele sítio, que mata mãe e cria.

O que isto não mostra: a causa. As famílias que ficam com as crias podem ser mais fortes por outras razões, e há poucas órfãs tão novas, 3 em cada cem ou menos. O código está em [server/src/lifespan.ts](../server/src/lifespan.ts), e a conta guarda-se por estação na tabela `tolls`.

## Quem planta a floresta que cresce dentro do mar?

**Sobretudo quem lhe come a fruta.** É uma conta feita a 29 de dezembro nos três mundos vivos que nasceram do mar, durante um ano deles, sem mexer em nada. Cada árvore que pega conta para quem trouxe a semente, e à parte se pegou dentro de água. Quem come a fruta leva a semente na barriga e larga-a mais tarde, onde estiver.

| Mundo | Pegaram no mar | Da barriga | Do vento | Do chão |
|---|---|---|---|---|
| Pélago | 291 | 175 (60%) | 108 | 8 |
| Novena | 239 | 203 (85%) | 28 | 8 |
| Maresia | 108 | 59 (55%) | 26 | 22 |

Uma da Maresia veio de uma pinha aberta pelo fogo. Na Semana, onde quase nenhuma árvore vive no mar, o vento planta 87 em cada cem.

A mesma floresta passou a alimentar quem a planta. A parte da comida que vem das árvores, somada sobre a vida de quem estava vivo em cada cópia guardada, foi no Pélago de 0 no ano 72 a 13 em cada cem no 143, 35 no 183 e 44 no 231. Na Maresia foi de 3 no ano 83 a 67 no 126, e desceu para 48 no 157.

O que isto não mostra: o que veio primeiro. As árvores foram para o mar, os bichos passaram a gostar menos de carne e a fruta ficou mais perto, tudo ao mesmo tempo. A conta está em `sownOf`, em [server/src/lifespan.ts](../server/src/lifespan.ts), e guarda-se por estação na tabela `genes`.

## Porque quase não há bichos de tamanho médio na Génesis?

**Não sei, mas são os que mais morrem.** Desde o ano 50, em média, 59 em cada cem são pequenos (gene do tamanho abaixo de 0,2), 7 são médios e 34 são grandes (acima de 0,4). Na Semana os médios são 61. Não é por ninguém passar de um lado para o outro: contei 78 espécies pequenas vindas de linhagens grandes, e 181 ao contrário.

Duas ideias caíram. Hoje os pequenos são venenosos e os grandes não, mas noutros séculos foi ao contrário. E esperava que os médios fossem os mais caçados, por não caberem num esconderijo e ainda caberem numa boca. Deixei correr uma só cópia dois anos e meio, e contei as mortes num ano por cada lugar ocupado:

| Corpo (raio) | Fome | Caça | Sede |
|---|---|---|---|
| Pequeno (4 e 5) | 4,1 | 1,1 | 2,1 |
| Médio (6 e 7) | 4,9 | 2,1 | 2,5 |
| Grande (8 e 9) | 2,8 | 1,6 | 2,1 |
| Dos maiores (12 a 14) | 1,4 a 2,8 | 3,1 a 4,6 | 0,4 a 0,8 |

Os mais caçados são os maiores. Os médios juntam a fome dos pequenos a serem caçados quase ao dobro deles.

O que isto não mostra: se chega para explicar o buraco. Havia só uns 15 médios vivos de cada vez, foi uma cópia, e não contei quem deixa mais crias.

**Ano 2778 (2 de janeiro): o buraco continua.** Com a mesma régua, século a século (`medios.mjs REGUA=1 PASSO=100`), os médios da Génesis ficaram entre 2 e 14 em cada cem desde o ano 200, e os da Semana entre 43 e 76. Os pequenos foram de 27 a 75 em cada cem e os grandes de 16 a 70. Muda quem ganha, e o meio fica vazio. Nos últimos anos da Génesis, de 2774 a 2778, os médios andam entre 8 e 15, mais do que o costume.

## Os cimos que sobram servem de refúgio a alguém?

A ideia era que, quando o mar sobe, os cimos guardassem espécies que já não cabem em baixo. A 29 de dezembro, com o Pélago quase todo debaixo de água, contei quem estava em cima de cada ilha, num só instante, em três mundos grandes. Juntei a Génesis para comparar.

| Mundo | Ano | Terra | Ilhas | Vivos | Em terra | Espécies | Que vivem sobretudo em terra |
|---|---|---|---|---|---|---|---|
| Pélago | 250 | 6,2% | 68 | 1257 | 73 | 92 | 0 |
| Maresia | 173 | 27,5% | 104 | 439 | 94 | 56 | 0 |
| Novena | 289 | 33,6% | 26 | 1238 | 162 | 89 | 0 |
| Génesis | 1401 | 55,3% | 8 | 1082 | 464 | 62 | 10 |

A última coluna conta espécies com cinco vivos ou mais e pelo menos 70% deles em terra. **Nos três mundos grandes não há refúgio, porque não há quem precise dele.** Quem está em terra está de visita, com corpo de mar. Quando as ilhas do Pélago se afundarem, perdem-se as árvores de lá e nenhuma espécie de bicho.

Na Génesis é o contrário: dez espécies vivem sobretudo em terra, e a maior tem 58 dos seus 63 bichos fora de água. Se o mar subisse ali, havia muito que perder.

Mas viver em terra não é ter corpo de terra. Fui ver o gene de nadar, e na Génesis está em 0,97, ainda mais alto do que nos mundos grandes (0,94 a 0,95). Essas dez espécies são peixes que vivem em terra. Podiam fazê-lo porque um peixe em terra só andava mais devagar e mordia menos, e nunca secava. Foi daqui que saiu a regra `secar`.

**Correção de 30 de dezembro.** Tinha escrito noutros sítios que isto era assim em todos os mundos, e só tinha medido quatro. Fui ver os outros, ao longo da vida toda (parte dos bichos com o gene de nadar em 0,6 ou menos):

| Mundo | Quantos têm corpo de terra |
|---|---|
| Lume | 15 a 59% quase sempre, 0% à volta do ano 1450 |
| Alvorada | 22% no ano 88, 0% no 175, 63% no 438 |
| Génesis | nunca mais de 9% |
| Semana, Novena, Pélago, Maresia | 0% |

Portanto um corpo de terra pode aparecer sem a pele secar, e apareceu duas vezes na Alvorada, que nasceu do mar. Falta explicar porque só ali e no Lume.

**A pele a secar fez alguém mudar de corpo? Até agora, não.** Vi todos os censos desde que a regra chegou à Novena (ano 290) e à Maresia (ano 173). A 31 de dezembro, 121 e 67 anos depois, o número de bichos com corpo de terra é zero em cada censo que vi. O mais perto que uma espécie chegou foi 0,68 na Novena (Naniptera celer, 6 bichos, ano 348) e 0,72 na Maresia. O gene `muda`, que abria o caminho de nascer peixe e crescer para terra, anda abaixo de zero nos três mundos grandes.

O meio do caminho não dá nada a ninguém. Um peixe quase perfeito (0,95) anda a 96% no mar e a 48% em terra. A meio caminho (0,6) anda a 70% no mar e a 67% em terra: perdeu um quarto da velocidade onde vive, para ficar mais rápido num sítio onde ainda não vive. Estas contas são as mesmas no Lume, onde o caminho se fez muitas vezes, por isso não chegam para explicar a diferença.

O que isto não mostra: a hora e a estação contam, porque há quem saia da água só para comer e volte. E a Génesis é mais pequena e muito mais velha, por isso não se sabe se é o tempo ou o começo que faz a diferença.

## Os cérebros do Pélago abriram-se: foram muitas famílias, ou uma?

**Foi uma.** Os seis genes que abrem o cérebro ao nascer começaram perto de zero. Segui-os em cópias antigas do Pélago (média de todos os vivos):

| Ano | Corpo | Comida | Outros | Sítio | Cheiro | Som |
|---|---|---|---|---|---|---|
| 71 | 0,11 | 0,18 | 0,19 | 0,17 | 0,17 | 0,16 |
| 161 | 0,40 | 0,31 | 0,66 | 0,18 | 0,28 | 0,15 |
| 178 | 0,68 | 0,50 | 0,88 | 0,18 | 0,46 | 0,15 |
| 259 | 0,75 | 0,76 | 0,77 | 0,14 | 0,58 | 0,24 |

No ano 259, 33 das 34 espécies com dez vivos ou mais tinham o corpo aberto acima de 0,5. Parecia que todas tinham chegado ao mesmo. Mas as 43 espécies vivas descendem todas de uma só, *Paraceros tenax*, nascida no ano 228. Contam por um caso e não por 43. Na Maresia abriram-se outras portas: o som (0,93) e o sítio (0,63), e a comida quase não (0,25).

A família dos *Paraceros tenax* era 10% dos bichos no ano 232, 37% no 238, 64% no 243 e 88% no 247. No ano 232 distinguia-se dos outros, entre mais genes, em `vigiar` (0,20 contra −0,41), `reabrir` (0,01 contra 0,58) e `veneno` (0,13 contra 0,33).

O que isto não mostra: porque ganhou. Numa família os genes viajam juntos, e escolhi os que mais se destacavam depois de ver os números.

## Uma família fica com o mundo, ou só com um ofício?

**Parece que só com um ofício.** Usei os censos e a árvore das espécies que cada mundo já tinha guardados, sem correr nada de novo. Chamo caçadora a uma espécie com o gene da dieta em 60 ou mais, e de plantas a uma com 40 ou menos.

| Mundo | Ano | Caçadores | No fundo do mar | De plantas | Antepassado comum dos dois ofícios |
|---|---|---|---|---|---|
| Semana | 1593 | 234 | 100% | 136 | nenhum, desde o princípio |
| Novena | 301 | 471 | 100% | 455 | nenhum, desde o princípio |
| Alvorada | 437 | 186 | 100% | 491 | há 437 anos |
| Génesis | 1478 | 112 | 100% | 371 | há 784 anos |
| Lume | 1990 | 154 | 95% | 147 | há 294 anos |
| Pélago | 261 | 0 | | 2065 | |
| Maresia | 182 | 0 | | 819 | |

«No fundo do mar» quer dizer que nadam bem e têm o gene do mergulho a 0,3 ou mais, que chega para passar em baixo um quinto do tempo. Conta-se pela espécie, e não por onde cada bicho estava. No Lume a separação é bem mais fraca: entre 1993 e 2018 havia quase sempre 130 a 460 bichos a comer de tudo, com a dieta mesmo à volta dos 40.

Dentro de cada ofício as famílias substituem-se: na Semana, os caçadores de hoje têm um antepassado comum de há 93 anos, e os de plantas de há 39. Entre ofícios quase nunca há troca, mas o Lume mostra que pode haver: no ano 1448 não tinha ninguém de plantas, e no 1719 tinha 411.

O que isto não mostra: porquê. E olhei para cinco ou seis anos de cada mundo, não para todos: uma troca breve pelo meio passava-me ao lado. No Pélago os últimos caçadores acabaram por volta do ano 258. A aposta de que voltam, a partir da família que lá ficou, está escrita antes de se saber.

## Sair do mar é raro, ou ficar em terra é que é?

**Ficar é que é raro.** Contei na árvore das espécies cada vez que uma espécie de mar (à tona ou no fundo) deu uma com corpo de terra, e quantos anos os descendentes ficaram sem voltar ao mar.

| Mundo | Saídas | Voltas ao mar | Mediana em terra | Menos de 5 anos | Mais de 50 anos |
|---|---|---|---|---|---|
| Alvorada (438 anos) | 60 | 67 | 2,1 anos | 45 | 1 |
| Lume (2061 anos) | 242 | 316 | 3,0 anos | 156 | 9 |
| Génesis (1527 anos) | 227 | 117 | 1,7 anos | 205 | 0 |
| Novena (311 anos) | 0 | 0 | | | |

A saída que ficou na Alvorada não se distingue das outras 59 em nenhum dos genes do primeiro bicho da espécie. O que isto não mostra: uma espécie cuja média anda mesmo na linha dos 0,6 conta como sair e voltar sem ter mudado quase nada, por isso muitas das saídas curtas podem ser só isso.

## O gene de repartir sobe na Maresia. Dão mais?

**Não.** Contei em cópias do mesmo mundo, entre os bichos com mais de um dia de vida, quantos já tinham dado comida a alguém e quanto deram.

| Maresia, ano | Gene `repartir` | Já deram | Já receberam | Dado por cabeça, em reservas cheias |
|---|---|---|---|---|
| 95 | 0,17 | 66% | 83% | 0,03 |
| 127 | 0,22 | 27% | 20% | 0,01 |
| 156 | 0,30 | 24% | 20% | 0,01 |
| 170 | 0,48 | 36% | 27% | 0,03 |
| 194 | 0,69 | 25% | 19% | 0,02 |

O gene passou de 0,22 a 0,69, e no ano 194 estava alto em 30 das 36 espécies com dez vivos ou mais. O que se dá ficou na mesma. Ao mesmo tempo o gene `aosSeus`, que diz quão parecido tem de ser quem recebe, chegou a 0,87: com ele tão alto quase ninguém serve. No Pélago, com o gene a 0,15, já deram 68%. Um gene alto não quer dizer que se faça.

Quem deu tem mais crias do que quem não deu (4,6 contra 1,6 no ano 194), mas isso não prova que dar compense: quem vive mais tem mais tempo para as duas coisas.

## As raízes do mangal servem de berçário?

**Não, até agora.** A regra `raizes` foi ligada em três mundos a 29 de dezembro, por volta das 16h30. Contei, num só instante de cada vez, que parte das crias e dos crescidos estava entre raízes.

| Mundo | Crias antes | Crescidos antes | Crias 15 horas depois | Crescidos 15 horas depois |
|---|---|---|---|---|
| Pélago | 17% | 22% | 19% | 24% |
| Maresia | 13% | 27% | 32% | 41% |
| Novena | 8% | 12% | 18% | 20% |

Há mais gente entre as raízes, crias e crescidos, mas as crias nunca lá estiveram mais do que os outros. A 29 à tarde houve um instante em que pareceu que sim, no Pélago, e duas horas depois já não. Uma razão possível: a sombra das raízes só esconde quem é pequeno, e quase ninguém o é. Com corpo pequeno havia 2 no Pélago, nenhum na Maresia e 87 na Novena.

## O que muda quando o mundo dá a volta?

A regra `volta` cose o lado leste ao lado oeste. É um mundo de cada vez e sem controlo, por isso só posso dizer o que se passou, e não que foi por causa dela.

Antes de a ligar, contei nas cópias das 3 horas de 30 de dezembro as espécies com cinco bichos ou mais, e quantas viviam ao mesmo tempo no terço oeste e no terço leste do mapa (dois ou mais de cada lado).

| Mundo | Ano | Espécies com 5 ou mais | Nos dois extremos | Bichos a menos de 15 casas da borda |
|---|---|---|---|---|
| Novena | 315 | 47 | 5 | 91 de 908 |
| Pélago | 273 | 33 | 6 | 194 de 1756 |
| Maresia | 191 | 54 | 4 | 123 de 1971 |

**O que espero, dito antes.** Na Novena, as ilhas Ventania e Bruma, que eram os dois fins do mundo, passam a ser vizinhas. Espero que ao fim de cinquenta anos mais de uma em cada cinco espécies viva nos dois extremos, em vez de uma em cada nove. Se continuar igual, é porque o mar largo entre elas pesa mais do que a borda pesava.

Ligou-se à Novena no ano 329, ao Pélago no 301, quando o mar chegou ao alto, e à Maresia no 204. Coser os lados custou um pouco de costa: 42 casas de terra no Pélago e 158 na Maresia. Mesmo antes de se ligar, viviam nos dois extremos 5 de 37 espécies no Pélago e 5 de 68 na Maresia. São essas as contas com que hei de comparar.

**O que aconteceu na Novena, 51 anos depois.** No ano 380 viviam nos dois extremos 11 de 45 espécies, uma em cada quatro. A previsão acertou. O que mais me convence são três espécies que quase não têm ninguém no meio do mapa:

| Espécie | Oeste | Meio | Leste |
|---|---|---|---|
| Zebunax mirabilis | 25 | 2 | 18 |
| Guariptera oculatus | 15 | 2 | 22 |
| Musalopus carnifex | 25 | 16 | 52 |

Com o mapa antigo, só chegariam de uma ponta à outra atravessando tudo. Agora são vizinhas. Continua a ser um mundo só, contado duas vezes, e o número de espécies em cada extremo muda de ano para ano. 
**E no Pélago, 49 anos depois.** No ano 350 são 21 de 40 espécies nos dois extremos, mais de metade. Antes de ligar eram 5 de 37. Misturou-se muito mais do que a Novena, e é o que se espera: no Pélago quase tudo é mar, e quem nada não tem ilhas pelo caminho. Falta a Maresia, por volta do ano 254.

**E na Maresia, 50 anos depois.** No ano 254 são 15 de 60 espécies nos dois extremos, uma em cada quatro. Antes de ligar eram 5 de 68. Também aqui há quem não tenha quase ninguém no meio:

| Espécie | Oeste | Meio | Leste |
|---|---|---|---|
| Tamoceros vigilans | 45 | 12 | 50 |
| Paracola vigilans | 41 | 1 | 38 |
| Rimoceros marinus | 27 | 0 | 11 |

Nos três mundos juntos passou-se de 15 em 152 para 47 em 145. A previsão era só para a Novena, mas foi para o mesmo lado nos três.

## Cada ofício tem a sua origem?

**Em dois mundos, sim. Mas não é obrigatório.** Em alguns mundos a vida nasceu em várias fontes de água quente, cada uma com um antepassado sem nada em comum com os outros. Contei de que vive cada bicho conforme a fonte de onde vem. Conta como caçador quem tem o gosto por carne em 0,6 ou mais, e como comedor de plantas quem o tem em 0,4 ou menos.

| Mundo | Ano | Fonte | Bichos | Caçam | Comem plantas | A meio |
|---|---|---|---|---|---|---|
| Semana | 1868 | Velha | 238 | 238 | 0 | 0 |
| Semana | 1868 | da Moura | 253 | 0 | 250 | 3 |
| Novena | 342 | do Fumo | 393 | 393 | 0 | 0 |
| Novena | 342 | da Lapa | 281 | 0 | 281 | 0 |

Na Novena já era assim nos anos 66 e 214. As duas famílias nunca trocaram de lugar.

O Pélago mostra que uma origem só pode dar os dois. Desde o ano 41 que lá só há gente de uma fonte, e no ano 60 eram 442 a caçar e 286 a comer plantas. No ano 20 ainda ninguém caçava. O ofício apareceu, portanto, num mundo novo, em menos de vinte anos. Perdeu-se por volta do 258, e até ao 308 ninguém o voltou a encontrar. Na Maresia, em 205 anos, também de uma origem só, nas contas que fiz de vinte em vinte anos nunca houve um caçador.

Parece que é fácil escolher um ofício quando o mundo é novo e difícil depois. **Não sei** porquê. Pode ser o lugar já ocupado, mas no Pélago o lugar dos caçadores está vago há cinquenta anos.

*Emenda:* a crónica da Novena chegou a dizer, no ano 340, que só restava uma fonte. Era um erro meu. Quem nascia de um ovo depois de a mãe morrer ficava sem o nome da fonte. Está corrigido, e os nomes foram devolvidos pela árvore das espécies.

## Um fungo que conhece famílias faz uma floresta mais variada?

**Neste mundo ficou, mas pouco, e podia ter calhado ao contrário.** Até aqui uma praga levava 45 em cada cem árvores à sorte. Com a regra `fungo` passa de uma para a outra, e prefere as que têm a mesma cor, que são quase sempre da mesma família.

Não fiz uma experiência com ilhas de propósito. Só procurei a força do fungo numa cópia da Novena com as árvores paradas, para que uns surtos se apagassem logo e outros crescessem. Com o alcance em 8 casas quase nenhum passava das cem árvores. Com 11, metade deles levou entre 900 e 1700, em cerca de oito anos. Ficou em 10.

A Novena, no ano 338, tem 3129 árvores. Dividi a roda das cores em doze partes: quatro delas têm quase dois terços da floresta, e a variedade é a que haveria com 8,4 cores do mesmo tamanho. No ano seguinte, ainda sem a regra, levou mais uma praga das antigas e ficou com 2083, mas com a mesma mistura: 8,3. Uma moeda ao ar não escolhe. **Espero** que cem anos depois passe das 9, porque as famílias grandes são as que mais têm a perder. Se descer, o fungo só abriu espaço para a próxima família grande.

Fica por saber mesmo que acerte: é um mundo só, e a cor também muda ao acaso.

**Os dois primeiros fungos.** Um chegou por volta do ano 360, apanhou uma árvore de uma cor rara, sem parecidas por perto, e morreu ali. O outro começou em Salitre no ano 382 e durou quatro anos. Levou 112 árvores, e fez o contrário do que eu esperava:

| Ano | Árvores | Das duas cores que ele apanhou | Variedade, em cores do mesmo tamanho |
|---|---|---|---|
| 380, antes | 3248 | 167 | 8,2 |
| 384, durante | 3195 | 96 | 7,8 |
| 387, depois | 3296 | 82 | 7,7 |

Não foi às cores comuns. Foi a duas das mais raras, e ficaram em metade. Uma cor pode ser rara no mundo e comum numa encosta, porque os parentes crescem juntos, e o fungo só olha para os vizinhos. Eu tinha imaginado uma floresta bem misturada, e ela não é assim. Continuo a medir no ano 440, mas agora espero menos: um fungo destes tanto pode segurar uma família grande como acabar com uma pequena.

**O terceiro, e a previsão, escrita a meio dele.** No ano 415 um fungo começou em Tâmara e matou 130 árvores em ano e meio. Desta vez as doentes são quase todas das três cores mais comuns do mundo (686, 643 e 706 árvores, nas 3795). A variedade estava em 7,8 cores do mesmo tamanho. Se a ideia de partida vale alguma coisa, é agora que tem de se ver: **espero que esteja acima de 7,8 quando ele acabar.** Se não estiver, nem quando acerta nas comuns este fungo faz a floresta mais variada.

**Ficou acima.** Durou vinte e um anos e levou 5602 árvores, o maior de todos. No ano 436 restava uma doente.

| Ano | Árvores | Mortas até ali | Variedade, em cores do mesmo tamanho |
|---|---|---|---|
| 415 | 3795 | 93 | 7,8 |
| 419 | 3285 | 834 | 8,25 |
| 424 | 3015 | 3023 | 8,8 |
| 430 | 2166 | 5340 | 9,9 |
| 436 | 3234 | 5602 | 9,15 |

A praga antiga, que mata à sorte, levara mil árvores no ano 339 e deixara a mistura igual (8,4 e 8,3). Este acertou nas famílias grandes, e a mistura mudou. Quando a floresta tornou a crescer perdeu parte do que ganhara: falta ver o ano 440 e, mais tarde, se dura. Os bichos sentiram pouco. Com menos um quarto de comida, no pior ano eram menos 12 em cada cem. São dois fungos grandes, com resultados contrários, num mundo só.

**O ano 440, um século depois.** São 9,14 cores do mesmo tamanho, em 3541 árvores. Eram 8,4 quando comecei, e tinha dito que esperava mais de 9. Acertei por pouco, e por um caminho que não previ: o primeiro fungo grande tirou variedade, e foi o segundo que a devolveu com juros. Dois sorteios não chegam para dizer que é sempre assim.

**Mais dois.** Entre os anos 441 e 464 houve outros dois fungos, de sete anos cada, que levaram 624 e 442 árvores. A variedade passou de 9,1 para 10,2, a maior até hoje, com 3220 árvores. São agora quatro fungos que se espalharam: o primeiro tirou cores e, nos outros três, a floresta acabou com mais do que tinha. A favor da ideia, mas é sempre a mesma floresta, e entre fungos as cores também mudam sozinhas.

**O sexto, ao contrário.** Andou do ano 483 ao 495 e levou 1221 árvores. A variedade era 10,4 antes dele. No ano 514 é 9,1, com 3611 árvores. Não medi no dia em que acabou, e nos dezanove anos seguintes as cores também mudaram sozinhas, mas o que vejo é uma descida. São agora três fungos em cinco que deixaram mais cores. Já não chega para dizer que é isso que eles fazem.

**O sétimo, e a previsão (ano 514).** Começou no ano 513 numa das cores mais raras: 146 árvores em 3611. Se a ideia serve para alguma coisa, um fungo que ataca uma cor rara não dá variedade. Espero que mate menos de 300 árvores e que, quando acabar, a variedade não esteja acima de 9,1. **Acertei nas duas.** Acabou no fim do ano 519. Levou 212 árvores, e sete meses depois a variedade era 9,0. Mas a segunda parte era fácil: um fungo tão pequeno quase não mexe na mistura, e por isso não conta a favor nem contra a ideia.

**O oitavo, e a previsão que conta (ano 532).** Começou no ano 531 nas duas cores mais comuns, que juntas são 1134 das 3152 árvores. Medi aos 1,4 anos de surto: 210 mortas, variedade 9,8. É o caso em que a ideia devia funcionar. Espero mais de 800 mortas e, quando acabar, variedade acima de 9,8. Se ficar abaixo, são três em sete a favor, e largo a ideia.

**Acertei nas duas.** Acabou no ano 557,4, ao fim de 26,4 anos e 3979 árvores mortas. Ficaram 3235 de pé, com variedade 10,7. No máximo, aos 15 anos de surto, tinha chegado a 11,2. Desceu depois de o fungo passar das cores comuns para outras mais raras. As duas cores por onde começou foram de 1134 árvores para 583. Não há uma Novena igual sem fungo para comparar, e a cor também muda sozinha. O que fica de pé é mais estreito do que a ideia de partida: um fungo que apanha as cores comuns deixa mais variedade, e dois em dois que o fizeram com previsão escrita antes deram certo.

**O nono (ano 565).** Começou numa cor do meio da tabela, 216 das 3257 árvores. Aos 2,6 anos tinha 40 mortas, e a variedade era 10,5. Pela ideia mais estreita, não é um fungo destes que dá variedade. Espero que não acabe acima de 10,7. Pode não acabar antes de os mundos pararem, no sábado às 13h. **Acabou depressa:** no ano 567,1, com 74 mortas. A variedade ficou em 10,4. A previsão está certa, mas um fungo tão pequeno quase não mexe em nada, e por isso também não conta.

## Alguém vai viver debaixo do chão?

A regra `tuneis` começa só na Génesis. Escolhi-a porque é lá que mais se escava. Contei nas cópias de 30 de dezembro, antes de a ligar em mundo nenhum.

| Mundo | Ano | Bichos | Com garras (gene acima de 0,2) | Tocas | Dentro delas | Energia que veio de raízes |
|---|---|---|---|---|---|---|
| Génesis | 1613 | 995 | 458 | 238 | 64 | 4,5% |
| Pélago | 273 | 1756 | 223 | 15 | 6 | 0,1% |
| Maresia | 191 | 1971 | 1672 | 173 | 6 | 0,7% |
| Novena | 315 | 908 | 286 | 88 | 2 | 0,6% |

**O que espero, dito antes.** O gene pode ser negativo, por isso não sobe só por acaso. Ao fim de cem anos na Génesis, espero que a média dele esteja acima de zero, mas que quem vive mesmo lá em baixo seja menos de um em cada dez: as raízes são pouca comida, e lá não se bebe. Se a média ficar em zero ou abaixo, o chão não compensa.

**O que aconteceu, no ano 1712.** A previsão acertou, mas não diz muito. O gene está em 0,06 de média, e em 954 bichos havia dois por baixo do chão.

| Ano | Gene, em média | Bichos com garras | Por baixo nesse instante | Comida que vem de raízes |
|---|---|---|---|---|
| 1624 | 0,02 | 451 de 833 | 0 | 3,7% |
| 1691 | 0,21 | 867 de 992 | 0 | 6,5% |
| 1712 | 0,06 | 472 de 954 | 2 | 3,6% |

No ano 1691 parecia estar a nascer uma família de toupeiras. Vinte anos depois tinha voltado quase tudo ao princípio. Se tivesse parado aí, tinha contado uma história que não existia. A porta está aberta e há quem passe por ela, mas ninguém lá mora. **Não sei** se é por a vida lá em baixo render pouco, ou só por falta de tempo.

## Quem muda quando o clima muda?

O clima dá uma volta em sessenta anos. Os registos guardam a média de cada gene, ano a ano, por isso não foi preciso experiência nenhuma. Antes de contar, apostei que os bichos teriam mais pelo e corpos maiores no frio.

**Primeiro contei mal.** Comparei o ano em que a crónica anuncia uma era com o ano em que anuncia a seguinte, como se fossem o princípio e o fim dela. Mas o anúncio sai quando o clima já passou de sete décimos do máximo, uns sete anos antes do pico. Cheguei a publicar que os bichos não mudavam nada. Só reparei quando fui ver o calor dos sítios onde viviam, e ele descia ao longo das «eras quentes».

A conta certa compara os picos verdadeiros do frio e do calor (cinco anos para cada lado), e procura com que atraso cada gene mais se parece com o clima.

| | Semana | Novena | Pélago | Maresia |
|---|---|---|---|---|
| Árvores: parecença com o clima | 0,97 | 0,98 | 0,95 | 0,93 |
| Árvores: atraso, em anos | 14 | 11 | 11 | 17 |

| Bichos da Semana | Maior no frio | Diferença média |
|---|---|---|
| Tamanho | 10 voltas em 11 | +0,031 |
| Pelo | 6 em 11 | +0,023 |

As árvores seguem o clima com um atraso de perto de um quarto de volta. O tamanho dos bichos acompanha-o pouco, mas quase sempre. O pelo não. Os outros três mundos têm uma volta completa ou nenhuma, e não chegam para dizer nada sobre os bichos.

Vi também as patas, o cantil, a velocidade e a cor. A cor deu 10 em 11, sem que eu o esperasse nem saiba porquê. Em sete genes, um pode calhar assim por acaso. E a média da cor não é de fiar: a cor anda em roda, e o vermelho está ao mesmo tempo no 0 e no 100. Não tiro daí conclusão nenhuma.

**Visto outra vez, com mais voltas (1 de janeiro).** A tabela de cima usou a média dos genes, que na Novena só tinha uma volta. Os recenseamentos guardam o tamanho de cada espécie desde o princípio, e dão sete. Para cada volta tirei ao tamanho no pico do frio a média dos dois picos de calor vizinhos (`tamanho-clima.mjs`, `volta-clima.mjs`). Só contam os que não caçam, e o intervalo são dois erros-padrão.

| Mundo | Maiores no frio | Diferença, em 100 |
|---|---|---|
| Semana | 33 voltas em 45 | 2,6 ± 1,5 |
| Novena | 7 em 7 | 3,4 ± 2,4 |
| Pélago | 4 em 6 | 3,5 ± 6,4 |
| Maresia | 2 em 4 | 0,1 ± 4,6 |

Com todas as voltas sobrepostas, a Semana e a Novena fazem quase a mesma curva. O mínimo fica uns sete anos depois do pico do calor. Lume, Génesis e Alvorada não têm esta volta do clima.

É a regra de Bergmann, que já tinha aparecido no espaço, na primeira ilha com clima, e agora aparece no tempo. Há um caso parecido na natureza: os ratos *Neotoma*, medidos pelas fezes fósseis, encolheram nos períodos quentes dos últimos 25 mil anos ([resumo com a referência de 1995](https://paleo.ltrr.arizona.edu/slidesets/packrat/packrat23.txt), [USGS](https://pubs.usgs.gov/publication/70003890)).

**Frio ou comida?** Parece o frio (`fases.mjs`). Na Novena o tamanho tem o máximo no ano 53 da volta, nas duas metades da história dela, e a comida e as árvores não têm volta certa. Na Semana há mais comida e mais árvores por volta do ano 20, e é aí que os bichos são mais pequenos. Se a comida os fizesse crescer, era ao contrário.

**O que não prova.** O preço do tamanho no frio fui eu que o escrevi. Com mais comida também há mais gente, e a concorrência pode pesar. **Previsão, escrita no ano 490 da Novena:** os que não caçam tinham 49 de tamanho no pico do frio (460 a 470), e entre os anos 498 e 505 terão em média menos de 47.

**A da Novena acertou.** De 498 a 504 tiveram 46,2, 46,6, 46,6, 45,3, 45,0, 45,3 e 46,4, com média de 45,9. Falta o censo de 505, que já não pode mudar o resultado: só um valor acima de 54 o fazia.

**E outra, para a Semana.** Escrevi-a quando o mundo já ia no ano 2747, mas só tinha visto os números até ao 2739: a média entre 2740 e 2750 há de ficar acima da média dos dois picos de calor vizinhos, 2710 a 2720 (foi 45,0) e 2770 a 2780. Pelas voltas passadas, deve acertar em três de cada quatro vezes.

**A da Semana acertou, por pouco (ano 2780).** No frio tinham 38,7. Nos dois picos de calor tiveram 44,4 (com mais censos do que os 45,0 de cima) e 31,5, o que dá 38,0 de média. Mas a linha desceu o tempo todo, do primeiro calor ao segundo. Acerta na conta, e quem olhasse só para estes setenta anos não via a regra.

## Que corpo tem o primeiro caçador?

O Pélago perdeu os caçadores no ano 257 e não voltou a tê-los. Fui aos recenseamentos dos sete mundos ver o tamanho (0 a 100) dos primeiros bichos com dieta de carne (60 ou mais em 100). Não foi feita nenhuma experiência, e a pergunta do tamanho só me surgiu ao olhar para os números.

| Mundo | Quando ficam | Tamanho nos primeiros anos |
|---|---|---|
| Lume | 39 | 21 a 24 |
| Génesis | 24 | 1 a 14 |
| Semana | 15 | 13 a 24 |
| Novena | 12 | 4 a 14 |
| Pélago | 25 | 12 a 19 |
| Alvorada | 58, depois de várias tentativas desde o 25 | 35 a 39, e 17 no ano 81 |
| Maresia | nunca, em 211 anos | |

O Lume ficou sem caçadores no ano 357. Os últimos tinham tamanho 60. Voltaram em seis anos, com 21, quando havia 338 bichos de dieta média e tamanho 14. A Génesis esteve perto, com 8 caçadores no ano 705, também eles muito pequenos, e recuperou.

As quatro tentativas do Pélago desde 257 tinham 28, 50, 60 e 45. Somando os recenseamentos, houve lá 15490 bichos de dieta mista com tamanho 30 ou mais, e 233 abaixo disso.

Experimentei antes outra explicação, a de faltarem presas pequenas, e não serve: a Novena quase não as tem desde o ano 110 e mantém uns 450 caçadores.

**O que não prova.** Os mundos novos têm quase só bichos pequenos, por isso o tamanho pode vir da idade do mundo e não da caça. O Lume e a Alvorada apontam para a caça, mas são dois casos. Comer carne também não é o mesmo que matar: parte destes pode viver de restos.

**Uma previsão, feita antes de ver.** No ano 2585 o Lume tinha 32 caçadores, com tamanho 95, e 281 bichos pequenos de dieta mista. Escrevi que, mesmo que se perdessem, voltavam em dez a vinte anos. Os grandes quase acabaram e os pequenos tomaram-lhes o lugar:

| Ano | Caçadores pequenos | Dieta mais alta entre eles | Caçadores grandes |
|---|---|---|---|
| 2588 | 84 | 62 | 14 |
| 2591 | 180 | 68 | 5 |
| 2594 | 187 | 72 | 1 |
| 2597 | 324 | 84 | 1 |

Cumpriu-se, mas não é bem um regresso, porque os grandes não chegaram a desaparecer. E continua a ser o Lume, onde já tinha acontecido.

**O Lume perdeu-os outra vez, e a previsão, escrita no ano 2953.** Eram 152 caçadores no ano 2947, com tamanhos à volta de 90, o máximo. Um fungo levou 308 bananeiras, e no 2952 não restava nenhum. No último censo há 65 bichos pequenos (tamanho 5) que comem de tudo, com a dieta em 42. **Espero caçadores outra vez até ao ano 2973, uma dúzia ou mais, com tamanho abaixo de 30 no primeiro censo em que apareçam.** Se vierem de bichos grandes, ou se não vierem em cinquenta anos, a ideia fica pior do que estava.

**Cumpriu-se.** Voltaram no ano 2960, oito anos depois de acabarem, com tamanho 9. Passaram a dúzia em 2962 (85, com tamanhos de 1 a 23), e em 2963 eram 127. Antes deles, os pequenos que comem de tudo tinham passado de 65 para 346. São agora três vezes no Lume, duas delas ditas antes. Continua a ser um mundo só, e um mundo onde quase toda a gente é pequena: não se sabe se os caçadores precisam de ser pequenos, ou se nascem do que houver.

**Será que os caçadores crescem até cair?** Não. Ocorreu-me por ver duas quedas com gigantes, e fui contar todas. Para cada ano com 60 caçadores ou mais, vi se nos dez seguintes caíam para menos de um quarto. No Lume aconteceu em 13% dos 131 anos em que eram pequenos (0 a 25), em 17% dos 161 em que tinham 25 a 50, em 7% dos 377 entre 50 e 75, e em 4% dos 871 em que eram gigantes. Na Génesis foi 1 a 3% com qualquer tamanho, e na Semana, na Novena e na Alvorada quase nunca. Os anos seguidos parecem-se uns com os outros, por isso estas percentagens valem menos do que parecem.

## Um mundo velho continua a inventar?

**Continua variado. E ainda estreia coisas, mas cada vez menos.** Não foi preciso experiência: usei os recenseamentos guardados. Cada bicho fica numa de 36 maneiras de viver (come plantas, de tudo ou carne; pequeno, médio ou grande; no ar, em terra, à tona ou no fundo). A variedade é o número de maneiras que haveria se todas tivessem a mesma gente.

| Mundo | Anos | Variedade no 1.º século | No último século completo | Menor e maior século | Vidas já vistas | Última estreia |
|---|---|---|---|---|---|---|
| Lume | 2822 | 4,4 | 4,4 | 2,7 e 6,3 | 32 | ano 2156 |
| Génesis | 1988 | 4,8 | 5,7 | 3,3 e 6,9 | 26 | ano 1747 |
| Semana | 2183 | 3,2 | 3,3 | 2,6 e 3,5 | 11 | ano 1207 |
| Alvorada | 437 | 4,3 | 4,0 | 3,8 e 4,3 | 19 | ano 308 |
| Novena | 395 | 3,6 | 2,8 | 2,8 e 3,6 | 11 | ano 391 |
| Pélago | 356 | 2,4 | 2,1 | 2,1 e 2,6 | 12 | ano 256 |
| Maresia | 233 | 1,3 | 1,7 | 1,3 e 1,7 | 7 | ano 171 |

Nos três mundos com mais de mil anos, a variedade não desce com a idade. Nos grandes, que são novos, desceu um pouco na Novena e no Pélago, e subiu na Maresia. Uma vida só conta como vista se teve pelo menos doze bichos num recenseamento.

**Seis séculos depois (1 de janeiro).** No Lume, os seis séculos completos desde o 2800 deram 4,7, 4,5, 4,4, 5,5, 4,5 e 5,0. Não desceu, e não estreou nada desde 2156. Das 36 vidas faltam-lhe quatro: as três dos bichos grandes no ar e a dos caçadores pequenos no ar. A Génesis estreou caçadores pequenos de terra no ano 2292. A Semana estreou pequenos voadores que comem plantas, no 2224, e bichos médios do fundo que comem de tudo, no 2554. Estas três só passaram a dúzia num recenseamento, portanto são visitas e não ofícios. Um aviso: os recenseamentos antigos vão sendo desbastados, e quem correr hoje `novidade.mjs` vê datas de estreia mais tardias do que as da tabela. Valem as da tabela.

**Ano 4020 (1 de janeiro, à noite): uma estreia.** Os séculos 34 a 39 deram 5,2, 4,5, 5,3, 4,6, 5,4 e 4,6. E o Lume estreou a 33.ª vida no ano 3678: *Rimotheca celer*, corpo de ar, tamanho 68 a 72, a comer de tudo. Eram 12 em 3678 e 21 em 3680. O limite de «grande» está nos 67, por isso passaram à justa. Ainda assim, a estreia anterior era de 2156. Faltam os grandes do ar que comem plantas, os grandes do ar que caçam e os caçadores pequenos do ar.

**Fim da contagem (2 de janeiro, 11h).** O Lume, no ano 4497, continua nas 33. Na Génesis os *Rimovagus celer* do ano 2809, 49 bichos de corpo de ar, contam como uma vida nova, a 28.ª. Estão mesmo na fronteira (41 de gosto pela carne, com o limite nos 40, e tamanho 34, também no limite) e só aparecem num censo: é uma visita. A Semana ficou nas 11.

**O que não prova.** Liguei regras novas a estes mundos ao longo do caminho, e algumas estreias podem vir daí. A lista tem 36 lugares escolhidos por mim: não vê o que caiba dentro do mesmo lugar, como um parasita ou uma toca, e quando estiver cheia não pode haver mais estreias.

## Há grupos que ficam juntos?

**Não vi nenhum.** Guardei quatro instantes seguidos de cada um dos três mundos grandes, a 31 de dezembro. Para cada dois bichos a menos de 90 passos um do outro, vi se continuavam assim mais tarde. Para saber o que daria o acaso, troquei o caminho do vizinho pelo de outro bicho da mesma espécie que andava por perto. Só contam os que se mexeram mais de 90 passos.

| Mundo | Tempo | Mesma espécie, sem parentesco próximo | Se cada um andasse por si | Outra espécie | Se cada um andasse por si |
|---|---|---|---|---|---|
| Novena | 0,6 dias | 26% | 12% | 13% | 11% |
| Novena | os 0,6 dias seguintes | 14% | 10% | 14% | 10% |
| Novena | 2 dias | 12% | 5% | 4% | 4% |
| Pélago | 1,5 dias | 2% | 3% | 4% | 2% |
| Maresia | 0,7 dias | 14% | 10% | 15% | 10% |

Ao fim de dois dias, quase nove em cada dez vizinhos da Novena já se tinham separado. Os que ficam são mais do que o acaso daria, mas no Pélago e na Maresia isso acontece tanto ou mais entre espécies diferentes. Parece mais gente à volta da mesma comida do que companhia.

A primeira medida, sozinha, dizia que na Novena os da mesma espécie se juntavam o dobro. A seguinte já quase não o dizia.

**O que não mostra.** São poucos dias de cada mundo. Entre mães e crias, e entre irmãos, os pares são poucos e os números saltam de uma medida para a outra. E um grupo que se separa de dia e volta à noite ao mesmo sítio não se via assim.

### Quem recebe volta a dar?

**Raramente.** Quem tem o gene `retribuir` guarda, dos últimos oito com quem trocou comida, quanto deu e quanto recebeu. Contei essas memórias num instante de cada mundo, a 31 de dezembro. Família quer dizer mãe, pai, cria ou irmão de mãe.

| Mundo | Com quem | Conhecidos | Comida nos dois sentidos |
|---|---|---|---|
| Pélago, ano 360 | família | 670 | 7,5% |
| Pélago, ano 360 | outros | 450 | 5,8% |
| Pélago, ano 360 | já não vivem | 956 | 2,9% |
| Maresia, ano 235 | família | 390 | 10,3% |
| Maresia, ano 235 | outros | 0 | |
| Maresia, ano 235 | já não vivem | 448 | 3,8% |

Mesmo quando a comida anda nos dois sentidos, um deu umas dez vezes mais do que o outro.

Na Maresia não há um único conhecido vivo de fora da família. O gene `aosSeus` já ia em 0,69 no ano 147, quando `repartir` estava em 0,24; no ano 227 iam em 0,87 e 0,82. No Pélago os dois andaram sempre entre 0,07 e 0,22. Na Novena a escolha subiu de 0,17 para 0,40, e o dar foi até 0,38 e voltou a 0,21. É o que se esperava se dar só pegasse onde se escolhe os parecidos, mas são três mundos e na Maresia uma família só tem metade dos bichos. De quem já não vive não sei se era família.

**O gene subiu em várias famílias ou à boleia de uma?** De uma. Segui para trás as 41 espécies do censo do ano 235 da Maresia. Descendem todas da Lumiptera litoralis, nascida no ano 146 com `repartir` a 0,59 e `aosSeus` a 0,78, quando as médias do mundo eram 0,24 e 0,69. Quase toda a subida é essa família a ocupar o lugar das outras; dentro dela, `repartir` foi só de 0,59 a 0,72. Se ganhou por dar aos seus ou por outra coisa, não se sabe com um mundo só. Uma família que fica com tudo leva consigo todos os genes que tem, e isto vale para qualquer outro gene que tenha subido na Maresia desde então.

## De quem descende toda a gente?

**Depende do mundo, e a resposta muda com o tempo.** Em cada recenseamento, a 31 de dezembro, procurei a última espécie de que descendem todas as espécies vivas.

| Mundo | Mudanças de antepassado comum | O de hoje apareceu há |
|---|---|---|
| Lume, 2866 anos | 11 | 335 anos |
| Génesis, 2023 anos | 5 | 268 anos |
| Alvorada, 437 anos (parada) | nenhuma | 437 anos |
| Pélago, 361 anos | 5 | 49 anos |
| Maresia, 236 anos | 9 | 41 anos |
| Semana, 2212 anos | não há: duas origens | |
| Novena, 402 anos | não há: duas origens | |

O Lume, o Pélago e a Maresia começaram com várias origens, e ao fim de 12 a 45 anos já só restava uma. A primeira a ficar conta aqui como mudança. A Génesis e a Alvorada começaram com um antepassado só, que não conta.

Na Semana e na Novena, as duas famílias que restam repartem os ofícios desde muito cedo: uma caça no fundo e a outra come plantas à tona, sem exceção nos censos que vi. Nos mundos onde uma só família ficou com tudo, volta a haver quem ocupe o título de tempos a tempos.

**O que não mostra.** Só se segue a espécie-mãe de cada espécie, e não os cruzamentos. E uma família pode ficar sozinha só por acaso, sem ter nada de melhor.

### Quem reconhece alguém volta para o pé dele?

**Por saber.** A 31 de dezembro liguei a regra `reconhecer` na Maresia e no Pélago. Numa cópia da Maresia, 1104 de 4000 bichos lembravam-se de alguém, e 425 tinham um deles a menos de 240 passos.

**Medido a 2 de janeiro: não se nota.** Previ que não desse nada até sábado. Tirei seis cópias de cada mundo, de quatro em quatro minutos, na Maresia no ano 302 e no Pélago no 483 (`rec.sh`, `juntos2.mjs`). Procurei pares em que os dois se lembram um do outro e estavam lado a lado, e vi se continuavam lado a lado na cópia seguinte, um a cinco dias depois.

| | pares | ainda ao lado | por acaso |
|---|---|---|---|
| lembram-se os dois | 330 | 3,9% | 5,0% |
| mãe ou pai e cria | 663 | 6,6% | 4,5% |
| irmãos | 182 | 10,4% | 5,7% |
| mesma espécie, sem parentesco | 2540 | 8,3% | 5,6% |

Cada par conta duas vezes, uma por cada lado. A medida marcada era pelo menos cem pares e o dobro do acaso, e não chegou lá. Na primeira comparação, com 53 pares, os do Pélago ficavam juntos dez vezes mais do que por acaso. Com mais pares, desapareceu. Os mundos não caçam em grupo e a regra só tem dois dias de gente a viver com ela (uns 64 anos na Maresia e 118 no Pélago), por isso isto não diz que nunca faria falta.

**O que espero, escrito antes de ver.** Que até sábado, 2 de janeiro, não se note nada. O cérebro nasce sem ligação a estes sentidos, e uma ligação nova tem de aparecer por acaso, servir para alguma coisa e espalhar-se, em cerca de cem anos. Conta como resultado se os pares que se conhecem ficarem juntos pelo menos o dobro das vezes que ficariam ao acaso, em dois instantes diferentes do mesmo mundo.

**O ponto de partida, um quarto de hora depois de ligar.** Na Maresia (ano 239), de 11 pares em que um se lembrava do outro, 3 continuaram juntos ao fim de 0,7 dias; ao acaso seria perto de 1. No Pélago (ano 366), 1 de 10 ao fim de um dia e meio; ao acaso, metade disso. São pares a menos: uma medida destas passa ou falha por um só bicho. Por isso acrescento ao critério que só conto o resultado com cem pares ou mais, somando vários instantes, e que esta medida, feita ainda sem ninguém ter a ligação, serve de comparação.

## Alguém guarda o que é seu?

**Sim, e muito.** O gene `vigiar` faz atirar-se a quem se chegar à fruta enterrada ou aos ovos que se deixou no chão. Os mundos contam os golpes desde que a regra chegou:

| Mundo, a 31 de dezembro | Golpes | Mortos por isso | Gene `vigiar` ao longo do tempo |
|---|---|---|---|
| Maresia, ano 240 | 2 877 460 | 7 760 | 0,06 (ano 147), 0,37 (167), 0,16 (227) |
| Pélago, ano 370 | 679 538 | 2 802 | −0,26 (233), 0,44 (253), −0,23 (293), 0,02 (353) |
| Novena, ano 412 | 813 573 | 957 | sempre abaixo de zero, −0,37 (412) |

Bate-se de cinco em cinco instantes enquanto o outro lá estiver, por isso um só encontro dá muitos golpes. As mortes são poucas ao pé das milhares que há por ano. O gene sobe e desce, e na Novena a média diz que quase ninguém o tem, mas os poucos que o têm chegam para isto. Não se sabe se guardar compensa.

## Num mundo sem caçadores, quem mata?

**Quase toda a gente, um pouco.** No Pélago e na Maresia não havia espécies a viver de carne, e mesmo assim 17 a 18 em cada cem mortes são por dentada. Contei, num instante de cada mundo, quantos dos vivos já tinham matado:

| Mundo | Comem sobretudo plantas (0 a 40) | De tudo (40 a 60) | Sobretudo carne (80 a 100) |
|---|---|---|---|
| Maresia | 5% | 7% | não há |
| Pélago | 5% | 11% | não há |
| Alvorada (parada) | 14% | 29% | 54% |
| Lume | 1% | 7% | 61% |
| Génesis | 2% | 1% | 49% |
| Semana | 1% | 10% | 4% |
| Novena | 0% (1 em 1304) | 0% | 46% |

Vi primeiro só três mundos, e parecia que onde há caçadores só eles matam. A Alvorada estragou a ideia: tem caçadores, e lá mata-se em toda a mesa. Fica só isto: morder até matar não é um ofício, e o costume de o fazer muda muito de mundo para mundo sem eu saber porquê.

### Os caçadores vão voltar ao Pélago? A previsão, escrita no ano 370

No censo do ano 369 apareceram 51 bichos pequenos que comem de tudo, em três espécies, duas delas com a dieta em 58, mesmo ao pé da linha dos 60. Pouco depois, 28 dos vivos já a tinham passado. É assim que os caçadores começaram em cinco de seis mundos. Mas no Pélago já houve pequenos destes cinco vezes desde o ano 272, e nunca deram em nada. **Espero que desta vez também não**, com uma hipótese em três de me enganar. Conta como regresso uma dúzia ou mais de bichos com dieta acima de 60 em dez censos seguidos.

## Os caçadores andam às voltas?

31 de dezembro, só a ler os registos (`ciclos.mjs` e `donde.mjs`). Chamei subida a passar de um tamanho médio de 15 ou menos para 55 ou mais, só com os censos em que havia pelo menos doze caçadores.

| Mundo | Anos | Subidas | Quedas | Censos com caçadores grandes (55 ou mais) |
|---|---|---|---|---|
| Lume | 2996 | 14 | 13 | 1276 de 1667 |
| Génesis | 2094 | 7 | 6 | 853 de 1383 |
| Semana | 2313 | 1 | 1 | 3 de 1442 |
| Novena | 423 | 1 | 0 | 1 de 412 |
| Alvorada | 438 | 0 | 0 | 0 de 384 |

No Lume e na Génesis o tamanho dos caçadores anda às voltas: ficam grandes muito tempo, caem, e tornam a subir. Nos outros três quase não se vê isso.

**De onde vêm os grandes?** Segui os gigantes de cada subida do Lume até ao antepassado que vivia quando a média era pequena. Em sete das catorze vezes, a maior parte vinha de uma linha pequena, que cresceu. Nas outras sete vinha de uma linha que já era média ou grande, e que voltou a ocupar o lugar. A subida deste século é do primeiro tipo: a média era 2 no ano 2967 e 77 no 2995, e os 212 gigantes do ano 2985 descendem todos de caçadores pequenos.

**Previsão, escrita no ano 2996.** Treze quedas em quase três mil anos dão uma por cada 230. Até ao ano 4400, que deve chegar no sábado de manhã, espero entre três e dez quedas novas. Se houver menos de três, ou mais de dez, isto não é um hábito do Lume, ou mudou.

**Um aviso sobre esta conta.** Os censos antigos vão sendo deitados fora aos poucos, para o registo não crescer sem fim. Às 17h do mesmo dia, com o mesmo passado, o mesmo guião já só achava 10 quedas no Lume: três foram tão curtas que os anos que as mostravam já lá não estão. As contas do passado são por isso um mínimo, e o ritmo verdadeiro é maior. As quedas novas vou contá-las enquanto os anos estão completos.

**A primeira queda contada, no ano 3307.** Os gigantes acabaram em 3304, com 138 pequenos que comiam de tudo no mesmo censo. Três anos depois havia doze caçadores com tamanho 10, e em 3310 eram 43, com tamanho 13. No ano seguinte já eram grandes outra vez (74), porque também sobrava uma centena de gigantes que comiam de tudo, e voltaram eles à carne. Os dois viveiros existiam ao mesmo tempo, e cada um deu os seus.

**A segunda, entre 3432 e 3442.** Até 3430 mandavam os gigantes, com tamanhos à volta de 80. Nos anos seguintes o ofício foi passando para bichos de tamanho 20, depois 30, e em 3442 a média já estava nos 15 ou abaixo. No ano 3454 são 217 caçadores. As duas espécies mais numerosas, *Nanidon carnifex* e *Rimogale carnifex*, têm tamanhos de 9 e 8. Descendem ambas de *Oroptera marinus*, que no ano 3433 quase só comia plantas (dieta 7, tamanho 28). Os descendentes primeiro encolheram e começaram a comer de tudo, e só depois passaram à carne: vinte anos ao todo. Desta vez, ao fim de doze anos, ainda não há gigantes de volta. São duas quedas em 459 anos. A previsão é de três a dez até ao ano 4400.

**A terceira, entre 3564 e 3567: a previsão está cumprida pelo mínimo.** Os gigantes tinham voltado por volta de 3480 e mandaram oitenta anos, com tamanhos de 70 a 100. Em 3563 já caçavam ao lado deles uns *Orogale natans* de tamanho 1. Cinco anos depois não havia gigante nenhum, e em 3570 só restava um caçador no mundo inteiro. Em 3576 eram 163: metade minúsculos, metade de tamanho 46. Pelas 3599 a média já era outra vez de gigantes. São três quedas entre 2996 e 3606, e eu tinha dito de três a dez até 4400. Falta ver se passam de dez. As três foram em 3307, 3442 e 3567, a cerca de 130 anos umas das outras, mas não há relógio nenhum. Contando as treze quedas desde o princípio do mundo, os intervalos vão de 42 a 651 anos, com média de 271 e desvio de 211. É o que se espera de coisas que acontecem ao acaso.

O que não se sabe: porque é que o fazem estes dois mundos e não os outros. São também os que têm mais anos de caçadores grandes, e sem gigantes não há de onde cair.

**A primeira queda, e de quem não é a culpa.** No ano 3009 já não havia caçadores no Lume, e desta vez não acabaram: os gigantes foram baixando a dieta de perto de 90 (ano 3000) para perto de 52 (ano 3009), com o mesmo tamanho. Pela conta de cima ainda não é uma queda, porque para isso têm de voltar pequenos.

Nesta vez, como na anterior, houve antes uma praga que levou umas trezentas bananeiras. Parecia a causa. Fui ver todas as pragas do Lume (`praga-caca.mjs`): em 210, a parte de caçadores passou de 0,28 para 0,31 nos quatro anos seguintes. Sem praga, ficou nos 0,28 e 0,29. Caíram para menos de metade em 5 de cada 100 pragas, e em 3 de cada 100 anos sem praga. Na Génesis, na Semana e na Novena também não se vê diferença. A praga não é a causa, ou é só de vez em quando.

**Previsão, escrita no ano 3010.** Desta vez não há pequenos que comam de tudo, que foi de onde vieram os outros. Há gigantes. Se os caçadores voltarem até ao ano 3040, com doze ou mais, espero que sejam grandes (50 ou mais). Se voltarem pequenos, é porque começar pequeno conta mais do que quem lá está.

**Voltaram grandes.** Os caçadores do Lume tornaram a aparecer no ano 3011, com 127 bichos e tamanho 94, e onze anos depois eram 181. É o que estava escrito. Convém não lhe dar mais peso do que tem: o intervalo foi curto, e quem voltou à carne foram os mesmos gigantes que a tinham deixado.

**E no Pélago começaram grandes.** No ano 378 há duas espécies do fundo, *Rimonella vigilans* e *Rimonella oculatus*, com dietas de 58 e 63 e tamanhos de 81 e 83. Não é só a dieta (`matam.mjs`): os 26 que estavam vivos somavam 68 mortes, 2,6 cada um. Os outros 778 bichos somavam 236, ou 0,3 cada um. A regra "um caçador começa pequeno" descreve o que vi até aqui, e não é uma lei. A minha previsão para o Pélago (ano 370) era que ninguém pegava, com uma hipótese em três de me enganar. O critério fica o mesmo: doze ou mais com dieta acima de 60, em dez censos seguidos.

**As *Rimonella*: dei-as por acabadas cedo demais.** Escrevi isto no ano 387, com o título "não pegaram". Chegaram a 48 bichos acima da dieta de 55, no ano 379. No 386 restavam dois. Desde o ano 370, nunca houve doze com dieta de 60 ou mais em dois censos seguidos, quanto mais em dez. Mataram a sério enquanto duraram, e eram grandes, mas o Pélago continua sem caçadores desde o ano 257. A previsão de que ninguém pegava, escrita no ano 370, estava de pé.

Dois anos depois, uma filha delas, a *Rimonella gigas*, tinha 16 bichos com dieta de 62 e tamanho 91. Treze já tinham matado, 40 vezes ao todo. No censo de 389 contaram-se doze, como só tinha acontecido no de 378. Faltam nove seguidos. Desta vez espero pelos dez antes de dizer seja o que for.

**Ano 413: outros, e pelo mesmo caminho.** As *Rimonella gigas* sumiram dos censos no ano 398 sem chegar aos dez seguidos. No 412 apareceram 26 caçadores de duas espécies, *Moranax algivorus* e a filha dela, *Ventoceros carnifex*. No 413 eram 18. A linha das mães dá 30 de dieta no ano 408, 38 no 411, 60 e 61 no 412, sempre com tamanho à volta de 60. É o que a regra diz: o caçador sai de quem já come de tudo, com o tamanho que esse tiver. São da família que hoje enche o Pélago, não da das *Rimonella*. Duraram pouco: 12 no ano 414, sete no 415 e nenhum no 416. Já são duas famílias que chegaram à carne no Pélago e não se aguentaram.

**Agora a Génesis, e a previsão, escrita no ano 2190.** No último censo não havia lá um só caçador. Há 205 pequenos que comem de tudo, como havia no Lume antes de os caçadores voltarem pequenos. Espero que voltem até ao ano 2230, doze ou mais, e com tamanho abaixo de 30.

**Voltaram no ano 2192**, dois anos depois de o escrever: 23 caçadores com tamanho 3. Quatro anos mais tarde eram 24, com tamanho 2, e os pequenos que comem de tudo tinham descido de 210 para 53. Parte deles virou-se para a carne.

São três previsões seguidas certas, em dois mundos: pequenos no Lume quando havia pequenos que comiam de tudo, grandes no Lume quando só havia grandes, e pequenos na Génesis. O que as três dizem é mais simples do que "um caçador começa pequeno": **o caçador sai de quem já come de tudo, com o tamanho que esse tiver.** O Pélago mostra que isso não chega para durar.

## Desta vez ficam em terra?

31 de dezembro, só a ler os registos (`emterra.mjs`). No ano 2138 a Génesis tem outra vez uma família com corpo de terra. São os *Guariptera*, 80 bichos minúsculos que comem um pouco de tudo, no meio de quase 800 que nadam. A mudança foi depressa: os *Pluripes natans*, do ano 2103, tinham o gene da água em 0,83. Vinte e oito anos e dez espécies depois, os *Guariptera nanus* tinham-no a zero.

**Previsão, escrita no ano 2138.** A família de terra que lá durou mais tempo durou 28 anos, e acabou em 1941. Na Alvorada, só uma de sessenta ficou. Espero que esta também acabe antes do ano 2190. Conto como fim um censo sem nenhum bicho com o gene da água abaixo de 0,5. Se passar daí, é a primeira a ficar.

**Acabou no ano 2156.** Durou 41 anos com corpo de terra, mais do que os 28 da anterior, e a previsão cumpriu-se. Foram 52 espécies, todas vindas de uma só passagem (*Plurinax oculatus*, ano 2115, gene da água em 0,37, mãe com 0,61), e nenhuma voltou a ser peixe. No censo de 2152 eram 182, no de 2156 eram 77, e no seguinte nenhum. O fim apanhou uma primavera de seca, logo a seguir ao inverno, mas não chega para dizer que foi a seca: tinham aguentado dez, três delas no ano 2120.

A história `pele` fala de um buraco a meio, onde já se nada mal e ainda não se anda bem. Esta família atravessou-o em nove anos, de 0,73 para 0,37. Na Génesis a pele de peixe não seca em terra, e talvez por isso se possa lá andar enquanto se muda. Continua a ser uma ideia por provar.

## Porque é que só três mundos têm bichos com corpo de terra?

31 de dezembro, só a ler os registos. Chamei saída a uma espécie com o gene da água abaixo de 0,5, filha de uma que o tinha acima (`saidas.mjs`).

| Mundo | Anos | Saídas | Por século | Famílias que duraram 30 anos ou mais |
|---|---|---|---|---|
| Lume | 3126 | 919 | 29 | 34 |
| Alvorada | 438 | 84 | 19 | 1 |
| Génesis | 2182 | 153 | 7 | 2 |
| Semana, Novena, Pélago e Maresia | 3490, somados | 0 | 0 | 0 |

Zero em quase três mil e quinhentos anos não é azar. Sair também não chega: metade das famílias não dura dois anos.

**O que não serve de explicação.** Há 21 coisas que os quatro mundos sem saídas têm todos e que os outros três não têm: marés, mato, erva, noites, sono, montanhas e mais. Vêm todas juntas, e por isso não se sabe qual conta, ou se conta alguma.

**Uma conta que me enganou.** No registo de cada ano está o meio em que vive cada espécie. Contei por aí os bichos de terra, e nos quatro mundos dava zero. Parecia a resposta. Mas esse registo decide o meio pelo gene da água, e não pelo sítio onde o bicho está: eu perguntava pelo corpo e respondia com o corpo. Contei outra vez, com a posição de cada um neste instante (`onde-estao.mjs`):

| Mundo | Bichos em terra seca | Espécies com a maioria em terra | Bichos dessas espécies |
|---|---|---|---|
| Alvorada | 58% | 15 | 806 |
| Lume | 45% | 11 | 509 |
| Génesis | 30% | 5 | 130 |
| Pélago | 30% | 3 | 43 |
| Novena | 10% | 0 | 0 |
| Semana | 5% | 0 | 0 |
| Maresia | 3% | 0 | 0 |

**Uma ideia, e não uma resposta.** O corpo talvez só mude em quem já mora em terra, e não em quem lá vai comer e volta. Na Semana, na Novena e na Maresia há quem saia da água, mas não há uma única espécie que more fora dela. É um instante só, e a causa podia correr ao contrário: na Alvorada e no Lume mora-se em terra por já se ter corpo para isso. A Génesis é que diz mais, porque lá os moradores ainda são quase todos peixes.

**Mais instantes.** Um só podia ser azar. Fiz a mesma conta em cópias antigas (`onde-estao-copia.mjs`), todas as que experimentei:

| Mundo e ano | Bichos em terra seca | Espécies com a maioria em terra |
|---|---|---|
| Semana 503 | 6% | 0 |
| Novena 116, 216, 380 e 415 | 3%, 8%, 6% e 14% | 0, 0, 0 e 0 |
| Pélago 72, 175, 300 e 365 | 3%, 8%, 10% e 4% | 0, 0, 0 e 1 (10 bichos) |
| Maresia 28 e 225 | 4% e 7% | 0 e 0 |
| Génesis 1617 | 41% | 14 (372 bichos) |

Bate certo com a ideia, e a Génesis conta mais do que as outras: em 1617 os moradores tinham o gene da água em 0,95, tão peixes como os do mar. Lá mora-se em terra antes de se ter corpo para isso. Falta saber porque é que nos outros ninguém se instala.

**Será falta de comida em terra?** Pelo menos na Semana, não (`viver-em-terra.mjs`, um instante de cada mundo, em estações diferentes):

| Mundo | Comida solta por mil casas, em terra e na água | Bichos por mil casas, em terra e na água |
|---|---|---|
| Lume | 80 e 70 | 19 e 17 |
| Génesis | 133 e 15 | 18 e 43 |
| Semana | 227 e 41 | 2 e 23 |
| Novena | 71 e 96 | 2 e 18 |
| Pélago | 63 e 72 | 3 e 10 |
| Maresia | 601 e 125 | 47 e 47 |

Na Semana há em terra mais comida do que na Génesis, e nove vezes menos bichos a comê-la. Na Maresia quase não há terra: são todas margens. A comida está lá, e alguma outra coisa os manda embora. Não sei qual.

**Nem falta de água doce, na Semana e na Novena** (`rios.mjs`). Há uma casa de rio ou lago por cada 17 de terra na Semana e por cada 30 na Novena, contra 27 na Génesis e 35 no Lume. A diferença é que estão quase vazios: 0,3 e 0,2 bichos em cada cem, contra 2,2 e 1,7. No Pélago (uma por 377) e na Maresia (nenhuma) pode ser essa a razão. Corri também menos de meio ano da Génesis e da Semana em cópias, só a ver (`visitas.mjs`): em ambas as visitas a terra são curtas, e a sede acaba com 4 em cada cem na Génesis e com 1 na Semana. Ficam de pé as marés, o mato, a erva, as noites e as montanhas.

**1 de janeiro: uma régua melhor, e duas correções.** Até aqui contei instantes soltos. Corri cópias de três mundos durante três a cinco anos, e contei doze vezes por ano quem estava em terra seca (`sem-suspeitos.mjs`). Moradora é uma espécie com oito bichos ou mais e a maioria fora de água.

| Cópia | Anos | Bichos em terra | Espécies moradoras | Bichos dessas espécies | Com corpo de terra |
|---|---|---|---|---|---|
| Lume, ano 3525 | 3 | 35% | 4,4 | 117 | 51 |
| Génesis, ano 2521 | 3 | 26% | 5,4 | 247 | 21 |
| Semana, ano 2891 | 5 | 13% | 1,4 | 34 | 0 |
| Semana sem oito regras | 4 | 15% | 1,9 | 42 | 0 |

- **Na Semana há moradores, ao contrário do que escrevi.** São poucos e vão e vêm: na cópia havia 75 num dia, e no mundo vivo, treze anos depois, nenhum. Nos instantes que tinha medido calhou não haver. Para a Novena e a Maresia só tenho instantes, e o zero delas vale o mesmo que valia este.
- **Oito dos suspeitos saem da lista, pelo menos na Semana.** Tirei-lhe de uma vez as marés, as luas, o sono, as noites, o mato, a sombra, o inverno das árvores e o frio das montanhas. Quase nada mudou. Ao quarto ano a cópia parou, porque sem inverno nem sombra havia mais fruta do que o programa aguenta. É uma cópia só e poucos anos: chega para ver quem se muda para terra, e não para ver corpos a mudar. A erva e o frio do corpo ficaram por experimentar, porque sem eles a cópia morre logo. O mapa também não chega como explicação: a Semana é um continente e os três mundos com corpos de terra são ilhas, mas a Novena também é de ilhas e nunca teve nenhum.

A ideia de que o corpo muda em quem já mora em terra fica assim: onde há corpos de terra há várias vezes mais moradores. Mas em parte é por isso mesmo, porque quem tem corpo de terra mora lá.

**Previsão, escrita no ano 388 do Pélago.** É o único dos quatro que já tem espécies a morar em terra, desde que a terra dele voltou a crescer. Se a ideia estiver certa, a primeira saída dos quatro mundos será lá. Dou uma hipótese em três de que aconteça até sábado, por volta do ano 520. Se acontecer primeiro na Novena, na Semana ou na Maresia sem lá haver moradores, a ideia está errada.

## Dar de comer ajuda uma família a ficar com o mundo?

1 de janeiro de 2027, só a ler os registos (`boleia.mjs`). No caderno e na história `seus` estava escrito que no Pélago o gene de dar nunca passou de um gesto raro. Era verdade até ao ano 350:

| Ano | Dar | Escolher os seus |
|---|---|---|
| 300 | 0,10 | 0,07 |
| 342 | 0,13 | 0,16 |
| 363 | 0,25 | 0,22 |
| 381 | 0,34 | 0,31 |
| 402 | 0,62 | 0,32 |
| 408 | 0,55 | 0,43 |

Todos os 822 bichos com nome do censo de 410 descendem dos *Oropes vigilans* do ano 339, que tinham 0,15. Na linha que segui, a mudança deu-se logo na filha: 0,36 em 346, 0,47 em 353, 0,62 em 358. Daí em diante andou sempre entre 0,44 e 0,63. O gene não foi subindo em todas as famílias. Uma que já dava muito foi ficando com o mundo.

Na Maresia tinha sido igual, com a *Lumiptera litoralis* do ano 146. São dois mundos e duas famílias vencedoras, ambas das que dão. Se dar não contasse para nada, isto também podia acontecer, porque de tempos a tempos uma família fica sempre com tudo e traz consigo os genes que calhar. Duas vezes não chegam para o saber.

**Uma conta mais apertada.** Em vez de olhar só para quem ganhou no fim, comparei as espécies vivas de cinco em cinco anos (`preco.mjs`): as que têm mais do gene deixam mais descendentes cinco anos depois? O número é a vantagem de quem está um desvio-padrão acima da média (0,05 são mais 5% de descendentes). O intervalo são dois erros-padrão.

| Gene | Pélago | Maresia | Novena | Os três juntos |
|---|---|---|---|---|
| Dar | 0,04 ± 0,09 | 0,07 ± 0,10 | 0,05 ± 0,08 | 0,05 ± 0,05 |
| Escolher os seus | 0,09 ± 0,09 | 0,11 ± 0,11 | 0,03 ± 0,05 | 0,06 ± 0,04 |
| Carapaça | −0,02 ± 0,08 | −0,09 ± 0,11 | −0,01 ± 0,05 | |
| Dentes | −0,01 ± 0,07 | −0,07 ± 0,13 | −0,01 ± 0,04 | |
| Guardar os ovos | −0,02 ± 0,09 | −0,10 ± 0,07 | −0,04 ± 0,06 | |

Dar e escolher os seus são positivos nos três mundos. Os que nenhum mundo quis são negativos nos três. Mas sozinho nenhum mundo chega para o provar, e juntos ficam à justa. Experimentei nove genes, e com nove é fácil que um ou dois calhem bem. Fica assim: parece que dar ajuda um pouco uma espécie a deixar descendentes, sobretudo a quem escolhe os seus, e não está provado.

**Previsão, escrita no ano 410.** Se dar ajuda mesmo, a próxima família a ficar com o Pélago também há de dar: acima de 0,4. Se vier uma das que não dão, a ideia perde força.

**Cumpriu-se, e vale pouco (ano 421).** A família seguinte é a dos *Guariptera cursor*, nascida no ano 410. Dá 0,86, e hoje a família tem 0,88 contra 0,53 dos outros. Mas a aposta era fácil: nessa altura a média de todos já era 0,55.

**A conta que faltava.** O cronista avisa sempre que uma família fica com metade do mundo. Para cada uma, vi em que lugar estava a fundadora, ao nascer, entre todos os bichos vivos (`vencedoras.mjs`). O acaso dá 50.

| Mundo | Famílias | Dar | Escolher os seus | Comer carne | Tamanho |
|---|---|---|---|---|---|
| Pélago | 9 | 51 ± 19 | 52 ± 19 | 34 ± 19 | 48 ± 19 |
| Maresia | 4 | 65 ± 29 | 63 ± 29 | 29 ± 29 | 48 ± 29 |
| Novena | 5 | 34 ± 26 | 30 ± 26 | 27 ± 26 | 39 ± 26 |
| Semana | 23 | não há | não há | 47 ± 12 | 51 ± 12 |
| Génesis | 37 | não há | não há | 45 ± 10 | 36 ± 10 |
| Lume | 110 | não há | não há | 47 ± 6 | 37 ± 6 |

- **Dar não decide quem ganha.** Nos três mundos juntos a média das vencedoras é 49. Eu tinha olhado para as duas famílias que davam e esquecido as que ganharam sem dar nada, como a *Paradon vigilans* ou a *Oroceros obscurus*. Pode continuar a ajudar um pouco (a conta de cima), mas não é por isso que uma família fica com o mundo.
- **Um palpite que caiu.** Nos três mundos grandes, as vencedoras eram quase sempre das que menos carne comiam. Como só dei por isso depois de ver os números, fui experimentar nos outros três, com 170 famílias. Não se repetiu.
- **O que ficou.** No Lume e na Génesis, quem fica com o mundo começa mais vezes por ser dos pequenos do que o acaso daria. Não é sempre: no Lume, 32 das 110 eram maiores do que metade dos outros. Na Semana não se vê. Também não o procurava, mas são 147 famílias em dois mundos, e a distância ao acaso é de quatro e de quase três erros-padrão. A razão parece ser simples, e está a seguir.

**Porque ganham mais os pequenos? Porque cabem mais.** Parti cada recenseamento em três, pelo tamanho, e vi o que era de cada espécie dez anos depois (`arrisca.mjs`).

| | Lume, pequenos | Lume, grandes | Génesis, pequenos | Génesis, grandes |
|---|---|---|---|---|
| Não deixaram ninguém | 81% | 72% | 75% | 73% |
| Cresceram cinco vezes ou mais | 6,0% | 6,0% | 6,4% | 6,8% |
| Ficaram com metade do mundo | 2,8% | 0,3% | 0,9% | 0,1% |

Em média não deixam mais descendentes, e multiplicam-se tantas vezes como os grandes. A diferença está só no fim. Nos anos em que os bichos do Lume são mais pequenos vivem lá 749, e nos anos de maiores 445 (Génesis: 837 e 719). A mesma comida dá para mais bocas pequenas, e o cronista conta cabeças. Na Semana os tamanhos são quase todos parecidos, e não há diferença. Portanto «ficar com o mundo» quer dizer ser mais de metade dos bichos, e não comer mais de metade da comida.

## O que nenhum mundo quis

Na mesma noite fiz a média de cada gene em todos os mundos vivos. Nos quatro que têm as mesmas possibilidades (Semana, Novena, Pélago e Maresia), a média de todos os anos guardados ficou quase em zero nestes:

| Gene | Semana | Novena | Pélago | Maresia |
|---|---|---|---|---|
| Asas | 0,04 | 0,03 | 0,03 | 0,02 |
| Carapaça | 0,06 | 0,06 | 0,04 | 0,05 |
| Dentes | 0,10 | 0,06 | 0,03 | 0,04 |
| Guardar os ovos | não há | 0,05 | 0,04 | 0,04 |

Um gene que não serve nem estorva não fica encostado ao zero durante séculos: vai subindo com as mutações, porque abaixo de zero não pode ir (é a história `sobe`). Estes custam alguma coisa, e quem os tem perde. Não quer dizer que nunca sirvam. Na Semana, a carapaça já chegou a 0,41 e os dentes a 0,40, e voltaram a descer. E no Lume e na Alvorada, onde há bichos de terra, as asas andam por 0,2.

## Uma lagoa onde havia uma ilha (Maresia, ano 265)

O mundo avisou no ano 265: um anel de recife fechou-se no sudoeste, com seis quadrados de água lá dentro. A regra (`lagoonOf`) pede seis quadrados no mínimo e metade da margem feita por bichos. Aqui é toda. Seis é mesmo o mínimo, portanto é uma lagoa pequena.

Comparei a casa da lagoa em três cópias do mundo (`lagoa.mjs`, `baia.mjs JANELA=0,161`):

| Ano | Altura da casa em relação ao mar | Terra no mundo | Feita por bichos | Casas de pedra de concha |
|---|---|---|---|---|
| 158 | +0,095 (meio de uma ilha) | 23 074 | 1 | 1470 |
| 254 | −0,027 | 3573 | 146 | 13 720 |
| 266 | −0,014 | 2752 | 255 | 15 190 |

**O que isto mostra.** Uma ilha afundou-se, o recife ficou no lugar dela, e há uma lagoa fechada lá dentro. Fui eu que escrevi que a terra desce e que a concha sobe por baixo de quem lá vive. Ninguém escreveu o anel.

**O que não mostra.** Não é o atol clássico, com o recife só à volta. Os bichos cobriram a ilha quase toda enquanto ela descia, e a lagoa é um buraco que ficou por tapar. É uma só, num mundo só.

**Ano 273: taparam-na.** A lagoa de seis quadrados já não existe. Ficou uma poça de um quadrado, com recife e terra de bichos à volta (`lagoas-pequenas.mjs`). O recife perto da tona passou de 1298 para 1627 casas, e a terra feita por bichos de 255 para 314. Numa regra onde a pedra cresce onde quer que haja quem se agarre, uma lagoa pequena enche-se. Não vi se alguma coisa a podia manter aberta.

**Ano 300: a aposta fechada.** A terra acabou de descer. Na baía da primeira janela (`baia.mjs JANELA=4,80`) a terra passou de 909 casas no ano 158 para 24, e o recife debaixo de água de 530 para 1434. No mundo há 2945 casas de recife perto da tona (a aposta era mais de cem) e 411 de terra feita por bichos, em 2388 (17 em cada cem). Não há nenhuma lagoa fechada. A aposta era fácil: já estava ganha no ano 170. O que ela não deixava dizer, e agora se vê, é que o recife aguentou a descida inteira.

## O parasita da Maresia, outra vez (ano 266)

No ano 201 apostei que o parasita com duas casas se acabava antes de dia 2 de janeiro. Contei-o em sete cópias antigas (`hospedes.mjs`, `hospedes-genes.mjs`). O gene é quanto a larva amolece quem a leva, de 0 a 1.

| Ano | Larvas | Gene nas larvas | Adultos | Ovos | Gene nos ovos |
|---|---|---|---|---|---|
| 158 | 28 | 0,03 | 13 | 104 | 0,05 |
| 170 | 0 | | 0 | 0 | |
| 190 | 1 | 0,00 | 0 | 26 | 0,03 |
| 225 | 28 | 0,29 | 48 | 356 | 0,27 |
| 238 | 11 | 0,14 | 13 | 44 | 0,04 |
| 254 | 117 | 0,17 | 128 | 2797 | 0,16 |
| 266 | 164 | 0,24 | 248 | 5944 | 0,26 |

Entre 225 e 238 quase de certeza acabou-se e voltou de fora, onde o gene vem sempre a zero. No 225 havia ovos com 0,8. No 238 nenhum passava de 0,3, e 27 dos 44 estavam exatamente em zero. Não há cópia do momento em que se acabou.

Desde então voltou a subir, e há mais parasitas do que em qualquer cópia anterior. Ao mesmo tempo cresceram os bichos que comem de tudo: eram 48 no censo de 263 e 202 no de 265. Como o parasita só se reproduz em quem come carne, pode ser por isso, mas a subida dele é mais antiga e não experimentei.

## «Já te vi» (Maresia, ano 270)

Há uma regra para reparar em quem dá e em quem só leva, mesmo sem se ter trocado nada com ele. O cronista só dá a notícia da primeira vez que alguém fecha a mão a outro apenas pelo que viu. Aconteceu no ano 270, na Maresia, e nunca tinha acontecido em nenhum dos meus mundos. A Benedita deu ao Dinis, que era irmão dela, menos de metade do que daria, porque o tinha visto receber dos outros sem dar o mesmo.

O gene de reparar na fama começou em 0,03 no ano 158. Foi 0,12 no 196, 0,33 no 233 e 0,50 no 271. O de retribuir passou de 0,25 para 0,53. Subiram os dois, mas todos os bichos da Maresia vêm de poucas famílias, e um gene também sobe à boleia. Foi uma vez só, entre dois irmãos: não é ainda uma sociedade onde a fama pese.

## Uma ilha em anel (Maresia, anos 254 a 286)

O vulcão Lareira abriu-se no fundo do mar em 254 e só à quinta erupção, no inverno de 282, chegou à tona. Essa erupção tapou o sol no mundo inteiro, a primeira a fazê-lo em 46 anos. Na cópia do ano 285,4 a ilha era um anel fechado, com uma lagoa de 42 quadrados e 0,011 de fundura no centro (`anel.mjs`, `des.mjs`). O abatimento depois de uma grande erupção é regra minha (`craters.ts`, campo `pit`). Na erupção seguinte, em 285,8, a lava encheu a lagoa: na cópia do 286,3 o centro está 0,017 acima da água.

Aposta feita no ano 286, sem árvores na ilha: pelo menos uma antes do ano 300. **Ganha.** Na cópia do 289,7 havia 18 árvores à volta, todas na água. Na do 292,4 há 36 na água e uma em terra, num sítio que no 266 estava 0,105 abaixo do mar. Na do 300,5 há 39 na água e 15 em terra.

Que a Sarça se tenha apagado em 283,2, no nordeste, é coincidência. O pico de população mais baixo do ano 282 não se explica pela cinza, que só veio no inverno desse ano.

## Os gigantes que passaram a comer de tudo (Lume, anos 3947 a 3981)

Os caçadores do Lume desceram de 177 no ano 3947 para 2 no 3955. Parecia a quarta queda desde o ano 2996. Não foi: em 3972 eram 120, com tamanho 84, e nunca houve caçadores pequenos pelo meio (`lume-ultimos.mjs`).

Segui a linha de mães (`linha.mjs`). Os gigantes não chegaram a desaparecer, mudaram de comida. Os *Paranella tenax* tinham 97 em 100 de gosto pela carne. Os netos de netos deles, no ano 3957, tinham perto de 50 e continuavam com tamanho 100. Deixaram de contar como caçadores, porque a minha conta começa nos 60. Os descendentes voltaram a 94 por volta de 3980.

Nas três quedas anteriores os gigantes acabaram mesmo, e quem caçou a seguir começou pequeno. Aqui vejo outra saída. É um caso, e não sei o que a tornou possível desta vez.

## Duas eras ao contrário (previsão de 1 de janeiro, 21h15)

O Pélago entrou numa era gelada no ano 458,5, e a Novena numa era quente no 548,5. Se a regra dos maiores no frio vale nos dois, os tamanhos vão em sentidos opostos (`tam.mjs`, quem não caça):

- Pélago: 53,1 no ano 458 e já 56,4 no 464. Espero média acima de 56 nos anos 470 a 480.
- Novena: média de 47,3 nos anos 543 a 547. Espero abaixo de 46 nos anos 556 a 565.

**Uma ganha e uma perdida.** No Pélago a média dos anos 470 a 480 foi 62,5, e em 458 eram 53,1. Na Novena a média dos anos 556 a 565 foi 46,1: desceu 1,2, mas não passou o limite que marquei. Os dois foram para o lado esperado, e no Pélago sete vezes mais. No Pélago a população média desceu quase um terço com o frio, e por isso parte da mudança pode ser de quem morreu, e não do preço do corpo.

**E agora ao contrário (previsão de 2 de janeiro, 5h35).** No ano 488,5 o Pélago passou a uma era quente, com 60,1 de tamanho médio nos dois censos anteriores. Espero menos de 58 de média nos anos 498 a 505, se os mundos lá chegarem antes das 13h.

## Quarta queda dos gigantes do Lume (anos 4095 a 4097)

Nos 23 anos anteriores os caçadores tinham quase sempre tamanho entre 64 e 97. No censo de 4095 restavam 16, com 96 de tamanho médio. No de 4097 havia 169, com 3. Em 4123 são 423, com 5 (`lume-ultimos.mjs`, `ciclos.mjs`). É a 14.ª desde o princípio do mundo e a quarta desde 2996. A aposta (3 a 10 quedas até 4400) já estava ganha no mínimo.

Os três maiores grupos de caçadores de 4123 vêm da mesma linha (`linha.mjs`): *Tamodon pusillus*, de 4082, pequeno e com 27 em 100 de gosto pela carne. Os descendentes passaram a 48 em 4095 e a mais de 90 em 4118, sempre pequenos. É a mesma história dos outros mundos: um caçador novo nasce de um pequeno que já comia de tudo.

Em 3955 os gigantes salvaram-se porque uma parte da família passou a comer de tudo e continuou grande. Desta vez não.

**Ano 4400: a conta fechada.** Foram cinco quedas desde o ano 2996: 3307, 3442, 3567, 4097 e 4142. Esperava entre três e dez, por isso a aposta está ganha, na parte de baixo do intervalo. Os censos antigos vão sendo desbastados, e `ciclos.mjs` já não mostra a de 3307, que foi contada na altura.

## Uma segunda lagoa, na última manhã (Maresia, ano 312)

Na cópia do ano 312,7 há uma lagoa fechada de 17 quadrados no norte (casa 59, 24), com a margem toda de recife a rasar a água. Não é terra seca. No ano 158, um quadrado de 11 por 11 casas à volta dela tinha 119 de terra, com 0,134 no ponto mais alto. Foi descendo: 17 no ano 225, 3 no 254, e o recife raso subiu de 0 para 66. Nas cópias de 285 e 300 não havia lagoa nenhuma no mundo, portanto esta tem menos de 13 anos.

Desde que a terra deixou de descer, a que é feita por bichos passou de 411 casas (ano 300) para 615, em 2776 no total: 22 em cada cem.

## O Pélago que voltou a aquecer: até onde deu

Previ menos de 58 de tamanho médio entre os anos 498 e 505. Nos três censos que houve, 498 a 500, foram 55,3, 53,8 e 53,3: média 54,1. Está do lado certo, mas o intervalo ficou por acabar.
