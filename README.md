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
| `PRESSA` | `0` | `1` deixa a simulação ocupar um processador quase inteiro. Serve, com `VELOCIDADE=64`, para um mundo envelhecer depressa |
| `PARASITAS` | `0` | `1` liga os parasitas, uma experiência que mexe no equilíbrio (ver abaixo) |
| `CUIDADO` | `0` | `1` deixa aparecer o cuidado com as crias, outra experiência (ver abaixo) |
| `FLORA` | `0` | `1` dá ADN às bananeiras de qualquer ilha que se abra, outra experiência (ver abaixo) |

Também podes criar e trocar de ilha na página, no botão **Ilhas**. Um mundo novo feito na página tem sempre o essencial: um lado frio e outro quente, plantas que se adaptam, rios, sede e vento, sementes que viajam na barriga, o mesmo corpo pequeno para todos no princípio, corpos que se fazem do que se come, crias que nunca saem iguais, corpos grandes que pagam o seu peso e cansaço a correr. Sem isto não há vida que evolua, ou não há mundo que lhe resista. As experiências podem desligar uma de cada vez, porque é assim que se vê para que serve. As outras regras da tabela escolhem-se, e uma ilha fica com as suas para sempre:

| | O que muda |
|---|---|
| **O lugar** | Um oeste gelado e um leste quente |
| | Eras quentes e geladas, à vez |
| | Um norte chuvoso e um sul seco |
| | Um mar que sobe e desce |
| | Rios, lagos e sede |
| | Terra que muda, e leva os rios com ela |
| | Serras que nascem, e um mar que sobe e desce com os séculos |
| | Marés duas vezes por dia |
| | Um vulcão no mar, que faz uma ilha nova e vazia |
| | Cardumes no mar fundo, e bichos que mergulham |
| **As plantas** | Bananeiras que evoluem |
| | Bananeiras que também têm clima e época |
| | Fruta de duas cores, em que uma faz mal |
| | Enxames de insetos que polinizam, limpam e picam |
| | Erva que só sustenta quem é grande |
| | Folhas que se comem, pescoços e árvores altas |
| | Árvores que tapam o sol umas às outras, e noites que gelam a fruta |
| | Sementes que viajam na barriga de quem come a fruta |
| | Vento, que leva sementes e traz cheiros de longe |
| | Fruta perfumada, e um cheiro que diz de onde vem |
| | Raízes debaixo da terra, e tocas onde os pequenos se escondem |
| | Fruta que se enterra para depois, e que às vezes dá uma árvore |
| **Os corpos** | A vida começa no mar, com um só antepassado, e sair dele tem de ser inventado |
| | Esse antepassado nasce sem cérebro: come o que lhe toca e divide-se, mais nada |
| | O mundo complica-se aos poucos: a barriga, a temperatura e a qualidade da comida só chegam quando já há muita vida |
| | Primeiros bichos todos com o mesmo corpo, pequeno e simples |
| | Corpo feito do que se come: quem morre só deixa a carne que chegou a fazer |
| | Barriga por encher: a carne ocupa pouco lugar e alimenta muito, e a verdura ocupa muito e alimenta pouco |
| | Frio e calor que matam, noites frias, abrigos e pelo |
| | Crias que pedem matéria, e fruta que traz pouca: a carne, o peixe e os insetos trazem mais |
| | Nascer pequeno, e crescer com o que se come |
| | O que se perde não volta de jangada |
| | Bichos que se cansam a correr |
| | Crias que nunca saem iguais a quem as gerou |
| | Corpos grandes que pagam o seu peso |
| | Água que segura o peso dos grandes que nadam bem |
| | Asas, e fruta que fica na copa das árvores |
| | Quem voa pesca no mar, e o vento leva-o |
| | Carapaças, e dentes para as furar |
| | Três maneiras de morder, e três de resistir |
| | Olhos de noite, e luzes que se veem ao longe |
| | Cérebros que crescem |
| **Os outros** | Memória das cores de quem os mordeu |
| | Escolher com quem têm crias |
| | Notar quem caça, e quem ajuda come primeiro |
| | Um cheiro que cada um deixa na terra, e que os outros sentem |
| | Esconder-se com a cor do chão, e mostrar-se maior do que se é |
| | Carraças, e quem as tira aos outros |

A terra que muda não se junta com o mar que sobe e desce, e traz sempre os rios e a sede. O vulcão traz sempre a terra que muda. A pesca de quem voa traz sempre as asas, os cardumes e o vento. O perfume traz sempre o vento, as sementes na barriga e as bananeiras com clima e época. Só uma ilha vive de cada vez, e as outras ficam guardadas e paradas no tempo.

## O que se pode fazer

### Observar

- **Ver o tempo e os acontecimentos no mapa**: chuva, neve, chão gretado na seca e gelo no frio rigoroso; um salto onde alguém nasce, uma cruz onde alguém morre e um estalo onde há uma dentada. A 16× e a 64× só se mostra parte dos nascimentos e mortes, e nenhuma dentada.
- **Colorir o mapa** pela dieta, pelo jeito para nadar, pela energia, nas ilhas que os têm, pelo fôlego, pelas asas, pela carapaça, pelos dentes, pelo mergulho, pelas garras de escavar, por quem guarda comida, pela barriga, pela temperatura do corpo, por quem tem pelo, pela maneira de morder, pelo pescoço e, onde a fruta engana, por quem aprende, para ver num relance onde andam os caçadores ou quem tem fome.
- **Ver quem reage a quem**, nas ilhas em que há encontros: um balão por cima de quem se desvia de um bicho de outra espécie, ou se vira para ele, e um tracejado até ao outro. Mostram-se poucos de cada vez.
- **Ver quem escolhe quem**, nas ilhas em que se escolhe o par: um coração por cima de quem acabou de ter uma cria com outro, e um coração riscado por cima de quem recusou alguém.
- **Ver quem caça em companhia**, nas ilhas em que isso conta: um círculo tracejado à volta de uma presa em perigo que vários mordem, com uma marca por cada um.
- **Ver quem vê de noite**, nas ilhas em que há olhos de noite: têm a pupila grande e o olho cor de âmbar, e no escuro os olhos reluzem.
- **Ver quem vai ao fundo**, nas ilhas em que lá há comida: os cardumes são riscos de prata no mar, e quem está em baixo vê-se mais pequeno e mais escuro, e deixa bolhas quando sobe.
- **Ver os gigantes da água**, nas ilhas em que ela lhes segura o peso: deixam um rasto no mar, e um repuxo quando vêm à tona.
- **Ver quem come das árvores**, nas ilhas em que se comem as folhas: a copa fica rala, a árvore mais alta vê-se maior e com uma sombra mais comprida, e os pescoços veem-se. Clica numa árvore para saberes a altura e as folhas que tem.
- **Ver as árvores a disputar a luz**, nas ilhas em que isso conta: as altas veem-se maiores e com a sombra mais comprida, as de copa densa têm mais folhas, e as que não dão fruta não têm cachos. Clica numa para saberes quanta luz lhe chega e em que a gasta.
- **Ver as tocas**, nas ilhas em que os bichos escavam: são buracos escuros com terra à volta, e de quem está lá dentro só se veem os olhos e o focinho.
- **Ver a comida guardada**, nas ilhas em que se enterra fruta: de perto, cada fruto enterrado é um montinho de terra, e os do bicho que segues são mais claros.
- **Ver os territórios**, nas ilhas em que os bichos deixam cheiro: o botão Territórios pinta cada sítio da cor que mais lá se cheira, com uma linha clara onde duas se encontram.
- **Ver quem limpa quem**, nas ilhas em que há carraças: são pontos escuros nas costas de quem tem muitas, com um brilho onde alguém as está a comer. O mapa também se pinta por elas.
- **Ler as histórias**: uma página escolhida à mão, com o que mais me tocou em todos os mundos. A crónica conta tudo o que acontece, e aqui está só o que é bonito, com os nomes, os anos e os números verdadeiros. Cada história acaba a dizer o que não se sabe.
- **Ver nascer uma ilha**, nas que têm um vulcão: lava, uma coluna de fumo e clarão de noite durante uns dias, e depois um cone preto a que o verde vai chegando. A crónica conta uma vez quem lá pôs os pés primeiro e como veio, a primeira árvore, a primeira cria e a primeira espécie de lá.
- **Encontrar os notáveis**: o mais velho, o melhor caçador, o mais rápido, e todos os que batizaste.
- **Ver o filme**: a história da ilha desde o princípio, dia a dia, com uma barra para ir a qualquer momento. Onde a terra muda, o chão do filme é o de agora.
- **Comparar com o mapa antigo**: nas ilhas em que a terra muda, um botão mostra-a como era no dia em que a ilha nasceu.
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
- **Ler a Gazeta**: um jornal de uma página por década, com a história mais importante em manchete, a necrologia das espécies que acabaram e o tempo que fez. Imprime-se numa folha A4.
- **Folhear o atlas**: um mapa por ano, com a terra como estava, as árvores e onde vivia cada bicho. Pode voltar-se a qualquer ano, deixar passar as folhas, ou escolher uma espécie e ver por onde andou. Só começa a contar no dia em que a ilha o passou a ter, porque os mapas de antes não ficaram guardados. Ao fim de trezentos anos fica uma folha de cinco em cinco.
- **Ver o rio da vida**: a história inteira num só desenho, em que cada espécie é uma corrente e a largura diz quantos eram. Vê-se quem dominou, quando, e de quem descende. Conta a partir do dia em que a ilha o começou a medir.
- **Ver o mapa das vidas**: um ponto por bicho vivo, posto pelo que come, pelo tamanho e por onde vive: em terra, à tona, no mar fundo ou no ar. Vê-se que maneiras de viver estão cheias e quais ainda não têm ninguém. A ilha guarda o mapa uma vez por ano: uma barra leva aos anos que passaram, com um círculo por espécie, e um botão mostra os lugares a encher e a esvaziar. Conta a partir do primeiro ano que se guardou.
- **Visitar o museu**: as espécies extintas como fósseis em camadas de rocha, as mais antigas em baixo. Escolhe um para ver como era em vida, quanto durou e se deixou descendentes. As recordistas estão em âmbar.
- **Contar as invenções**: quantas vezes as asas, a vida de caçador ou o corpo gigante apareceram de novo na árvore da vida, cada uma por si, quem foi o primeiro e quais ainda têm herdeiros. Mostra também espécies vivas que chegaram à mesma maneira de viver por caminhos diferentes.
- **Ver a árvore da vida**: como todas as espécies vivas se juntam em antepassados comuns, e quantas ficaram pelo caminho. Os ramos que chegam a hoje são grossos e têm a cor do meio em que vivem; os que acabaram são riscos finos. Toca num ramo para veres quem foi, o que mudou em relação à mãe e a linha até ao princípio.
- **Ver de onde veio uma espécie**: os retratos de todas as antepassadas em linha direta, da mais antiga até ela.
- **Ver o que mudou numa espécie**: cada característica do fundador ao lado da média dos vivos.
- **Ver os números**: habitantes, os que comem carne, nadadores, espécies, modos de vida e bananeiras ao longo do tempo. Nas ilhas que os têm, também quantos neurónios tem cada bicho, que parte do que se come vem da erva ou do mar fundo, a altura das árvores e o pescoço dos bichos, quanto diferem os dois lados, o tamanho dos bichos e o clima das árvores a oeste e a leste, e em faixas claras os anos em que o mar teve a terra partida. Cada gráfico diz o que não se pode concluir dele.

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

### Outras perguntas

| Pergunta | Resposta |
|---|---|
| O brilho dos bichos quer dizer alguma coisa? | Ao fim de dez anos, não: é só luz |
| O que faz uma ilha partida ao meio? | Cria espécies. Em vinte anos os dois lados quase deixam de ter alguma em comum, em 12 ilhas de 12 |
| Depois de separados, joga-se melhor em casa? | Um pouco: 11 pontos de vantagem. Os dois lados não ficam diferentes só por acaso |
| Um lado frio e outro quente mudam os bichos? | Sim. No frio ficaram maiores do que no calor, em 10 ilhas de 10 |
| Se um corpo grande pagar o seu peso, ainda há gigantes? | Menos: 12% dos bichos, em vez de 31%. Mas em algumas ilhas continuam a ser muitos |
| Usam os dez neurónios que têm? | Só seis fazem falta de certeza. Os outros quatro, juntos, valem pouco ou nada |
| Usam a memória que têm? | Não sei. Sem ela ficam com 46% dos descendentes, em vez de metade, mas por pouco não chega ao critério |
| E se a fruta tiver lugar e hora? | Também não sei. Com pomares que dão à vez, esquecer não custou mais |
| Se a fruta atravessar a ilha todos os anos, aprendem a segui-la? | Um pouco: com uma bússola e a noção da estação, andam mais para onde ela vai. Se isso os ajuda a viver, não sei |
| E se se lembrarem de onde comeram pela última vez? | Voltam mais ao sítio. Se isso os ajuda a viver, não sei: ficou perto do critério duas vezes, sem lá chegar |
| Compensa ensinar aos filhos onde se comeu? | Não se viu. Com o mesmo ADN, as famílias que ensinam deixam tantos descendentes como as que não ensinam |
| Uma catástrofe abre espaço a algo novo? | Não o consegui mostrar. A ilha já se renova depressa sozinha, e recupera num ano de perder nove em cada dez |
| Um inverno longo derruba os gigantes? | Não: num mundo de quatro ilhas foram os grandes que sobraram, porque têm mais reservas. Se o mundo fica diferente depois disso, não sei |
| Os parasitas aumentam a variedade? | Não se viu, e falharam o limite do equilíbrio. Por isso estão desligados |
| Várias ilhas com poucas viagens dão mais variedade do que ilhas isoladas? | Não sei. Em quatro mundos de cinco ilhas, as diferenças não se distinguem do acaso |
| Porque é que as ilhas velhas param de inventar? | Travam a própria evolução. As crias mudam cada vez menos, e quando soltei o travão numa delas voltou a descer nos cinco futuros |
| E se as crias nunca saíssem iguais aos pais, os mundos velhos voltavam a ser ricos? | Aos 25 anos sim: 8,8 espécies em vez de 3,7. Aos 100, não sei. E não se viu que houvesse mais maneiras de viver, só mais nomes |
| E num mundo que muda, a ilha não trava? | Não sei. Com eras quentes e geladas as crias foram mudando menos, tal como sem elas |
| Quem trava a ilha, o corpo ou o cérebro? | O cérebro, sozinho, chega para a travar. No corpo, sozinho, não o vi, mas não posso dizer que não trave |
| Porque é que quem chega de jangada não fica? | São caçados, e comem-se uns aos outros. Sem caçadores ficam 7 chegadas em 10, em vez de 1 |
| Cuidar das crias evolui sem ninguém pedir? | Não se viu. Em 30 anos, em 45 ilhas, o gene não subiu mais do que ao acaso |
| Alguém vive do que os outros deixam? | Alguns. Entre 5% e 19% dos caçadores comem sobretudo carne que não mataram |
| Se reconhecerem a família, poupam-na? | Não se viu, nem o cuidado com as crias vingou por isso |
| Bichos e bananeiras mudam-se uns aos outros? | Não sei. Com mais secas, as raízes ficam mais fundas. Que os bichos mudem as árvores, não o vi em 10 ilhas |
| Aparecem tipos diferentes de árvores? | Ainda não. Em 30 anos as do lado frio ficam diferentes das do lado quente, mas sem um vazio entre elas |
| Um norte chuvoso e um sul seco mudam a ilha? | As árvores, sim: no sul ganham raízes mais fundas. Se separa os bichos, não sei |
| Um mar que sobe e desce faz espécies novas? | Não sei. Enquanto a terra está partida os dois lados afastam-se muito, mas cinco anos depois de se juntar já não se nota |
| Aprender durante a vida compensa? | Sim, quando a fruta engana. O gene espalha-se sozinho, e quem aprende fica com 87% dos descendentes, em vez de metade. Mas há menos caçadores e nadadores |
| A evolução quer um cérebro maior, quando o pode ter? | Não sei. De 4 neurónios passaram a perto de 5, quase o mesmo que ao acaso, e não mais onde há em que pensar. Mas usam os que ganham |
| Se correr cansar, aparecem a chita e o caçador por exaustão? | Não se viu. Entre as presas ganha quem fica a meio, e entre os caçadores não sei |
| Se houver fruta que só se alcança com asas, aparecem? | Crescem mais do que ao acaso, mas ao fim de 20 anos quem não as tem deixa mais descendentes. E os caçadores quase desaparecem |
| Se houver carapaças, e dentes para as furar, começa uma corrida entre caça e caçador? | Entre esses dois, não a vi: quase se deixou de caçar. Mas sem eles já havia uma, nos corpos e nos cérebros, pelo menos nos primeiros 20 anos |
| Com três maneiras de morder e uma defesa para cada uma, a pergunta continua a mudar? | Não sei. A mistura de ataques não foi e voltou mais do que ao acaso, e em três das cinco ilhas quase não se caçou |
| Com insetos para comer e para polinizar, a ilha fica mais variada? | Não sei. Em cinco ilhas, a diferença para a mesma comida em fruta não se distingue do acaso |
| A sede junta espécies diferentes à volta da água? | Não sei. Junta-os à beira de água, mas em quatro ilhas de cinco o vizinho era de outra espécie menos vezes, e na outra mais. E há menos bichos |
| Quem já foi mordido por uma cor foge de um desconhecido dessa cor, antes de ele morder? | Sim, mas muito pouco, e passou o critério por uma unha. Não fogem: aproximam-se um pouco menos do que se a memória lhes mentisse |
| Um rio que muda de sítio leva os bichos com ele? | Não sei. Em 25 anos quase três quartos dos rios mudaram de sítio, e em quatro ilhas de cinco havia menos bichos à beira do leito antigo, mas na outra havia mais |
| Se puderem escolher com quem têm crias, há mais espécies? | Não sei. Em cinco ilhas havia 8,4 em vez de 8,0, e a diferença não se distingue do acaso. Quase ninguém se tornou exigente |
| Mais lugares onde viver dão mais maneiras de viver? | Não sei, e se dão, em 25 anos é pouco: 5,0 em vez de 4,9, em cinco pares de mundos. Eu tinha apostado que sim |
| As espécies de um mundo são parentes umas das outras? | Sim. Em três mundos de sete, todas as espécies vivas descendem de um só bicho do primeiro ano. Nos outros, de dois ou três |
| Um lugar novo na vida, a pastar erva, dá mais maneiras de viver? | Não sei. Em quatro ilhas de cinco quase ninguém pastou, e na outra apareceram manadas de bichos enormes |
| Se souberem onde um companheiro está a morder, caçam mais em companhia? | Não sei. Em quatro ilhas foram 47% das mortes por dentada, em vez de 39%, e a diferença não se distingue do acaso |
| Se uns puderem ver melhor de noite, os bichos repartem o dia entre si? | Não sei. Em cinco ilhas os bichos ficaram um pouco mais diferentes uns dos outros na hora de comer, mas a diferença não passou o limite |
| Se houver comida no fundo do mar, há mais maneiras de viver? | Não sei. O fundo encheu-se nas cinco ilhas e um em cada seis bichos vive sobretudo dele, mas a diferença para a mesma energia em algas não se distingue do acaso |
| As árvores crescem porque as comem? | Não sei. Em cinco ilhas ficaram com uma altura média de 0,49, em vez de 0,46, e a diferença não se distingue do acaso |
| Um abrigo deixa os pequenos viver entre caçadores? | Não sei. Os bichos escavaram tocas, mas quase ninguém as usou, e a diferença para tocas que não escondem ninguém não se distingue do acaso |
| Bichos de cores diferentes afastam-se quando se podem cheirar? | Não sei. Em cinco ilhas ficaram um pouco mais separados do que quando cheiram outro sítio qualquer, mas a diferença não se distingue do acaso |
| Os grandes poupam quem os limpa? | Não sei. Quase ninguém comeu carraças, e só três ilhas de cinco deram para contar. Quem limpa leva menos dentadas, mas também leva menos onde ser limpo não serve de nada |
| A evolução quer guardar comida para depois? | Não sei. O gene ficou mais baixo onde quem enterra fruta se lembra dela do que onde se esquece logo, nas cinco ilhas, mas a diferença falhou o critério por pouco. De cada cem frutos desenterrados, 61 foram comidos por outro |
| Um mundo com muitas espécies tem muitas maneiras de viver? | Nem sempre. Um dos mundos mais velhos tinha perto de trinta espécies com nome, e quase todas cabiam em cinco dos 27 lugares do mapa das vidas. É só uma descrição, de um dia |
| Alguém fica a viver numa ilha que não existia? | Numa de cinco, e só durante dois anos. Nas cinco chegou alguém e nasceram lá crias, em quatro delas em menos de um ano, mas fora a que ficou povoada nunca se juntaram mais de sete |
| Se a água segurar o peso dos grandes, aparecem gigantes no mar? | Não sei. Apareceram em três ilhas de cinco, e em nenhuma sem a regra, mas são poucos e a diferença não passa o critério |
| Se um corpo não deixar carne vinda do nada, caça-se mais? | Não sei: 10% das mortes em vez de 23%, mas a diferença vem quase toda de duas ilhas. Com a regra não ficou quem viva sobretudo de carne |
| Quando se nasce pequeno e se cresce com o que se come, dá-se mais a cada cria? | Não sei: em quatro de cinco ilhas deu-se mais, mas a diferença não passa o critério. A maior parte das mortes passou a ser de quem ainda não era adulto |
| Se a fruta trouxer pouca matéria para fazer crias, a dieta aproxima-se da carne? | Não sei. Subiu em três ilhas de cinco e desceu em duas. Nos anos que contam a matéria quase nunca faltava, por isso a regra apertava pouco |
| Com uma barriga por encher, quem come plantas e quem come carne afastam-se mais? | Não sei. As dietas ficaram até um pouco mais parecidas, mas a diferença não passa o critério. A barriga anda quase sempre longe de cheia, e ninguém chegou a viver de carne |
| Com frio, os bichos juntam-se? | Não sei. A medida saltou muito de ilha para ilha, e o frio matou só quatro em cada mil dos que morreram. O calor matou oito vezes mais |
| As árvores crescem porque as vizinhas lhes fazem sombra? | Sim. Ficaram mais altas do que onde a mesma sombra cai ao acaso, em 5 ilhas de 5. Perto de metade da diferença é crescer, o resto é não encolher |
| As árvores perfumam-se porque alguém responde? | Não sei. O perfume subiu pouco e o mesmo nos dois braços, e nada mostra que os bichos sigam o cheiro. Duas em cada três árvores novas vieram do vento, que não cheira nada |
| Se todos começarem com o mesmo corpo, há no fim tantos modos de vida? | Há mais, por pouco: 4,5 em vez de 3,9 nos anos 16 a 25. A diferença passa o critério à justa, e não sei porquê. Demoram é mais a aparecer |
| Se a vida começar no mar, é a seleção que a põe em terra, ou o acaso? | É a seleção, com folga: nos anos 16 a 25 o gene das patas vai em 0,80, e em 0,18 nas ilhas onde não servem para nada. Primeiro saem de rastos, e só depois inventam as patas |
| Começar sem cérebro ajuda a vida a pegar? | Não sei. Em ilhas pequenas e simples pareceu ajudar muito, mas no mundo grande com todas as regras não se confirmou. O aperto do princípio parece vir das dificuldades do mundo, e foi daí que nasceu a ideia de elas chegarem aos poucos |

Os parasitas estão explicados mais abaixo. Das restantes, os números, os critérios e o que cada prova não mostra estão no [caderno de experiências](docs/experiencias.md), com os comandos para repetir tudo.

## Como funciona

```
server/src/engine/   o mundo: não sabe o que é rede, disco ou ecrã
server/src/          cronista, base de dados, servidor, laboratório e experiências
web/src/             interface em Vue 3 e mapa em canvas
```

**O bicho.** 10 genes de corpo (tamanho, velocidade, visão, dieta, natação…), mais dezoito à parte, para o cuidado com as crias, para o fôlego, para as asas, para aprender, para a carapaça, para os dentes, para a água que leva, para duas maneiras de morder, para três de resistir, dois para escolher com quem se tem crias, um para ver de noite, um para mergulhar, um para o pescoço e um para escavar, que só têm efeito nas ilhas com essas regras, e 297 pesos de uma rede com 22 entradas, 10 neurónios e 7 saídas. Numa das regras o número de neurónios também evolui, noutras sete há mais entradas: quatro, quatro, duas, duas, duas, duas e duas. Duas saídas voltam a entrar no instante seguinte e servem de memória. Nenhum gene é grátis: ver longe, ser grande e correr gastam energia.

**A ilha.** Quatro estações, dia e noite. De noite, a luz à volta de um bicho é a que ele próprio acende, na sua cor. A banana verde alimenta pouco e a madura muito, por isso esperar pode compensar. No mar baixo há algas, para quem souber nadar. Quem come fruta espalha as sementes para longe da árvore-mãe.

**O equilíbrio.** Caçadores, nadadores e terrestres têm de caber todos, e isso não se consegue a olho. Três regras ajudam: morde melhor quem está no seu meio, por isso a água é um refúgio; os caçadores gastam menos enquanto esperam; e, se um modo de vida desaparece durante um ano, uma jangada pode trazer alguns de volta. As duas primeiras foram escolhidas comparando variantes e confirmadas em 16 sementes nunca usadas na escolha: os três grupos convivem **51% do tempo, contra 26%** sem elas. Duas variantes que pareciam boas nas primeiras sementes falharam em sementes novas e ficaram de fora. Nem todas as ilhas são equilibradas: em algumas, um dos grupos perde sempre.

**O clima** (só nas ilhas que nascem com ele). A oeste faz frio e a leste calor, cada vez mais até às pontas. No frio um corpo pequeno gasta mais, no calor gasta mais um grande, até 60% da despesa de quem está parado, para os corpos nos extremos do tamanho. Os bichos não sentem a temperatura, só lhe pagam o preço. Se durante três anos seguidos os do frio forem bem maiores do que os do calor, a crónica conta-o, sem jurar que foi do clima: numa de três ilhas sem ele, a mesma diferença apareceu por acaso.

**As eras** (só nas ilhas que nascem com elas). Juntam-se ao clima: a ilha inteira aquece e arrefece devagar, numa volta de 20 anos. No auge do calor a ponta gelada fica temperada, e no auge do frio é a ponta quente. O corpo e a árvore que hoje dão certo num sítio deixam de dar daqui a uns anos. Fi-las porque as ilhas velhas vão mudando cada vez menos, e quis saber se é por viverem num mundo parado. Em dez ilhas, durante 30 anos, não vi que as eras o evitassem.

**O peso** (só nas ilhas que nascem com ele). Um corpo que cresce ganha força com a grossura, mas peso com o volume: é por isso que um elefante não salta. Sem esta regra, o maior bicho gasta parado só 1,7 vezes mais do que o mais pequeno e ainda é um pouco mais rápido, e houve um mundo que se encheu de gigantes. Com ela, quem passa do tamanho médio paga como na natureza e fica mais lento. Do meio para baixo não muda nada.

**A água segura o peso** (só nas ilhas que nascem com ela, que trazem sempre a regra do peso). A regra do peso cobrava a um gigante o mesmo no mar e em terra. Na natureza os maiores animais vivem na água, porque ela os segura, e uma baleia que dá à costa morre do seu próprio peso. Aqui, na água doce ou salgada, quem nada bem não paga o extra de ser grande nem perde a velocidade que ele tira, e quem nada assim-assim só se livra de parte. Com o resto do corpo a meio, o maior nadador gasta parado 0,055 por instante na água e 0,099 em terra. Um do meio gasta 0,044: na água um grande nunca gasta menos do que um médio. A correr quanto pode vai mais depressa do que ia, e isso também se paga. Não há gene novo nenhum, e o ar debaixo de água continua a não depender do tamanho. No mapa, os gigantes que nadam deixam um rasto no mar, e um repuxo quando vêm à tona. Em cinco ilhas, durante 25 anos, apareceram gigantes a nadar em três, e em nenhuma das mesmas ilhas sem a regra. Mas eram poucos e muito desiguais, e pelo critério que fixei antes não sei se é da regra. Sem ela, a ilha vive exatamente a mesma história.

**O mesmo corpo para todos** (só nas ilhas que nascem com ele). Sem esta regra, os primeiros bichos trazem já corpos sorteados: um nasce grande, outro nasce a nadar, sem que ninguém o tenha inventado. Com ela, quem nasce do nada tem sempre o mesmo corpo, o mais simples do sorteio: pequeno, lento, a ver pouco, a comer plantas, sem saber nadar e cor de barro. O que houver de diferente vem das crias. O cérebro continua ao acaso, porque alguém tem de descobrir como se come. Vale também para quem aparece quando a ilha fica quase vazia. As jangadas trazem descendentes de quem cá viveu, e quem chega de outra ilha traz o corpo que tinha. Os dados do corpo lançam-se à mesma e deitam-se fora, para o primeiro bicho nascer no mesmo sítio e com o mesmo cérebro com ou sem a regra. A crónica avisa quando a primeira espécie com nome já nada bem, é grande ou come sobretudo carne, e a ficha de cada bicho diz quanto ele se afastou dos primeiros.

**Crescer** (só nas ilhas que nascem com esta regra, e traz com ela os corpos feitos do que se come). Sem ela, uma cria nasce já com o corpo todo, e só tem de esperar meio dia para ter as suas. Com ela nasce pequena, e o corpo que tem é o que a carne já feita deixa ter. Essa carne vem do que recebeu ao nascer, do que lhe deram depois e do que comeu. Enquanto cresce gasta menos, mas anda mais devagar, guarda menos energia e defende-se pior de quem morde, e as asas são o que lhe cresce mais tarde. Só um adulto pode ter crias. Onde há o gene de cuidar, dá-se de comer à cria até ela ser adulta. Não há prémio para quem dá mais ao nascer, para quem cuida nem para quem é pequeno, embora um corpo pequeno precise de menos para estar feito. A vida pode demorar mais a pegar: em algumas ilhas a população ficou quatro anos pelos sessenta bichos. A ficha de cada bicho diz quanto lhe falta.

**O que se perde, perde-se** (só nas ilhas que nascem com esta regra, e as que se criam na página têm-na sempre). Numa ilha pequena, quando um modo de vida falta há um ano, uma tempestade traz oito parentes de quem o tinha. Pus lá essa rede no primeiro dia, para uma extinção não ser para sempre. Depois fui contar: em ilhas de mais de mil anos chegaram 795 jangadas, e as espécies vivas no fim descendiam quase todas delas. A variedade que eu lá via era em boa parte obra minha. Com esta regra ninguém volta. Os mundos de várias ilhas nunca tiveram esta rede: lá viaja-se de uma ilha para outra, e quem viaja está vivo.

**O corpo faz-se do que se come** (só nas ilhas que nascem com esta regra, e as que se criam na página têm-na sempre). Cada bicho soma o que recebeu na vida, da mãe e da boca, e um quarto disso é carne, até o corpo estar feito. Sem a regra, um corpo deixa a carne toda tenha comido ou não: uma cria que morre à fome no primeiro dia valia mais morta do que a mãe gastou a fazê-la, e essa carne vinha do nada. Encontrei-o ao contar o que comiam os «carnívoros» da ilha «eterna». O quarto foi escolhido por mim, e é muito mais do que na natureza. Código em `server/src/engine/flesh.ts`.

**A barriga** (só nas ilhas que nascem com esta regra). Nas outras come-se num instante e sem limite. Aqui o que se come vai para a barriga e vira energia aos poucos. Cada comida tem três números: a parte que se aproveita, o lugar que ocupa e o tempo que demora. A carne, os cardumes, os insetos e as carraças ocupam 0,35 por unidade de energia, a fruta e o mel 1, e as algas, a erva, as folhas e as raízes 1,5. Uma barriga cheia só de fruta passa em 200 instantes, uma de verdura em 400 e uma de carne em 600, e da verdura perde-se um quinto. Num dia há 1200 instantes. Quem está cheio não come mais, e de uma peça grande come-se só o que cabe: o resto fica lá. Com as reservas de energia cheias, a digestão espera. O que está por digerir quando um bicho morre perde-se, e não conta para o corpo que ele deixa. A matéria para crias também só chega com a digestão. Um gene novo, a barriga, começa a zero em todos. No máximo dobra o lugar e aproveita a verdura toda, e em troca o corpo gasta mais um quinto e perde um quinto da velocidade. Um sentido novo diz a cada um quão cheio está. Os números são meus, com a ordem que têm na natureza. Código em `server/src/engine/stomach.ts`.

**O frio e o calor** (só nas ilhas que nascem com esta regra, que precisa do lado frio e do lado quente). Sem ela, a temperatura só muda o que um corpo gasta: no frio pagam mais os pequenos, e no calor os grandes. Com ela essa conta desaparece, e cada bicho tem uma temperatura, que vai atrás da de fora. Lá fora contam o sítio, a época e a hora, por isso as noites são mais frias do que os dias. O corpo também aquece por dentro, e mais a correr. Quem é grande ou tem pelo perde o calor devagar: ajuda no frio e pesa no calor, tudo na mesma conta. O gene do pelo começa a zero em todos e gasta alguma energia. Numa faixa larga está-se bem; fora dela perde-se saúde, tanto mais quanto mais longe, e morre-se de frio ou de calor. Os abrigos mudam o que está lá fora: uma toca tira quatro quintos do frio e do calor, a água metade, e a copa de uma árvore até metade do calor ao meio-dia, menos se lhe comeram as folhas. No frio, cada vizinho chegado aquece um pouco. Os bichos sentem a temperatura que têm, e mais nada: ninguém lhes diz para onde ir. A ficha diz como está cada um, o mapa pode pintar-se pela temperatura ou pelo pelo, e o balanço do ano conta quem morreu disto. Sem esta regra, a ilha vive exatamente a mesma história. Código em `server/src/engine/warmth.ts`.

**Nem toda a comida serve para fazer crias** (só nas ilhas que nascem com esta regra). A energia vale o mesmo venha de onde vier, mas uma cria também custa matéria, tanta como a energia que a mãe lhe dá. Cada bicho nasce sem nenhuma e vai-a juntando: por cada unidade de energia, a fruta e o mel dão 0,3, as algas, a erva, as folhas e as raízes 0,9, e a carne, os cardumes, os insetos e as carraças 3. Quem não tem que chegue espera. A proporção é, por alto, a da natureza, onde a fruta é quase só açúcar e muitos pássaros que vivem dela dão insetos às crias. Nenhuma dieta recebe prémio: quem só come fruta também tem crias, mas demora mais. Ninguém sente quanto juntou, e a energia, a digestão e o resto ficam iguais. A ficha de cada bicho mostra quanto já tem. Código em `server/src/engine/quality.ts`.

**A vida começa no mar** (só nas ilhas que nascem com esta regra, e traz com ela o mesmo corpo para todos). A terra nasce vazia. Sorteia-se um antepassado, pequeno, simples e a nadar na perfeição, e no mar baixo junto à costa nascem sessenta cópias dele, cérebro incluído, com os erros que uma cria teria. Se nenhuma linhagem pegar e morrerem todos, sorteia-se outro antepassado, tantas vezes quantas forem precisas. Pode demorar um ano ou dois, com a ilha quase deserta. No baixio há algas: uma quantidade em cada casa, que cresce sozinha e que se rapa a nadar devagar de boca fechada, como a erva em terra. Ao contrário dela rendem bem a um corpo pequeno, mas dão muito menos do que a fruta. Um gene novo, as patas, começa a zero em todos. Sem elas anda-se em terra a um quinto do passo e o corpo gasta mais 60%, e cada ponta de patas melhora logo as duas coisas, em linha reta. Na água atrapalham um pouco. Ninguém ganha nada por sair do mar, a não ser a fruta que lá está, e quem saiu pode voltar. A crónica avisa quando a primeira espécie vive em terra, quando a primeira vive lá das árvores, e quando uma que descende de gente de terra voltou à água com as patas encolhidas. No mapa veem-se as fitas das algas e as patas do tamanho do gene.

**Esconder-se e mostrar-se** (só nas ilhas que nascem com esta regra). Há três chãos, o mar baixo, a areia e o verde, e cada um esconde quem tiver a sua cor e estiver quieto: só se vê a 35% da distância. Vale para a caça, para o caçador e para quem procura par. A saída do cérebro que era o brilho passa a servir para se mostrar: faz parecer o corpo até 40% maior, gasta energia e desfaz o disfarce. Não há genes nem sentidos novos, porque a cor já se herdava e o tamanho do vizinho já se via. Se isto dá emboscadas ou ameaças a sério, é com eles. Na primeira experiência não deu: em cinco ilhas os bichos só estavam quietos 5% do tempo, quase nenhum chegou a esconder-se, e a cor ficou como estava ([contas](docs/experiencias/2026-12-26-disfarce.md)).

**Começar sem cérebro** (só nas ilhas que nascem com esta regra, que traz sempre o começo no mar). O antepassado tem o corpo de sempre, mas nenhuma ligação no cérebro: não sente, não anda por vontade própria e não morde. Come o que lhe toca e tem crias quando pode. Esse último hábito fui eu que lho dei, porque sem ele não havia segunda geração. As ligações aparecem por erros nas cópias, como tudo o resto, e só ficam se servirem. A razão é simples: um cérebro sorteado não é neutro, manda andar às voltas ou fugir da comida.

**O mundo complica-se aos poucos** (só nas ilhas que nascem com esta regra). A barriga por encher, a temperatura do corpo e a qualidade da comida ficam à espera. Uma vez por ano, se vivem pelo menos 200 bichos e já passaram cinco anos desde a última, chega mais uma, por esta ordem e para todos. Ninguém é avisado. Os sentidos que vêm com elas entram no cérebro sem ligação nenhuma, e no dia da mudança todos pensam o mesmo que na véspera. Fiz isto porque os mundos que nascem com tudo quase morriam no primeiro ano.

**A chuva** (só nas ilhas que nascem com ela). A norte chove muito, a sul quase nada. Uma árvore na ponta norte dá 1,6 vezes a fruta de sempre, e na ponta sul 0,4. A sul a fruta também vem em aguaceiros, quase toda num dia em cada três, e ter raízes fundas rende mais. O clima corre de oeste para leste e a chuva de norte para sul, por isso as duas regras juntas dão quatro cantos diferentes: frio e molhado, quente e molhado, frio e seco, quente e seco. A chuva não acrescenta comida: se as árvores estivessem espalhadas por igual, a ilha daria a mesma fruta. Em dez ilhas, ao fim de 20 anos, as árvores do sul tinham raízes mais fundas do que as do norte. Se os bichos dos dois lados também se tornam diferentes, não sei.

**Os parasitas** (desligados por omissão). De vez em quando nasce um parasita que só ataca um modo de vida e só quem tem cor parecida com a sua chave. Passa por contacto, rouba energia durante um dia e deixa meio ano de defesa contra chaves parecidas; em cada contágio a chave pode mudar um pouco. Ser igual aos outros torna-se perigoso e ser raro compensa, a corrida da Rainha Vermelha. Funciona, e a crónica conta cada epidemia, mas **falhou a validação** que fixei antes de olhar: em 16 sementes novas (61 a 76, 10 anos) a convivência passou de 58% para 49%, quando o limite era perder 5 pontos, e as espécies de 7,4 para 6,8. A população (247 e 267) e a variedade de cores (5,7 e 5,8) não desceram. O acaso pesa muito entre ilhas, com um erro-padrão de 9 pontos na convivência, por isso isto não prova que façam mal, mas também não mostra que façam bem. Por isso nunca aparecem sozinhos, a não ser que ligues `PARASITAS`. Podes é largar uma doença com a tua própria mão: a escolha é tua, não da ilha, e as medições deste documento foram feitas sem eles.

**O cuidado com as crias** (desligado por omissão). Um gene à parte, que começa a 0 em todos e só aparece por mutação. Quem o tem passa energia à própria cria enquanto ela é nova, está perto e tem mais fome do que quem a gerou; chegam-lhe nove décimos do que se dá, e a energia nunca se cria. Ninguém é premiado por cuidar. **Não vi o cuidado evoluir para além do acaso**: ao fim de 30 anos, em 45 ilhas, o gene valia em média 0,18, e 0,21 nas mesmas ilhas quando não fazia nada. O equilíbrio cumpriu o limite que fixei, mas por pouco, e quando obriguei todos a cuidar os três modos de vida conviveram menos tempo. Sem ganho à vista e com essa dúvida, só existe se ligares `CUIDADO`. Desligado, a ilha vive exatamente a mesma história que vivia antes.

**O ADN das bananeiras** (só nas ilhas que nascem com ele, ou com `FLORA=1`). Cada árvore tem genes para o tamanho dos frutos, a casca, a raiz e a cor, e passa-os às que nascem dos seus frutos. Nenhum é grátis: frutos maiores são mais raros, a casca grossa custa frutos e a raiz funda só compensa na seca. Vê-se nos cachos, na copa e nas folhas, e há um gráfico em Números. As árvores adaptam-se ao clima; se se adaptam aos bichos, ou se isto faz mal ao equilíbrio, ainda não sei. Desligado, a ilha vive exatamente a mesma história.

**Os tipos de árvores** (só nas ilhas que nascem com eles). Às bananeiras com ADN juntam-se dois genes em que ninguém pode ser bom em tudo. O *clima* é a temperatura de que a árvore gosta: numa ilha com um lado gelado e outro quente, dá mais fruta no sítio certo e pouca longe dele. A *época* é a altura do ano em que dá fruta. Nenhum dos dois muda a comida que a ilha dá num ano normal, só quem a dá e quando. Não desenhei tipo nenhum. Se um dia houver dois grupos separados por um vazio, durante dez anos, a crónica dá-lhes nome e avisa que também pode ter sido o acaso. Ainda não aconteceu: em dez ilhas, ao fim de 30 anos, as árvores do frio e as do calor já eram diferentes, mas com todas as do meio entre elas.

**O mundo grande.** Com `MUNDO=2` ou `3` ao arrancar, em vez de uma ilha há quatro ou nove, cada uma do tamanho da de sempre e com nome próprio, separadas por mar. Com `TERRA=continente` a mesma área é uma terra só. Perto de cada bicho nada muda; o que cresce com a área são os tetos e o ritmo das algas. Aqui não há jangadas que tragam de volta um modo de vida perdido: isso era uma muleta para uma ilha sozinha. Há tempestades, umas duas por ano num mundo de quatro ilhas, que apanham quem está numa praia e o deixam noutra ilha. São os mesmos bichos, e fazem falta de onde saíram. Se os caçadores acabarem numa ilha, só voltam se alguma vizinha os tiver, e se acabarem em todas, acabaram. O tamanho fica gravado com o mundo, que só se abre com o mesmo. Um mundo de quatro ilhas custa umas seis vezes mais por instante. Fi-lo porque numa ilha pequena os problemas acabam: ao fim de um século sabem quase todos ir buscar comida, e a novidade abranda. Se num mundo maior dura mais, ainda não sei. No primeiro que deixei a viver também foi abrandando: nos anos 11 a 20 nasceram 154 espécies, e nos anos 71 a 80 só 10.

![Um mundo de quatro ilhas no ano 88, cada uma com o seu nome, e a crónica ao lado](docs/mundo.png)

**O mar que sobe e desce** (só nas ilhas que nascem com ele). Uma volta inteira demora 40 anos. O mar sobe devagar até cobrir as passagens mais baixas e deixar dois pedaços grandes de terra, fica cerca de onze anos em cima e volta a descer. A costa muda uma vez por estação. As bananeiras que ficam debaixo de água morrem e a fruta perde-se; os bichos têm de se arranjar, e quem não nada anda mais devagar na água e gasta mais. Pelo menos 55% da terra fica sempre seca. A crónica conta quando a terra se parte e quando se volta a juntar. São raros os terrenos que se partem assim, por isso uma ilha destas tem quase sempre um terreno diferente do que teria, com o mesmo nome, se o mar estivesse parado. O mar separa mesmo os dois lados, mas a diferença desfaz-se em cerca de cinco anos depois de a terra se juntar. Se faz mais ou menos espécies, ou se faz mal ao equilíbrio, ainda não sei. Sem esta regra, a ilha vive exatamente a mesma história.

**O fôlego** (só nas ilhas que nascem com ele). Correr cansa, e andar devagar ou parar devolve o fôlego. Um gene escolhe entre arranque e resistência, e nenhum dos extremos é melhor em tudo. Quem é de arranque corre até 40% mais depressa do que o corpo daria, mas ao fim de três segundos fica-se pelos 60%. Quem é de resistência anda sempre perto dos 96% e quase não abranda. O meio, em que todos nascem, fica à volta da velocidade das outras ilhas. O bicho sente o próprio cansaço, no lugar do brilho dos outros, que nunca quis dizer nada. Procurei a chita e o caçador por exaustão, e não os vi aparecer mais do que ao acaso; entre as presas, quem ganha é o meio. Se isto faz mal ao equilíbrio, não sei: nas dez ilhas que comparei houve menos tempo com nadadores. Sem esta regra, a ilha vive exatamente a mesma história.

**As asas** (só nas ilhas que nascem com elas). Quase quatro em cada dez bananas nascem debaixo da coroa da árvore e ficam lá em cima um dia, verdes, antes de cair. Um corpo grande chega às mais baixas, até meio da copa. O resto do caminho faz-se com asas, um gene que começa a 0 em todos. Asas pequenas dão saltos, que chegam um pouco mais acima e escapam a parte das dentadas. Asas grandes num corpo pequeno voam: passam por cima da água e, no ar, só outro que voe lhes morde. Para apanhar o que está no chão é preciso pousar. Ninguém decide voar: voa quem pode e anda com força. As asas pesam sempre, voar duplica o que o corpo gasta parado, e com elas nada-se pior. Em dez ilhas cresceram mais do que ao acaso, sobretudo nos primeiros anos, e nalgumas houve bandos no ar. Mas os caçadores quase desapareceram, por isso é uma regra para experimentar, e não para melhorar a ilha. Sem ela, a ilha vive exatamente a mesma história.

**A fruta que engana** (só nas ilhas que nascem com ela). As bananas são amarelas ou vermelhas, conforme a árvore. Uma das cores alimenta, a outra tira metade do que daria, e de tempos a tempos trocam, cada 3 a 7 dias. Uma família não chega a tempo de o aprender, porque os bichos têm crias, em média, com pouco mais de dois dias. As árvores dão o dobro da fruta, para a boa ser tanta como nas outras ilhas. Um gene, `aprende`, que começa a 0 em todos e só aparece por mutação, faz com que cada um guarde uma opinião de cada cor, conforme o que comeu, e gasta um pouco de energia. O bicho sente a opinião que tem da fruta mais próxima, no lugar de um sentido que só dava números ao acaso. A cor em si não a sente, e ninguém lhe diz o que fazer com a opinião: isso fica com o cérebro. As crias herdam o gene e nunca a opinião. Em dez ilhas, ao fim de 20 anos, o gene tinha-se espalhado, e quem sentia o que aprendeu deixava, em meio ano, cerca de sete vezes mais descendentes do que quem não o sentia. **Mas faz mal ao equilíbrio**: há mais bichos, e os três modos de vida convivem 31% do tempo, em vez de 57%. Sem esta regra, a ilha vive exatamente a mesma história.

**A carapaça e os dentes** (só nas ilhas que nascem com eles). Dois genes que começam a 0 em todos. A carapaça de quem é mordido tira força à dentada: inteira, só deixa passar um décimo. Os dentes de quem morde desfazem até quatro quintos dela, e onde não há carapaças não servem para nada. A carapaça pesa e tira um quarto da velocidade, e os dentes estragam a fruta. No mapa veem-se de perto, como placas nas costas e bicos claros no focinho. Queria um adversário que respondesse, porque um clima não responde. Em dez ilhas não vi a corrida que esperava: em algumas a carapaça subiu muito, os dentes não pegaram, e as mortes por dentada caíram para um sétimo. Continua a haver quem goste de carne, mas quase não mata. É uma regra para uma ilha mais pacífica, e não para uma mais viva. Sem ela, a ilha vive exatamente a mesma história.

**A cópia imperfeita** (só nas ilhas que nascem com ela). Um gene diz quanto as crias saem diferentes de quem as gerou, e nas ilhas velhas ele desce quase a zero: a quem já sabe viver, não convém arriscar. Com esta regra o gene nunca conta como menos de 0,5, nem no corpo nem no cérebro, porque na natureza também nenhuma cópia de ADN é perfeita. Acima disso, continua a mandar. Em cinco ilhas velhas, durante 25 anos, houve mais do dobro das espécies. Um século depois já não o posso garantir.

**Os três ataques** (só nas ilhas que nascem com eles). Um caçador pode agarrar, que é a dentada de sempre e se dá melhor com presas pequenas; apertar, que começa fraco, prende a presa e faz mais mal quanto mais tempo dura; ou usar veneno, que mata devagar e não quer saber do tamanho. A pele grossa trava quem agarra, o corpo escorregadio trava quem aperta, e o antídoto trava o veneno. Cada defesa trava no máximo quatro quintos do seu ataque e nada dos outros. O que um corpo põe numa coisa falta-lhe para as outras, e tudo gasta um pouco de energia. São cinco genes que começam a 0 em todos: ao princípio só se agarra e ninguém resiste. No mapa veem-se as garras, a cauda em laço, as gotas roxas, a borda castanha, os brilhos nas costas e a coleira roxa. Com a carapaça também ligada, ela só trava quem agarra. Queria que nenhuma resposta ganhasse para sempre. Numa das cinco ilhas foi parecido com isso: a pele engrossou e depois o veneno espalhou-se. Nas outras não, e em três quase não se caçou, o que também acontece em ilhas sem a regra. Se ela faz mal à caça, não sei. Sem ela, a ilha vive exatamente a mesma história.

**Os cérebros que crescem** (só nas ilhas que nascem com eles). Nas outras ilhas todos os cérebros têm dez neurónios. Aqui os primeiros bichos nascem com quatro, e cabem até 24. Em 3 de cada 100 crias aparece um a mais, e noutras 3 falta um. O que vem a mais é a cópia de outro, e os dois ficam com metade da força: a cria pensa como a mãe, e só depois a cópia pode mudar sozinha. Cada neurónio gasta energia, 1% do que um corpo médio gasta parado, sirva ou não para alguma coisa. Em dez ilhas, ao fim de 20 anos, tinham em média 4,8, e as cópias que ficaram passaram a fazer coisas suas: quem deixa de as ouvir deixa muito menos descendentes. Mas não vi que a evolução quisesse cérebros maiores, nem que os quisesse mais onde a fruta engana. Sem esta regra, a ilha vive exatamente a mesma história.

**Os insetos** (só nas ilhas que nascem com eles). Não são um a um, são enxames: até 240 pontos com operárias e mel, sem cérebro, com quatro genes seus, que dizem se vivem mais de flores ou de restos, quanto picam, de que cor são e quanto mel guardam. Vão para onde há flores abertas, carne ou fruta velha. Uma bananeira com as flores visitadas dá até 20% mais fruta, e uma sem visitas dá 30% menos. Qualquer bicho pode mordê-los. As operárias alimentam pouco mais do que um corpo pequeno gasta a apanhá-las, e a um corpo grande não compensam. O mel alimenta muito mais, e é o que os que picam têm para defender. A picada tira o mesmo a qualquer corpo. Cada bicho aprende durante a vida o que esperar de cada cor, esquece-o devagar e não o passa às crias. Sente essa opinião quando o enxame é o que tem mais perto, no lugar do sentido que só dava números ao acaso, e não sente a cor em si. Na ficha de cada um vê-se o que aprendeu. Se a ilha também tiver fruta que engana, o sentido serve para o que estiver mais perto. Em cinco ilhas não vi mais nem menos variedade do que com a mesma comida em fruta, e as cores que avisam quase não apareceram. Se faz mal ao equilíbrio, não sei. Sem eles, a ilha vive exatamente a mesma história.

**Os rios e a sede** (só nas ilhas que nascem com eles). A água da chuva desce pelo relevo: onde se junta muita há um rio, e onde enche uma cova há um lago. Cada bicho leva uma reserva de água, que dá para dois dias parado, e gasta-a mais depressa a correr e no verão. Só a enche à beira de água doce, e sem ela perde saúde até morrer. No mar, quem nada bem gasta menos (isto juntei-o depois da experiência, em que os nadadores tinham desaparecido). Nas ilhas mais novas bebe mesmo do mar, e tanto mais quanto melhor nada: antes disso uma família que nunca saísse da água morria de sede, porque cada cria nascia com a falta que a mãe já tinha. Os rios passam-se a pé, devagar, e quem nada bem mexe-se e morde ali como no mar. Os lagos também têm algas. Os rios pequenos secam no verão, e uma seca pode levar os outros. Um gene, o cantil, que começa a 0 em todos, deixa levar até três reservas, e paga-se em energia. Os bichos sentem a sede e a água doce que têm à distância da vista, e ninguém lhes diz o que fazer com isso. Em cinco ilhas, ao fim de 25 anos, passavam mais tempo à beira de água, mas se isso junta espécies diferentes não sei. **E custa caro à ilha**: contra a mesma terra sem sede houve menos 29% de bichos, e os nadadores desapareceram das cinco. Sem esta regra, a ilha vive exatamente a mesma história.

**Os encontros** (só nas ilhas que nascem com eles). Nas outras ilhas um bicho vê o vizinho mais próximo, mas não sabe o que ele anda a fazer, nem se lembra do que lhe fizeram os parecidos com ele. Aqui nota se vem ou vai, se acabou de morder alguém e se tem uma cor nova, e guarda uma opinião sobre cada uma de seis famílias de cores. Uma dentada estraga-a depressa, estar ao pé de quem não morde melhora-a devagar, e um quinto esquece-se por dia. É a cor que conta e não a espécie, por isso quem tiver a cor de um caçador pode passar por ele. Morre com o dono. Em lado nenhum do código está escrito medo, curiosidade ou calma: o cérebro recebe quatro números e faz com eles o que calhar. No mapa, um balão mostra quem se desviou de outro ou se virou para ele, e a crónica conta quando duas espécies passam a evitar-se. Em cinco ilhas, ao fim de 25 anos, a memória mexia mesmo no que eles fazem, mas o efeito é muito pequeno. Sem esta regra, a ilha vive exatamente a mesma história.

**A terra que muda** (só nas ilhas que nascem com ela, e traz sempre os rios e a sede). Nas outras ilhas o relevo vem da semente e fica igual para sempre. Aqui, uma vez por estação, a água escava onde corre depressa e larga areia onde abranda, as ondas gastam a costa, e o fundo empurra o chão devagar para cima, numa onda que demora 240 anos a passar. Depois contam-se outra vez os rios, os lagos, a costa e o que a terra dá. Os rios mudam de sítio, uns lagos enchem-se, outros nascem, e às vezes a areia fecha uma baía. A área da ilha fica quase igual: em quatro ilhas cresceu entre 4% e 6% em 200 anos. A bananeira que fica debaixo de água morre, e os bichos que lá estejam ficam simplesmente dentro de água. No mapa, onde a água deixou de passar fica uma fita de areia, ou uma mancha de lama onde havia um lago, que se apaga em dez anos. Se um rio que muda de sítio leva os bichos com ele, não sei. Não se junta com o mar que sobe e desce, porque a ilha dele é escolhida por um relevo que não pode mudar: o servidor recusa as duas juntas. Aqui o relevo guarda-se com a ilha, sem arredondar. Sem esta regra, a ilha vive exatamente a mesma história.

**Serras e séculos de mar** (só nas ilhas que nascem com esta regra, que traz sempre a terra que muda). O mar sobe e desce num ciclo de trezentos anos, e começa em cima. Num mundo de ensaio, só com a geologia a correr, a terra passou de 30% para 60% do mapa em século e meio, juntou-se num continente, e depois voltou a partir-se. Foi por isso que se fez: populações que se separam e voltam a encontrar-se são uma das maneiras de nascerem espécies. Por baixo quem se mexe é a terra e não o mar, porque para quem lá vive é a mesma coisa e assim os rios, a costa e a erosão continuam a contar a altura a partir da água. As serras nascem em linha, crescem durante noventa anos e a água gasta-as nos duzentos e cinquenta seguintes.

**As marés** (só nas ilhas que nascem com esta regra). Duas vezes por dia a água sobe e desce um pouco, e cerca de uma casa em cada vinte ora é praia, ora é fundo. Só conta para quem lá anda: as árvores e os rios seguem o mar médio.

**O vulcão** (só nas ilhas que nascem com ele, e traz sempre a terra que muda). Há uma boca no fundo do mar, longe de qualquer costa. Acorda entre os anos 6 e 12, por três a seis dias, e volta a acordar 10 a 20 anos depois. A terra à volta sobe um pouco de cada vez, e a ilha vai crescendo de erupção em erupção, no máximo até perto de um vigésimo da terra que já havia, enquanto o mar a gasta. A lava mata quem estiver nas casas por onde passa e queima o que lá houver; as outras ficam como estavam. A rocha não dá nada durante um ano, e ao fim de cinco é a melhor terra que há. Quando a erupção acaba a boca abate e a chuva enche a cratera, que é a única água doce dali. Ninguém é posto lá e nenhum bicho sabe que a ilha existe: chega quem voar, nadar ou for pelos baixios. As sementes vão na barriga de quem as comeu. Como quase nenhum bicho leva uma semente tão longe, o mar traz um fruto por ano, em média, mas só enquanto lá não houver nenhuma árvore.

**As sementes na barriga** (só nas ilhas que nascem com elas). Sem esta regra, a semente de uma banana comida cai logo ali à volta. Com ela, fica na barriga de quem comeu, entre um quarto de dia e dia e meio, até quatro de cada vez, e cai onde o bicho estiver nessa altura, ou onde morrer. Pega mais facilmente do que uma semente esquecida no chão, por causa do estrume, e perde-se no mar. Em três ilhas de ensaio, durante seis anos, metade caiu a menos de 130 a 170 unidades de onde foi comida, uma em cada dez passou das 345 a 443, e a que foi mais longe andou 1141, quase metade da largura da ilha. O número de árvores e de bichos não mudou de forma que se veja em três ilhas. A ideia é que comer e semear passem a ser a mesma viagem: quem atravessa o mar leva a floresta consigo.

**O vento** (só nas ilhas que nascem com ele). Tem um rumo dominante, que as estações e os dias desviam, e sopra sempre alguma coisa. Rumo e força são uma conta com a semente da ilha e a data, por isso não há nada para guardar nem dado para lançar. Leva o cheiro da fruta madura, da carne e de quem come carne, que se espalha e enfraquece pelo caminho. Cada bicho sente quanto cheira cada um deles e de que lado sopra o vento, que é de onde o cheiro vem. Ir contra o vento atrás da comida não está escrito em lado nenhum: ou o cérebro o descobre, ou não. O vento leva também as sementes esquecidas no chão, até 420 unidades, tanto mais longe quanto menor for o fruto. As que caem no mar perdem-se. Como quase toda a fruta é comida, isso é raro. Por isso as árvores de fruto pequeno têm outro caminho: deitam ao vento uma parte dos frutos que dariam, já em semente leve e sem polpa. Ninguém as come, e uma em cada cinquenta pega em terra boa. Uma árvore ou paga com polpa a quem lhe leve as sementes, ou não paga a ninguém e fica à mercê do vento.

**O perfume** (só nas ilhas que nascem com esta regra). No vento de sempre o cheiro da comida é uma nuvem larga que dura muito. Aqui o ar da fruta e da carne é feito de pedaços mais pequenos e o cheiro dura um terço do tempo. Medi-o em três ilhas antes de haver árvores perfumadas: quem tem fome, não vê comida e dá um passo para o lado que cheira mais fica mais perto da origem do cheiro em cerca de 80% das vezes. Nos anos 5 a 9 eram uns 15% dos que têm fome, e nos anos 16 a 20 só uns 7%, porque então já quase todos têm comida à vista. Cada bicho ganha um sentido, que lhe diz se o cheiro da comida que lhe serve sobe ou desce. Ninguém lhe diz para o seguir. As árvores ganham um gene, `perfume`, que começa a zero em todas. No máximo a fruta madura cheira dez vezes mais, e a árvore dá menos 15% de fruta. Nada o prende à polpa: uma árvore pode cheirar muito e dar pouco a comer. Código em `server/src/engine/perfume.ts`.

![De noite, uma ilha preta no meio do mar com lava a descer da cratera, faúlhas e uma coluna de fumo que o vento leva](docs/vulcao.png)

**A escolha do par** (só nas ilhas que nascem com ela). Nas outras ilhas um bicho tem crias com o primeiro da sua espécie que lhe tocar, ou sozinho se não houver ninguém. Aqui um gene diz de que cor gosta e outro quanto é exigente. A exigência começa a 0 em todos, e o gosto não sabe de que cor é o próprio dono: ninguém nasce a preferir os seus. A espécie deixa de contar, porque é só um nome que o cronista dá. O que conta é que os dois não sejam diferentes de mais por dentro, e que se agradem um ao outro. Quem não encontra ninguém que lhe agrade espera, no máximo cinco horas, e depois tem a cria sozinho. Esperar é o preço de escolher, e quem recusa também perde as crias que os outros teriam com ele. No mapa, um coração mostra quem se agradou e um coração riscado quem recusou. A crónica conta quando duas espécies que tinham crias em comum passam um ano lado a lado sem nenhuma. Em cinco ilhas, ao fim de 25 anos, havia tantas espécies como sem ela, e quase ninguém se tornou exigente. Sem esta regra, a ilha vive exatamente a mesma história.

**A noite** (só nas ilhas que nascem com ela). Nas outras ilhas toda a gente vê pior de noite, e por igual. Aqui um gene, os olhos de noite, que começa a 0 em todos, troca vista de dia por vista de noite: com ele no máximo vê-se à meia-noite um pouco mais longe do que os outros ao meio-dia, e ao sol cerca de metade. Ao fim de um dia todos os olhos viram o mesmo, por isso não é um prémio. Quem brilha vê-se no escuro até ao dobro da distância, e alumia um pouco à sua volta. Como parar não compensava, o corpo de quem está parado abranda, tanto mais quanto pior estiver a ver, até gastar menos 60%. Ninguém lhes diz para dormirem. A crónica conta quando aparece a primeira espécie que anda e come sobretudo de noite, e em cinco ilhas de 25 anos nunca aconteceu. Se os bichos repartem o dia entre si não sei: a comida chega a qualquer hora, e ver pior de noite pouco estorva. Sem esta regra, a ilha vive exatamente a mesma história.

**A erva** (só nas ilhas que nascem com ela). Uma quantidade por casa do mapa, que cresce sozinha conforme o sítio, a estação e a chuva. Não há na água, na areia nem nos rios, e há menos debaixo das bananeiras. Há muita e alimenta pouco. Pasta quem anda devagar e não está a morder: quanto mais devagar, mais tempo passa de cabeça baixa. Um corpo grande arranca mais e aproveita melhor o que arranca, por isso um pequeno passa fome num prado cheio e um grande vive dele. Entre os dois não há degraus, um corpo médio tira uma parte média. Quem gosta de carne aproveita menos. Os bichos sentem a erva que têm debaixo dos pés e de que lado há mais. Para a comida não vir toda a mais, as árvores dão 58% da fruta. No mapa, o prado gasta-se onde se pasta e fica da cor da terra, e volta em mais de meio ano. Não conto que apareçam sempre manadas: em cinco ilhas, ao fim de 25 anos, só numa se vivia de erva. Nas outras os corpos pequenos ganharam cedo, e a um corpo pequeno a erva não serve. Sem ela, a ilha vive exatamente a mesma história.

![Manadas de bichos grandes, vermelhos e cor de laranja, espalhadas por um prado, com clareiras onde a erva está rala](docs/manadas.png)

**As folhas** (só nas ilhas que nascem com elas, e trazem sempre o ADN das bananeiras). Cada árvore tem folhas, que voltam a crescer devagar, ao ritmo da erva. São comida pobre e sempre à mão, para quem lá chega: come-as quem anda devagar, de boca fechada, debaixo da copa, e os corpos grandes aproveitam mais. Uma árvore despida dá um quinto da fruta até recuperar. Também tem uma altura, que passa da mãe para a filha com uma pequena mudança. Nascem todas a meio, e as mais altas guardam melhor as folhas mas dão até menos 25% de fruta. Do outro lado há um gene, o pescoço, que começa a 0 em todos. Soma-se ao tamanho para dizer até onde a boca chega, numa curva sem degraus, e nas ilhas com asas ajuda também a apanhar a fruta da copa. Paga-se com mais 15% de gasto parado e com dentadas que fazem mais 50% de mal, porque é comprido, fino e fica à mostra. Quem tem erva debaixo dos pés come a que lhe der mais nesse instante. Para a comida não vir toda a mais, as árvores dão 65% da fruta. No mapa, a copa que se come fica rala. A crónica conta quando aparece a primeira espécie que vive sobretudo de folhas, e em cinco ilhas de 25 anos nunca aconteceu: as folhas foram 7% do que se comeu. Se as árvores crescem porque as comem, não sei. Sem esta regra, a ilha vive exatamente a mesma história.

**A luz** (só nas ilhas que nascem com esta regra, que traz sempre o clima, o vento e o ADN das bananeiras). Cada árvore vive da luz que apanha e reparte-a: paga o tronco, paga a copa, e o que sobra é fruta ou sementes leves. São dois genes novos, a altura do tronco e a densidade da copa, e nascem todas a meio. Uma copa densa apanha mais luz, tapa mais as outras e custa mais, metade mais ainda numa seca. Uma árvore tapa parte do sol às que tem a menos de 108 unidades, tanta mais quanto mais perto, mais densa e mais alta do que elas for. Duas da mesma altura tapam-se a meias, e não há nenhum degrau. O que sobra vai todo para fruta em quem tem a polpa a meio ou acima. Abaixo disso, uma parte cada vez maior vai para sementes leves, e uma árvore sem polpa nenhuma não dá fruta: só depende do vento. A luz só se volta a contar quando nasce ou morre uma árvore. Nas noites em que faz menos de −1, a fruta da copa e do chão estraga-se aos poucos, vinte vezes mais devagar com a casca mais grossa do que sem casca. As contas acertam-se quando a ilha nasce, para a fruta não começar longe da de sempre: em oito ilhas foram 18% a mais nos primeiros dois anos. O que as árvores fizerem depois é com elas. Onde também se comem as folhas, a altura é uma só e paga-se aqui, e uma copa densa tem mais folhas.

**A caça em companhia** (só nas ilhas que nascem com ela). Em todas as ilhas o mal de várias dentadas já se soma, mas um bicho não sabe que há outro a morder, nem onde, e quem chega primeiro come tudo. Aqui sente se alguém da sua cor, à vista, anda a morder outro bicho, se está perto e para que lado. E quem mordeu o morto nos seus últimos dois segundos tem cinco segundos para comer antes dos outros. Depois a carne é de quem a apanhar, e é a mesma que havia. Não há bandos, nem chefes, nem prémio por serem dois: o que fizerem com isto é com eles. Um batoteiro que só dê uma dentada no fim também tem direito à carne, e nada o trava, a não ser ter de lá estar. No mapa, um círculo tracejado mostra uma presa em perigo mordida por vários, com uma marca por cada um. A ficha diz quantas presas tiveram ajuda, há um gráfico com a parte das mortes em companhia, e a crónica conta a primeira vez que vários derrubam um bicho muito maior do que qualquer deles. Em qualquer ilha já há muitas mortes assim, só por andarem vários juntos. Se saber onde está o companheiro as faz subir, não sei. Sem esta regra, a ilha vive exatamente a mesma história.

**O fundo do mar** (só nas ilhas que nascem com ele). Nas outras ilhas o mar fundo é perto de um terço do mapa e não tem nada para comer. Aqui andam lá cardumes, uns 25 por ilha, que a corrente leva devagar e que voltam a crescer onde os comeram, no inverno como no verão. Quem nada bem apanha os que vêm à superfície. Em baixo há o dobro, para quem mergulha: um gene que começa a 0 em todos e diz quanto ar se leva. Com o gene a meio passa-se pouco mais de um terço do tempo em baixo, e no máximo pouco mais de dois terços. Ninguém decide mergulhar: desce quem tem ar, tem fome e está por cima de um cardume. Em baixo só morde quem também mergulhou. Um corpo assim gasta mais e anda pior em terra. Os cardumes servem tanto a quem come plantas como a quem come carne, e os bichos sentem se há algum à distância da vista e para que lado. São comida a mais: nada se cortou em terra. Em cinco ilhas experimentadas veio do fundo 10% da energia que comeram. Sem esta regra, a ilha vive exatamente a mesma história.

**As aves do mar** (só nas ilhas que nascem com esta regra, e traz sempre as asas, os cardumes e o vento). Nas outras ilhas, quem voa passa por cima do mar fundo e não tira de lá nada, e o vento não lhe mexe. Aqui, quem está no ar por cima de um cardume apanha de raspão o que anda à superfície, sem pousar. Tira pouco mais de metade do que tirava quem nada na perfeição, e um quinto disso gasta-o a descer e a subir. Num cardume cheio dá umas duas vezes o que custa a voar, e num vazio não se perde nada com a tentativa. O vento empurra quem está no ar para onde sopra, no máximo um décimo do que anda o bicho mais rápido. Quem não chega a voar não ganha nada com isto, porque um salto sobre o mar acaba na água. Não há sentido novo: todos já sentem o cardume mais próximo à distância da vista. E não há prémio por chegar a outra ilha. No mapa, quem está a pescar leva um peixe na boca, a ficha diz que parte do que comeu apanhou assim, e a crónica conta a primeira espécie que viva sobretudo disso. Em cinco ilhas experimentadas isso nunca aconteceu: veio daí 0,03% da comida, porque quem voa quase não sai de cima da terra. Se com esta regra há mais quem voe, não sei. Sem esta regra, a ilha vive exatamente a mesma história.

**As tocas** (só nas ilhas que nascem com elas). Debaixo da terra há raízes, poucas na areia e nenhumas na água, que crescem tanto no inverno como no verão. Não vêm a mais: as árvores dão menos 15% de fruta. Come-as quem tem garras de escavar, um gene que começa a 0 em todos, e que no máximo tira 30% da velocidade em terra, porque uma mão em forma de pá corre mal. Ninguém decide escavar: escava quem as tem e está parado de boca fechada. Onde se cavou bastante fica uma toca, que não é de ninguém. Entra quem ficar parado em cima dela, se for pequeno que chegue e houver lugar, e cabem quatro. Lá dentro os grandes não o veem nem lhe chegam, e o inverno rigoroso não custa mais, mas quase não se vê cá para fora, não se come fruta e demora-se a sair. Quem lá nasce começa lá dentro. Uma toca vazia dois dias desaba, e uma que se encha de água também. Há no máximo sessenta por ilha, e os bichos sentem a mais próxima. A crónica conta quando uma já leva três anos sempre usada. Em cinco ilhas experimentadas veio das raízes 4% da energia, e poucos bichos usaram as tocas: a cada momento estava lá 1%. Sem esta regra, a ilha vive exatamente a mesma história.

**O cheiro** (só nas ilhas que nascem com ele). Cada bicho deixa o seu cheiro no chão por onde anda, e um corpo grande deixa mais. Guarda-se uma quantidade por cor, das seis que os bichos distinguem, e por pedaço de terra de quatro casas por quatro. Ao fim de um dia normal resta pouco mais de um terço, e ao fim de dois um sétimo. Metade do que se perde leva-o a chuva, por isso dura mais numa seca. Na água não fica nenhum, quem voa não o deixa, e quem está numa toca deixa-o à boca dela. São só dois sentidos: quanto cheira aqui aos da minha cor, contando comigo, e quanto cheira a todas as outras. Não há territórios escritos em lado nenhum, nem prémio ou castigo por entrar na terra alheia: o que cada um faz com isso é com o cérebro. A crónica conta quando uma cor que já teve um décimo da terra fica sem nenhuma, e em cada balanço que parte da terra cheira sobretudo a uma só. Na ilha guardada são mais 9 KB, antes de comprimir. Sem esta regra, a ilha vive exatamente a mesma história.

**A comida guardada** (só nas ilhas que nascem com ela). Quem tem o gene `guarda` e já comeu bem enterra a fruta madura em que toca, em vez de a comer. O gene começa a zero em todos e diz quão longe de cheio se começa: um bocadinho só guarda o que já não cabia, e no máximo guarda-se a partir de metade da energia. Enterrar custa alguma energia e uns instantes quase parado. Debaixo da terra a fruta não envelhece, dura uma estação e meia, e ninguém a vê. Quem tiver fome e a boca aberta desenterra-a: o dono a 30 passos do corpo, os outros só quase em cima. O dono sente quão perto está a mais próxima das suas e de que lado, e mais nada: ninguém o leva até lá. Cada um lembra-se de dez no máximo. A que ninguém for buscar pode rebentar onde está, com os genes da mãe. O balanço de cada ano conta quantas se enterraram, quem as comeu e as árvores que deram, e a crónica conta uma vez a primeira espécie que tirou do que guardou um décimo do que comeu num inverno. Sem esta regra, a ilha vive exatamente a mesma história.

**A limpeza** (só nas ilhas que nascem com ela). Toda a gente junta carraças, mais onde a terra é fértil e no meio de muitos corpos, e na água também. Só quem voa não as apanha. Um corpo limpo demora uns dois dias a encher-se a meio, e elas caem sozinhas ainda mais devagar. Vivem do sangue de quem as leva: engordam à custa da energia dele, e uma carga completa gasta mais metade do que o corpo gasta parado. Quem tiver no máximo três quartos do raio do outro, estiver encostado a ele, de frente, com fome e de boca entreaberta, come-lhas. Com a boca aberta morde, como sempre. A energia não se cria: o que ele ganha saiu do corpo do outro. Não há gene para limpar, nem nada que proteja quem limpa. Os bichos sentem as carraças que têm e as do vizinho mais próximo, e o resto é com o cérebro. A crónica conta se uma espécie chegar a tirar delas um terço do que come. Em cinco ilhas experimentadas isso nunca aconteceu: das carraças veio 0,01% da comida. Sem esta regra, a ilha vive exatamente a mesma história.

**As espécies.** Quando uma cria se afasta demasiado do fundador da sua espécie, funda outra. O cronista só lhe dá importância quando chega a 12 membros vivos.

**O antepassado de todos.** Cada bicho sabe de que linhagem vem. Quando todos os vivos descendem em linha direta do mesmo, a crónica diz quem foi e há quanto tempo viveu, e a contagem recomeça. É a mesma ideia da «Eva mitocondrial» dos humanos.

**O que se mede dos dois lados.** O painel Números usa o mesmo código das experiências (`server/src/sides.ts`): a parte da diferença genética entre bichos de terra que só existe por viverem em lados opostos. Com clima, os lados são as metades oeste e leste; com mar, os dois pedaços de terra que ele separa. Se houver menos de oito bichos de um lado, a medida fica em branco. Mede-se uma vez por estação, com um dado à parte, e por isso não muda a história da ilha. Cada medida demora cerca de 4 milésimos de segundo, 0,2% do tempo que a ilha leva a viver essa estação. Uma ilha antiga começa a medir quando a abres, e o passado fica em branco. As faixas do mar não se guardam: calculam-se, e por isso também aparecem nos anos antigos.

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
