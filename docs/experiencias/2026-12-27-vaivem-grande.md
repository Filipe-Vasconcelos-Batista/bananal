# E num mundo maior, a mudança que se repete guarda variedade?: critério fixado antes de validar

Escrito em 2026-12-27, antes de correr qualquer das sementes de validação (1971 a 1975).

## A ideia

Em [cinco ilhas pequenas](2026-12-27-vaivem.md) a mudança repetida pareceu guardar mais modos de vida, mas a diferença ficou aquém do limite: 2,01 erros-padrão. Não junto ilhas a essa conta. Faço uma conta nova, com ilhas novas, num mundo quatro vezes maior. Num sítio pequeno, um modo de vida que perde não tem para onde ir. Num maior pode aguentar-se num canto até a fruta voltar a mudar.

## Regras congeladas

O mesmo guião, `src/flux.ts`, sem mudar uma linha. Só muda o tamanho: `MUNDO=2` e `TERRA=ilhas`.

## Sementes e braços

Cinco mundos por braço, 35 anos, uma vez cada, emparelhados. Os braços são os mesmos: **alterna** muda de cinco em cinco anos, e **fica** muda uma vez só. Nos primeiros 10 anos são o mesmo mundo.

## A pergunta

A medida e o limite são os mesmos: `evenWays`, todos os dias dos últimos 20 anos. É **sim** se «alterna» menos «fica» passar 2,78 erros-padrão para cima, **ao contrário** se passar para baixo, e **não sei** se não passar ou se houver menos de cinco pares.

Conta só esta experiência. As cinco ilhas pequenas não entram, seja qual for o resultado. E se der sim, diz respeito a mundos deste tamanho: não ponho lado a lado mundos grandes e pequenos, por isso não fico a saber se foi o tamanho que ajudou.

## Previsão

Sim, com menos diferença do que nas pequenas. Num mundo com mais sítios os modos de vida já se aguentam melhor sem ajuda.

## Afinação

Nenhuma.

## Resultado

Escrito em 2026-12-27, depois de correr os dez mundos uma vez. Nos primeiros dez anos os dois braços foram iguais nas cinco sementes.

Modos de vida de facto, em média, nos últimos 20 anos:

| Semente | alterna | fica | diferença |
| --- | --- | --- | --- |
| 1971 | 5,105 | 4,862 | 0,243 |
| 1972 | 4,030 | 4,568 | −0,538 |
| 1973 | 4,700 | 4,454 | 0,246 |
| 1974 | 5,381 | 6,661 | −1,280 |
| 1975 | 5,630 | 6,155 | −0,525 |

Em média, 4,969 contra 5,340. A diferença é −0,371, com um erro-padrão de 0,286. São −1,30 erros-padrão, e o limite era 2,78. **Não sei.**

A minha previsão era sim, e o que se vê aponta para o outro lado, em três dos cinco mundos. A contagem do costume também: 6,298 contra 7,085 (−2,33). Onde a mudança não parava houve menos bichos nos últimos 20 anos, 822 contra 1014 (−2,99). Isto era só para descrever e não responde a nada, mas faz sentido: metade do tempo a fruta comia-se verde, quando vale menos.

Nas ilhas pequenas apontava para o sim e aqui aponta para o não. O mais simples é que não haja efeito que se veja com cinco mundos.
