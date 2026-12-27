# A pressa compensa onde há fogo?: critério fixado antes de validar

Escrito em 2026-12-27, antes de correr qualquer das sementes de validação (1981 a 1985).

## A ideia

As árvores nascem rasteiras e crescem, e um gene, `pressa`, diz de que madeira se fazem. A leve cresce depressa ao sol e vive poucos anos. A densa demora, dura e aguenta melhor a sombra. Em cinco ilhas sem fogo ganhou a densa.

O fogo pode mudar isso de duas maneiras. Abre clareiras, e é ao sol que a leve cresce mais. E mata grandes e pequenas sem olhar à madeira: onde se morre cedo na mesma, ser feita para durar vale menos. Não há regra nova nem se mexeu no motor.

## Regras congeladas

Os números estão em `server/src/engine/sapling.ts` e `server/src/engine/fire.ts`. O guião é `server/src/tinder.ts`.

A ilha é pequena, com o clima, a chuva, a erva, o vento, a luz, as clareiras, as árvores de segunda versão, o peso, o fôlego e as sementes na barriga da experiência anterior sobre a pressa. Da experiência do fogo vem o mato já meio fechado à partida e três vezes mais secas. O mato que se come ou se pisa fica como estava, para haver o que arder. A pressa das primeiras árvores é ao acaso, de 0 a 1. Tudo isto é igual nos dois braços.

## Sementes e braços

Cinco ilhas por braço, 30 anos, uma vez cada, emparelhadas. Nos primeiros 5 anos nada pega e cada árvore vive com a pressa de outra à sorte, nos dois braços. A ilha é por isso a mesma, bicho a bicho, e o guião confirma-o. Daí em diante cada árvore vive com a sua pressa.

- **fogo**: caem raios, e o mato seco arde.
- **sem**: a mesma ilha, com o mato, o gene da cortiça e o que ele custa, mas não cai raio nenhum.

O fogo traz o mato e a cortiça, e por isso estão nos dois lados. A cinza só conta onde há estrume, e aqui não o há em nenhum. O que muda por arder, como haver menos mato, menos árvores e mais luz, faz parte da pergunta.

## A pergunta

**A medida é a pressa média das árvores crescidas**, vista todos os dias dos últimos 10 anos. É **sim** se «fogo» menos «sem» passar 2,78 erros-padrão para cima, e **ao contrário** se passar para baixo. Se não passar, ou com menos de cinco pares, é **não sei**.

Só para descrever: árvores apanhadas e mortas pelo fogo por ano, árvores vivas, luz onde nascem, cortiça, mato, bichos e espécies.

## Uma armadilha

Uma árvore densa vive até quatro vezes mais do que uma leve. Sem fogo, as densas acumulam-se entre as crescidas. Com fogo morrem quase todas antes disso, e a média das vivas sobe mesmo que as sementes não tenham mudado em nada. Isso é o fogo a escolher quem está de pé, e conta para a resposta. Mas não é o mesmo que a pressa passar a deixar mais filhas.

Para as distinguir vejo, ao lado, a pressa **das que pegaram** nos últimos 10 anos, no dia em que pegaram. Todas têm aí a mesma idade, e nenhuma teve tempo de se acumular. Se a diferença entre braços também estiver nelas, e do mesmo tamanho, a pressa espalhou-se de geração em geração. Se só estiver nas crescidas, é a média de uma floresta mais nova. Vejo ainda a idade das crescidas, e a pressa das que o fogo matou contra a das que morreram de outra maneira. Isto não muda a resposta, só o que se pode dizer dela.

## Previsão

Sim. Com fogo, em duas ilhas, morre perto de uma árvore em cada cinco por ano, e viver muito deixa de valer. Espero que se veja também nas que pegam. O que pode estragar isto é a sorte: com menos árvores, o gene anda mais ao acaso.

## Afinação

Sementes 9041 e 9042, fora da validação. Mudei uma coisa só: o mato. Primeiro deixei os bichos comê-lo e parti-lo, e quase nada ardeu. Nos últimos 10 anos o fogo matou 9,4 e 0,8 árvores por ano, em 350 e 275. Com o mato intacto matou 28,9 e 38,9 por ano, em 129 e 183.

Vi a medida antes de escrever isto. Com o mato comido deu 0,334 e 0,427 com fogo, contra 0,339 e 0,238 sem ele. Com o mato intacto só corri o braço com fogo, para ver se ardia, e deu 0,488 e 0,421. A medida e o limite já estavam escolhidos, e nenhum destes números conta para a resposta.

## Resultado

Escrito em 2026-12-27, depois de correr as dez ilhas uma vez. Os dois braços partiram da mesma ilha nas cinco sementes.

Pressa média das árvores crescidas, nos últimos 10 anos:

| Semente | fogo | sem | diferença |
| --- | --- | --- | --- |
| 1981 | 0,523 | 0,403 | 0,120 |
| 1982 | 0,361 | 0,305 | 0,056 |
| 1983 | 0,247 | 0,184 | 0,063 |
| 1984 | 0,491 | 0,310 | 0,181 |
| 1985 | 0,323 | 0,336 | −0,013 |

Em média, 0,389 contra 0,308. A diferença é 0,082, com um erro-padrão de 0,032. São 2,52 erros-padrão, e o limite era 2,78. **Não sei.** A previsão era sim, e não chegou. Foi para cima em quatro ilhas das cinco.

**A armadilha.** Nas que pegaram, vistas nesse dia, a pressa foi 0,408 com fogo e 0,361 sem ele. A diferença é 0,047, pouco mais de metade da outra, com um erro-padrão de 0,038: são 1,23. O resto, 0,035, aparece só entre pegar e estar crescida. Sem fogo as crescidas têm menos 0,053 de pressa do que as que pegam, porque as densas se acumulam, e com fogo só menos 0,018. As crescidas têm em média 4,0 anos com fogo e 5,6 sem ele. Uma boa parte do que se viu pode ser, portanto, só uma floresta mais nova, e não se mostrou que a pressa passe a deixar mais filhas.

O fogo mata sem olhar à madeira: as crescidas que ele matou tinham 0,383 de pressa, quase o mesmo que as 0,389 das que estavam de pé.

Só para descrever, em médias dos últimos 10 anos:

| | fogo | sem | diferença | em erros-padrão |
| --- | --- | --- | --- | --- |
| árvores que o fogo apanhou, por ano | 48,9 | 0 | 48,9 | 7,47 |
| dessas, as que morreram | 36,0 | 0 | 36,0 | 7,45 |
| árvores vivas | 228 | 294 | −66 | −4,26 |
| dessas, as crescidas | 125 | 177 | −52 | −4,28 |
| pressa das que pegaram | 0,408 | 0,361 | 0,047 | 1,23 |
| luz onde pegaram | 0,632 | 0,525 | 0,107 | 4,01 |
| cortiça | 0,102 | 0,071 | 0,031 | 1,85 |
| terra tapada pelo mato, em cada cem | 39 | 53 | −14 | −12,87 |
| bichos | 220 | 290 | −70 | −2,64 |
| espécies | 7,0 | 11,1 | −4,1 | −3,97 |

- **Houve fogo que chegasse.** Morreram queimadas 36 árvores por ano, em 228, e a luz onde as novas pegam subiu.
- **A paciência não deixou de ganhar em todo o lado.** Ao fim do quinto ano, quando o fogo começou, a pressa andava entre 0,443 e 0,528. Com fogo, em três ilhas ficou bem abaixo disso, em 0,361, 0,247 e 0,323.
- **Com fogo houve menos espécies de bichos**, nas cinco ilhas. Não era a pergunta, vi muitas medidas ao mesmo tempo, e com menos bichos também se esperam menos espécies.

O que isto não diz: que o fogo não conte para a pressa. A diferença ficou perto do limite, e cinco ilhas podem não chegar. Também não se pode juntar mais ilhas agora até passar: seria preciso outra experiência, com sementes novas e o número delas decidido antes. E a pergunta melhor para essa é a pressa das que pegam, onde a idade não engana.
