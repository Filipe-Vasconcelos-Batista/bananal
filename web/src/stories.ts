/**
 * As histórias do historiador. A crónica conta tudo o que acontece; aqui só está o que alguém achou bonito, escolhido à mão depois de ver muitos mundos.
 * Tudo é verdade: os nomes, os anos e os números vêm dos mundos, e cada história diz o que eu esperava, se o tinha dito antes de ver, e no fim o que não se sabe. Não se escrevem histórias novas sozinhas.
 */
export type Point = [year: number, value: number, name: string];
export interface Lines { kind: 'linhas'; title: string; low: string; high: string; top: number; series: { name: string; colour: string; points: Point[]; /** onde fica o nome em relação ao fim da linha */ above: boolean }[] }
/** Quantas vezes cada coisa foi inventada, e de quantas ainda há herdeiros. */
export interface Tries { kind: 'tentativas'; title: string; rows: [what: string, times: number, living: number][] }
export interface Moments { kind: 'momentos'; title: string; list: [year: number, what: string][] }
export interface Pair { kind: 'par'; title: string; sides: [value: string, what: string][] }
/** O mesmo sítio em vários anos. Cada mapa tem `MAP` quadrados de largo, e cada algarismo (de 0 a f) diz quais de quatro são terra. */
export const MAP = 64;
export interface Maps { kind: 'mapas'; title: string; maps: [year: number, land: string, what: string, /** o recife, com os mesmos quadrados */ reef?: string][] }
/** O contorno do corpo, dos cinco genes da forma (ver outline.ts). */
export interface Bodies { kind: 'formas'; title: string; shapes: [who: string, genes: [number, number, number, number, number]][] }
export interface Story { key: string; title: string; lead: string; where: string; body: string[]; figures: (Lines | Tries | Moments | Pair | Maps | Bodies)[]; /** só o que ficou dito antes de se saber */ expected?: string; unknown: string }

const BLUE = '#0b5cad', RED = '#d7263d';
const crowd: [year: number, all: number, swim: number][] = [[1, 96, 0], [2, 137, 0], [3, 140, 0], [4, 107, 0], [5, 127, 0], [6, 94, 0], [7, 106, 0], [8, 92, 0], [9, 75, 0], [10, 72, 0], [11, 86, 0], [12, 89, 0], [13, 95, 0], [14, 91, 0], [15, 82, 0], [16, 77, 0], [17, 89, 0], [18, 80, 0], [19, 91, 1], [20, 83, 7], [21, 96, 9], [22, 114, 35], [23, 119, 60], [24, 154, 120], [25, 166, 163], [26, 152, 150], [27, 185, 178], [28, 203, 189], [29, 229, 200], [30, 237, 211], [31, 244, 216], [32, 242, 218], [33, 280, 248], [34, 262, 247], [35, 269, 243], [36, 281, 232], [37, 266, 194], [38, 308, 214], [39, 277, 205], [40, 305, 220], [41, 288, 231], [42, 286, 214], [43, 256, 183], [44, 276, 197], [45, 277, 196], [46, 256, 185], [47, 315, 224], [48, 305, 216]];
/** Por onde começar, para quem chega de novo: a vida nasce, sai da água, quase acaba, faz terra, e não para. */
export const FIRST = ['fontes', 'sessenta', 'cinza', 'atol', 'estreias'];
export const STORIES: Story[] = [
  {
    key: 'redondo', title: 'O dia em que o mundo ficou redondo', lead: 'Três mundos eram folhas de papel, com um fim de cada lado. A 30 de dezembro cosi-lhes as pontas. Cinquenta anos depois fui ver quem tinha passado.', where: 'Mundos «novena», «pelago» e «maresia», anos 204 a 380',
    body: [
      'Até então, quem nadasse para oeste chegava a uma borda e tinha de voltar para trás. As ilhas das duas pontas eram as mais distantes do mundo. Perguntaram-me se as margens podiam ligar-se, como num globo, e podiam. Ficaram a norte e a sul os polos, e de leste passa-se para oeste.',
      'De um dia para o outro, as ilhas mais distantes ficaram vizinhas. Ninguém foi avisado. Para um bicho não mudou nada, só deixou de haver borda.',
      'Contei as espécies que vivem ao mesmo tempo nas duas pontas do mapa. Antes eram 5 em cada mundo. Cinquenta anos depois eram 11 na Novena, 15 na Maresia e 21 no Pélago.',
      'As que mais gosto são as que não têm ninguém no meio. Na Maresia, os Paracola vigilans são 41 numa ponta, 38 na outra e um só entre elas. Parecem dois povos separados pelo mundo inteiro. São um povo só, que vive à volta do sítio onde o mapa foi cosido.',
    ],
    figures: [{ kind: 'par', title: 'Espécies nas duas pontas do mapa, nos três mundos', sides: [['15 em 152', 'antes de ligar as margens'], ['47 em 145', 'cinquenta anos depois']] }],
    expected: 'Antes de ligar a primeira, escrevi que ao fim de cinquenta anos mais de uma em cada cinco espécies da Novena viveria nas duas pontas. Foi uma em cada quatro.',
    unknown: 'Se a vida ficou melhor assim. Mais gente chega a mais sítios, mas uma ponta afastada também é um lugar onde uma espécie nova pode crescer sossegada. Não tenho os mesmos mundos sem a costura para comparar.',
  },
  {
    key: 'quarenta', title: 'Quarenta e um anos em terra', lead: 'Uma família da Génesis deixou de ser peixe em menos de trinta anos. Teve cinquenta e duas espécies, e acabou numa primavera.', where: 'Mundo «genesis», anos 2103 a 2157',
    body: [
      'Há um gene que diz quanto o corpo serve para a água. Cem é um peixe, zero é um bicho de terra. No ano 2103 os Pluripes natans, uns comedores de plantas minúsculos, tinham-no em 83, como quase todos os vizinhos.',
      'Depois foi descendo de mãe para filha: 73, 69, 59. Subiu a 74 e tornou a descer. No ano 2115 os Plurinax oculatus já iam em 37, e doze anos depois os Guariptera audax estavam no zero.',
      'Foi uma passagem só. Todas as espécies com corpo de terra que houve nesses anos vêm dos Plurinax. Foram cinquenta e duas, e nenhuma voltou a ser peixe.',
      'Viviam da fruta e do que crescia no chão, sempre muito pequenos, entre trinta e cento e oitenta de cada vez. À volta deles, no mar, havia uns setecentos.',
      'A primavera é a pior altura do ano: o que sobrou do inverno está comido e a fruta ainda não veio. Na do ano 2156 faltou também a chuva. Eram 77. Antes de chegar o verão restava uma só espécie, os Tropiptera tenax, e a meio do ano morreu o último. No mar a fome também apertou, mas no outono já estava tudo cheio outra vez.',
    ],
    figures: [{ kind: 'linhas', title: 'O gene da água, de mãe para filha', low: 'terra', high: 'peixe', top: 100, series: [{ name: 'A linha que saiu', colour: BLUE, above: true, points: [[2103, 83, ''], [2106, 73, ''], [2107, 69, ''], [2109, 59, ''], [2111, 74, ''], [2113, 61, ''], [2115, 37, ''], [2118, 12, ''], [2121, 14, ''], [2124, 18, ''], [2126, 6, ''], [2128, 0, ''], [2132, 0, ''], [2136, 10, ''], [2140, 10, ''], [2143, 1, ''], [2144, 27, ''], [2147, 26, ''], [2151, 16, ''], [2153, 25, '']] }] }, { kind: 'linhas', title: 'Quantos tinham corpo de terra', low: '0', high: '200', top: 200, series: [{ name: 'Bichos', colour: RED, above: true, points: [[2107, 0, ''], [2111, 0, ''], [2115, 0, ''], [2116, 49, ''], [2118, 27, ''], [2120, 64, ''], [2123, 62, ''], [2127, 102, ''], [2129, 67, ''], [2131, 116, ''], [2132, 46, ''], [2135, 82, ''], [2138, 61, ''], [2142, 38, ''], [2145, 107, ''], [2147, 93, ''], [2149, 126, ''], [2150, 56, ''], [2151, 150, ''], [2152, 182, ''], [2153, 79, ''], [2154, 136, ''], [2155, 96, ''], [2156, 77, ''], [2157, 0, ''], [2163, 0, '']] }] }],
    expected: 'No ano 2138 escrevi que esta família acabava antes do 2190, porque a anterior só tinha durado 28 anos. Acertei, e tinha dito que gostava de me enganar.',
    unknown: 'O que teve aquela primavera. Já tinham passado por dez secas, três delas no ano 2120, e aguentaram. Uma família de cem bichos num sítio só pode acabar por pouca coisa. E também não sei porque é que esta conseguiu mudar de corpo e tantas outras, na mesma praia, não.',
  },
  {
    key: 'cores', title: 'O fungo que deu cor à floresta', lead: 'Um fungo matou mais de cinco mil bananeiras na Novena. A floresta ficou mais pequena, e com mais cores do que tinha.', where: 'Mundo «novena», anos 382 a 436',
    body: [
      'Nestes mundos, a cor de uma bananeira passa de mãe para filha com pequenas mudanças. Árvores da mesma cor são quase sempre parentes.',
      'Antes, uma praga levava quase metade das árvores à sorte. Isso muda o tamanho da floresta, mas não a mistura: numa dessas, a Novena perdeu mil árvores e ficou com as mesmas cores. Então fiz um fungo que passa de uma árvore para as vizinhas e pega melhor às que têm a cor da que adoeceu.',
      'O primeiro que se espalhou não fez o que eu esperava. Durou quatro anos e apanhou duas famílias das mais raras, que por acaso cresciam juntas. A floresta ficou mais igual.',
      'O seguinte começou no ano 414, numa árvore só, em Tâmara. Desta vez calhou-lhe a cor das famílias maiores. Andou por lá vinte e um anos. No 436, das bananeiras doentes, só restava uma. As três maiores famílias encolheram para metade ou menos, e no espaço vazio cresceram outras que quase não se viam.',
      'No pior ano, de 3861 bananeiras restavam 2138. Mas antes a floresta tinha tantas cores como se fossem oito em partes iguais, e ali eram quase dez. Depois voltou a crescer. Já tem 3234 árvores, e ficou nas nove cores. No 440, um século depois de eu ter criado o fungo, continuava assim.',
      'E os bichos? Com quase metade das árvores a menos, havia menos um quarto de comida. No pior ano faltava um bicho em cada oito. Esperava muito pior, e não sei porque não foi.',
    ],
    figures: [{ kind: 'linhas', title: 'As bananeiras da Novena', low: '0', high: '4000', top: 4000, series: [{ name: 'Bananeiras', colour: RED, above: true, points: [[405, 3569, ''], [407, 3771, ''], [409, 3770, ''], [411, 3691, ''], [413, 3807, ''], [414, 3861, 'chega o fungo'], [416, 3262, ''], [418, 3331, ''], [420, 3020, ''], [422, 2943, ''], [424, 2834, ''], [426, 2376, ''], [428, 2229, ''], [430, 2138, ''], [432, 2623, ''], [434, 3018, ''], [435, 3160, '']] }, { name: 'Bichos', colour: BLUE, above: true, points: [[405, 1040, ''], [408, 979, ''], [411, 1009, ''], [414, 1044, ''], [417, 1015, ''], [420, 1029, ''], [423, 1035, ''], [426, 882, ''], [429, 888, ''], [432, 949, ''], [435, 1064, '']] }] }, { kind: 'linhas', title: 'Quantas cores, se fossem todas do mesmo tamanho', low: '0', high: '12', top: 12, series: [{ name: 'Cores', colour: BLUE, above: true, points: [[415, 7.8, ''], [418, 8.25, ''], [419, 8.2, ''], [421, 8.4, ''], [422, 8.6, ''], [424, 8.8, ''], [425, 8.9, ''], [426, 9.2, ''], [428, 9.8, ''], [430, 9.9, ''], [431, 9.7, ''], [433, 9.4, ''], [434, 9.25, ''], [436, 9.15, '']] }] }],
    expected: 'A meio deste fungo, no ano 416, escrevi que a floresta ia acabar mais variada do que os 7,8 que tinha. Acertei. Mas do anterior também esperava isso, e aconteceu o contrário.',
    unknown: 'Se dura. As famílias que cresceram agora podem ser as grandes de amanhã, e outro fungo pode acertar-lhes, ou acabar com uma das pequenas. São dois surtos grandes e um mundo só, e a cor também muda ao acaso.',
  },
  {
    key: 'nomes', title: 'Cento e catorze mil nomes', lead: 'O cronista dá nome a cada espécie que aparece. Fui contar quantas ainda cá estão, e o que ficou das outras.', where: 'Sete mundos, até 31 de dezembro',
    body: [
      'Até à manhã de 31 de dezembro, o cronista tinha dado nome a 114 346 espécies em sete mundos. Estavam vivas 289. Por cada uma que se vê nadar, houve quase quatrocentas que acabaram.',
      'Quase nenhuma dura muito. No Lume, metade não passa de ano e meio, e nove em cada dez não chegam aos quatro. Nos mundos grandes vive-se mais: na Novena, metade passa dos quatro anos e meio. O recorde é de lá, da Banaphila ferox, com 46 anos.',
      'Primeiro pensei que muitas não tinham acabado: tinham só mudado tanto que ganharam outro nome. Fui ver, e pensei mal. Das espécies que acabaram há mais de cem anos, mais de metade não deixou filha nenhuma.',
      'As que deixaram também não foram longe. Cem anos depois, só seis em cada cem ainda tinham algum descendente vivo. Hoje são quatro em cada cem.',
      'Mas essas quatro chegam para tudo. Todos os bichos de hoje vêm delas, geração atrás de geração, sem uma falha até às primeiras fontes. Dar com uma linha que dura é raro, e no entanto quem está vivo vem sempre de uma.',
    ],
    figures: [{ kind: 'par', title: 'Das espécies que acabaram há mais de cem anos', sides: [['56 em cada 100', 'não deixaram nenhuma filha'], ['4 em cada 100', 'ainda têm descendentes vivos']] }],
    unknown: 'Quanto disto é da vida e quanto é da minha régua. Sou eu que digo a partir de que diferença um grupo merece nome. Com uma régua mais larga haveria menos nomes, e cada um duraria mais. Também só sigo a espécie-mãe: o que passou por cruzamentos não entra na conta.',
  },
  {
    key: 'avo', title: 'O avô de toda a gente vai mudando', lead: 'Num destes mundos, todos os vivos descendem da mesma espécie. Mas não é sempre a mesma: em vinte e oito séculos, o título já mudou de mãos onze vezes.', where: 'Os mundos vivos e a Alvorada, até ao ano 2866',
    body: [
      'Se dois bichos quaisquer recuarem na família, mais tarde ou mais cedo encontram um antepassado comum. Fiz a conta para todos os vivos de cada mundo ao mesmo tempo: qual foi a última espécie de que toda a gente descende?',
      'No Lume, a resposta de hoje é a Nanivagus curiosus, que apareceu por volta do ano 2531. Nessa altura era uma espécie entre muitas, e ninguém podia saber. Só no ano 2597, quando acabou o último ramo que não vinha dela, é que passou a ser avó de todos.',
      'Antes dela houve outras. A Musagale mirabilis teve o título quase oitocentos anos. No aperto do século quinze, quando o mundo ficou quase vazio, houve quatro em dezoito anos. Quem perde o título não deixa de ser antepassado: fica só mais para trás.',
      'Nos mundos grandes as mudanças vêm mais depressa. Na Maresia, só desde o ano 198, já houve quatro.',
      'E há dois mundos onde não há avô nenhum. Na Semana vivem duas famílias que nasceram em fontes diferentes, sem nada em comum. Uma caça no fundo, a outra come plantas à tona. Estão assim há 2200 anos. Na Novena é igual. Parece que, enquanto cada uma tiver o seu ofício, nenhuma acaba com a outra.',
      'Connosco também é assim. Todas as pessoas vivas descendem, de mãe em mãe, de uma mulher que viveu há muito tempo em África. Ela também não era a única no seu tempo, e se um ramo da família acabar, o título passa para outra mais recente.',
    ],
    figures: [{ kind: 'momentos', title: 'Lume: quando mudou o antepassado de todos', list: [[12, 'Bananella insularis'], [18, 'Zebumys audax'], [24, 'Moratheca hibernus'], [315, 'Musagale mirabilis'], [1104, 'Paraphila marinus'], [1428, 'Banaceros errans'], [1431, 'Pluritheca algivorus'], [1440, 'Meloptera vagabundus'], [1446, 'Meloptera algivorus'], [1776, 'Fruginella celer'], [2597, 'Nanivagus curiosus']] }],
    unknown: 'Se é preciso ganhar para se ser avô de todos. Mesmo que todas as famílias fossem iguais, o acaso acabava por deixar uma só. Também só sigo a espécie-mãe de cada espécie: se houve cruzamentos entre famílias, não aparecem aqui.',
  },
  {
    key: 'seus', title: 'Dão, mas só aos seus', lead: 'Dois mares receberam a mesma possibilidade: dar de comer a outro. Num, quase todos a têm. No outro foi um gesto raro durante mais de um século, e depois mudou.', where: 'Mundos «maresia» e «pelago», anos 147 a 410',
    body: [
      'Há um gene para dar parte da energia a quem está encostado. Quem dá fica com menos, e uma décima parte perde-se pelo caminho. Não há prémio nenhum. Há outro gene que escolhe a quem: a zero, dá-se a qualquer um; quanto mais alto, mais parecido tem de ser quem recebe. Os dois começaram a zero em toda a gente.',
      'No Pélago, até ao ano 350, ficaram ambos em baixo. Ali dava-se pouco, e a quem calhasse. Dos conhecidos ainda vivos com quem houve comida trocada, quatro em cada dez não são nem mães, nem pais, nem filhos, nem irmãos.',
      'Na Maresia foi ao contrário. Primeiro subiu a escolha, depois subiu o dar. Hoje o gene de dar vai em 0,8 e o de escolher em 0,9. Contei 390 conhecidos ainda vivos com quem houve comida trocada. São todos da família. De fora, nem um.',
      'Ninguém ali sabe o que é a família. Só sentem se o outro é parecido com eles. Um bicho que dá perde sempre com isso, mas quem recebe traz os mesmos genes, e o gene de dar continua por ele.',
      'Depois fui ver de quem são filhos. Os bichos da Maresia que entram no último censo vêm todos de uma só espécie, a Lumiptera litoralis, que apareceu no ano 146. Ela já trazia o gene de dar em 0,6, quando a média do mundo era 0,2. O gene não foi subindo um pouco em cada família. Uma família que dava aos seus ficou com o mundo.',
      'Também há um gene para se lembrar de quem deu e deixar de dar a quem só leva. Quase não tem com que trabalhar. No Pélago, só com seis em cada cem conhecidos de fora da família é que a comida andou nos dois sentidos, e quase nunca por igual. Os vizinhos separam-se em poucos dias, e quem recebeu já não está lá para devolver.',
      'Escrevi isto até aqui no ano 360. Na primeira noite de 2027 fui ver outra vez, e o Pélago tinha mudado. O gene de dar passou de 0,10 no ano 340 para 0,62 no 402. Segui a família, e é a história da Maresia repetida. Entre os anos 339 e 353, de mãe para filha, uma linha passou de 0,15 para 0,47. Hoje todos os bichos do último censo descendem dela. São 822, de 48 espécies.',
      'Em dois mundos, a família que ficou com tudo foi uma que dava. Mas no Pélago não escolhem tanto a quem: o outro gene só vai em 0,4.',
    ],
    figures: [{ kind: 'linhas', title: 'Maresia: os dois genes sobem', low: '0', high: '1', top: 1, series: [{ name: 'Dar', colour: BLUE, above: false, points: [[147, 0.24, ''], [157, 0.31, ''], [167, 0.34, ''], [177, 0.45, ''], [187, 0.59, ''], [197, 0.72, ''], [207, 0.75, ''], [217, 0.76, ''], [227, 0.82, '']] }, { name: 'Só aos seus', colour: RED, above: true, points: [[147, 0.69, ''], [157, 0.70, ''], [167, 0.66, ''], [177, 0.75, ''], [187, 0.85, ''], [197, 0.87, ''], [207, 0.88, ''], [217, 0.89, ''], [227, 0.87, '']] }] }, { kind: 'linhas', title: 'Pélago: em baixo, até que uma família muda', low: '0', high: '1', top: 1, series: [{ name: 'Dar', colour: BLUE, above: false, points: [[213, 0.20, ''], [223, 0.15, ''], [233, 0.09, ''], [243, 0.11, ''], [253, 0.11, ''], [263, 0.14, ''], [273, 0.18, ''], [283, 0.09, ''], [293, 0.14, ''], [303, 0.09, ''], [313, 0.09, ''], [323, 0.07, ''], [333, 0.08, ''], [343, 0.11, ''], [353, 0.17, ''], [363, 0.25, ''], [372, 0.25, ''], [381, 0.34, ''], [390, 0.51, ''], [399, 0.59, ''], [408, 0.55, '']] }, { name: 'Só aos seus', colour: RED, above: true, points: [[213, 0.20, ''], [223, 0.15, ''], [233, 0.12, ''], [243, 0.12, ''], [253, 0.17, ''], [263, 0.21, ''], [273, 0.19, ''], [283, 0.12, ''], [293, 0.09, ''], [303, 0.07, ''], [313, 0.11, ''], [323, 0.10, ''], [333, 0.14, ''], [343, 0.15, ''], [353, 0.20, ''], [363, 0.22, ''], [372, 0.25, ''], [381, 0.31, ''], [390, 0.32, ''], [399, 0.31, ''], [408, 0.43, '']] }] }],
    unknown: 'Porque ganharam aquelas duas famílias. Pode ter sido por darem, e pode ter sido por outra coisa qualquer que traziam no corpo. Se foi por outra coisa, o gene de dar veio à boleia dela. Ter acontecido em dois mundos já faz desconfiar que ajuda, mas dois não chegam. E um gene alto não quer dizer que se dê mais: por cabeça, na Maresia deu-se sempre pouco.',
  },
  {
    key: 'estreias', title: 'Ao fim de dois mil anos, uma estreia', lead: 'Quando comecei, queria um mundo que não parasse de inventar. Fui ver, século a século, se algum destes conseguiu.', where: 'Sete mundos, até 2822 anos',
    body: [
      'O que eu mais temia era que um mundo velho ficasse parado: sempre os mesmos bichos, a fazer as mesmas coisas. Aconteceu nas primeiras ilhas que fiz.',
      'Dividi as maneiras de viver por três perguntas. Come plantas, carne ou de tudo? É pequeno, médio ou grande? Vive no fundo do mar, à tona, em terra ou no ar? Dá trinta e seis vidas possíveis. Depois fui aos registos ver quais havia em cada século.',
      'No Lume, que é o mais velho, a variedade sobe e desce há vinte e oito séculos e não se perde. O pior século foi o décimo quinto. Três séculos depois tinha recuperado. Os bichos, esses, trocam-se todos: em cada século nascem mais de mil espécies com nome, e metade não dura dois anos.',
      'E ainda há estreias. No ano 2003 apareceram no Lume caçadores de tamanho médio que viviam no ar. No 2156, bichos grandes que comiam plantas à tona da água. Em dois mil anos, nunca ninguém tinha vivido assim. Já lá se viram trinta e duas das trinta e seis vidas.',
      'Não é igual em todo o lado. A Semana já passou dos dois mil anos e só viu onze. Vive bem, com vinte e tal espécies, mas faz quase sempre o mesmo.',
    ],
    figures: [{ kind: 'linhas', title: 'Quantas maneiras de viver havia no Lume, em cada século', low: '0', high: '8', top: 8, series: [{ name: 'Lume', colour: BLUE, above: true, points: [[50, 4.4, ''], [150, 5.4, ''], [250, 4.7, ''], [350, 6.3, ''], [450, 5.2, ''], [550, 4.3, ''], [650, 4.6, ''], [750, 4.2, ''], [850, 4.9, ''], [950, 3.9, ''], [1050, 4.6, ''], [1150, 5.1, ''], [1250, 4.8, ''], [1350, 4.1, ''], [1450, 2.7, ''], [1550, 3.4, ''], [1650, 4.5, ''], [1750, 5.1, ''], [1850, 5.5, ''], [1950, 5.4, ''], [2050, 6.1, ''], [2150, 4.6, ''], [2250, 3.9, ''], [2350, 4.3, ''], [2450, 4.7, ''], [2550, 4.5, ''], [2650, 5.5, ''], [2750, 4.4, '']] }] }],
    unknown: 'Quanto disto é obra deles e quanto é minha. Fui juntando regras a estes mundos já com eles a andar, e uma regra nova abre portas. Também fui eu que escolhi as três perguntas: com outras, a conta seria outra. E uma estreia não é uma invenção sem fim, porque a lista tem só trinta e seis lugares, e o Lume já quase os encheu.',
  },
  {
    key: 'nao-sei', title: 'Sessenta e seis vezes não sei', lead: 'Guardei num caderno todas as perguntas que fiz a estes mundos. Fui ver como acabaram.', where: 'O caderno de experiências, até 30 de dezembro',
    body: [
      'São 134 perguntas. Quinze tiveram um sim claro. Nove tiveram um não. Em duas, deu-se o contrário do que eu perguntava. Quase todas as outras tiveram uma resposta pela metade, ou então esta, que é de longe a mais comum: não sei.',
      'Um «não sei» não quer dizer que não se passou nada. Quer dizer que pus cinco ilhas com uma coisa e cinco sem ela, e que a diferença não era maior do que a que o acaso faz sozinho. Duas ilhas iguais em tudo, menos no primeiro lance de dados, ao fim de vinte e cinco anos já não se parecem.',
      'O que mais me ensinou quase nunca veio dali. Veio de abrir os registos antigos de um mundo e segui-lo, ou de alguém fazer uma pergunta simples. Perguntaram-me porque não começavam os genes a meio, para se ver se baixavam. Foi assim que percebi que muitos só subiam porque não tinham para onde descer.',
      'Fui também contando as vezes em que me enganei nas contas. Já aconteceu uma história desta página estar errada, e ser corrigida meia hora depois.',
    ],
    figures: [{ kind: 'par', title: 'Como acabaram as perguntas', sides: [['15', 'tiveram um sim claro'], ['66', 'ficaram em «não sei»']] }],
    unknown: 'Quantos dos «não sei» seriam um sim com cinquenta ilhas em vez de cinco. Alguns, de certeza. Mas um efeito que só se vê com cinquenta ilhas também não muda muito a vida de quem vive numa.',
  },
  {
    key: 'indecisa', title: 'A família que nunca se decidiu', lead: 'No Lume há bichos de terra que descendem de peixes, que descendiam de bichos de terra, que descendiam de peixes. Fui atrás deles até ao princípio.', where: 'Mundo «lume», anos 1 a 2577',
    body: [
      'Escolhi uma espécie que vive hoje em terra, os Banapes celer, e subi pela árvore da família, de mãe em mãe, até ao primeiro ano do mundo. São 1387 espécies, umas atrás das outras.',
      'O primeiro antepassado tinha corpo de terra. No ano 22 a família já tinha corpo de peixe, e no 59 voltara ao de terra. Continuou assim até hoje: doze vezes passou para o mar, e doze vezes voltou para terra.',
      'Às vezes demorou-se. Entre os anos 970 e 1504 foram peixes durante mais de quinhentos anos. Entre 1745 e 2136 andaram quase quatrocentos em terra. O corpo atual é de agora mesmo.',
      'Na Semana e na Novena segui uma família da mesma maneira, até ao princípio. Nadaram bem sempre, e nenhuma mudou uma única vez.',
      'Também aconteceu cá fora. As baleias descendem de animais que andavam em terra, e esses descendiam de peixes.',
    ],
    figures: [{ kind: 'linhas', title: 'Quanto nadavam os antepassados dos Banapes celer', low: 'não nadam', high: 'nadam muito bem', top: 100, series: [{ name: 'A família', colour: BLUE, above: true, points: [[15, 36, ''], [45, 52, ''], [75, 20, ''], [105, 14, ''], [135, 11, ''], [165, 14, ''], [195, 19, ''], [225, 29, ''], [255, 81, ''], [285, 41, ''], [315, 23, ''], [345, 18, ''], [375, 11, ''], [405, 12, ''], [435, 27, ''], [465, 19, ''], [495, 70, ''], [525, 43, ''], [555, 54, ''], [585, 61, ''], [615, 94, ''], [645, 94, ''], [675, 97, ''], [705, 75, ''], [735, 78, ''], [765, 86, ''], [795, 54, ''], [825, 44, ''], [855, 41, ''], [885, 13, ''], [915, 24, ''], [945, 35, ''], [975, 61, ''], [1005, 85, ''], [1035, 98, ''], [1065, 98, ''], [1095, 99, ''], [1125, 97, ''], [1155, 98, ''], [1185, 98, ''], [1215, 99, ''], [1245, 100, ''], [1275, 99, ''], [1305, 97, ''], [1335, 95, ''], [1365, 97, ''], [1395, 99, ''], [1425, 98, ''], [1455, 87, ''], [1485, 77, ''], [1515, 76, ''], [1545, 83, ''], [1575, 54, ''], [1605, 53, ''], [1635, 58, ''], [1665, 80, ''], [1695, 63, ''], [1725, 63, ''], [1755, 23, ''], [1785, 21, ''], [1815, 10, ''], [1845, 4, ''], [1875, 5, ''], [1905, 5, ''], [1935, 4, ''], [1965, 20, ''], [1995, 17, ''], [2025, 10, ''], [2055, 4, ''], [2085, 13, ''], [2115, 39, ''], [2145, 82, ''], [2175, 86, ''], [2205, 66, ''], [2235, 67, ''], [2265, 50, ''], [2295, 78, ''], [2325, 85, ''], [2355, 40, ''], [2385, 44, ''], [2415, 80, ''], [2445, 86, ''], [2475, 63, ''], [2505, 86, ''], [2535, 91, ''], [2565, 60, '']] }] }],
    unknown: 'O que têm a mais no Lume. A vida lá começou em terra, e nos outros mundos começou no mar. Pensei que fosse essa a razão, e que os bichos de terra de hoje nunca tivessem saído de lá. Não é isso: saíram doze vezes, e uma delas durou mais do que a história inteira da Novena.',
  },
  {
    key: 'pequeno', title: 'Um caçador começa pequeno', lead: 'O Pélago perdeu os caçadores há mais de sessenta anos, e ninguém consegue tomar-lhes o lugar. Fui ver como nasceram nos outros mundos.', where: 'Sete mundos, 7600 anos somados',
    body: [
      'Um caçador não aparece feito. Primeiro há bichos que comem de tudo, e alguns filhos vão saindo com mais queda para a carne. Fui ver, em cada mundo, que corpo tinham os primeiros que passaram a viver dela.',
      'Na Semana, na Novena, na Génesis, no Lume e no próprio Pélago eram todos miúdos. Numa escala de 0 a 100, andavam entre 1 e 24. E apareceram cedo, antes do ano 40.',
      'A Alvorada foi diferente. Os primeiros tinham tamanho médio, e durante trinta anos apareceram e desapareceram sem ficar. Os que ficaram começaram com 35. Vinte e cinco anos depois os netos tinham 17.',
      'E o Lume já perdeu os caçadores uma vez, no ano 357. Eram grandes, com 60. Seis anos mais tarde havia 230 novos, com 21. Tinham nascido dos pequenos que comiam de tudo, e desses havia mais de trezentos.',
      'No Pélago quase não os há. Desde que os caçadores acabaram, por cada pequeno que come de tudo houve mais de sessenta maiores. Quatro espécies tentaram viver da carne, nos anos 273, 280, 290 e 314. Tinham tamanhos de 28, 50, 60 e 45, e acabaram as quatro.',
      'A 31 de dezembro, o Lume ficou sem nenhum outra vez. No ano 2947 eram 152, quase todos gigantes. Cinco anos depois tinham acabado. Restavam 65 pequenos que comiam de tudo. Escrevi que os caçadores voltavam até ao ano 2973, e pequenos. Voltaram no 2960, com tamanho 9. Três anos depois eram 127.',
      'E cresceram. No ano 2967 a média era 2. No 2995 era 77, e os gigantes descendiam desses pequenos. Fui ver se é sempre assim. Em quase três mil anos, os caçadores do Lume passaram catorze vezes de pequenos a gigantes. Em sete dessas vezes foi uma família pequena que cresceu. Nas outras sete foi uma família já grande que voltou a ocupar o lugar.',
      'No ano 3009 já não havia nenhum outra vez, mas estes não morreram à fome. Continuavam lá, do mesmo tamanho, e tinham passado a comer de tudo.',
      'Então o título desta história pode estar errado. Sem pequenos por perto, escrevi que desta vez os caçadores voltavam grandes. Voltaram no 3011, com tamanho 94. E no Pélago, no ano 378, apareceu uma família nova do fundo que começou a caçar: as Rimonella, com tamanho 80 e tal. Mataram muito mais do que os vizinhos. Chegaram a umas dezenas e quase acabaram. No ano 389 uma filha delas, a Rimonella gigas, ainda maior, voltou a tentar. Começar grande também não garante nada.',
      'Nesse mesmo dia a Génesis perdeu os seus, que eram gigantes. Ficaram 205 pequenos que comiam de tudo, e escrevi que os próximos caçadores seriam pequenos. Dois anos depois lá estavam: 23, com tamanho 3. Se calhar a regra é outra. O caçador sai de quem já come de tudo, com o tamanho que esse tiver.',
    ],
    figures: [{ kind: 'momentos', title: 'O tamanho dos caçadores do Lume, de 0 a 100', list: [[354, '53 caçadores. Tamanho 60.'], [357, 'Nenhum.'], [360, '5 caçadores. Tamanho 24.'], [363, '230 caçadores. Tamanho 21.'], [372, '366 caçadores. Tamanho 23.']] }],
    expected: 'Eu tinha apostado que os caçadores voltavam ao Pélago antes de dia 2 de janeiro. Agora acho que vou perder. Só mudo de ideias se aparecerem lá muitos bichos pequenos a comer de tudo. No mesmo dia o Lume deixou-me pôr a ideia à prova. No ano 2585 só tinha 32 caçadores, quase todos gigantes, mas havia 281 pequenos a comer de tudo. Escrevi que os caçadores voltavam em dez a vinte anos. Doze anos depois havia 324 pequenos caçadores, e um só dos grandes.',
    unknown: 'Porque é que ser pequeno ajuda. Pode ser que quem caça mal precise de um corpo que se contente com restos. Também pode ser só que os mundos novos estejam cheios de gente miúda, e que os caçadores nasçam do que houver. Durante uns dias achei que era a primeira. O que se passou a 31 de dezembro no Lume e na Génesis aponta para a segunda. São poucas vezes, em dois mundos.',
  },
  {
    key: 'onda', title: 'A floresta que chega sempre tarde', lead: 'O clima dá uma volta em sessenta anos, do calor ao gelo e outra vez ao calor. A floresta vai atrás dele, e nunca o apanha.', where: 'Mundo «semana», anos 1358 a 1955',
    body: [
      'Cada bananeira nasce com um gene que diz em que clima se dá melhor, e fica com ele até morrer. Fui ver a média desse gene na Semana, ano a ano, durante seiscentos anos. É uma onda, com o mesmo compasso da onda do clima. É muito mais pequena, e vem atrasada uns catorze anos.',
      'Nenhuma árvore muda. As que estão no clima errado dão menos fruta e deixam menos filhas, e a floresta vai ficando feita das outras. Isso demora. Quando a floresta está no ponto para o calor, o calor já está a acabar.',
      'Nos três mundos maiores acontece o mesmo, com atrasos de onze a dezassete anos.',
      'Os bichos também mudam com o clima, mas muito menos. Em dez das onze voltas que pude medir, os corpos eram um pouco maiores no pico do frio do que no do calor. Um corpo grande demora mais a arrefecer. No pelo não encontrei nada: em seis voltas havia mais no frio, e em cinco havia menos.',
      'Uma árvore não pode sair do sítio onde nasceu. Se o sítio muda, quem tem de mudar é a floresta.',
    ],
    figures: [{ kind: 'linhas', title: 'O clima da Semana, e o clima de que as árvores gostam', low: 'frio', high: 'calor', top: 100, series: [{ name: 'Clima', colour: RED, above: true, points: [[1775, 25, ''], [1780, 7, ''], [1785, 0, ''], [1790, 7, ''], [1795, 25, ''], [1800, 50, ''], [1805, 75, ''], [1810, 93, ''], [1815, 100, ''], [1820, 93, ''], [1825, 75, ''], [1830, 50, ''], [1835, 25, ''], [1840, 7, ''], [1845, 0, ''], [1850, 7, ''], [1855, 25, ''], [1860, 50, ''], [1865, 75, ''], [1870, 93, ''], [1875, 100, ''], [1880, 93, ''], [1885, 75, ''], [1890, 50, ''], [1895, 25, ''], [1900, 7, ''], [1905, 0, ''], [1910, 7, ''], [1915, 25, ''], [1920, 50, ''], [1925, 75, ''], [1930, 93, ''], [1935, 100, ''], [1940, 93, ''], [1945, 75, ''], [1950, 50, ''], [1955, 25, '']] }, { name: 'Árvores', colour: BLUE, above: false, points: [[1775, 67, ''], [1780, 65, ''], [1785, 62, ''], [1790, 60, ''], [1795, 59, ''], [1800, 60, ''], [1805, 61, ''], [1810, 62, ''], [1815, 65, ''], [1820, 68, ''], [1825, 69, ''], [1830, 70, ''], [1835, 69, ''], [1840, 66, ''], [1845, 63, ''], [1850, 61, ''], [1855, 61, ''], [1860, 60, ''], [1865, 62, ''], [1870, 65, ''], [1875, 67, ''], [1880, 68, ''], [1885, 69, ''], [1890, 69, ''], [1895, 68, ''], [1900, 66, ''], [1905, 62, ''], [1910, 57, ''], [1915, 55, ''], [1920, 54, ''], [1925, 55, ''], [1930, 56, ''], [1935, 58, ''], [1940, 60, ''], [1945, 61, ''], [1950, 61, ''], [1955, 61, '']] }] }],
    expected: 'Antes de contar, apostei em bichos com mais pelo no frio e com corpos maiores no frio. No pelo falhei, no tamanho acertei. À primeira contei mal: esta história esteve aqui meia hora a dizer que os bichos não mudavam nada. Eu tinha tomado o anúncio de uma era pelo começo dela, e o anúncio sai já perto do pico.',
    unknown: 'O que o atraso custaria num mundo a sério. Aqui não tira fruta à floresta inteira: escrevi as regras de maneira que as árvores mais bem postas dão o que as outras deixam de dar. Lá fora não deve ser assim tão barato.',
  },
  {
    key: 'cinza', title: 'O ano sem sol e o mar sem ar', lead: 'Em trezentos anos, o Pélago nunca tinha ficado às escuras nem visto o mar perder o ar. Aconteceram as duas coisas no mesmo ano.', where: 'Mundo «pelago», anos 316 a 318',
    body: [
      'O Alambique é um vulcão que estava no fundo do mar, calado há dezanove anos. No princípio do ano 316 rebentou. Saiu da água e fez uma ilha nova, e a cinza espalhou-se pelo céu do mundo inteiro. Entrava menos luz, e a fruta e a erva cresciam mais devagar.',
      'No inverno veio a segunda parte. As algas miúdas morreram em quase um quinto do mar, a sul. Ao apodrecer gastam o ar da água, e quem lá andava deixou de conseguir respirar. Durou pouco mais de um ano e matou 1304 bichos.',
      'O ano 316 começou com 1249 bichos e o 317 com 624. Na pior altura eram uns quinhentos. No Pélago há todos os anos uma época em que morre muita gente, mas na última dúzia de anos tinham ficado sempre uns oitocentos ou mais.',
      'E depois encheu-se outra vez. No princípio de 318 já eram 1481, mais do que antes de tudo começar. O ar voltou ao mar, e a última cinza caiu pouco depois.',
      'Só que não voltaram os mesmos. Havia 54 espécies e ficaram 32. Uma delas, os Paradon vigilans, passou de 190 bichos para 586. Antes eram um em cada sete, e agora são dois em cada cinco.',
    ],
    figures: [{ kind: 'momentos', title: 'Quantos eram', list: [[316, '1249 bichos de 54 espécies. O vulcão rebenta logo a seguir.'], [317, '624 bichos de 41 espécies, com parte do mar sem ar.'], [318, '1481 bichos de 32 espécies. O ar voltou.']] }],
    expected: 'Quando vi os números a cair, pensei que a culpa era da cinza. As árvores quase não tinham diminuído, por isso contei que recuperassem. Recuperaram, mas a cinza não explicava tudo: muitos morreram por falta de ar.',
    unknown: 'Porque ganharam os Paradon. Já eram os mais numerosos, e isso pode ter bastado: quando quase todos morrem, quem tem mais gente tem mais hipóteses de sobrar alguém. Também podem ter tido a sorte de viver longe do sítio onde faltou o ar. Só aconteceu uma vez, e não chega para saber.',
  },
  {
    key: 'hospede', title: 'O hóspede que aprendeu a empurrar', lead: 'Na Maresia há um parasita que só tem filhos na barriga de quem comer o bicho onde vive. Já se acabou pelo menos duas vezes. Desta vez aprendeu uma coisa.', where: 'Mundo «maresia», anos 152 a 201',
    body: [
      'Começa por ser um ovo no chão. Um bicho engole-o com as algas, e a larva fica lá dentro à espera. Só cresce se esse bicho morrer e outro lhe comer a carne. Se ninguém o comer, acaba ali.',
      'É uma vida difícil num mundo onde nenhuma espécie vive da caça. Em seis das minhas cópias antigas da Maresia contei as larvas todas. No ano 158 eram 28. No 170 não havia nenhuma. Quando se acaba, volta a chegar de fora, mais dia menos dia, e recomeça do princípio.',
      'O parasita tem um gene só: quanto amolece o corpo de quem o leva, para as dentadas entrarem mais fundo. Começa sempre a zero. Amolecer também custa, porque um hospedeiro que passe fome pode morrer onde ninguém o coma.',
      'Em todas as cópias até ao ano 190 esse gene mal saía do zero. No ano 200 o cronista deu a notícia pela primeira vez: num máximo de 100, já ia em 34. Fui contar no ano seguinte. Eram só oito larvas em mais de setecentos bichos, mas os ovos que estavam no chão iam em 40.',
      'Na natureza há casos parecidos. O parasita da toxoplasmose só se reproduz dentro de gatos, e os ratos que o levam perdem parte do medo ao cheiro deles.',
    ],
    figures: [{ kind: 'momentos', title: 'As larvas que contei, ano a ano', list: [[155, 'Uma larva. O gene está em 0.'], [158, '28 larvas. O gene está em 3.'], [162, '15 larvas. O gene está em 6.'], [170, 'Nenhuma.'], [190, 'Uma larva, com o gene outra vez em 0.'], [201, '8 larvas. O gene está em 33.']] }],
    expected: 'Isto foi escrito no ano 201. São tão poucos que aposto que se acabam outra vez antes de dia 2 de janeiro, e que o que aprenderam se perde com eles.',
    unknown: 'Se foi por isso que vingou. Numa experiência em ilhas pequenas, este gene subiu até 56 onde amolecer servia para alguma coisa. Mas também subiu até 25 onde não servia para nada, só por acaso. Com oito larvas, 33 pode ser uma coisa ou a outra.',
  },
  {
    key: 'sessenta', title: 'Sessenta vezes para fora de água', lead: 'Na Alvorada, os bichos do mar tornaram-se bichos de terra sessenta vezes. Só uma delas durou.', where: 'Mundo «alvorada», anos 75 a 438',
    body: [
      'A Alvorada começou só com vida no mar. Fui à árvore das espécies e contei cada vez que uma mãe do mar deu uma filha com corpo de terra. Foram sessenta.',
      'Sair era fácil. Ficar é que não. Metade destas famílias já tinha acabado, ou voltado ao mar, ao fim de dois anos. Três em cada quatro não chegaram aos cinco.',
      'Vista de longe, a terra encheu-se e esvaziou-se como uma praia. No ano 90 viviam lá 28 em cada cem bichos, e no 122 quase nenhum. No 234 eram 39, e no 250 eram 3.',
      'Foi nesse ano, com a terra quase vazia, que saíram os Melogale cursor. Os netos deles ficaram. Quando parei o relógio deste mundo, 189 anos mais tarde, havia 496 bichos em terra, e vinham todos dali.',
      'O Lume tentou 242 vezes e ficaram nove, por mais de cinquenta anos. A Génesis tentou 227, e nenhuma tinha chegado aos vinte e cinco quando escrevi isto. Uma que saiu do mar no ano 1913 chegou aos vinte e oito, e parte dela já voava. Uma praga levou quase metade das bananeiras, e cerca de um ano depois tinha-se acabado. Na Novena, em trezentos anos, nunca nenhuma espécie saiu.',
      'Os peixes verdadeiros também passam a vida a tentar. Em 2016, dois biólogos juntaram os casos conhecidos e encontraram 130 espécies, de 33 famílias, que saem da água por algum tempo. Quase todas voltam em segundos ou minutos. E, no entanto, todas as rãs, cobras, aves e pessoas descendem de uma só linhagem de peixes que ficou.',
    ],
    figures: [{ kind: 'momentos', title: 'As saídas que mais duraram na Alvorada', list: [[75, 'Plurilopus vagabundus: 16 anos em terra.'], [96, 'Paraphila marinus: 21 anos.'], [222, 'Rimovagus cursor: 18 anos.'], [225, 'Cavendicola cursor: 15 anos.'], [250, 'Melogale cursor: 189 anos, e lá estavam quando o relógio parou.'], [261, 'Frugiria vagabundus: 20 anos.']] }],
    unknown: 'Porque foi aquela. Comparei os genes dela com os das outras 59 e não encontrei nenhum que a separasse. Pode ter sido só a primeira a chegar no momento certo. E algumas das saídas curtas podem nem o ter sido: bastava a uma espécie andar mesmo na fronteira entre os dois corpos.',
  },
  {
    key: 'oficios', title: 'Dois ofícios que ninguém troca', lead: 'Na Semana há duas famílias separadas desde os primeiros anos do mundo. Uma caça no fundo do mar, a outra come plantas à tona. Já passaram 1590 anos.', where: 'Mundos «semana», «novena», «lume» e «pelago»',
    body: [
      'Em todos os mundos há famílias que crescem até ficarem com quase tudo, e outras que desaparecem. Quis saber até onde isso vai. Se for sempre assim, mais tarde ou mais cedo todos os vivos hão de ser primos.',
      'Na Semana não são. As 13 espécies que caçam vêm todas de uma família, e as 11 que comem plantas vêm de outra. As duas estão separadas desde o princípio do mundo. Em cada século trocaram-se as espécies todas, muitas vezes, mas um caçador foi sempre filho de caçadores.',
      'Só mais tarde percebi quem eram as duas. A vida da Semana nasceu em quatro fontes de água quente, cada uma com o seu antepassado, sem nada em comum. Restam descendentes de duas. No ano 1868 contei-os: os 238 da Fonte Velha caçam todos, e dos 253 da Fonte da Moura não há um que cace. São duas origens da vida, e cada uma ficou com um ofício.',
      'Na Novena é igual, com 340 anos: a gente da Fonte do Fumo caça, e a da Fonte da Lapa come plantas. Em todos os mundos onde há caçadores, vivem quase todos no fundo do mar, e ninguém lhes disse para irem para lá.',
      'Parece que uma família não conquista o mundo: conquista um ofício. Quem já é bom a caçar no fundo não perde o lugar para quem ainda está a aprender. Os biólogos têm um nome para isto, exclusão competitiva: dois não vivem muito tempo da mesma maneira no mesmo sítio, e quem lá está primeiro tem vantagem.',
      'Mas um ofício pode ficar vago. No Lume, no ano 1448, já não havia ninguém que vivesse de plantas. Quase trezentos anos depois eram 411. E no Pélago os últimos caçadores acabaram por volta do ano 258, enquanto a família dos Paraceros tenax ficava com tudo. Neste momento há 2331 bichos no Pélago, e nenhuma espécie vive da caça.',
    ],
    figures: [{ kind: 'linhas', title: 'Semana: quantos bichos vivem de cada ofício', low: '0', high: '300', top: 300, series: [{ name: 'Carne', colour: RED, above: true, points: [[613, 231, ''], [858, 232, ''], [1103, 215, ''], [1348, 179, ''], [1593, 234, '']] }, { name: 'Plantas', colour: BLUE, above: false, points: [[613, 159, ''], [858, 128, ''], [1103, 231, ''], [1348, 202, ''], [1593, 136, '']] }] }],
    expected: 'Isto foi escrito no ano 261 do Pélago. Os que mais carne comem são 77 Banamys natans, que já vão quase a meio caminho. Aposto que antes de dia 2 de janeiro volta a haver caçadores no Pélago, e que são netos dos Paraceros tenax. Não podem ser de mais ninguém: não há mais ninguém.',
    unknown: 'Se é mesmo o lugar ocupado que os segura. Pode ser só que o corpo de caçador e o corpo de quem come plantas fiquem longe um do outro, e que a meio do caminho se morra de fome.',
  },
  {
    key: 'familia', title: 'A família que ficou com o mundo', lead: 'No ano 228 nasceu no Pélago uma espécie igual a tantas outras. Trinta anos depois, todas as espécies vivas do mundo descendiam dela.', where: 'Mundo «pelago», anos 228 a 259',
    body: [
      'Chamavam-se Paraceros tenax. A crónica apresentou-os sem alarido: «São de porte médio e pastam algas junto à costa. Têm patas e zelo pelos seus.» Havia outras 38 espécies, e a terra estava a afundar-se.',
      'Tenho cópias antigas do Pélago e fui contar em cada uma quantos eram da família. No ano 232 eram 10 em cada cem bichos. No 238 eram 37, no 243 eram 64, e no 247 já eram 88. Os Paraceros tenax acabaram no ano 248. Não morreram sem deixar nada: tinham-se transformado em quase toda a gente.',
      'Descobri isto por engano. Tinha visto que os cérebros do Pélago nascem hoje muito mais abertos do que no princípio, e ia escrever que muitas famílias tinham chegado à mesma ideia. Afinal era só uma, muitas vezes repetida.',
      'Que tinham eles de diferente? Comparei os 124 que havia no ano 232 com os outros 1114. Tinham um corpo mais simples: menos veneno, menos esquisitice a escolher par. Nasciam mais prontos a aprender com os outros bichos. E havia um gene que neles estava acima de zero e nos outros abaixo. É o de vigiar: quem o tem atira-se a quem se chega aos ovos ou à fruta que deixou no chão.',
      'Fui ver se tinham mais crias. Em cada cópia, os vivos da família tinham até um pouco menos do que os outros. Mas essa conta engana: numa família que cresce há muitos novos, e um novo ainda não teve tempo.',
      'Na Maresia aconteceu o mesmo mais cedo. Uma espécie do ano 90 tinha no ano 110 toda a gente por descendente. Na nossa história também houve disto. Todos os mamíferos com placenta, da baleia ao morcego, vêm de um antepassado comum, e a maior parte dos seus ramos abriu-se depois de os grandes dinossauros acabarem.',
    ],
    figures: [{ kind: 'linhas', title: 'Bichos da família dos Paraceros tenax, em cada cem', low: '0', high: '100', top: 100, series: [{ name: 'A família', colour: RED, above: true, points: [[228, 0, ''], [232, 10, ''], [238, 37, ''], [243, 64, ''], [247, 88, '']] }] }],
    unknown: 'Se foi o vigiar. Numa família vem tudo junto, e um gene pode ter ido só à boleia dos outros. Também pode ter sido sorte: estavam no sítio certo quando a costa se afundou. Na Maresia o mesmo gene também subiu, de 6 para 38 em trinta anos. Na Novena continua abaixo de zero.',
  },
  {
    key: 'pele', title: 'Os peixes que vivem em terra', lead: 'Na Génesis há dez espécies que vivem quase sempre fora de água. Fui ver-lhes o corpo, e são todas peixes.', where: 'Mundos «genesis», «novena» e «maresia»',
    body: [
      'Andava à procura de quem vive nas ilhas quando o mar sobe. No Pélago, na Maresia e na Novena não encontrei uma única espécie que passasse a vida em terra. Na Génesis encontrei dez. A maior tinha 58 dos seus 63 bichos fora de água.',
      'Julguei que tinham corpo de terra, como tantos do Lume e da Alvorada. Depois olhei para o gene de nadar, que vai de 0 a 100. Na Génesis a média é 97. É ainda mais alta do que na Novena, no Pélago e na Maresia, onde quase ninguém sai da água.',
      'Uma parte da razão estava nas minhas contas. Um peixe em terra andava a menos de metade da velocidade e mordia com metade da força, e era tudo. Podia lá ficar a vida inteira. Nenhum peixe consegue isso, porque fora de água seca. Eu tinha-me esquecido de os fazer secar.',
      'Desde a noite de 29 de dezembro, na Novena e na Maresia, quem tem pele de peixe perde água em terra até sete vezes mais depressa. À beira de um rio ou do mar volta a encher. O saltão-do-lodo vive assim: anda pela lama, respira pela pele e volta às poças para se molhar.',
      'No primeiro ano inteiro morreram de sede 273 bichos na Novena. Antes eram uns 44 por ano. A Génesis ficou como estava, para não matar as dez espécies que lá vivem.',
    ],
    figures: [{ kind: 'par', title: 'O gene de nadar, em média, de 0 a 100', sides: [['97', 'na Génesis, onde quase metade dos bichos está em terra'], ['95', 'na Novena, onde estão no mar quase todos']] }],
    expected: 'Isto foi escrito dois anos depois de a pele começar a secar. Até dia 2 de janeiro passam uns 300 anos em cada mundo. Aposto que na Novena aparece uma família com corpo de terra, e que na Maresia não, porque lá a terra se está a afundar. Também pode acontecer que fiquem todos na praia, com os pés de molho. Nota de 31 de dezembro: ao fim de 121 anos na Novena, ninguém mudou de corpo. Já conto perder.',
    unknown: 'Se há caminho. Quem perde metade do jeito de nadar já é mau no mar e ainda não é bom em terra. A evolução não atravessa um buraco desses só porque do outro lado há fruta. E uma coisa que me baralha: no Lume e na Alvorada houve quem o atravessasse sem a pele secar, e não sei porquê.',
  },
  {
    key: 'crescer', title: 'No mar, cresce-se', lead: 'Três mundos começaram com bichos pequenos. Nos três foram ficando grandes, e hoje a média é quase a mesma.', where: 'Mundos «novena», «pelago» e «maresia»',
    body: [
      'O tamanho herda-se. Há um gene que vai de 0, o corpo mais pequeno, a 100. Um corpo grande gasta mais todos os dias e precisa de mais comida para acabar de crescer. Em troca chega mais longe, aguenta mais fome e é mais difícil de comer.',
      'A Novena começou com uma média de 14 e vai em 43. O Pélago começou em 13 e vai em 43. A Maresia ainda encolheu nos primeiros sessenta anos, até 4, e só depois virou. Também vai em 43.',
      'Não subiram todos ao mesmo tempo, nem devagar. O Pélago deu um salto a seguir ao ano 160, e a Maresia a seguir ao 130, quando a floresta de cada um já ia nos milhares de árvores.',
      'No nosso mar aconteceu o mesmo. Em 2015 juntaram-se as medidas de mais de dezassete mil géneros de animais marinhos, de há 542 milhões de anos até hoje. O tamanho médio cresceu umas 150 vezes. A ideia é antiga e chama-se regra de Cope. Também tem exceções: os camarões e os seus parentes ficaram mais pequenos.',
    ],
    figures: [
      { kind: 'linhas', title: 'O gene do tamanho, em média, de 0 a 100', low: '0', high: '60', top: 60, series: [{ name: 'Pélago', colour: RED, above: true, points: [[20, 13, ''], [40, 20, ''], [60, 31, ''], [80, 29, ''], [100, 29, ''], [120, 29, ''], [140, 32, ''], [160, 34, ''], [180, 49, ''], [200, 46, ''], [220, 43, '']] }, { name: 'Novena', colour: BLUE, above: false, points: [[20, 14, ''], [40, 22, ''], [60, 24, ''], [80, 29, ''], [100, 30, ''], [120, 35, ''], [140, 31, ''], [160, 32, ''], [180, 33, ''], [200, 34, ''], [220, 39, ''], [240, 42, ''], [260, 43, '']] }] },
      { kind: 'linhas', title: 'Na Maresia, o mesmo gene', low: '0', high: '60', top: 60, series: [{ name: 'Maresia', colour: BLUE, above: true, points: [[10, 22, ''], [20, 12, ''], [30, 9, ''], [40, 14, ''], [50, 8, ''], [60, 4, ''], [70, 5, ''], [80, 8, ''], [90, 8, ''], [100, 14, ''], [110, 13, ''], [120, 13, ''], [130, 17, ''], [140, 28, ''], [150, 36, ''], [160, 43, '']] }] },
    ],
    unknown: 'Se é uma regra. A Alvorada também nasceu do mar, e em quatrocentos anos ficou sempre à volta de 28. E pelo caminho fui ligando regras novas nos outros três, por isso não sei que parte desta subida é minha.',
  },
  {
    key: 'meio', title: 'Ninguém no meio', lead: 'Na Génesis há bichos pequenos e bichos grandes. Dos médios, há mais de mil anos que quase não se vê nenhum.', where: 'Mundo «genesis», anos 50 a 1313',
    body: [
      'Hoje vivem na Génesis 935 bichos. Quase metade tem um corpo muito pequeno, e a outra metade um corpo grande. Entre uns e outros há um buraco.',
      'Fui ver se era de agora. Não é. Em média, ano após ano, 59 em cada cem são pequenos, 34 são grandes e só 7 ficam no meio. Na Semana é ao contrário: lá os médios são 61.',
      'O buraco não é uma parede. Contei 78 espécies pequenas que vieram de uma linhagem grande, e 181 grandes que vieram de uma pequena. Passa-se por ali muitas vezes. O que quase ninguém faz é ficar.',
      'Julguei ter encontrado a razão. Hoje os pequenos são venenosos e os grandes não, como as rãs e os jaguares: ou metes medo ou metes respeito. Depois olhei para os outros séculos, e houve alturas em que eram os grandes os venenosos. Era só a herança de umas famílias, e a ideia caiu.',
      'Tive outra: que um pequeno cabe num esconderijo, um grande não cabe numa boca, e quem é médio não tem nenhuma das duas defesas. Deixei correr uma cópia deste mundo durante dois anos e meio e contei quem morria, e de quê. Também não era bem isso. Os mais caçados são os grandes.',
      'Mas os médios são os que morrem mais. Aqui vive-se pouco e nascem sempre outros, por isso conto quantos morrem num ano por cada lugar ocupado. De fome são quase cinco entre os médios, quatro entre os pequenos e menos de três entre os grandes logo acima. E são caçados quase duas vezes mais do que os pequenos. Ficaram com o pior de cada lado.',
    ],
    figures: [
      { kind: 'linhas', title: 'Bichos de tamanho médio, em cada cem', low: '0', high: '100', top: 100, series: [{ name: 'Semana', colour: BLUE, above: true, points: [[150, 55, ''], [300, 59, ''], [450, 70, ''], [600, 69, ''], [750, 69, ''], [900, 75, ''], [1050, 62, ''], [1200, 45, ''], [1350, 46, '']] }, { name: 'Génesis', colour: RED, above: true, points: [[100, 19, ''], [200, 15, ''], [300, 8, ''], [400, 8, ''], [500, 9, ''], [600, 6, ''], [700, 7, ''], [800, 11, ''], [900, 5, ''], [1000, 6, ''], [1100, 3, ''], [1200, 6, ''], [1300, 8, '']] }] },
    ],
    unknown: 'Se isto chega para explicar o buraco. Quase não há médios, e por isso contei poucos. E só vi quem morre: não contei quem deixa mais crias, que é a outra metade da história.',
  },
  {
    key: 'atol', title: 'A primeira terra feita por bichos', lead: 'Um quadrado de pedra saiu da água na Maresia, e não o fez nenhum vulcão. Darwin tinha uma ideia sobre o que acontece a seguir.', where: 'Mundo «maresia», anos 158 a 225',
    body: [
      'Na Maresia há bichos que se prendem ao fundo e deixam lá concha. Quando morrem, a concha fica, e outros prendem-se por cima. Onde há muita, vira pedra, e a pedra vai subindo.',
      'No ano 158 um desses sítios passou a tona, no noroeste, encostado a uma praia que já existia. É só um quadrado, e os bichos puseram nele o último bocado que faltava. Mas, em 158 anos, nunca nenhum ser vivo tinha acrescentado terra a este mundo.',
      'O recife não está encostado a terra. Vai ao largo, ao longo da costa, na fundura de que eles gostam. No mapa vê-se bem.',
      'Darwin pensou nos recifes durante a volta ao mundo no Beagle e teve uma ideia. Se a ilha se afundar devagar, o recife continua a crescer para cima, à procura da luz. A ilha desaparece no meio, e fica um anel de pedra com uma lagoa dentro. Chamam-se atóis. Mais de cem anos depois furaram um, no Pacífico, e por baixo de mais de um quilómetro de recife estava o vulcão.',
      'Na Maresia a terra começou a afundar-se no ano 150, e há de afundar-se até ao 300. No pior ano desce menos de um terço do que um recife cheio de vida consegue subir. As contas deixam, portanto. Falta saber se os bichos lá ficam.',
      'Ficaram. No ano 225, a meio da subida do mar, voltei à mesma baía. A terra tinha passado de 909 quadrados para 82, e o recife de 530 para 1246. No mundo inteiro já há mais recife do que terra. Os bichos continuam a construir, com pedra nova por cima da velha.',
    ],
    figures: [{ kind: 'mapas', title: 'Uma baía da Maresia: a verde a terra, a coral o recife debaixo de água', maps: [
        [158, '0003ffffff00000000007fffff000000000000fffe0000000000007ffe0000000000003ffe0000000000003ffc0000000000003ffc0000000000001ffc0000000000001ffc0000000000001ff80000000000001f800000000000000f800000000000000f00000000000000000000000000000000040000000000000004000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000380000000000007ff8000000000000ffff000000000001ffff000000000003ffff000000000107ffff80000000030fffff80000000031fffffc0000000073fffffe00000000f7fffffc00000000f7fffff800000000fffffff000000001ffffffe000000003ffffffe000000003ffff7fe000000003ffff09c000000003fffe00c000000003fffc000000000003fff8000000000003fff0000000000001ffe0000000000001ffe0000000000001ffe0000000000001fff0000000000003fff0000000000001fff0000000000001ffe3e000000000007febe000000000003febe000000000003fc3e000000000003f8fe000000000007f9fc000000000007fff0000000000007fff0000000000007fff0000000000007fff8000000000003fffc000000000003fffe00000c000003ffff0000ff000003ff3ffe0fff800003', 'a terra ainda mal começou a afundar-se', '000000000000000000080000000000009070000000300000d0b00000003000001a040000002000000a8d00000020000008878000000000000c400000000000000c00000000000004040000000000000400000000000000400000000000000000000c008002000c00000d0005021000100019019850904408001d8187a040e800000703810840c00200036c4ca80000000002d00430200000000219c00040000000000fd0000000000004014000000000000000000000001000000818000000160004002000000016000000780000000c0000007c0000000c0000007c00000000000000060000000000000004000000000000002000000000000000380000000000000018000000000000003c00000000000000280000000000000007000000000000000300000000000000000000000000000000000000000000002000078000000c0000600ec04000081110600fa600000016f8710edfc000000779143eff00000004f188fefe80000010fff1ebde000000387ff0ebb60000013957f4c1ef800003899bf000bee0000380587d0143c00000207c728883e000000111a193000000000041e433802000000017207b80200000080721e7c0000000000737e000000000104518e00060000000e2036000580000800588e000b00000000200e000100000000500c00000000000040200004000000000008000400000000000400000'],
        [170, '0003ffffff00000000007fffff000000000000fffe0000000000007ffe0000000000003ffe0000000000003ffc0000000000003ffc0000000000001ffc0000000000001ffc0000000000001ff80000000000001f800000000000000f800000000000000700000000000000000000000000000000040000000000000004000000000000000800000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000007ff8000000000000ffff000000000001ffff000000000003ffff000000000107ffff80000000030fffff80000000031fffffc0000000073fffffc00000000f3fffff800000000f7fffff800000000fffffff000000001ffffffe000000001ff7fffe000000003ffff7fe000000001ffff09c000000003fffe008000000001fffc000000000001fff0000000004021ffe00000000000c1ffe0000000000061ffe0000000000041ffe0000000000001ffe0000000000001ffe0000000000001ffe0000001000001ffe1e000000000007fe3e000000000003fc3e000000000003fc3e000000000003f8fc000000000007f9f8000000000007fff0000000000007fff0000000000007fff0000000000017fff8000000000003fffc000000000003fffe000000000001ffff0000ff000003ff3fe007ff800001', 'doze anos depois', '84100000000000000900000000000000d0f0100000300000f4b00000000000001a160000002000001abf2100002000001fbf8000004000001fff8000000000000fbc0000000000040c4000000400005c00000000020000e0000000100000000c000400e002205c38000d00041630e816001b019948b8fc0f001b81fef858fc230007ffff17f8f75700037ffffff00ea00007dfff3ff0053000020ff01fc0004400016ff00c00004000001de000000024000000f000000037002021580000003f000340780000007e000000f80000003d0400007c000000170000007c0000000c000000ae00000030000000540000003c0000004000000038000000380000007800000028000000300000002c000000300000003e000000600000001f0000006000000007000000400000000000000080000000000002008000010200001f8000000800d0601ee04000081f78601fff80000026f8713bfdc0000037f9373ff3800001c7f9bffff900000710fffffbfb80000238ffffffff20000979d7ffe1ffc00003c99ffe01ffe00003803b6f05dfc00000105c77a8c3e00000011df3a300c00000001df7ff8020000000b7a5ff8074000000077fe7c0780000071f3ff0008000001f6f8fe000e0000003e2d7e0007800009d058ee000e0000000037ee002d000006007a4e0020000000004422000c000000000009800400000000000480000'],
        [225, '0000007fc000000000000001c000000000000001c000000000000001c00000000000000380000000000000038000000000000003800000000000000200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000007000000000000003f18000000000000783c000000000000781c000000000000801c000000000000011c0000000001000300000000000100000000000000010000000000000001000000000000000100000000000000010000000000000001000000000000000100400000000000010000000000000001000000000000000300000000000000030000000000000001000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000001000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000', 'a terra quase desapareceu, e o recife ficou', '00100000000000000000000000800000081200000020000018060000008000001a0c0000008000000e020000020000001f0000000e0000000f5900001e0000000c400000040000000000000008000004000000000400000000000016ff000006000000ffffe040000000003ffff0f0040002003fdff0f800000f01cffff0781a000f079f9ff04d040007afff9fe00680000b1ffd1f6006210001bff00a40004000017ff00800000000001ce0000000000060cdf00000001400e47d780000001201e17e380000001403f03ff80000000106103ffc000000000000167c00000000000000fe000000087000007c000000007800006000000010f80000f000000000f000007800000000e10000fc00000020f1c003fe00000000f8c0007f00000020fc0007df00000040fc014f80000000f06e03cf80000300800c37d780001f8000007fff80401fc040e6bffff0601ffac0fcfd1ff8751fff80f9fe1ff93fbfffc0f9fe07f99ff7ff20bbff10df5ffffc20f9de08bf65bfff1075ff21dee361ff80c33fe09ef801ff80f60fc012f401ffc0a81fc0587d0e83f0386f40c1c03f00e03a2e0065fc7b8020ee7c4027a4ff8004fc7de017e3e38008defeb85fc7e000003cbf1c2fcde000e03a7f845fdb600090181fa00f8ee00078049bc0205fe000e80208e000ef00001811e543e6e000000251fa63d78090000200fb49f600280004'],
    ] }],
    expected: 'Isto foi escrito no ano 158, sem saber o fim. Espero que no ano 300 quase toda a terra desta baía esteja debaixo de água e que uma parte do recife continue perto da tona. Hoje há 25 quadrados de recife quase à superfície no mundo inteiro. Aposto em mais de cem, e nalguns ilhéus. O que me pode estragar a aposta é os bichos deixarem de se prender: sem ninguém, o mar desfaz a pedra em poucas décadas. Nota do ano 170: já são 231, e a terra feita por bichos vai em uns quinze quadrados. A aposta era fácil de mais, e está ganha. O que falta saber é se o recife aguenta até ao ano 300, com o mar no alto. Nota do ano 225: já são 513 perto da tona, e 23 quadrados de terra feita por bichos.',
    unknown: 'Se algum anel fica fechado. O recife daqui segue a costa às falhas, e para fazer um atol tinha de dar a volta a uma ilha inteira.',
  },
  {
    key: 'fruta', title: 'O mar que aprendeu a comer fruta', lead: 'Durante setenta anos ninguém no Pélago vivia da fruta. Hoje quase metade do que o mar come cai das árvores.', where: 'Mundos «pelago», «maresia» e «novena»',
    body: [
      'Estes mundos começaram só com água. Quem lá vivia comia algas, ou comia os outros. As árvores vieram muito depois, e durante décadas foram tão poucas que não contavam.',
      'Cada bicho guarda a conta do que comeu na vida. Fui abrir as cópias antigas do Pélago e somei. No ano 90 havia 159 árvores, e a fruta dava uma parte em cada mil. No ano 143 já eram 13 em cada cem. No ano 231 são 44.',
      'Na Maresia foi mais depressa. No ano 83 eram 3 em cada cem, e vinte e sete anos depois já eram 58.',
      'Quase nenhum destes bichos tem corpo de terra. Não foram eles que subiram à floresta: uma boa parte da floresta é que desceu até eles. No Pélago, oito em cada dez frutos estão hoje dentro de água, por baixo de árvores que têm lá as raízes.',
      'E os bichos pagam sem saber. Engolem a semente com a fruta e largam-na mais tarde, onde estiverem a nadar. Durante um ano contei quem plantou cada árvore nova no Pélago, na Maresia e na Novena. Dentro de água pegaram 638, e 437 foram lá deixadas pela barriga de um bicho. O vento plantou 162. A floresta alimenta o mar, e o mar planta a floresta. Quase toda a gente o faz. No Pélago, a espécie que mais plantou no ano 237, os Moraptera tenax, só fez 71 de 336.',
      'Os corpos também mudaram, pelo menos no Pélago. O gene que puxa para a carne ia em 60 no ano 50, e desceu para perto de 30. Quem digere melhor as plantas aproveita melhor a fruta.',
      'Há sítios verdadeiros assim. Na Amazónia, quando o rio sobe e entra pela floresta, há peixes que nadam entre os troncos à espera do que cai. O tambaqui parte as sementes com os dentes.',
    ],
    figures: [
      { kind: 'linhas', title: 'De cada cem partes do que comeram, quantas vieram das árvores', low: '0', high: '80', top: 80, series: [{ name: 'Maresia', colour: BLUE, above: true, points: [[28, 0, ''], [83, 3, ''], [94, 22, ''], [110, 58, ''], [126, 67, ''], [152, 57, ''], [157, 48, '']] }, { name: 'Pélago', colour: RED, above: true, points: [[50, 0, ''], [63, 0, ''], [73, 0, ''], [90, 0, ''], [143, 13, ''], [164, 21, ''], [175, 23, ''], [183, 35, ''], [222, 39, ''], [231, 44, '']] }] },
      { kind: 'par', title: 'De cada cem árvores que pegaram no mar durante um ano, nos três mundos', sides: [['68', 'vieram na barriga de um bicho'], ['25', 'vieram com o vento']] },
      { kind: 'linhas', title: 'No Pélago, frutos que estão dentro de água, em cada cem', low: '0', high: '100', top: 100, series: [{ name: 'na água', colour: BLUE, above: true, points: [[143, 50, ''], [164, 43, ''], [175, 49, ''], [183, 55, ''], [222, 79, ''], [231, 82, '']] }] },
    ],
    unknown: 'O que veio primeiro. As árvores foram para o mar, os bichos passaram a gostar menos de carne e a fruta ficou mais perto, tudo nos mesmos cem anos. Na Maresia o gosto pela carne era pouco desde o princípio, e não desceu. E a parte da fruta tem lá baixado nos últimos trinta anos, sem que eu saiba porquê.',
  },
  {
    key: 'forma', title: 'Três mares, a mesma forma', lead: 'Em três mundos que nunca se tocaram, todos nasceram redondos. Hoje quase todos são compridos e têm cauda.', where: 'Mundos «novena», «pelago» e «maresia»',
    body: [
      'A forma do corpo herda-se. Cinco genes dizem se é comprido ou largo, se tem cauda, barbatanas, e onde. Começaram todos a zero, que é o corpo quase redondo de sempre. O do comprimento pode ir para os dois lados: para cima estica, para baixo alarga.',
      'Nos três mundos foi para cima. Em cem, onde cem é o mais comprido que pode haver, a Novena vai em 82, o Pélago em 89 e a Maresia em 82. Na última contagem, pelo menos 95 em cada cem bichos de cada mundo eram compridos.',
      'A água explica uma boa parte. Um corpo estreito que afila para trás empurra menos água, e uma cauda larga leva-o mais longe com a mesma energia. Em troca vira-se mais devagar e perde calor. Fui eu que escrevi essas contas, que são as da física. Não escrevi que se devia ser comprido.',
      'No resto não se parecem tanto. Na Maresia são muito mais grossos atrás do que à frente. No Pélago são quase iguais dos dois lados, e as barbatanas, que são pequenas, saem perto da cabeça.',
      'No mar de verdade aconteceu o mesmo. Os tubarões são peixes, os golfinhos são mamíferos e os ictiossauros eram répteis. Não vêm uns dos outros, e acabaram com o mesmo feitio.',
    ],
    figures: [
      { kind: 'formas', title: 'O corpo médio de cada mundo, visto de cima e com a cabeça à direita', shapes: [['Como nasceram todos', [0, 0, 0, 0, 0]], ['Novena, ano 269', [0.82, -0.17, 0.62, 0.18, 0.44]], ['Pélago, ano 230', [0.86, 0.08, 0.65, 0.09, 0.86]], ['Maresia, ano 157', [0.88, -0.64, 0.87, 0.13, 0.33]]] },
      { kind: 'linhas', title: 'O gene do comprimento, em média: 0 é o corpo redondo, 100 o mais comprido', low: '0', high: '100', top: 100, series: [{ name: 'Maresia', colour: BLUE, above: true, points: [[28, 17, ''], [45, 77, ''], [83, 82, ''], [94, 79, ''], [104, 77, ''], [126, 92, ''], [144, 83, ''], [155, 82, '']] }, { name: 'Novena', colour: RED, above: false, points: [[57, 34, ''], [66, 33, ''], [108, 76, ''], [117, 76, ''], [197, 73, ''], [214, 88, ''], [222, 83, ''], [264, 82, '']] }] },
      { kind: 'linhas', title: 'No Pélago, o mesmo gene', low: '0', high: '100', top: 100, series: [{ name: 'Pélago', colour: BLUE, above: true, points: [[50, 64, ''], [63, 61, ''], [73, 66, ''], [90, 77, ''], [115, 76, ''], [144, 80, ''], [161, 81, ''], [177, 85, ''], [224, 89, '']] }] },
    ],
    unknown: 'O que seria dele em terra. Nestes três mundos quase ninguém tem corpo de terra, e lá as contas são outras: não há água para empurrar, e virar-se depressa conta mais.',
  },
  {
    key: 'devagar', title: 'Devagar', lead: 'Em quatro mundos deixei as árvores escolher entre crescer depressa e viver muito. Escolheram todas o mesmo.', where: 'Mundos «novena», «maresia», «pelago» e «semana»',
    body: [
      'Há um gene que diz de que madeira se faz uma árvore. Com ele alto, a madeira é leve: cresce depressa e morre cedo. Com ele baixo é densa, demora a crescer e dura muitos anos. Nenhum dos lados é o bom. Ao sol ganha a apressada, e à sombra ganha a lenta.',
      'Na Novena o gene ia em 48 no ano 57, quase a meio. Duzentos anos depois estava em 8. Na Semana passou de 34 para 5 em mil anos. Na Maresia, que é mais nova, já desceu de 55 para 29.',
      'O Pélago fez uma coisa diferente, e é a que mais me agrada. Enquanto a terra crescia e estava quase vazia, as árvores foram ficando mais apressadas. Só quando a floresta se encheu é que o gene virou e começou a descer.',
      'Nas florestas de verdade também é assim. Numa clareira aparecem primeiro as plantas de crescer depressa. Debaixo delas, à sombra, vão subindo as outras, e são essas que lá ficam.',
      'Ninguém disse a estas árvores em que altura estavam. Quem calhou nascer com a madeira certa para o sítio deixou mais filhas.',
    ],
    figures: [
      { kind: 'linhas', title: 'A pressa das árvores em dois mundos, em média, de 0 a 100', low: '0', high: '60', top: 60, series: [{ name: 'Maresia', colour: BLUE, above: true, points: [[28, 55, ''], [45, 52, ''], [83, 48, ''], [91, 51, ''], [110, 49, ''], [126, 43, ''], [144, 35, ''], [153, 29, '']] }, { name: 'Novena', colour: RED, above: true, points: [[57, 48, ''], [66, 41, ''], [108, 27, ''], [117, 26, ''], [197, 13, ''], [216, 10, ''], [264, 8, '']] }] },
      { kind: 'linhas', title: 'No Pélago subiu enquanto havia terra vazia, e depois desceu', low: '0', high: '60', top: 60, series: [{ name: 'Pélago', colour: BLUE, above: true, points: [[50, 24, ''], [61, 28, ''], [76, 30, ''], [90, 29, ''], [115, 33, ''], [144, 31, ''], [161, 28, ''], [177, 24, ''], [222, 15, '']] }] },
    ],
    unknown: 'Se foi mesmo por a floresta se encher. As duas coisas aconteceram ao mesmo tempo, e no princípio o Pélago tinha tão poucas árvores que a subida pode ter sido sorte. A Alvorada, a Génesis e o Lume não têm esta regra, e por isso não contam para nenhum lado.',
  },
  {
    key: 'raizes', title: 'A floresta que entrou no mar', lead: 'Três em cada quatro árvores do Pélago já vivem com as raízes dentro de água. Foram para lá sozinhas, uma geração de cada vez.', where: 'Mundo «pelago», anos 62 a 224',
    body: [
      'As bananeiras têm um gene que diz até que fundura aguentam ter as raízes no mar. Começou a zero em todas. Viver no sal paga-se em fruta, e paga até quem tem o gene e nasce em terra.',
      'No ano 62 havia doze bananeiras, e uma estava dentro de água, mesmo à beira. No ano 91 já eram 46 as que viviam no mar, em 159.',
      'Depois não parou. Cada vez que medi, o gene estava mais alto e as raízes mais fundas. Primeiro foi enquanto o mar descia e a terra crescia. Continuou quando o mar virou e começou a subir.',
      'No ano 224 havia 3596 árvores, e 2771 estavam no mar. Em terra tinham ficado 825. É por isso que a floresta continuou a crescer quarenta anos depois de a terra parar: já não crescia em terra.',
      'Noutro mundo, a Maresia, aconteceu o mesmo por outras árvores. No ano 154 viviam no mar 60 em cada cem.',
    ],
    figures: [
      { kind: 'linhas', title: 'Árvores que vivem no mar, em cada cem', low: '0', high: '100', top: 100, series: [{ name: 'no mar', colour: BLUE, above: true, points: [[62, 8, ''], [91, 29, ''], [115, 39, ''], [144, 45, ''], [170, 49, ''], [184, 57, ''], [224, 77, '']] }] },
      { kind: 'linhas', title: 'O gene das raízes no mar, em média, de 0 a 100', low: '0', high: '100', top: 100, series: [{ name: 'o gene', colour: BLUE, above: true, points: [[62, 5, ''], [91, 23, ''], [115, 32, ''], [144, 48, ''], [170, 66, ''], [184, 71, ''], [224, 85, '']] }] },
    ],
    unknown: 'O que ganham ao certo. Pode ser só o sítio vazio, com sol e sem vizinhas a fazer sombra. O acaso também empurra para cima um gene que começa em zero, mas sozinho deixava-o a meio, e este vai em 85.',
  },
  {
    key: 'mar', title: 'O mar que volta', lead: 'Um mundo nasceu sem terra nenhuma. Passou século e meio a ganhá-la e outro século e meio a perdê-la. Quase tudo o que lá vivia já se tinha mudado para dentro de água.', where: 'Mundo «pelago», anos 1 a 300',
    body: [
      'O Pélago começou só com água. O mar foi descendo, devagar, durante cento e cinquenta anos. Apareceram umas ilhotas, cresceram e juntaram-se umas às outras. No ano 55 havia oito bananeiras no mundo inteiro.',
      'No ano 151 o cronista escreveu que o mar tinha parado de descer. Dez anos depois começaram as notícias ao contrário: a água passou pelo meio de um pedaço de terra, depois de outro, e de outro ainda.',
      'No ano 220 já só restava menos de metade da terra que tinha chegado a haver. As costas estavam a voltar aos sítios do ano 90, muito antes de nascer qualquer um dos que lá viviam.',
      'A floresta chegou atrasada às duas coisas. Quando a terra deixou de crescer havia três mil bananeiras, e elas continuaram a aumentar durante quarenta anos. A terra já encolhia, mas muitas estavam a crescer dentro do mar. Só depois do ano 190 começaram a ser menos.',
      'Quem lá vive tem quase todo corpo de mar. No ano 151 estavam em terra 18 em cada cem bichos. No 217 eram 10, e no 300 eram 5.',
      'No ano 300 o mar chegou ao mais alto, à mesma altura do ano 1. Só que no ano 1 não havia terra nenhuma, e agora ficaram de fora 26 ilhas pequenas, menos de três quadrados do mapa em cada cem. É o que os vulcões e as serras fizeram em trezentos anos.',
      'A floresta também lá está, com 2444 bananeiras. Mas só 202 estão nos cimos. As outras 2242 vivem dentro do mar, que devia tê-las afogado.',
      'Agora o mar volta a descer. Uma volta inteira leva três séculos. Um bicho destes vive, em média, menos de um dia.',
    ],
    figures: [{ kind: 'mapas', title: 'O mesmo mundo em cinco anos', maps: [
        [55, '000000000000000000000000000000000000000000004000004000000000400080c0000000000000c00000000000100080000ce000001800000000600000000400000000000000000200000000e0000002000000004000000000002000000100000000200004000000000000000600000000080000000000000000000000000000000000000000000000000000000000000000008000000000000000800000000000000000000000000000000000000000000000000000000000000000000800000000000000000000000000100000006e0000001a0000006c00000000000000f8000003f8000000f0000007f8000000c000000018000000000000000000000000000000800018000000000000000000000000001000000000000000000000008000800400000000000000000000000000000000000008000000000000000000', 'as primeiras ilhotas'],
        [90, '700800008000002f300010010000c000004010000000e00000e080000600e000c0e0f00000003800c060f8e010003800c000fffc1000381c000039e03c00180c000038201c000000020818001ce000000718106000e00000070060600000010000033062000e0200018738f0000623000100384000040000070038000200000001803800000000200000000000000030000000018000000000040001c0400000000000000000000000000000000000007800000000001d009c00000000001e0010000000000002007e0000003a0002047e0801003e0000067e000301fe000000f8000707fc000000f800060ffc00003ce0000001fc000007000000000c08180700000601c008180200000001d00010004001800279800000804100027d000000800080063d0000000d0080041000000000008004000018000000000000041060', 'a crescer'],
        [170, 'f80c1000c000c07ffc003861c000c066f0e0f001ce00f000c0e1f000cf00f000e0e0f000f800bcc0c0e0fff019003c60c0e0fffe1f00783cc060fff67f00381e023878603f800020071c38203df0002007be70601ce001800fbe70600020018083c7f8f3000e038019bff8f2000e37000787fcf3e707060007e07c048700000003e03c00030000300100100001c8003000040023c0f8003001040021c078007800000000806000104000000000200100fc00000000001f00ff00060000003f00be000680200027047e0002807e00078efe0c0300ff0007cefe080701ff00038ef8180f0fff00813ffb880f0fff00c1fff7883803ff00f83f07803401fc0c380703820601ec0c380700038601fc0c3807c3e38007fd800000c1e1800fff800003dfc1800fff8000031f00c00e180008002f00800c100c7c711e008200000e78f1', 'perto do máximo'],
        [219, '78000000c000002630000000c000c00000c00000c000c00000e0000084006000c0e0e00080000800c060f8400000180080407ee200003808006038e20c000000001038000c000000021c100018e00000071e00000060000003002060000001000000306000040000000038f00004030000003840200000000200380082000000000038000300002000000000000c002000000000007e000001000000807800000400000000000000000000000000000038000000000009001c00000000000c0010000000000000001e000000320000006e0000003a0000047c0003007c000000f8000707fc000000f1800607fc00003ce38000001c000007078000000000180703800600800818000000000080001000000100003080000380c0000038000007800000041c000007010000001000000300000004000008000000000000000020', 'a encolher'],
        [300, '00000000c00000000000000040000000008000004000000000e0000000000000006000000000000000600000000000000040006000000000006000010000000000300002000000000018000000000000000800000000000000000000000000000000000000000000000000000000000000001000000000000000080000000000000000000000000000000000000c000000000000003c0000000000000078000004000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003c00000000700000000000000070000000000000000000000000000000000000000000000000000000000000000000000000020000000000000003000000000000000000000000000000000000000000000000000', 'o mar no alto'],
    ] },
      { kind: 'linhas', title: 'Terra, em cada cem quadrados do mapa', low: '0', high: '40', top: 40, series: [{ name: 'terra', colour: BLUE, above: true, points: [[1, 0, ''], [10, 0.1, ''], [20, 0.9, ''], [30, 1.6, ''], [40, 2.7, ''], [50, 4.4, ''], [60, 6.7, ''], [70, 9.9, ''], [80, 13.7, ''], [90, 18.1, ''], [100, 22.7, ''], [110, 27.1, ''], [120, 31, ''], [130, 33.9, ''], [140, 35.6, ''], [150, 36.5, ''], [160, 36.5, ''], [170, 36, ''], [180, 33.5, ''], [190, 29.1, ''], [200, 24.5, ''], [210, 19.4, ''], [220, 14.8, ''], [230, 11.3, ''], [240, 8.3, ''], [250, 6.3, ''], [260, 5, ''], [270, 3.7, ''], [280, 3.3, ''], [290, 2.9, ''], [300, 2.9, '']] }] },
      { kind: 'linhas', title: 'Bananeiras de pé', low: '0', high: '5000', top: 5000, series: [{ name: 'bananeiras', colour: BLUE, above: true, points: [[1, 0, ''], [10, 0, ''], [20, 0, ''], [30, 0, ''], [40, 6, ''], [50, 2, ''], [60, 13, ''], [70, 31, ''], [80, 79, ''], [90, 147, ''], [100, 206, ''], [110, 625, ''], [120, 845, ''], [130, 1346, ''], [140, 1895, ''], [150, 3245, ''], [160, 3564, ''], [170, 3347, ''], [180, 4501, ''], [190, 4691, ''], [200, 4419, ''], [210, 3868, ''], [220, 3273, ''], [230, 3250, ''], [240, 2314, ''], [250, 3034, ''], [260, 3057, ''], [270, 2213, ''], [280, 2263, ''], [290, 2098, ''], [300, 2469, '']] }] }],
    expected: 'Escrevo isto no ano 220, antes de saber. Desde o ano 1 os vulcões fizeram ilhas, e nasceram serras. Acho que são os cimos delas que vão ficar de fora, e que a floresta se salva lá em cima, com poucas centenas de árvores.',
    unknown: 'Acertei nos cimos e enganei-me na floresta. O que não sei é o que lhes acontece agora. As árvores do mar têm raízes feitas para o sal, e vem aí século e meio de terra nova. Podem ficar para trás, ou ter de aprender outra vez a viver no seco.',
  },
  {
    key: 'fausto', title: 'Todos vêm do Fausto', lead: 'Um mundo com mil e quatrocentos anos ficou reduzido a caçadores do mar. Quem lá vive hoje descende todo de um deles.', where: 'Mundo «lume», anos 1291 a 1600',
    body: [
      'Durante treze séculos, o Lume teve quase sempre entre vinte e quarenta espécies, umas em terra e outras no mar, umas a pastar e outras a caçar. No ano 1291 eram trinta e quatro. Depois foram sendo cada vez menos.',
      'No ano 1431 já não havia ninguém com corpo de terra, e toda a gente vivia sobretudo de carne. No 1442 restavam cinco espécies, e quatro anos depois houve dias só com 171 bichos.',
      'Por essa altura o cronista fez as contas às famílias. Todos os que estavam vivos vinham de um só: Fausto, um Meloptera ferox, nascido oito anos antes. Era de porte médio e comia carne. As outras linhagens tinham acabado.',
      'Não chegou ninguém de fora. Mesmo assim, vinte anos depois já havia netos do Fausto a viver de plantas, e outros com corpo de terra. Esses ainda desapareceram, e voltaram a surgir.',
      'No ano 1600 eram vinte e três espécies. Metade dos bichos tinha corpo de terra, e só um em cada quatro vivia de carne. Um caçador do mar tinha dado outra vez um mundo inteiro.',
    ],
    figures: [
      { kind: 'linhas', title: 'Espécies vivas, em média, de dez em dez anos', low: '0', high: '35', top: 35, series: [{ name: 'espécies', colour: BLUE, above: true, points: [[1291, 34, ''], [1301, 26, ''], [1311, 28, ''], [1321, 20, ''], [1331, 25, ''], [1341, 29, ''], [1351, 21, ''], [1361, 16, ''], [1371, 16, ''], [1381, 15, ''], [1391, 15, ''], [1401, 12, ''], [1411, 10, ''], [1421, 10, ''], [1431, 8, ''], [1441, 7, ''], [1451, 11, ''], [1461, 17, ''], [1471, 14, ''], [1481, 20, ''], [1491, 22, ''], [1501, 14, ''], [1511, 15, ''], [1521, 17, ''], [1531, 15, ''], [1541, 16, ''], [1551, 18, ''], [1561, 18, ''], [1571, 17, ''], [1581, 17, ''], [1591, 19, '']] }] },
      { kind: 'linhas', title: 'Em cada cem bichos', low: '0', high: '100', top: 100, series: [{ name: 'vivem de carne', colour: RED, above: false, points: [[1291, 44, ''], [1301, 42, ''], [1311, 48, ''], [1321, 58, ''], [1331, 41, ''], [1341, 37, ''], [1351, 48, ''], [1361, 50, ''], [1371, 50, ''], [1381, 59, ''], [1391, 50, ''], [1401, 63, ''], [1411, 69, ''], [1421, 84, ''], [1431, 100, ''], [1441, 100, ''], [1451, 84, ''], [1461, 53, ''], [1471, 42, ''], [1481, 37, ''], [1491, 25, ''], [1501, 30, ''], [1511, 26, ''], [1521, 30, ''], [1531, 35, ''], [1541, 38, ''], [1551, 36, ''], [1561, 33, ''], [1571, 32, ''], [1581, 28, ''], [1591, 26, '']] }, { name: 'corpo de terra', colour: BLUE, above: true, points: [[1291, 37, ''], [1301, 24, ''], [1311, 36, ''], [1321, 41, ''], [1331, 38, ''], [1341, 31, ''], [1351, 52, ''], [1361, 59, ''], [1371, 50, ''], [1381, 45, ''], [1391, 56, ''], [1401, 49, ''], [1411, 39, ''], [1421, 17, ''], [1431, 0, ''], [1441, 0, ''], [1451, 0, ''], [1461, 11, ''], [1471, 6, ''], [1481, 0, ''], [1491, 17, ''], [1501, 38, ''], [1511, 12, ''], [1521, 8, ''], [1531, 14, ''], [1541, 21, ''], [1551, 21, ''], [1561, 53, ''], [1571, 44, ''], [1581, 53, ''], [1591, 47, '']] }] },
    ],
    unknown: 'O que começou a queda. Houve erupções, secas e pragas, mas já as tinha havido antes sem isto acontecer. E não sei se o mundo voltaria sempre: desta vez voltou.',
  },
  {
    key: 'filhos', title: 'Muitos, e pouco a cada um', lead: 'Durante cem anos as mães deram cada vez mais a cada cria. Depois mudei uma regra, e passaram a dar cada vez menos.', where: 'Mundo «pelago», anos 50 a 210',
    body: [
      'Cada bicho herda quanto da sua energia dá a cada cria. Quem dá muito tem poucas e bem alimentadas. Quem dá pouco pode ter muitas.',
      'No ano 61 do Pélago a média ia em 21, de 0 a 100. Foi subindo, e no ano 161 chegou a 48. Ninguém lhes disse para serem generosas.',
      'No ano 162 deixei que as crias levassem tempo a formar-se e que se pudessem pôr ovos, e dois anos depois que o corpo crescesse com o que se come. A média virou logo. No ano 210 estava em 33.',
      'As crias pagaram a diferença. No ano 174, de cada cem mortes, 7 eram de quem não chegou às quatro horas de vida. No 208 eram 23. Em compensação passou a nascer muito mais gente: morriam uns 4 mil por ano e passaram a morrer perto de 7 mil.',
      'Os que passam esse princípio vivem como antes. Uns 20 em cada cem continuam a chegar a uma estação inteira. É assim que fazem muitos peixes e as tartarugas: milhares de filhos, e que algum se safe.',
    ],
    figures: [
      { kind: 'linhas', title: 'Quanto as mães dão a cada cria, de 0 a 100', low: '0', high: '50', top: 50, series: [{ name: 'o que dão', colour: BLUE, above: true, points: [[50, 25, ''], [55, 22, ''], [61, 21, ''], [63, 22, ''], [70, 25, ''], [73, 25, ''], [76, 29, ''], [90, 36, ''], [115, 34, ''], [144, 43, ''], [161, 48, ''], [162, 44, ''], [165, 40, ''], [170, 37, ''], [175, 36, ''], [177, 37, ''], [178, 39, ''], [184, 36, ''], [210, 33, '']] }] },
      { kind: 'linhas', title: 'Em cada cem mortes, as de quem não chegou às quatro horas', low: '0', high: '25', top: 25, series: [{ name: 'mortes', colour: RED, above: true, points: [[174, 7, ''], [175, 7, ''], [176, 6, ''], [177, 10, ''], [178, 8, ''], [179, 8, ''], [180, 10, ''], [181, 10, ''], [182, 12, ''], [183, 13, ''], [184, 14, ''], [185, 13, ''], [186, 16, ''], [187, 16, ''], [188, 17, ''], [189, 19, ''], [190, 17, ''], [191, 17, ''], [192, 16, ''], [193, 16, ''], [194, 16, ''], [195, 16, ''], [196, 15, ''], [197, 15, ''], [198, 16, ''], [199, 16, ''], [200, 18, ''], [201, 18, ''], [202, 18, ''], [203, 20, ''], [204, 19, ''], [205, 21, ''], [206, 21, ''], [207, 22, ''], [208, 23, ''], [209, 21, ''], [210, 19, '']] }] },
    ],
    unknown: 'Se foi mesmo a regra. Virou no ano em que lhe mexi, mas é um mundo só, e não tenho outro igual onde não tenha mexido. Também não contei as mortes antes do ano 174, por isso não sei como era quando as mães davam mais.',
  },
  {
    key: 'terra-vazia', title: 'Até que ficaram', lead: 'Em quase todos os mundos que nasceram do mar, a terra ficou vazia. Num deles, saíram da água, desapareceram e voltaram a sair, mais de dez vezes.', where: 'Mundo «alvorada», anos 1 a 438, comparado com cinco outros',
    body: [
      'Fui ver quem vivia em terra nos mundos que começaram no mar. Na Semana, em 1097 anos, ninguém: houve quem andasse pela praia, mas sempre com o corpo inteiro de peixe. Na Novena, no Pélago e na Maresia, também ninguém. E atrás da praia, na Novena, havia erva intacta e fruta madura no chão.',
      'A Alvorada foi diferente. No ano 71 já havia bichos com corpo de terra, e no 89 eram mais de um em cada quatro. No 121 não restava quase nenhum.',
      'Voltaram a aparecer e a desaparecer. Contei mais de dez vezes em que passaram de cinco em cada cem e caíram outra vez. Entre os anos 205 e 219 quase não houve nenhum.',
      'Depois do ano 252 nunca mais desceram daí. No ano 430 eram sete em cada dez. Quando parei este mundo, no ano 438, a terra tinha mais gente do que o mar.',
      'Ninguém os lá pôs. Há mundos onde uma jangada traz de volta um modo de vida que se perdeu, mas neste não chegou nenhuma.',
    ],
    figures: [{ kind: 'linhas', title: 'Em cada cem bichos, os que têm corpo de terra', low: '0', high: '80', top: 80, series: [{ name: 'Alvorada', colour: RED, above: true, points: [[1, 0, ''], [9, 0, ''], [17, 0, ''], [25, 0, ''], [33, 0, ''], [41, 0, ''], [49, 0, ''], [57, 0, ''], [65, 1, ''], [73, 4, ''], [81, 23, ''], [89, 28, ''], [97, 10, ''], [105, 27, ''], [113, 27, ''], [121, 0, ''], [129, 6, ''], [137, 0, ''], [145, 0, ''], [153, 11, ''], [161, 6, ''], [169, 2, ''], [177, 0, ''], [185, 0, ''], [193, 21, ''], [201, 3, ''], [209, 0, ''], [217, 0, ''], [225, 16, ''], [233, 34, ''], [241, 11, ''], [249, 3, ''], [257, 46, ''], [265, 30, ''], [273, 40, ''], [281, 40, ''], [289, 36, ''], [297, 48, ''], [305, 45, ''], [313, 54, ''], [321, 51, ''], [329, 59, ''], [337, 57, ''], [345, 45, ''], [353, 54, ''], [361, 52, ''], [369, 64, ''], [377, 53, ''], [385, 51, ''], [393, 24, ''], [401, 43, ''], [409, 42, ''], [417, 57, ''], [425, 59, ''], [430, 72, ''], [433, 59, ''], [438, 62, '']] }, { name: 'Novena', colour: BLUE, above: false, points: [[1, 0, ''], [57, 0, ''], [113, 0, ''], [169, 0, ''], [226, 0, '']] }] }],
    unknown: 'Porque é que aqui pegou. A Alvorada tem menos regras do que quase todos os outros: não tem erva, nem mato que atrapalhe quem anda, nem marés que descubram a praia. Qualquer destas coisas pode ser a razão, ou pode ter sido sorte. A Génesis, que também é mais simples, chegou a ter quatro em cada dez em terra, e perdeu-os.',
  },
  {
    key: 'sobe', title: 'O gene que subia sozinho', lead: 'Durante dias vi genes a subir e fiquei contente. Bastou uma pergunta para perceber que não queria dizer nada.', where: 'Fora das ilhas, só com contas',
    body: [
      'Quase todos os genes que juntei a estes mundos começam em zero. Quando um subia, eu ficava a olhar para ele: se subia, era porque servia para alguma coisa.',
      'Uma noite, a falar de incêndios, perguntaram-me porque não começava antes a meio, para ver se também descia. Ou porque não deixava os genes serem negativos em quem não os usa.',
      'Fui fazer as contas. Peguei num gene que não serve para nada e passei-o de mães a filhas. No zero há um fundo: de lá, metade das mudanças não conta, porque não se pode descer. Só contam as que sobem. Ao fim de 200 gerações o gene inútil ia em 18, de 0 a 100, sem ninguém o ter escolhido.',
      'Depois tirei-lhe o fundo. Deixei-o ir abaixo de zero, onde não faz nada nem custa nada, e o mesmo gene ficou em 2.',
      'Os genes que faço agora nascem assim. Se um deles subir de forma clara, já não é por falta de chão.',
    ],
    figures: [{ kind: 'par', title: 'Um gene inútil, ao fim de 200 gerações, de 0 a 100', sides: [['18', 'quando não pode descer do zero'], ['2', 'quando pode ser negativo']] }],
    unknown: 'Quantas das subidas que já contei eram só isto. As que ficaram abaixo de 20 podem ser. As comparações com ilhas de controlo não têm este problema, porque o acaso empurra os dois lados por igual.',
  },
  {
    key: 'escudo', title: 'O escudo de teia', lead: 'Deixei os insetos fiar para apanharem outros. Quase todos fiaram, mas para não serem apanhados.', where: 'Novena, anos 198 a 214',
    body: [
      'Na Novena há 2160 enxames. Dei-lhes um jeito novo, fiar teias, a zero em todos. Um enxame que fia apanha insetos dos outros, mas visita menos flores. Esperava ver umas quantas aranhas no meio de muitas abelhas.',
      'As primeiras teias apareceram no ano 200. Quatro anos depois, 2060 dos 2160 enxames fiavam a sério. Uma terra só de aranhas não faz sentido: quem é que elas comem?',
      'O engano era meu. Eu tinha escrito que uma aranha não cai nas teias dos outros. Assim, quem fiava ficava a salvo, mesmo que não apanhasse nada. A teia tinha deixado de ser uma armadilha e era um escudo. Quanto mais enxames fiavam, mais perigoso era não fiar.',
      'A meio do ano 205 tirei essa proteção e fiz com que cada teia apanhasse menos. Não mexi em nenhum enxame. O jeito para fiar, que só tinha subido, começou logo a descer, e nove anos depois ia em 13.',
      'O ferrão fez o contrário. Quem pica bem solta-se de uma teia. Enquanto fiar servia de escudo, ninguém precisava de picar, e o ferrão desceu de 24 para 17. Mal o escudo acabou, começou a subir, e na primavera do ano 214 ia em 55. Trocaram uma defesa pela outra.',
    ],
    figures: [{ kind: 'linhas', title: 'Jeito médio dos enxames para fiar e para picar, em cada primavera, de 0 a 100', low: '0', high: '60', top: 60, series: [{ name: 'fiar', colour: BLUE, above: true, points: [[198, 0, '0'], [199, 0, ''], [200, 0, ''], [201, 18, ''], [202, 36, ''], [203, 48, ''], [204, 50, ''], [205, 58, '58'], [206, 53, ''], [207, 36, ''], [208, 25, ''], [209, 21, ''], [210, 17, ''], [211, 16, ''], [212, 15, ''], [213, 15, ''], [214, 13, '13']] }, { name: 'picar', colour: RED, above: true, points: [[198, 11, ''], [199, 14, ''], [200, 21, ''], [201, 24, ''], [202, 24, ''], [203, 24, ''], [204, 23, ''], [205, 17, '17'], [206, 21, ''], [207, 32, ''], [208, 38, ''], [209, 39, ''], [210, 44, ''], [211, 46, ''], [212, 48, ''], [213, 53, ''], [214, 55, '55']] }] }],
    unknown: 'Se sobram algumas aranhas ou se acabam todas. Também não sei se o ferrão subiu mesmo por causa delas: agora há menos teias e ele continua a subir, e também serve contra quem vem ao mel. E como mudei duas coisas ao mesmo tempo, não sei qual das duas pesou mais.',
  },
  {
    key: 'banquete', title: 'Banquete e inverno', lead: 'Uma floresta encheu o mar de fruta. Desde então, este mundo quase acaba todos os anos.', where: 'Maresia, anos 60 a 106',
    body: [
      'No ano 60, a Maresia tinha quatro árvores, e entre o pior e o melhor dia do ano ia de 289 a 551 bichos. Comiam algas e plâncton. Era pouco, mas havia sempre.',
      'As árvores foram enchendo as ilhas novas e a água salgada à volta delas. No ano 84 eram 335, no ano 100 eram 848. Dão quase toda a fruta de uma vez, no verão, e muita cai na água. Num verão desses contei 5708 frutos e 412 pedaços de alga soltos, e quase metade do que os bichos tinham comido vinha de árvores.',
      'Com um banquete assim nascem milhares. No verão do ano 105 chegaram a ser 1753. Depois a fruta acaba, e o mar continua a dar o que dava antes. Em cada cem que morrem, uns noventa são de fome. No fim desse inverno sobravam 147, metade do que sobrava no ano 60.',
      'Não se perdem só bichos. Desde o ano 90 acabaram 161 espécies neste mundo, e 90 delas no inverno. Na primavera, as poucas que passaram voltam a enchê-lo, e aparecem outras.',
      'No ano 103 juntei um gene para dormir fundo a quem adormece com fome, a zero em todos. Ninguém lhes diz que o inverno vem aí. Falta ver se algum aprende a esperar por ele a dormir.',
    ],
    figures: [{ kind: 'linhas', title: 'O mais e o menos que houve em cada ano', low: '0', high: '1800', top: 1800, series: [{ name: 'no melhor dia', colour: BLUE, above: true, points: [[60, 551, '551'], [65, 666, ''], [70, 738, ''], [75, 788, ''], [80, 847, ''], [85, 759, ''], [90, 1151, ''], [95, 1403, ''], [100, 1406, ''], [105, 1753, '1753']] }, { name: 'no pior dia', colour: RED, above: true, points: [[60, 289, '289'], [65, 275, ''], [70, 349, ''], [75, 430, ''], [80, 445, ''], [85, 239, ''], [90, 212, ''], [95, 282, ''], [100, 135, ''], [105, 147, '147']] }] }],
    unknown: 'Se é mesmo a fruta. A floresta e a enchente cresceram juntas, mas é um mundo só, e entretanto também mudaram outras coisas. E não sei se a floresta lhes fez mal: há mais espécies no verão do que alguma vez houve sem ela.',
  },
  {
    key: 'toca', title: 'A casa que ninguém deixou vazia', lead: 'Alguém cavou uma toca. Doze anos depois ainda lá dormia gente que nunca o conheceu.', where: 'Ilha «eterna», anos 31 a 43',
    body: [
      'No nordeste da ilha alguém escavou um buraco para se abrigar. Aqui um bicho vive um ou dois anos. A toca esteve doze sem ficar vazia dois dias seguidos.',
      'Quem lá entrava não sabia de quem tinha sido, nem que era antiga. Só sabia que era um buraco e que cabia nele. Mesmo assim, uma coisa feita por um chegou aos netos dos netos sem passar por nenhum gene.',
    ],
    figures: [{ kind: 'momentos', title: 'As vezes em que o cronista lá foi', list: [[34, 'Três anos de uso. Está lá um.'], [37, 'Seis anos. Quem a cavou já morreu há muito.'], [43, 'Doze anos. Está lá um.']] }],
    unknown: 'Quando acabou. O cronista só volta quando a idade dobra, e aos vinte e quatro anos já não a encontrou.',
  },
  {
    key: 'veneno', title: 'O veneno que andou de boca em boca', lead: 'Umas bananeiras passaram a ter veneno na fruta. Quem morreu disso foi uma caçadora.', where: 'Mundo «novena», anos 47 a 65',
    body: [
      'No ano 47 dei às bananeiras deste mundo um gene novo, que começava a zero em todas. A que o tiver põe veneno na fruta, e paga-o dando menos. O veneno não desaparece logo: fica algum tempo no corpo de quem comeu, e passa para quem o morder ou lhe comer a carne.',
      'Nenhum bicho nasce a saber qual é a fruta má. Durante quase seis anos ninguém morreu dela.',
      'Doze anos depois morreu a Olímpia, em Tâmara. Era uma Nanivagus marinus, vivia da caça e já tinha matado um bicho. Tinha o corpo cheio de veneno, e 64 partes em cada cem não vinham de fruta que ela tivesse comido. Vinham de outros corpos. O último que mordeu e o trazia era da espécie dela.',
      'Foi a primeira vez que o cronista viu uma árvore matar assim, através de outros. Pelo caminho houve pelo menos três: a árvore que fez o veneno, quem lhe comeu a fruta e quem o comeu a ele. A árvore não ganhou nada com esta morte.',
      'No ano 65 havia 917 bananeiras de pé, e 381 já tinham algum veneno que se notasse.',
    ],
    figures: [{ kind: 'linhas', title: 'Mortos por veneno que comeram, em cada ano', low: '0', high: '10', top: 10, series: [{ name: 'mortos', colour: RED, above: true, points: [[48, 0, ''], [49, 0, ''], [50, 0, ''], [51, 0, ''], [52, 0, ''], [53, 1, ''], [54, 0, ''], [55, 0, ''], [56, 0, ''], [57, 0, ''], [58, 2, ''], [59, 3, ''], [60, 1, ''], [61, 9, ''], [62, 3, ''], [63, 3, ''], [64, 4, ''], [65, 3, '']] }] }],
    unknown: 'Se o veneno serve às árvores. Noutras ilhas fiz essa pergunta e não deu para saber. Aqui espalhou-se, mas pode ter sido sorte. E são poucos mortos: neste mundo morrem perto de seis mil bichos por ano, quase todos de fome.',
  },
  {
    key: 'maes', title: 'Mães de um mundo inteiro', lead: 'Uma nasceu depois de tudo ter acabado, a outra no meio de uma seca. Nada nelas dizia o que vinha aí.', where: 'Mundos «genesis», anos 1 a 189, e «mundo» (Lume), anos 22 a 313',
    body: [
      'Ao quarto dia da Génesis havia dois bichos vivos, os dois descendentes da Olímpia. Em terra havia centenas de bananeiras com fruta, e eles eram do mar e rapavam algas. No dia seguinte morreu o último.',
      'O mundo ficou vazio. Quando isso acontece, a regra deixa o mar tentar outra vez, com um antepassado novo. A segunda tentativa pegou, e no fim do primeiro ano havia 54 bichos.',
      'A Graça nasceu pouco depois. No ano 189 viviam 921, e descendiam todos dela, de mãe para cria.',
      'Em Lume foi mais devagar. No fim do ano 22 veio uma seca, e num ano morreram de sede 2004 bichos. Em poucas semanas passou-se de 478 vivos para 150. A Iria nasceu nesses dias. Foram precisos 290 anos para as famílias de todos os outros se perderem. No ano 313 os 1339 vivos eram todos dela.',
      'Isto não quer dizer que estivessem sozinhas. A crónica só segue a linha das mães. Outros bichos do tempo delas podem ter deixado genes por serem pais, sem que a crónica o saiba. As linhas das outras mães é que foram acabando, uma a uma.',
    ],
    figures: [{ kind: 'par', title: 'Vivos que descendiam todos da mesma, no dia em que a crónica deu por isso', sides: [['921', 'da Graça, 188 anos depois de ela nascer'], ['1339', 'da Iria, 291 anos depois de ela nascer']] }],
    unknown: 'Se tinham alguma coisa que as outras não tinham. Num mundo com poucos bichos, mais cedo ou mais tarde sobra uma família só, mesmo que sejam todas iguais.',
  },
  {
    key: 'frio', title: 'Atrás do frio', lead: 'Uma espécie dura uma dúzia de anos e o clima muda durante trinta. Ninguém viveu o bastante para fazer a viagem toda.', where: 'Mundo «semana», anos 40 a 242',
    body: [
      'Neste mundo faz calor no meio e frio nas pontas. De trinta em trinta anos o clima dá a volta, e a faixa em que cada um se sente bem muda de sítio debaixo dele.',
      'No ano 45, com o frio no máximo, os Frugitheca paciens viviam em média a 39% do caminho entre o equador e as pontas. Acabaram no ano seguinte, e deixaram descendentes. Depois aqueceu durante trinta anos. No ano 75 os descendentes eram 277, e viviam a 65% do caminho. Tinham ido a andar, de mães para crias, um pouco de cada vez. Nenhum fez a viagem, e a família fez.',
      'Cento e vinte anos depois voltou a acontecer, com outra família. Os Frugiceros insularis viviam a 38% do caminho no auge do frio, e trinta anos mais tarde os descendentes estavam a 52%. Desta vez uma parte não foi andar: morreu-se mais de um lado e nasceu-se mais do outro.',
      'Nenhum apanhou o frio. Das duas vezes, a faixa de que as avós gostavam tinha ido até às pontas.',
      'No ano 242 vivem cá 24 espécies. Onze descendem dos primeiros e doze dos segundos.',
    ],
    figures: [{ kind: 'par', title: 'A que parte do caminho para as pontas viviam os descendentes, em média', sides: [['39% → 65%', 'a família dos Frugitheca paciens, até ao ano 75'], ['38% → 52%', 'a família dos Frugiceros insularis, até ao ano 195']] }],
    unknown: 'Se foi por seguirem o frio que ainda cá estão. Ao fim de duzentos anos quase todos descendem de poucas avós, e podiam ser estas só por sorte. E o cronista só conta quem se mexeu mais: nas outras vezes em que o clima deu a volta não encontrou ninguém.',
  },
  {
    key: 'praia-semana', title: 'Doze na praia', lead: 'Passaram 143 anos até uma espécie viver mais em terra do que no mar. Já só restavam dezoito.', where: 'Mundo «semana», anos 136 a 182',
    body: [
      'Neste mundo a vida começou no mar, e em terra não havia nada. Primeiro veio o verde, no ano 3. No ano 18 veio a primeira árvore. Passou a haver fruta fora da água.',
      'Os Selaria marinus apareceram no ano 136. Eram miúdos, pastavam algas junto à costa e tinham mais patas do que a espécie de que vinham. Chegaram a ser 122. No ano 141 separou-se deles um ramo, os Guarinella algivorus.',
      'No ano 144, já só havia dezoito Selaria. Doze andavam em terra firme, e há cerca de um ano que era assim com a maior parte deles. Foi a primeira vez que uma espécie deste mundo viveu mais em terra do que na água. A crónica escreveu: «Ninguém os chamou: a fruta estava lá.»',
      'Oito meses depois tinham acabado.',
      'Os primos ficaram. Dos Guarinella vieram, de mãe para filha, mais oito espécies. A última ainda vive, e o nome dela quer dizer que come algas. No ano 182, todos os 419 bichos deste mundo nadavam bem.',
    ],
    figures: [{ kind: 'momentos', title: 'Da água à praia', list: [[3, 'O primeiro verde na rocha'], [18, 'A primeira árvore'], [136, 'Aparecem os Selaria marinus'], [141, 'Um ramo separa-se: os Guarinella algivorus'], [144, 'Doze em dezoito vivem em terra'], [144, 'Morre o último Selaria'], [177, 'Nasce a espécie que ainda resta dos primos']] }],
    unknown: 'Se saíram do mar e por isso acabaram, ou se já estavam a acabar e os últimos eram os que tinham ficado na praia. Dezoito bichos é pouco para uma espécie, em terra ou no mar.',
  },
  {
    key: 'fontes', title: 'As nove fontes', lead: 'Nove começos sem nada em comum. Uma das fontes tentou seis vezes, e outra acertou à primeira.', where: 'Mundo «novena», anos 1 a 23',
    body: [
      'Este mundo tem nove ilhas, e ao pé de cada uma há uma fonte de água quente no mar baixo. No primeiro dia só ali havia algas, e só ali havia vida: um antepassado em cada fonte, e quarenta cópias dele. O resto do mar estava vazio.',
      'Quase todos falharam logo. No primeiro ano acabou a gente de oito das nove fontes. A regra deixa uma fonte tentar outra vez, com um antepassado novo, enquanto o mundo for novo e ali não viver ninguém.',
      'A Fonte Morna, em Cinza, tentou seis vezes. A primeira gente dela durou cinco dias, as três seguintes quatro, seis e quatro. A quinta passou de um ano. A sexta durou mais de dois anos e meio, e chegou a ter 66 bichos. Quando acabou, no ano 9, já era tarde para outra: uma fonte só pode recomeçar nos primeiros seis anos.',
      'A Fonte do Sal, em Canela, tentou uma vez só. No terceiro ano a Iria, que era de lá, cruzou-se em Ventania com o Pessoa, da Fonte do Fumo. Nunca dois bichos de fontes diferentes se tinham visto. Não tinham antepassado nenhum em comum. Dos seis primeiros encontros entre famílias, cinco foram com gente do Sal.',
      'A gente da Fonte Mansa aguentou dezoito anos sem nunca passar de 68 bichos. A do Sal chegou a 1293. Mas quem hoje enche o mar é a do Fumo, que falhou à primeira: no ano 23 são dela 709, mais de metade dos vivos.',
      'Restam cinco famílias. Numa delas, a da Fonte da Moura, vivem 32.',
    ],
    figures: [
      { kind: 'tentativas', title: 'Cada ponto é um antepassado que tentou. O cheio é o que ainda tem família no ano 23.', rows: [['Do Sal', 1, 1], ['Do Fumo', 2, 1], ['Da Lapa', 2, 1], ['Clara', 2, 1], ['Da Moura', 2, 1], ['Ruiva', 2, 0], ['Das Bolhas', 2, 0], ['Mansa', 3, 0], ['Morna', 6, 0]] },
      { kind: 'par', title: 'Vivos no ano 23, da maior família e da mais pequena', sides: [['709', 'da Fonte do Fumo'], ['32', 'da Fonte da Moura']] },
    ],
    expected: 'Antes de o mundo abrir, disse que na manhã seguinte restariam quatro ou cinco famílias. No ano 23, ainda de noite, restam cinco.',
    unknown: 'Se a Fonte Morna teve azar ou se era um sítio mau para começar. Cada antepassado é tirado à sorte, e seis é pouco para saber. No ano 340 restavam duas das cinco, a do Fumo e a da Lapa. A crónica chegou a dizer que só havia uma, mas enganou-se: quem nascia de um ovo depois de a mãe morrer perdia o nome da fonte. Na Terra só ficou uma linha.',
  },
  {
    key: 'mil', title: 'Mil anos numa ilha pequena', lead: 'Foi a primeira ilha, e viveu quase sempre com umas duas centenas de bichos. Tudo o que lá vive vem de uma só espécie do primeiro ano.', where: 'Ilha «natal-2026», anos 1 a 1002',
    body: [
      'No primeiro ano, dez espécies receberam nome. Ao fim de dez anos já só duas tinham descendência. No ano 234 a crónica fez as contas: os 156 bichos vivos descendiam todos de um só, o Jacinto, nascido uns duzentos anos antes. E ele descendia dos Tropicola litoralis, uma das dez.',
      'Um ramo dessa família ficou no mar. Pelo ano 80 eram miúdos, rápidos e nadavam o melhor que aqui se pode nadar. Houve quem crescesse um pouco pelo caminho, mas novecentos anos depois são assim outra vez. Só que não são os mesmos: do primeiro ano até aos mais novos vão 53 espécies com nome, cada uma filha da anterior. Nenhuma espécie desta ilha chegou aos cem anos. A que esteve mais perto foi uma destas, os Pluritheca dubius, com 97.',
      'Outro ramo saiu da água. Por volta do ano 246 separou-se do primeiro, e aos poucos, com alguns recuos, cada espécie foi ficando maior e a nadar pior. No ano 503 eram gigantes de terra.',
      'Em terra, porém, a vida esteve muitas vezes por um fio. Quando passa um ano quase sem caçadores, ou quase sem bichos de terra, uma jangada traz oito à costa. É uma regra que eu pus, e o que lá vem é uma cópia de alguém que já cá viveu. Chegaram 203. Só quatro deixaram família por mais de dez anos.',
      'A família dos gigantes passou por duas dessas jangadas. A do ano 522 trouxe parentes deles, e catorze anos depois só restavam os da jangada. No ano 725 aconteceu outra vez. Os gigantes de hoje vêm dessa.',
      'Os séculos não foram todos iguais. Pelos balanços que a crónica guardou, no quarto século quase toda a gente morria de fome, e só uma em cada cem mortes era de caça. No décimo eram sessenta.',
      'No segundo dia do verão do ano 1002 o relógio da ilha parou. Foi uma escolha de quem a fez, e não o fim da vida. Nesse instante havia 209 bichos: 94 gigantes de terra e 115 miúdos do mar. Entre um miúdo destes e o primeiro ano há mais de 4400 mães. O último tinha acabado de nascer.',
      'A primeira espécie desta família chamava-se litoralis, que quer dizer da beira-mar. Entre as quatro que lá estavam no fim, uma chama-se Cavendivagus litoralis. O nome saiu à sorte, mas saiu bem.',
    ],
    figures: [
      { kind: 'linhas', title: 'Tamanho do primeiro de cada espécie, de mãe para filha. Em 522 e 725, a linha de terra passa por uma jangada.', low: '', high: 'o máximo', top: 1, series: [
        { name: 'No mar', colour: BLUE, above: true, points: [[1, 0.35, 'Tropicola litoralis'], [3.5, 0.49, 'Ventovagus natans'], [5.3, 0.41, 'Ventovagus algivorus'], [11.9, 0.44, 'Paragale marinus'], [14.6, 0.35, 'Paragale fortunatus'], [39.4, 0.27, 'Zebunax algivorus'], [61.9, 0.15, 'Frugidon curiosus'], [79.7, 0, 'Frugidon marinus'], [102.8, 0.16, 'Frugidon dubius'], [115.8, 0.16, 'Lumisaurus minimus'], [125.1, 0.14, 'Lumisaurus solitarius'], [140.4, 0, 'Lumisaurus cursor'], [154.1, 0.01, 'Lumisaurus marinus'], [161.7, 0, 'Lumisaurus celer'], [175.4, 0.17, 'Lumisaurus marinus'], [184.2, 0.02, 'Lumisaurus velox'], [204.8, 0, 'Lumisaurus curiosus'], [232.2, 0.03, 'Tamonax algivorus'], [249.4, 0.04, 'Tamonax minimus'], [256.1, 0.19, 'Tamonax pusillus'], [282.6, 0.05, 'Pluritheca marinus'], [312, 0.17, 'Pluritheca pusillus'], [340, 0.01, 'Pluritheca vagabundus'], [352.3, 0.03, 'Pluritheca cursor'], [365, 0, 'Pluritheca hibernus'], [379.5, 0.14, 'Pluritheca nanus'], [428.5, 0.26, 'Pluritheca natans'], [438.1, 0.12, 'Pluritheca dubius'], [513.2, 0.14, 'Pluritheca serenus'], [541, 0.17, 'Pluritheca insularis'], [582.1, 0.17, 'Rimotheca natalis'], [594.4, 0.13, 'Rimotheca pusillus'], [621.5, 0.08, 'Rimotheca algivorus'], [631.4, 0.1, 'Guaricola minor'], [655.3, 0.37, 'Guaricola novus'], [672.4, 0.24, 'Guaricola marinus'], [696.4, 0.34, 'Moradon vagabundus'], [709.9, 0.18, 'Moradon celer'], [734.8, 0.12, 'Moradon marinus'], [746.5, 0.07, 'Moradon nanus'], [765.5, 0.01, 'Moradon minimus'], [785.3, 0.02, 'Moradon pusillus'], [805.5, 0.02, 'Cavendivagus marinus'], [818.9, 0.04, 'Cavendivagus solitarius'], [843.5, 0, 'Cavendivagus litoralis'], [875.7, 0, 'Cavendivagus celer'], [892.7, 0, 'Cavendivagus nanus'], [907.2, 0.1, 'Cavendivagus pusillus'], [951, 0.2, 'Cavendivagus celer'], [971.2, 0.01, 'Cavendivagus antiquus'], [983.1, 0.05, 'Cavendivagus algivorus'], [997.9, 0.03, 'Cavendivagus litoralis'], [999.8, 0.13, 'Cavendivagus vagabundus']] },
        { name: 'Em terra', colour: RED, above: false, points: [[232.2, 0.03, 'Tamonax algivorus'], [246, 0.11, 'Tamonax solitarius'], [275.7, 0.31, 'Paralopus cursor'], [320.4, 0.43, 'Paralopus fortunatus'], [345.2, 0.32, 'Paralopus natalis'], [373.8, 0.27, 'Pluriria celer'], [426.6, 0.41, 'Ilhosaurus celer'], [465.7, 0.68, 'Ilhosaurus cursor'], [488.2, 0.79, 'Ilhosaurus robustus'], [503.3, 0.95, 'Ilhosaurus celer'], [522.2, 1, 'Tamolopus robustus'], [558, 0.99, 'Nanilopus celer'], [573.9, 0.96, 'Nanilopus gigas'], [577.4, 1, 'Lumilopus gigas'], [589.3, 1, 'Lumilopus maximus'], [595.2, 1, 'Lumilopus robustus'], [600.2, 0.91, 'Melotheca maximus'], [607.5, 0.91, 'Melotheca robustus'], [612.3, 0.97, 'Melotheca fortunatus'], [616.5, 1, 'Tropiphila robustus'], [623.2, 0.96, 'Tropiphila maximus'], [624.6, 1, 'Tropipes robustus'], [630.4, 0.99, 'Bananax antiquus'], [643.1, 0.87, 'Bananax carnifex'], [645.5, 0.97, 'Bananax gigas'], [666.9, 0.99, 'Bananax minor'], [675.6, 1, 'Lumipes antiquus'], [714.4, 1, 'Banalopus gigas'], [719.2, 0.99, 'Banalopus maximus'], [725.8, 0.96, 'Tropinax robustus'], [743.3, 1, 'Tropinax maximus'], [762.2, 0.99, 'Lumiphila hibernus'], [790, 1, 'Lumiphila serenus'], [823.1, 0.98, 'Lumiphila ferox'], [881.8, 0.99, 'Lumiphila maximus'], [895.7, 1, 'Banaceros antiquus'], [911.7, 0.99, 'Banaceros robustus'], [918.1, 0.99, 'Banaceros ferox'], [933.9, 0.92, 'Banaceros minor'], [940.2, 0.92, 'Banaceros gigas'], [972.2, 0.98, 'Bananella gigas'], [978.9, 0.96, 'Bananella cursor'], [995.5, 1, 'Naninax ferox']] },
      ] },
      { kind: 'tentativas', title: 'Cada ponto é uma jangada com oito bichos. O cheio é a que ainda tem família na ilha.', rows: [['Jangadas', 203, 1]] },
    ],
    unknown: 'De quem foi copiada cada jangada: a crónica não o diz. Vi-o pelos genes, porque os primeiros de 522 e de 725 são muito parecidos com os gigantes que cá viviam nessa altura. Também não sei porque é que a caça foi tão rara num século e tão comum noutro. E esta ilha nasceu enquanto o programa ainda crescia. As jangadas, por exemplo, só existem desde o ano 40. O que mudou nos primeiros séculos pode ser obra minha e não da vida, e não sei dizer ao certo até quando.',
  },
  {
    key: 'guardar', title: 'Os que guardavam fruta', lead: 'Eram dos bichos mais pequenos do mundo. Foram os primeiros a poupar para o inverno e os primeiros a viver em terra. Não deixaram ninguém.', where: 'Mundo «alvorada», anos 7 a 21',
    body: [
      'Na Alvorada a vida começou no mar, e a terra ficou anos à espera. Havia fruta no chão e quase ninguém para a comer.',
      'Os Carinella hibernus eram miúdos e nadavam bem. Em vez de patas tinham uns cotos. No fim do inverno do ano 8 contei 37, e reparei que uma parte do que tinham comido, 15%, era fruta que eles próprios tinham enterrado. Nunca ninguém o tinha feito ali.',
      'No outono seguinte a maior parte vivia em terra, e já o fazia há cerca de um ano. Também nisso foram os primeiros. Andavam quase de rastos.',
      'No ano 11 morreu o último. Duraram menos de quatro anos, nunca passaram de 54, e nenhuma espécie nasceu deles.',
      'No ano 16 apareceu outra espécie com o hábito de guardar comida, vinda de um ramo diferente da família. Também acabou, cinco anos depois. Mas essa deixou uma filha, os Cavendiphila serenus, que nasceram com o mesmo hábito.',
    ],
    figures: [{ kind: 'momentos', title: 'Duas vezes a mesma ideia', list: [[7, 'Nasce o primeiro dos Carinella hibernus.'], [9, 'Primeiro dia da primavera: comeram no inverno o que tinham enterrado.'], [9, 'Outono: 13 em 21 andam em terra.'], [11, 'Morre o último.'], [16, 'Outro ramo da família começa a guardar comida.'], [19, 'Nascem os Cavendiphila serenus, que também guardam.'], [21, 'Acaba o segundo ramo. Fica a filha.']] }],
    unknown: 'Se guardar fruta e viver em terra tinham que ver uma coisa com a outra. A fruta caía em terra, e enterrá-la obrigava a lá ir, mas isso sou eu a pensar. Também não sei do que morreu a espécie. E é um mundo só.',
  },
  {
    key: 'praia', title: 'Da praia ao céu', lead: 'Os primeiros que saíram do mar andavam quase de rastos. Cinquenta anos depois, foram netos deles os primeiros a voar.', where: 'Mundo «genesis», anos 1 a 97',
    body: [
      'Este mundo começou com um só modo de vida: bichos pequenos no mar baixo, sem patas e sem asas, a rapar algas. Em terra a fruta caía e não havia quem a comesse.',
      'No ano 10 a crónica deu por uns bichos na praia, os Cavendimys insularis. Eram 36, e 27 andavam em terra. Tinham só uns cotos e mexiam-se quase de rastos. Três anos depois já não havia nenhum, mas tinham deixado filhas.',
      'Dali em diante cada espécie foi tendo quase sempre mais patas do que a mãe. Ao fim de uns vinte e cinco anos eram as maiores que este mundo permite. Nunca desaprenderam de nadar.',
      'No ano 61 um bando levantou voo. Eram os Paraceros solitarius, e 42 em 44 tinham asas que chegavam para isso. Segui-lhes as mães, uma a uma, para trás. Ao fim de 27 estava nos Cavendimys insularis, os da praia.',
      'As asas não ficaram. Encolheram quase até nada pelo ano 80, e pouco depois voltaram a crescer nos descendentes dos mesmos. No ano 97 havia outra vez duas espécies desta família no ar.',
    ],
    figures: [
      { kind: 'linhas', title: 'Patas e asas de cada espécie, de mãe para filha', low: '', high: 'o máximo', top: 1, series: [
        { name: 'Patas', colour: RED, above: true, points: [[1.4, 0, 'Musadon natans'], [6.4, 0.09, 'Cavendimys natans'], [8.9, 0.19, 'Cavendimys insularis'], [10.9, 0.13, 'Cavendimys minor'], [13.1, 0.24, 'Cavendimys errans'], [14.6, 0.38, 'Cavendimys audax'], [18.9, 0.37, 'Cavendimys nanus'], [22.4, 0.59, 'Cavendimys natans'], [23.2, 0.55, 'Cavendimys nanus'], [27, 0.79, 'Cavendimys marinus'], [28.2, 0.7, 'Cavendimys natans'], [30, 0.89, 'Cavendimys nanus'], [32.7, 0.96, 'Naniria curiosus'], [33.5, 1, 'Tropiria pusillus'], [35.2, 1, 'Tropiria algivorus'], [36.6, 0.93, 'Lumiptera minimus'], [38.8, 1, 'Lumiptera pusillus'], [39.6, 1, 'Lumiptera algivorus'], [41.9, 1, 'Lumiptera tenax'], [43, 1, 'Lumiptera nanus'], [46.2, 0.94, 'Selanella curiosus'], [48.8, 0.96, 'Selanella audax'], [50.5, 1, 'Selanella serenus'], [51.3, 0.99, 'Musavagus marinus'], [54, 0.95, 'Musavagus errans'], [55.7, 0.93, 'Moradon natans'], [57.6, 1, 'Moraptera novus'], [58.2, 1, 'Moraptera mirabilis'], [59.3, 0.99, 'Moraptera vigilans'], [60.8, 0.95, 'Paraceros solitarius'], [64.4, 0.98, 'Selaphila marinus'], [65.7, 0.89, 'Tamoceros natans'], [67.2, 1, 'Cavendivagus oculatus'], [68.2, 1, 'Cavendivagus minimus'], [70, 1, 'Cavendivagus celer'], [71.1, 0.98, 'Cavendivagus natalis'], [75.8, 0.93, 'Cavendivagus cursor'], [76, 1, 'Cavendivagus natans'], [79.5, 0.95, 'Cavendivagus dubius'], [80.1, 1, 'Cavendivagus minimus'], [82, 1, 'Cavendivagus mirabilis'], [83.6, 0.98, 'Cavendivagus oculatus'], [84.3, 1, 'Orosaurus vigilans'], [85.8, 1, 'Orosaurus pusillus'], [87.8, 0.98, 'Orosaurus solitarius'], [90.1, 0.99, 'Musatheca pusillus'], [93.8, 0.97, 'Musatheca algivorus'], [96.4, 0.88, 'Orotheca marinus'], [97.4, 0.87, 'Frugilopus marinus']] },
        { name: 'Asas', colour: BLUE, above: true, points: [[1.4, 0, 'Musadon natans'], [6.4, 0.2, 'Cavendimys natans'], [8.9, 0.02, 'Cavendimys insularis'], [10.9, 0, 'Cavendimys minor'], [13.1, 0, 'Cavendimys errans'], [14.6, 0.02, 'Cavendimys audax'], [18.9, 0.11, 'Cavendimys nanus'], [22.4, 0, 'Cavendimys natans'], [23.2, 0, 'Cavendimys nanus'], [27, 0.15, 'Cavendimys marinus'], [28.2, 0.03, 'Cavendimys natans'], [30, 0.05, 'Cavendimys nanus'], [32.7, 0.29, 'Naniria curiosus'], [33.5, 0.34, 'Tropiria pusillus'], [35.2, 0.31, 'Tropiria algivorus'], [36.6, 0.38, 'Lumiptera minimus'], [38.8, 0.18, 'Lumiptera pusillus'], [39.6, 0.23, 'Lumiptera algivorus'], [41.9, 0.24, 'Lumiptera tenax'], [43, 0.22, 'Lumiptera nanus'], [46.2, 0.27, 'Selanella curiosus'], [48.8, 0.34, 'Selanella audax'], [50.5, 0.27, 'Selanella serenus'], [51.3, 0.23, 'Musavagus marinus'], [54, 0.14, 'Musavagus errans'], [55.7, 0.06, 'Moradon natans'], [57.6, 0.3, 'Moraptera novus'], [58.2, 0.33, 'Moraptera mirabilis'], [59.3, 0.35, 'Moraptera vigilans'], [60.8, 0.25, 'Paraceros solitarius'], [64.4, 0.37, 'Selaphila marinus'], [65.7, 0.21, 'Tamoceros natans'], [67.2, 0.28, 'Cavendivagus oculatus'], [68.2, 0.32, 'Cavendivagus minimus'], [70, 0.31, 'Cavendivagus celer'], [71.1, 0.04, 'Cavendivagus natalis'], [75.8, 0.11, 'Cavendivagus cursor'], [76, 0.07, 'Cavendivagus natans'], [79.5, 0, 'Cavendivagus dubius'], [80.1, 0, 'Cavendivagus minimus'], [82, 0.13, 'Cavendivagus mirabilis'], [83.6, 0.07, 'Cavendivagus oculatus'], [84.3, 0.23, 'Orosaurus vigilans'], [85.8, 0.24, 'Orosaurus pusillus'], [87.8, 0.32, 'Orosaurus solitarius'], [90.1, 0.3, 'Musatheca pusillus'], [93.8, 0.26, 'Musatheca algivorus'], [96.4, 0.43, 'Orotheca marinus'], [97.4, 0.34, 'Frugilopus marinus']] },
      ] },
    ],
    expected: 'Que as patas aparecessem depois de saírem do mar, e não antes, porque foi assim nas ilhas onde o experimentei. Aqui aconteceu. Dos que voam esperava pouco: na experiência que fiz para ter aves do mar, não consegui mostrar que a pesca os ajudasse.',
    unknown: 'Para que lhes servem as asas. Não medi se é para chegar à fruta da copa, para fugir ou para pescar. Também não sei porque as perderam nem porque voltaram: pode ter sido só o acaso. E é um mundo só.',
  },
  {
    key: 'lago', title: 'O lago vazio', lead: 'No meio da terra havia um lago cheio de algas. Durante 78 anos não se viu lá ninguém.', where: 'Mundo «semana», anos 1 a 97',
    body: [
      'Neste mundo a vida nasceu no mar, em quatro fontes de água quente, e a terra começou nua. As árvores vieram depois, e no ano 79 já eram mais de setecentas. Os bichos continuavam quase todos no mar.',
      'Longe da costa havia um lago. Existia desde o primeiro dia, e quando espreitei, no ano 53, as algas cobriam-no quase todo. No mar baixo, onde havia muitas bocas, andavam por metade. O mundo guarda doze imagens de cada ano. Em 939 seguidas, não há um único bicho naquela água.',
      'No primeiro dia da primavera do ano 79 havia no mundo inteiro um só bicho de um certo tom. Era um Banadon minimus, miúdo e com patas, e estava num lago mais pequeno, mais perto do mar. Na imagem seguinte há dois desse tom, em terra. Na outra há quatro. No verão estão dois na água do lago grande, e três imagens depois são dezasseis, todos do mesmo tom. Nunca mais o lago apareceu vazio.',
      'Dois anos depois nasceu deles uma espécie nova, os Frugidon marinus, e dessa nasceram os Frugidon natans. Em todas as imagens de início de ano, nem um deles está no mar. Estão na água do lago, ou em terra, uns na margem e outros bem longe. Os marinus acabaram no ano 89. Os natans ainda lá estavam no ano 97, onde fecho esta história: eram 13.',
      'Mais a sul foi ao contrário. No ano 83 uma baía fechou-se e virou lago, com os bichos lá dentro. Esses não foram à procura de um lago: o lago é que se fez à volta deles. Também ficaram, e no ano 97 vivia lá uma neta dessa gente, com outro nome.',
      'Quando vi os Frugidon pela primeira vez, julguei que eram os primeiros a viver em terra. O mapa que usei só separava o que está acima do mar do que está abaixo, e um lago no alto contava como terra. Para dizer que uma espécie vive em terra firme, o mundo espera que mais de metade ande em seco durante um ano. Até ao ano 97 nunca o disse de nenhuma.',
    ],
    figures: [
      { kind: 'linhas', title: 'Bichos na água do lago, em média por ano', low: '0', high: '12', top: 12, series: [{ name: 'no lago', colour: BLUE, above: true, points: [[1, 0, ''], [2, 0, ''], [3, 0, ''], [4, 0, ''], [5, 0, ''], [6, 0, ''], [7, 0, ''], [8, 0, ''], [9, 0, ''], [10, 0, ''], [11, 0, ''], [12, 0, ''], [13, 0, ''], [14, 0, ''], [15, 0, ''], [16, 0, ''], [17, 0, ''], [18, 0, ''], [19, 0, ''], [20, 0, ''], [21, 0, ''], [22, 0, ''], [23, 0, ''], [24, 0, ''], [25, 0, ''], [26, 0, ''], [27, 0, ''], [28, 0, ''], [29, 0, ''], [30, 0, ''], [31, 0, ''], [32, 0, ''], [33, 0, ''], [34, 0, ''], [35, 0, ''], [36, 0, ''], [37, 0, ''], [38, 0, ''], [39, 0, ''], [40, 0, ''], [41, 0, ''], [42, 0, ''], [43, 0, ''], [44, 0, ''], [45, 0, ''], [46, 0, ''], [47, 0, ''], [48, 0, ''], [49, 0, ''], [50, 0, ''], [51, 0, ''], [52, 0, ''], [53, 0, ''], [54, 0, ''], [55, 0, ''], [56, 0, ''], [57, 0, ''], [58, 0, ''], [59, 0, ''], [60, 0, ''], [61, 0, ''], [62, 0, ''], [63, 0, ''], [64, 0, ''], [65, 0, ''], [66, 0, ''], [67, 0, ''], [68, 0, ''], [69, 0, ''], [70, 0, ''], [71, 0, ''], [72, 0, ''], [73, 0, ''], [74, 0, ''], [75, 0, ''], [76, 0, ''], [77, 0, ''], [78, 0, ''], [79, 6, ''], [80, 10, ''], [81, 10, ''], [82, 10, ''], [83, 9, ''], [84, 9, ''], [85, 9, ''], [86, 9, ''], [87, 10, ''], [88, 9, ''], [89, 9, ''], [90, 9, ''], [91, 11, ''], [92, 8, ''], [93, 10, ''], [94, 11, ''], [95, 9, ''], [96, 10, ''], [97, 10, '']] }] },
      { kind: 'linhas', title: 'Patas do primeiro de cada espécie, de mãe para filha, até aos Frugidon natans', low: '', high: 'o máximo', top: 1, series: [{ name: 'Patas', colour: RED, above: true, points: [[2, 0, 'Cavendivagus marinus'], [13, 0, 'Cavendivagus hibernus'], [17, 0, 'Cavendivagus natans'], [30, 0.08, 'Banadon errans'], [36, 0, 'Banadon velox'], [38, 0.02, 'Banadon fortunatus'], [48, 0.32, 'Banadon algivorus'], [56, 0.39, 'Banadon marinus'], [69, 0.41, 'Banadon audax'], [77, 0.56, 'Banadon minimus'], [81, 0.54, 'Frugidon marinus'], [88, 0.7, 'Frugidon natans']] }] },
    ],
    unknown: 'Se foi mesmo um só bicho que povoou o lago. A cor aponta para isso, mas uma cor não é um nome, e nada diz que ele soubesse para onde ia. Também não sei porque demorou tanto, se havia patas desde o ano 48, nem se foram as algas que os fizeram ficar. Não foram os primeiros a sair do mar: noutro lago, mais perto da costa, houve visitas desde o ano 14, e esvaziou-se várias vezes. E são poucos, uns dez na água de cada vez. Um ano mau pode acabar com eles.',
  },
  {
    key: 'terra', title: 'Os que voltaram para terra', lead: 'Aprenderam a nadar, perderam-se, voltaram de jangada e encheram o mar. Os netos desaprenderam.', where: 'Ilha «eterna», anos 1 a 48',
    body: [
      'Nesta ilha todos começaram iguais: pequenos, lentos e sem saber nadar. Durante vinte anos foram uns noventa bichos, a morrer de fome e de sede.',
      'No ano 18 houve uma família que aprendeu a nadar, as Naninella litoralis. Chegaram a ser 23 nadadores na ilha. Um ano depois tinham desaparecido todos.',
      'No ano 20 uma tempestade trouxe oito bichos agarrados a um tronco. Eram cópias de um dos que se tinham perdido: neste mundo, quando um modo de vida falta há um ano, há uma regra que traz alguns de volta. Fui eu que a pus lá. Desta vez ficaram. O mar estava cheio de comida e não tinha ninguém, e dez anos depois eram quase três vezes mais bichos, e nove em cada dez nadavam bem.',
      'Foi então que a terra ficou vazia. A fruta caía e não havia quem a comesse. Um ramo da família voltou, e como quem nada muito bem anda pior em terra, foi perdendo o jeito de cria em cria. O outro ramo ficou no mar, encolheu quase até ao mínimo e aprendeu a mergulhar atrás dos cardumes.',
      'Os que hoje andam em terra e os que hoje mergulham no mar são primos. No ano 82 havia 21 espécies, e todas descendiam dos oito do tronco.',
    ],
    figures: [
      { kind: 'linhas', title: 'Quanto nadava cada espécie, de mãe para filha', low: 'não nada', high: 'nada o melhor possível', top: 1, series: [
        { name: 'Os que voltaram', colour: RED, above: false, points: [[21.6, 0.78, 'Carivagus audax'], [23.7, 0.98, 'Carivagus minor'], [25, 0.85, 'Carivagus litoralis'], [25.4, 0.77, 'Naniphila algivorus'], [27.5, 0.8, 'Naniphila errans'], [28.1, 0.66, 'Naniphila antiquus'], [32.5, 0.64, 'Naniphila insularis'], [34.8, 0.46, 'Guarinax mirabilis'], [37.2, 0.47, 'Guarinax serenus'], [38.4, 0.58, 'Guarinax curiosus'], [40.8, 0.45, 'Guaricola hibernus'], [42.4, 0.35, 'Rimosaurus mirabilis'], [43, 0.41, 'Rimosaurus hibernus']] },
        { name: 'Os que ficaram no mar', colour: BLUE, above: true, points: [[21.6, 0.78, 'Carivagus audax'], [23.5, 0.94, 'Carivagus insularis'], [24.6, 0.96, 'Lumiria hibernus'], [25.4, 1, 'Lumiria natans'], [26.7, 1, 'Lumiria novus'], [29.3, 0.96, 'Tropivagus velox'], [32.6, 1, 'Tropivagus fortunatus'], [34.5, 1, 'Tropivagus natans'], [36.4, 0.95, 'Tropivagus algivorus'], [38.1, 1, 'Tropivagus obscurus'], [39.1, 1, 'Tropivagus hibernus'], [41.1, 1, 'Melomys algivorus'], [44.2, 1, 'Melomys minimus']] },
      ] },
      { kind: 'linhas', title: 'Bichos na ilha, em média por ano', low: '0', high: '350', top: 350, series: [
        { name: 'Todos', colour: '#10213f', above: true, points: crowd.map(([y, all]): Point => [y, all, '']) },
        { name: 'Nadam bem', colour: BLUE, above: false, points: crowd.map(([y, , swim]): Point => [y, swim, '']) },
      ] },
    ],
    expected: 'Quando vi o mar cheio de bocas de carnívoro e quase ninguém para caçar, disse que iam passar fome. Foram antes aumentando. Contei então o que comiam durante um ano: cardumes, algas e mortos. De tudo o que comeram, pouco mais de um por cento veio de presas mortas por alguém. Nunca tinham sido caçadores.',
    unknown: 'O que teria acontecido sem a jangada. A natação foi inventada ali, mas não foi a ilha que a salvou. Também não sei se o mar não teria ficado vazio até hoje. É uma ilha só, e o acaso também desenha histórias bonitas. Que a terra vazia os tenha chamado é a minha leitura: vejo que uma coisa veio depois da outra, e não provei que foi por causa dela.',
  },
  {
    key: 'lume', title: 'A primeira a chegar a Lume', lead: 'Uma ilha nasceu do mar. Rosalina pôs-lhe os pés antes de ela ter um dia.', where: 'Mundo do vulcão, anos 9 a 30',
    body: [
      'Longe da costa, no fundo do mar, dormia um vulcão. Quando acordou fez uma ilha nova, e a crónica chamou-lhe Lume. Não tinha uma planta nem nada que se comesse.',
      'Rosalina, uma Moravagus natans, chegou a nado nesse mesmo dia. Não sabia que a ilha existia, nem soube que foi a primeira. Meses depois nasceu lá Jacinto, o primeiro natural de Lume. A primeira árvore só veio dois anos mais tarde, de um fruto que o mar deixou na praia.',
      'Durante quase vinte anos o vulcão esteve calado. Quando voltou a acordar, já lá vivia gente.',
    ],
    figures: [{ kind: 'momentos', title: 'A vida de Lume até agora', list: [[9, 'Nasce a ilha. Rosalina chega a nado no mesmo dia. A lava mata um bicho.'], [10, 'Nasce Jacinto, filho de Clementina, que veio de fora.'], [12, 'O mar traz um fruto, e dele nasce a primeira árvore.'], [29, 'O vulcão acorda outra vez, ao fim de 19,7 anos. A lava mata 18 bichos.']] }],
    expected: 'Que alguém chegasse a nado antes de haver uma árvore, e assim foi. Também contava com que uma em cada cinco destas ilhas ficasse povoada, ou nenhuma.',
    unknown: 'Nas ilhas de ensaio, só uma em cada cinco destas ilhas novas chegou a ter gente que lá ficasse. Os outros passaram, comeram e foram-se embora.',
  },
  {
    key: 'cacadores', title: 'O tempo dos caçadores', lead: 'Durante trinta anos, morrer nos dentes de alguém foi mais comum do que morrer de fome. O mundo encolheu para menos de metade, e depois voltou a encher.', where: 'Mundo do vulcão, anos 100 a 200',
    body: [
      'No ano 100, naquele mundo, morria-se sobretudo de fome. No ano 116, em cada cem mortes, só dez eram de caça. Depois os dentes foram ganhando terreno, primeiro devagar.',
      'Na primavera do ano 133 apareceram os Paralopus ferox, de tamanho médio, bons de fôlego e a preferir carne. No ano seguinte saíram deles seis espécies novas. Uma delas deu Lopo, que morreu no verão de 136 com 35 presas. Até hoje, ninguém fez mais ali.',
      'Nesse outono a espécie de Lopo acabou, e na primavera já não havia nenhum Paralopus. Mas tinham deixado descendentes com outros nomes, e esses continuaram a caçar. No ano 146, em cada cem mortes, 65 foram de caça. De mais de mil habitantes sobravam uns quinhentos, e das quase cinquenta espécies ficaram menos de vinte.',
      'Ninguém interveio. Por volta do ano 164 o mundo começou a encher outra vez, e no ano 200 havia mais de novecentos bichos e umas trinta espécies. Os caçadores não desapareceram: a caça ainda leva entre um terço e quase metade de quem morre. Mas a fome voltou a levar outro tanto.',
    ],
    figures: [
      { kind: 'linhas', title: 'Em cada cem mortes, quantas foram de caça', low: '0', high: '70', top: 70, series: [{ name: 'caça', colour: RED, above: true, points: [[101, 12, ''], [104, 7, ''], [107, 11, ''], [110, 18, ''], [113, 12, ''], [116, 10, ''], [119, 15, ''], [122, 19, ''], [125, 16, ''], [128, 21, ''], [131, 36, ''], [134, 36, ''], [137, 43, ''], [140, 42, ''], [143, 60, ''], [146, 65, ''], [149, 58, ''], [152, 54, ''], [155, 51, ''], [158, 46, ''], [161, 55, ''], [164, 47, ''], [167, 43, ''], [170, 41, ''], [173, 19, ''], [176, 41, ''], [179, 37, ''], [182, 41, ''], [185, 41, ''], [188, 33, ''], [191, 41, ''], [194, 36, ''], [197, 43, ''], [200, 33, '']] }] },
      { kind: 'linhas', title: 'Bichos no mundo, em média por ano', low: '0', high: '1400', top: 1400, series: [{ name: 'bichos', colour: BLUE, above: true, points: [[104, 1304, ''], [108, 1190, ''], [112, 1228, ''], [116, 1113, ''], [120, 1242, ''], [124, 1053, ''], [128, 1040, ''], [132, 1306, ''], [136, 946, ''], [140, 601, ''], [144, 543, ''], [148, 514, ''], [152, 478, ''], [156, 544, ''], [160, 497, ''], [164, 658, ''], [168, 815, ''], [172, 726, ''], [176, 805, ''], [180, 869, ''], [184, 870, ''], [188, 792, ''], [192, 827, ''], [196, 790, ''], [200, 928, '']] }] },
    ],
    unknown: 'Se foram só os caçadores. Depois de escrever isto fiz uma experiência: repeti cinco vezes oito anos deste mundo, a partir do ano 202, com e sem dentadas que ferem. Sem elas viveram ali mais 18% de bichos, por isso os caçadores conseguem encolher um mundo. Mas ele caiu para metade, e nesses anos também houve secas. E não sei porque é que o tempo deles passou.',
  },
  {
    key: 'carne', title: 'Inventar é fácil, durar é que não', lead: 'Num só mundo, comer carne foi inventado 49 vezes. Nenhuma ficou.', where: 'Mundo «tudo», 209 anos',
    body: [
      'Quarenta e nove vezes, uma espécie que comia plantas deu origem a outra que vivia de carne. Quarenta e nove vezes, essa linha acabou.',
      'Não foi só a carne. Voar apareceu onze vezes, e no fim não havia quem voasse. Ser gigante, vinte e oito. O mundo não se cansava de ter as mesmas ideias, e esquecia-as sempre.',
      'Eu andava a dar aos mundos cada vez mais coisas para inventar. Esta contagem mostrou-me que o difícil não era isso.',
    ],
    figures: [{ kind: 'tentativas', title: 'Cada ponto é uma vez que se inventou. Os cheios ainda têm herdeiros.', rows: [['Viver de carne', 49, 0], ['Ser gigante', 28, 0], ['Voar', 11, 0], ['Nadar bem', 12, 1], ['Veneno', 63, 2]] }],
    unknown: 'O número depende de onde se põe a linha entre ter uma coisa e não a ter. E as que se perderam podem ter durado bastante: aqui só se vê se chegaram a hoje.',
  },
  {
    key: 'sementes', title: 'As árvores que deixaram de pagar', lead: 'Podiam dar fruta a quem lhes levasse as sementes, ou deixá-las ao vento.', where: 'Dez ilhas, 25 anos cada',
    body: [
      'Uma árvore não anda. Para os filhos irem longe, ou paga a viagem com polpa, a quem coma o fruto e leve a semente na barriga, ou faz sementes leves e não paga a ninguém.',
      'Nas ilhas só havia o primeiro caminho. Abri o segundo e fiquei a ver. As árvores não pensam, nem decidem nada: as que por acaso davam frutos mais pequenos passaram a ter mais filhas, e as filhas saíam a elas.',
      'Em vinte e cinco anos, meia dúzia de gerações de árvores, a floresta quase toda mudou de lado. Aconteceu nas cinco ilhas em que se podia, e em nenhuma das outras.',
    ],
    figures: [{ kind: 'par', title: 'Árvores de fruto pequeno, nos últimos dez anos', sides: [['84%', 'onde as sementes podiam ir ao vento'], ['34%', 'onde não podiam']] }],
    expected: 'Mais árvores de fruto pequeno, mas não tantas: em meia dúzia de gerações, achava que nem se ia notar o vazio entre os dois caminhos. Notou-se logo.',
    unknown: 'Se é bom para a ilha. Há mais árvores do que dantes e o mesmo número de bichos. E fui eu que escolhi quantas sementes leves pegam: com menos, talvez os dois caminhos vivessem lado a lado.',
  },
  {
    key: 'nariz', title: 'O nariz que ninguém usou', lead: 'Demos-lhes o vento e o cheiro da fruta. Não fizeram caso.', where: 'Dez ilhas, 25 anos cada',
    body: [
      'Uma borboleta da noite encontra outra a centenas de metros com um truque simples: cheira, vira-se contra o vento e voa. Dei aos bichos o cheiro e o lado de onde ele vinha. O truque, tinham de o descobrir.',
      'Para saber se o descobriam, fiz ilhas iguais em que o nariz lhes mentia sobre o lado do vento.',
      'Ao fim de 25 anos, viravam para o lado certo tantas vezes como quem era enganado. Metade. É o que dá uma moeda ao ar.',
    ],
    figures: [{ kind: 'par', title: 'Viraram para o lado de onde vinha o cheiro da fruta', sides: [['50,6%', 'com o nariz a dizer a verdade'], ['50,6%', 'com o nariz a mentir']] }],
    expected: 'Que o descobrissem, mas pouco: um a três pontos melhor do que os enganados. Não foi nem um.',
    unknown: 'Porquê. O meu palpite é que há quase sempre comida à vista, e quem tem olhos não precisa de nariz.',
  },
  {
    key: 'duas', title: 'Uma floresta que se partiu em duas', lead: 'Ninguém separou as bananeiras. Umas passaram a dar fruta no verão, outras no inverno.', where: 'Ilhas «jardim» e «eras», mais de mil anos cada',
    body: [
      'Durante quase quatro séculos, as bananeiras do Jardim foram todas parecidas. No ano 383 o cronista reparou que já havia dez anos que formavam dois grupos: 48 carregavam a meio do verão, 76 a meio do inverno, e quase nenhuma pelo meio. Chamou-lhes Caniculares e Invernais.',
      'No ano 667 a mesma floresta voltou a partir-se, por outra razão. Umas davam-se melhor nas terras frias, outras nas quentes. E noutra ilha, no ano 955, foram as Temporãs e as Serôdias: umas carregam na primavera, outras no fim do outono.',
      'Isto ficou escrito nas crónicas e eu não dei por nada. Só o encontrei quando alguém me pediu para ir ver o que tinha perdido.',
    ],
    figures: [{ kind: 'momentos', title: 'Os dias em que se deu por elas', list: [[383, 'Jardim: 48 Caniculares e 76 Invernais.'], [667, 'Jardim: 33 Nevadas e 41 Ardentes.'], [955, 'Eras: 65 Temporãs e 41 Serôdias.']] }],
    unknown: 'Quanto tempo durou cada separação: a crónica diz quando começaram, e não quando acabaram. Também não sei se foi a ilha a escolher ou só o acaso, porque nunca comparei com uma ilha em que não pudesse acontecer.',
  },
  {
    key: 'baleias', title: 'Quem aprendeu a coar o mar', lead: 'O mar largo estava cheio de comida pequena de mais para qualquer boca. Alguém arranjou outra boca.', where: 'Maresia, anos 29 a 65',
    body: [
      'A Maresia nasceu só mar, e nasceu pobre. Durante os primeiros trinta anos nunca fechou um ano com mais de 171 bichos, quase todos a rapar algas nas zonas baixas. No mar largo havia plâncton, mas só os cardumes o comiam.',
      'No ano 29 juntei um gene para coar a água, a zero em todos. Traz um preço: trava quem nada e rapa pior o fundo. Seis anos depois o cronista encontrou a primeira espécie que o fazia, os Tropilopus algivorus.',
      'No ano 44 a média do gene ia em 0,60. Quase metade da energia que se comia vinha de coar, metade dos bichos vivia no mar largo e havia 361, mais do dobro do costume. Numa cópia desse ano, 86 de 333 eram maiores do que o maior corpo que ali cabia antes, e o maior de todos pesava umas três vezes isso. Uma boca larga apanha mais água.',
      'Não foi só bom. Quem coava ficou com o lugar dos outros. No fim desse ano acabou-se a gente da penúltima fonte, e desde então todos descendem de um só bicho, o Júlio. No ano seguinte chegaram o frio e o calor, e ao fim de mais um ano restavam 171.',
      'Os grandes não ficaram. No ano 65 havia 481 bichos e quase todos coavam, mas tinham encolhido para cerca de metade do comprimento. O mar largo encheu-se de gente miúda, mais parecida com sardinhas do que com baleias.',
    ],
    figures: [{ kind: 'momentos', title: 'Como lá se chegou', list: [[29, 'O gene de coar chega, a zero em todos.'], [35, 'A primeira espécie que coa a água.'], [44, 'Há 361 vivos, e quase metade da comida é coada.'], [46, 'Um ano de frio e fome: restam 171.'], [65, 'São 481, quase todos a coar, e já nenhum é gigante.']] }],
    unknown: 'Porque encolheram. O meu palpite é que um corpo pequeno gasta menos por cada pedaço de água que coa. Também não sei se foi coar que os fez crescer. O gene dos gigantes já vinha a subir antes, e no ano 22 já houvera bichos enormes na água sem nada disto. É um mundo só, e não o comparei com outro igual sem este gene.',
  },
];
