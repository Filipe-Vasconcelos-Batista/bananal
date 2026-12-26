# A evolução quer um cérebro maior?: critério fixado antes de validar

Escrito em 2026-12-25 às 23:57, antes de correr qualquer semente de validação. O ficheiro `2026-12-25-cerebro.md` já existia e é de outra pergunta, por isso este tem outro nome.

## De onde vem a pergunta

Todos os cérebros têm dez neurónios, e numa ilha velha só seis faziam falta. Ser inteligente sem ter em que usar a inteligência não vale nada. Será que a evolução quer um cérebro maior quando o pode ter, e só onde há em que pensar?

## Regras congeladas

- **Os neurónios.** Cabem até 24. Os primeiros bichos nascem com 4. Em 3 de cada 100 crias nasce um neurónio a mais, e noutras 3 perde-se um, tirado à sorte. O último nunca se perde. Não depende do gene da mutação.
- **A cópia.** Um neurónio a mais é a cópia de outro, e os dois ficam com metade da força nas saídas. A cria pensa como a mãe, e só depois a cópia pode mudar sozinha.
- **O cruzamento.** Cada neurónio tem um número de origem, e é por ele que dois pais acertam as peças. Uma peça que só um tem vai com aquela de que foi copiada: ou vêm as duas ou nenhuma. Sem isso, cruzar quem tem a cópia com quem não a tem dava crias com o pensamento estragado. Se já não houver a de origem, vem metade das vezes.
- **As espécies.** Peças com o mesmo número comparam-se uma com a outra. A que só um tem compara-se com aquela de que foi copiada, ou com nada, se o outro também não a tiver. Neurónios desligados não contam.
- **O custo.** Cada neurónio gasta 0,0004 de energia por instante, tenha uso ou não. Um corpo médio gasta parado 0,040, por isso cada um custa 1% disso.

## Braços

Em dois mundos, um **simples** e um em que **a fruta engana** (há em que pensar, ver [aprender](2026-12-25-aprender.md)):

- **cresce**: a regra;
- **mudo**: os neurónios a mais nascem, herdam-se e custam o mesmo, mas ninguém os ouve. O original fica com a força toda;
- **fixo**: os dez neurónios de sempre, de graça. Só serve para a pergunta 4.

## Afinação

Sementes 951 a 956, 20 anos, em **cresce** e **mudo**, nos dois mundos.

1. Com o custo a 1%, que foi o primeiro que experimentei, **cresce** ficou com mais neurónios do que **mudo**: +0,78 (erro-padrão 0,52) no mundo simples e +0,80 (1,04) no da fruta que engana. Nenhuma das diferenças se distingue do acaso.
2. Em **mudo** sobravam 1,3 e 1,9 neurónios inúteis, e pensei que o custo fosse pequeno demais para se sentir. Experimentei 3%. Decidi antes de correr que só ficava se os inúteis descessem pelo menos um terço e ninguém perdesse mais de 10% dos habitantes. Não desceram: passaram, em média, de 1,6 para 2,2. Ficou 1%.

Com 3% apareceu um número que não procurava: onde a fruta engana, **cresce** ficou com menos neurónios do que **mudo**, −2,75 (0,95). No mundo simples foi +0,39 (0,94). Digo-o porque o vi antes de escrever isto. Com o custo que ficou não se viu nada parecido.

A prova direta, com duas metades iguais, deu 50,0% nos dois mundos. Com 1% de custo, quem ouvia o cérebro todo ficou com 79% e 70% dos descendentes contra os calados, e com 68% e 57% contra os devolvidos (ver a pergunta 3).

## Validação

Sementes 961 a 970, 20 anos, uma vez cada, em cada braço e em cada mundo. A unidade é a ilha, emparelha-se por semente, e nada se arredonda antes do fim. Com dez pares, o limite é 2,3 erros-padrão. Se não chegar, a resposta é «não sei».

### Pergunta 1: a evolução quer mais neurónios?

Número médio de neurónios de todos os bichos no fim de cada estação dos últimos dez anos, **cresce** menos **mudo**, em cada mundo. «Sim» se passar 2,3 erros-padrão para cima, «quer menos» se passar para baixo.

Um «sim» pode ter outra razão. Em **cresce** o original e a cópia ficam a meia força, e perder um deles estraga o pensamento. Em **mudo** perder uma cópia não faz mal. Os neurónios podem por isso acumular-se só porque perdê-los custa, sem pensarem melhor. É para separar as duas coisas que a pergunta 3 se faz de duas maneiras.

### Pergunta 2: e só onde há em que pensar?

A diferença da pergunta 1 na fruta que engana, menos a do mundo simples, semente a semente. «Sim» se passar 2,3 erros-padrão para cima.

### Pergunta 3: os neurónios a mais servem para alguma coisa?

No fim, em seis cópias de cada ilha **cresce**, metade dos bichos, tirada à sorte, e todas as suas crias deixam de ouvir os neurónios a mais, que são os que não vêm dos quatro primeiros. Continuam a pagá-los. Durante a prova não nascem nem se perdem neurónios. Meio ano depois conta-se que parte dos descendentes vem de quem ouve o cérebro todo. Duas maneiras:

- **calados**: as saídas deles deixam de contar. Perde-se também a força que o original lhes deu;
- **devolvidos**: cada um devolve a sua força àquele de que foi copiado. Uma cópia igual ao original não faz falta nenhuma: só se perde o que passou a fazer de diferente. Quem já não tem original fica como está.

Em cada mundo, «sim, usam-nos» se **calados** passar os 50% por mais de 2,3 erros-padrão, e «sim, pensam com eles coisas novas» se **devolvidos** também passar.

Verificação: a mesma prova nas ilhas mudas, em que as duas metades são iguais. Se em algum mundo ficar a mais de 2,3 erros-padrão de 50%, desconfio da prova.

### Pergunta 4: faz mal à ilha?

**Cresce** menos **fixo**, em cada mundo, dos anos 3 a 20: habitantes e tempo em que os três modos de vida convivem (5 caçadores, 15 nadadores e 15 terrestres, pelo menos).

- «Faz mal» se uma das duas descer mais de 2,3 erros-padrão.
- «Não faz mal que se note» se o pior caso a 95% (a diferença menos 1,83 erros-padrão) não descer mais de 10 pontos na convivência nem mais de 10% nos habitantes.
- Nos outros casos, «não sei».

## O que espero

Pergunta 1: «não sei» nos dois mundos, porque a diferença é da ordem de um neurónio e o acaso mexe outro tanto. Pergunta 2: «não sei». Pergunta 3: usam-nos, nos dois mundos; que façam coisas novas espero-o no simples, e no outro não aposto. Pergunta 4: «não sei», porque o equilíbrio varia muito de ilha para ilha.

Dê o que der, a regra só existe nas ilhas em que alguém a escolher.

## Notas durante a validação

- **2026-12-26, 00:05.** A sessão reiniciou a meio e parou as corridas. Estavam completas 5 de 60. Quatro ficaram cortadas (961 mudo e fixo, na fruta que engana; 962 mudo e fixo, no mundo simples) e repetiram-se do princípio, com o mesmo código congelado. As outras 51 ainda não tinham começado.
- **2026-12-26, 00:40.** Foi pedido que se fizessem menos provas. A regra foi: se já houvesse mais de metade, acabava-se; se não, ficavam só cinco sementes. Estavam completas 39 de 60, por isso acaba-se a validação como estava escrita, e não se corre mais nada. A decisão tomou-se só pela contagem: até aqui não se olhou para nenhum resultado da validação.
- **2026-12-26, 00:55.** As 60 corridas acabaram sem erros. Os resultados estão no [caderno](../experiencias.md#a-evolução-quer-um-cérebro-maior-quando-o-pode-ter).
