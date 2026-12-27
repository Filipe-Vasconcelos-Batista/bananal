# Com o limite das árvores no sítio, elas ficam mais diferentes umas das outras?: critério fixado antes de validar

Escrito em 2026-12-27, antes de correr qualquer das sementes de validação (1921 a 1925).

## A ideia

Há um máximo de árvores que fui eu que pus, para o computador aguentar: 190 numa ilha pequena, 760 num mundo grande. Fui ver quanto tempo os mundos lá passam. Na segunda metade da vida de cada um, a Génesis esteve a 95% desse máximo ou mais em 93% do tempo, a Semana em 85% e a Alvorada em 80%. O Lume, onde há um vulcão, em 10%.

Com o mundo cheio, uma semente só pega se tiver morrido uma árvore, e tanto faz que seja ao lado ou na outra ponta. Uma clareira não vale nada, e estar longe das outras também não. Passa a ser um sorteio, e num sorteio ser diferente não ajuda ninguém.

## Regras congeladas

Uma semente pega com a probabilidade da luz que lhe chega ao chão, ao quadrado. As vizinhas tapam-na como tapam as outras árvores (`server/src/engine/light.ts`), e ela conta como rasteira. O código está em `server/src/engine/clearing.ts`. Fica um máximo quatro vezes maior, só para o computador: se alguma ilha lá chegar, a regra falhou, e di-lo-ei.

A ilha é uma só, com clima, chuva, erva, vento, luz, árvores de segunda versão, peso, fôlego e sementes na barriga.

## Sementes e braços

Cinco ilhas por braço, 25 anos, uma vez cada, emparelhadas. Nos primeiros 5 anos os dois braços são o teto, e a ilha é a mesma, bicho a bicho. O guião confirma-o.

- **lugar**: a semente pega conforme a luz do sítio.
- **teto**: a de sempre.

## A pergunta

**A medida é quanto diferem as árvores vivas umas das outras**, contada todos os dias dos últimos 10 anos: o desvio-padrão da polpa, da casca, da raiz, do clima, da altura e da copa, em média. A época do ano em que dão fruta fica de fora, porque anda à roda e esta conta não a mede bem. É **sim** se «lugar» menos «teto» passar 2,78 erros-padrão para cima, e **ao contrário** se passar para baixo. Se não passar, ou com menos de cinco pares, é **não sei**.

Só para descrever: quantas árvores há, modos de vida, bichos, espécies e a parte das mortes por fome.

## Previsão

Não sei. O limite no sítio dá valor a cair longe e a ser diferente do vizinho. Mas também pode haver menos árvores, e com menos árvores perde-se variedade por acaso.

## Afinação

Só a semente 1926, para ver se a floresta se aguenta e se o guião corre. Em 12 anos com a regra ligada desde o princípio, o número de árvores andou entre 92 e 265. Com o teto andou entre 158 e 190. Não se mudou nenhum número a partir daqui.

## Resultado

Escrito em 2026-12-27, depois de correr as dez ilhas uma vez. Os dois braços partiram da mesma ilha nas cinco sementes. Nos fins de ano nunca se contaram mais de 258 árvores, muito longe das 760 do máximo que ficou para o computador.

Quanto diferem as árvores vivas umas das outras, nos últimos 10 anos:

| Semente | lugar | teto |
| --- | --- | --- |
| 1921 | 0,201 | 0,200 |
| 1922 | 0,218 | 0,211 |
| 1923 | 0,217 | 0,211 |
| 1924 | 0,202 | 0,216 |
| 1925 | 0,201 | 0,200 |

Em média, 0,208 contra 0,207. São 0,09 erros-padrão, e o limite era 2,78. **Não sei.** É quase um empate, e a minha explicação para o que faltava às árvores não ganhou nada com isto.

Só para descrever: houve 209 árvores contra 188, que não se distingue do acaso (2,02 erros-padrão), e 270 bichos contra 232 (3,74). Foram sete medidas a olho, e a pergunta não era essa. Os modos de vida, as espécies e a fome ficaram parecidos.

Mesmo assim fico com a regra nos mundos novos. O máximo era uma coisa minha e não da ilha, e viu-se que a floresta se aguenta sem ele.
