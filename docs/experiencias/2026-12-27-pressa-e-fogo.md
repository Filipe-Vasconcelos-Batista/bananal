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
