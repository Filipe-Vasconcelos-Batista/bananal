# Há medo antes do mal?: critério fixado antes de validar

Escrito em 2026-12-26 às 02:11, antes de correr qualquer semente de validação.

## De onde vem a pergunta

Na ilha cada bicho via o vizinho mais próximo, mas não sabia o que ele estava a fazer, nem se lembrava do que lhe tinham feito os parecidos com ele. Dei-lhe essas duas coisas. Será que quem já foi mordido por uma cor se afasta de um desconhecido dessa cor, antes de ele lhe morder?

## Regras congeladas

- **O que o outro faz.** Um sentido diz se o vizinho mais próximo vem ou vai, só pelo que ele próprio anda. Outro diz se mordeu alguém no último segundo.
- **A opinião.** Cada bicho guarda uma opinião sobre cada uma de seis famílias de cores, de −1 a 1, e sente a que tem da cor do vizinho. Nunca é sobre a espécie: quem tiver a cor de outros pode passar por eles. Uma dentada puxa-a para baixo, tanto mais quanta saúde tirar: perder um quarto da saúde já convence quase dois terços. Estar perto de alguém que não anda a morder puxa-a para cima, muito devagar. Esquece-se um quinto por dia.
- **A novidade.** Um sentido vale 1 se a cor do vizinho é nova, e desce em poucos segundos ao pé dela.
- Tudo começa a zero em cada cria e morre com o bicho. A memória não custa nada, porque todos a têm por igual.
- Ninguém lhes diz o que fazer com isto.

São quatro entradas no cérebro, e não três: o que o outro faz precisou de duas.

## Braços

- **certo**: a regra;
- **baralhado**: tudo igual, mas cada bicho sente a opinião que tem de outra cor, sempre a mesma troca durante a vida. A opinião existe e mexe-se da mesma maneira, só não diz a verdade sobre quem está à frente.

## Afinação

Uma só volta, sementes 1031 a 1033, 12 anos, nos dois braços e na ilha de sempre. Ficava com os valores se a regra não custasse mais de 25% dos habitantes e se pelo menos 5% dos bichos tivessem má opinião de alguma cor. Ficaram à primeira: 229 habitantes contra 258 na ilha de sempre, e 57% com má opinião de alguma cor.

Vi nessas três ilhas a medida da pergunta, e digo-o porque foi antes de escrever isto: certo menos baralhado deu 0,015, 0,037 e −0,039. Vi também que contava o mesmo desconhecido muitas vezes, sempre que voltava a ser o mais próximo. Mudei isso: cada par conta uma vez só, a primeira. Não voltei a correr a afinação com a medida nova.

## Validação

Sementes 1041 a 1045, 25 anos, uma vez cada, em cada braço. A unidade é a ilha, emparelha-se por semente, e nada se arredonda antes do fim. Com cinco pares, o limite é 2,78 erros-padrão.

### A pergunta

Nos últimos dez anos, só contam bichos que já foram mordidos alguma vez. A primeira vez que um deles vê, como vizinho mais próximo, alguém de outra espécie que nunca o mordeu, e que ainda não lhe está encostado, mede-se durante um segundo quanto anda para longe do sítio onde o outro estava, em partes da sua velocidade máxima. Se for mordido antes do fim, a medida acaba aí. Faz-se a média para os desconhecidos com uma cor que já o mordeu, e para os de outra cor. O **medo** é a primeira menos a segunda.

Compara-se o medo em **certo** menos **baralhado**.

- «Sim» se passar 2,78 erros-padrão para cima.
- «Ao contrário» se passar para baixo.
- Nos outros casos, «não sei».

Uma ilha com menos de 200 encontros de um dos dois tipos, em qualquer dos braços, fica de fora com o seu par, e diz-se. O limite passa então a ser o de menos pares: 3,18 com quatro e 4,30 com três. Com menos de três, a resposta é «não sei».

### Só para descrever

A parte dos vizinhos vistos que é de outra espécie, nos últimos dez anos. Dos anos 3 a 25, habitantes, número de espécies com nome e tempo com caçadores (5), nadadores (15) e terrestres (15). Destes números não tiro conclusões.

## O que espero

«Não sei». A opinião está lá e muda depressa, mas para servir de alguma coisa o cérebro tem de ligar esse sentido à volta que dá, e o lado para onde fugir vem noutra entrada. Numa rede tão pequena isso é difícil de acertar em 25 anos. E quem vive cercado de uma cor que morde não ganha muito em fugir de todos os que a têm.

Dê o que der, a regra só existe nas ilhas em que alguém a escolher.

## Notas depois da validação

- As 10 corridas acabaram sem erros, à primeira, e nenhuma ilha ficou de fora. Resposta: **sim**, por pouco: +0,041, com erro-padrão 0,014 (2,97 erros-padrão). Enganei-me na previsão. Os resultados e os avisos estão no [caderno](../experiencias.md#há-medo-antes-do-mal).
- Só depois de ver os números reparei que o controlo não é neutro: uma memória baralhada pode empurrar para o lado errado, e três quartos da diferença são esse lado abaixo de zero. O critério ficou como estava.
- Enquanto a validação corria mudei o limiar da notícia de que duas espécies se evitam. Não mexe na ilha nem nestes números.
