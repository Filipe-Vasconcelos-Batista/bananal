# Quem já sabe viver em terra consegue ficar onde quase ninguém sai do mar?: critério fixado antes de validar

Escrito em 2026-12-27, antes de correr qualquer das sortes de validação (11 a 15).

## A ideia

Na Semana a terra nasceu nua, e mais de trezentos anos depois ainda só vive em terra firme uma pequena parte dos bichos. Na Alvorada, onde a terra nasceu com árvores, vive lá muito mais gente. Há duas explicações possíveis. Ou a terra da Semana não presta para ninguém, ou presta e o que falta é quem lá saiba viver.

Para as distinguir leva-se gente de um mundo para uma cópia do outro.

## Regras congeladas

O guião é `server/src/emigrants.ts`. As dez vidas partem da mesma cópia da Semana, tirada às 9 horas de 27/12, com as regras que ela tinha. Os mundos a sério não são tocados.

Em cada vida põem-se sessenta bichos ao pé de árvores crescidas. Os sítios são os mesmos nos dois braços, e a energia também: 70 em cada 100 da que cada um pode guardar. Depois ninguém lhes mexe durante 4 anos.

- **vindos**: sessenta da Alvorada, das espécies em que mais de 85 em cada 100 estão em terra.
- **daqui**: sessenta tirados à sorte dos que já vivem na Semana.

## Sortes

11, 12, 13, 14 e 15, uma vez cada. Só muda a sorte: a resposta é sobre este mundo, nesta altura dele, e não sobre todos.

## Medida e regra

Conta-se quantos descendentes dos sessenta estão em terra, contando os próprios, em média de todos os dias do último ano. Nos braços «daqui» que tiverem morrido todos, conta zero.

É sim se vindos menos daqui passar 2,78 erros-padrão com as cinco sortes. É «ao contrário» se passar para o outro lado. Senão, não sei.

Só para descrever: quantos são ao todo, quantos bichos há em terra e no mundo, se nadam ou andam melhor, e de que morrem.

## Previsão

Sim. Mas conto que os vindos passem por enchentes e por quase desaparecerem, e não me admirava que numa das sortes acabassem.

## Exploração

A ideia nasceu de uma volta com a sorte 1, antes deste critério. Os sessenta vindos passaram a mais de duzentos, caíram até 18, e ao fim de 4 anos eram 35, com 26 em terra. Dos daqui restavam 3, com 1 em terra. Essa sorte não entra na conta.

## Resultado

**Sim.** Foi corrido uma vez, como estava escrito, e nada mudou depois do critério. No último ano havia em média 41,8 descendentes dos vindos em terra, contra 2,2 dos daqui. A diferença é de 39,65, com erro-padrão 10,49: são 3,78 erros-padrão. A previsão estava certa.

| Sorte | Em terra, vindos | Em terra, daqui | Vivos ao todo, vindos | Vivos ao todo, daqui |
|---|---|---|---|---|
| 11 | 10,8 | 5,9 | 16,0 | 54,6 |
| 12 | 44,0 | 3,3 | 58,0 | 50,3 |
| 13 | 64,1 | 1,5 | 80,9 | 14,3 |
| 14 | 30,9 | 0,0 | 42,0 | 0,0 |
| 15 | 59,3 | 0,0 | 76,0 | 0,0 |

Só para descrever:

- **Em toda a terra havia mais bichos**: 66,6 em média onde chegaram os de fora, e 23,0 onde não.
- **Passaram por enchentes e quase desapareceram, como previ.** Na sorte 15 chegaram a ser 241 e caíram a 41. Na sorte 11, a certa altura, só havia 3 vivos.
- **Os daqui não acabaram todos.** Em três sortes a gente deles continuou, mas no mar.
- **Os vindos têm patas e não perderam o jeito de nadar.** Patas, 0,92 contra 0,52. Jeito de nadar, 0,98 contra 0,99.
- **Morrem sobretudo de fome**, e depois de sede.

O que isto não diz: se ficam para sempre, porque foram quatro anos. Também não diz porque é que os da casa nunca aprenderam em trezentos anos, só que a terra não os impedia. E é um mundo só, visto cinco vezes a partir do mesmo dia.
