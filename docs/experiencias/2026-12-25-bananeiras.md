# O ADN das bananeiras: critério fixado antes de validar

Escrito em 2026-12-25 às 17:21, antes de correr qualquer semente de validação.

## Regras congeladas

Uma só versão, a primeira. Quatro genes entre 0 e 1. Com todos a 0,5, a árvore é a de sempre. Numa ilha nova, as primeiras árvores têm genes ao acaso.

- **Polpa.** Um fruto tem f = 2^(2×polpa − 1) vezes a energia do normal, de metade ao dobro, e a árvore dá 1/f dos frutos. A semente pega f vezes mais. Assim, nem a comida nem o número de sementes mudam com o gene: se a polpa mudar, é porque os bichos comem mais de uns frutos do que de outros, ou por acaso.
- **Casca.** Depois de maduro, o fruto dura entre 0,6 e 1,4 vezes o normal. Acima de 0,5, os corpos pequenos demoram a abri-lo. A árvore dá até 20% menos frutos, ou até 20% mais se a casca for fina.
- **Raiz.** Na seca, dá entre nada e o dobro do que daria uma árvore média (90% do normal). Fora da seca, dá até 15% menos, ou até 15% mais se a raiz for curta. Quando começa uma seca, uma árvore com a raiz mais curta do que a média pode secar, com probabilidade 0,5 × (1 − 2 × raiz). Fui eu que acrescentei esta última regra, antes de correr qualquer ilha: há uma seca em cada 16 estações e uma árvore vive de 3 a 9 anos, por isso a fruta perdida, sozinha, quase não pesava.
- **Cor.** Não faz nada.

Cada gene muda em metade das crias, com desvio-padrão de 0,08 (0,03 na cor). A reprodução é a que já havia: fruta esquecida e fruta comida, com as mesmas frequências. A cria herda da mãe.

## Afinação

Sementes 501 a 506, 20 anos. As regras não foram mudadas depois de ver os números. Ficaram perto do que havia no número de árvores (139 com ADN e 118 sem, erro-padrão da diferença 28, em 5 sementes). O dobro das secas deu +0,12 na raiz (erro-padrão 0,04). Quase todas as árvores nascem de fruta comida (521 por ilha em 20 anos), e por isso o que os bichos fazem devia contar.

## Sementes e braços

Dez ilhas por braço, sementes 511 a 520, 20 anos, uma vez cada. É o máximo que me foi permitido. Quatro braços: **normal**, **secas** (o dobro da frequência de secas, tiradas às estações normais), **acaso** (a árvore que nasce de fruta comida nasce no mesmo sítio e com a mesma frequência, mas herda de um fruto sorteado entre os que há na ilha, com o peso maturação × f que a semente teria se fosse comida) e **sem** (árvores sem ADN).

Medida dos genes: média das árvores vivas no fim de cada um dos últimos cinco anos. Tudo emparelhado por semente.

## Pergunta 1: adaptam-se ao clima?

«Sim» se a raiz for maior com o dobro das secas do que com secas normais, com a diferença média acima de 2,3 erros-padrão. Se não, «não sei».

## Pergunta 2: adaptam-se aos bichos?

Polpa e casca, **normal** menos **acaso**. Como são duas hipóteses e o efeito pode ser para qualquer lado, cada gene exige uma diferença acima de 2,7 erros-padrão em valor absoluto. Se nenhum passar, «não sei». A cor e a raiz mostram-se, mas não decidem.

## Pergunta 3: faz mal à ilha?

**Normal** menos **sem**, dos anos 3 a 20: habitantes e tempo em que os três modos de vida convivem (5 caçadores, 15 nadadores e 15 terrestres, pelo menos).

- «Faz mal» se uma das duas descer mais de 2,3 erros-padrão.
- «Não faz mal que se note» se o pior caso a 95% (a diferença menos 1,83 erros-padrão) não descer mais de 10 pontos na convivência nem mais de 10% nos habitantes.
- Nos outros casos, «não sei».

Com dez ilhas só se veem efeitos grandes. Dê o que der, o ADN das bananeiras fica desligado por omissão.
