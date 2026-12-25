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

A diferença principal é de 30 pontos (erro-padrão 4,7) e apareceu nas 12 ilhas. Separar chega para criar espécies: em vinte anos, os dois lados quase deixaram de ter alguma em comum. O que isto **não** mostra é que cada lado se tenha adaptado ao sítio onde ficou, porque o acaso, sozinho, também afasta quem não se cruza.

## Uma catástrofe abre espaço a algo novo?

Aqui não o consegui mostrar. A mesma ilha segue três caminhos a partir do ano 10: nada acontece, morrem nove em cada dez ao acaso, ou desaparece só a espécie mais numerosa. Doze ilhas (sementes 441 a 452), critério fixado antes de correr: cinco anos depois, que parte dos vivos é de espécies que não existiam no dia do corte?

| | Nada | Morrem 9 em 10 | Sem a dominante |
|---|---|---|---|
| Espécies novas ao fim de 1 ano | 19% | 35% | 25% |
| **Ao fim de 5 anos (medida principal)** | **85%** | **89%** | **79%** |
| Bichos vivos ao fim de 1 ano | 150 | 166 | 152 |

Ao fim de cinco anos não há diferença que se distinga do acaso (+4 e −6 pontos, com erros-padrão de 6 e 5). A medida foi mal escolhida: esta ilha renova-se tão depressa que, mesmo sem catástrofe, quase tudo já é novo ao fim de cinco anos. O salto do primeiro ano é grande, mas não era a pergunta combinada, e com poucos sobreviventes a ilha volta a criar bichos ao acaso, o que pode explicar parte dele. O que se vê bem é a recuperação: de cerca de 13 sobreviventes, a população volta ao normal num ano.

## Repetir

```sh
./dev.sh server node src/reflex.ts 1 7        # semente, anos
./dev.sh server node src/signal.ts 401 10 4 1 # semente, anos, provas, anos de cada prova
./dev.sh server node src/divide.ts 421 10 20   # semente, anos antes e depois da parede
./dev.sh server node src/disaster.ts 441 10 20 # semente, anos antes e depois do corte
./dev.sh server node src/balance.ts 31 10     # semente, anos; junta «x 1» para ligar os parasitas
./dev.sh server node src/arena.ts 1 1 8 4 1   # semente, ano antigo, ano recente, repetições, anos de prova
```
