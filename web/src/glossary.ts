/** O que o glossário diz de cada espécie, e o que cada palavra quer dizer. */
import { LESS, MORE } from './genes.ts';
import type { Look } from './net.ts';
export interface Kind { id: number; name: string; count: number; peak: number; since: number; from: string; look: Look; genes: number[]; dry: number; near: number }

export const join = (a: string[]): string => a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0] ?? '';
/** As maiores diferenças entre dois corpos, da maior para a mais pequena, em frases. `which` diz que gene da página é cada um. */
export function gaps(a: number[], b: number[], which: number[], least: number, most: number): string[] {
  return a.map((v, i) => ({ i, d: v - b[i]! })).filter((x) => Math.abs(x.d) >= least && which[x.i] !== undefined).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, most).map((x) => (x.d > 0 ? MORE : LESS)[which[x.i]!]!);
}
/** A média das outras espécies: cada uma conta o mesmo, tenha dez bichos ou cem. */
export const others = (k: Kind, all: readonly Kind[]): number[] | null => { const o = all.filter((x) => x.id !== k.id); return o.length ? k.genes.map((_, i) => o.reduce((s, x) => s + x.genes[i]!, 0) / o.length) : null; };
export function unlike(k: Kind, all: readonly Kind[], which: number[]): string {
  const o = others(k, all); if (!o) return 'É a única espécie com nome que há agora, por isso não há com quem a comparar.';
  const d = gaps(k.genes, o, which, 0.1, 4); return d.length ? `Comparados com a média das outras espécies, ${join(d)}.` : 'O corpo deles está muito perto da média das outras espécies.';
}
export function nearest(k: Kind, all: readonly Kind[], which: number[]): { name: string; id: number; text: string } | null {
  const n = all.find((x) => x.id === k.near); if (!n) return null;
  const d = gaps(k.genes, n.genes, which, 0.08, 2); return { name: n.name, id: n.id, text: d.length ? `Ao pé deles, ${join(d)}.` : 'Por fora quase não se distinguem. O que os separou está no cérebro, ou já se perdeu.' };
}
/** O corpo e a vida em poucas palavras. */
export function sketch(k: Kind): string {
  const { size, diet } = k.look, body = size > 0.7 ? 'Corpulentos' : size < 0.25 ? 'Miúdos' : 'De porte médio', food = diet > 0.75 ? 'feitos para viver de carne' : diet > 0.6 ? 'com mais jeito para a carne' : diet > 0.35 ? 'capazes de comer de tudo um pouco' : 'feitos para viver de plantas';
  return `${body}, ${food}. ${k.dry >= 90 ? 'Estão quase todos em terra.' : k.dry <= 10 ? 'Estão quase todos na água.' : `Neste momento, ${k.dry}% estão em terra e os outros na água.`}`;
}
export const WORDS: [string, string][] = [
  ['Espécie', 'Um grupo de bichos aparentados com ADN parecido. Cada espécie tem um fundador. Uma cria fica na espécie da mãe enquanto o corpo e o cérebro dela não se afastarem demais dos desse fundador. Quando se afastam, a cria passa para uma espécie vizinha com que se pareça ou funda uma nova. Na natureza é costume dizer que são da mesma espécie os que conseguem ter crias férteis entre si. Aqui a conta faz-se só pela diferença no ADN.'],
  ['Espécie com nome', 'Muitas espécies novas acabam com um ou dois bichos. O cronista só fala de uma quando chega a ter doze vivos ao mesmo tempo. É a partir daí que ela aparece nesta lista.'],
  ['Fundador', 'O primeiro bicho de uma espécie. É com ele que se comparam todos os que vêm depois.'],
  ['ADN e gene', 'O ADN é a lista de números com que um bicho nasce. Cada número é um gene. Uns fazem o corpo, como o tamanho ou as patas, e os outros fazem o cérebro. As crias herdam-nos com pequenos erros.'],
  ['Ter crias', 'Aqui não há machos nem fêmeas. Um adulto com energia de sobra pode ter uma cria, se o cérebro dele quiser. Se estiver encostado a outro adulto com ADN parecido, a cria mistura os genes dos dois. Se não estiver, sai só da mãe, com pequenos erros. É sempre a mãe que paga, com energia sua: quem dá pouco pode ter muitas crias fracas, e quem dá muito tem poucas e mais fortes.'],
  ['Mãe', 'O bicho que gerou a cria e pagou por ela. A família conta-se sempre pela linha das mães. O outro par também pode deixar genes, mas a crónica não o segue.'],
  ['Cérebro', 'O que decide o que o bicho faz com aquilo que sente. Duas espécies podem ter o corpo igual e portar-se de maneira diferente.'],
  ['Geração', 'Quantas mães há entre um bicho e o primeiro da família.'],
  ['Vulcão', 'Só há onde o mundo nasceu com eles, ou onde os juntei depois. Diz-se que dorme quando está calado mas ainda tem fogo por baixo, e que se apagou quando já não o tem. Um que se apagou não volta a acordar.'],
  ['Placas', 'Os bocados em que está partido o chão de alguns mundos. Andam sempre, devagar. É nas bordas entre elas que nascem as serras e quase todos os vulcões, e é lá que a terra treme.'],
  ['Extinção', 'Quando morre o último. Uma espécie extinta não volta, mas pode ter deixado filhas com outro nome.'],
];
/** O segundo nome, quando descreve o fundador (ver server/src/engine/names.ts). */
export const EPITHETS: [string, string][] = [
  ['vorax, ferox, carnifex', 'gosta de carne'], ['natans, marinus, algivorus', 'nada bem'], ['gigas, robustus, maximus', 'é grande'], ['minimus, pusillus, nanus', 'é muito pequeno'], ['celer, cursor', 'é rápido'], ['vigilans, oculatus', 'vê longe'], ['caecus, myops', 'vê mal'],
];
/** O que faz cada gene do corpo, pela ordem de `GENE`. */
export const MEANS = [
  'Os grandes mordem com mais força e guardam mais energia, mas gastam mais.', 'A que passo consegue andar. Ser rápido gasta mais.', 'A que distância vê.', 'Quão larga é a vista: estreita vê só em frente, larga vê também para os lados.', 'Quanto aproveita da carne. Quem aproveita bem a carne aproveita mal as plantas.', 'Quão bem anda na água.', 'Quanta energia dá a cada cria quando ela nasce.', 'Quantos erros leva o ADN quando passa para as crias.',
  'Se dá de comer às crias depois de nascerem.', 'Quanto tempo aguenta a correr.', 'Quem as tem grandes levanta voo e chega à fruta da copa.', 'Se muda de gosto conforme o que lhe fez bem ou mal.', 'Protege das dentadas, e pesa.', 'Servem para furar carapaças.', 'Quanta água leva consigo, para andar longe dos rios.', 'Uma das três maneiras de atacar: apertar.', 'Uma das três maneiras de atacar: envenenar.', 'Protege de quem ataca a agarrar.', 'Ajuda a escapar de quem aperta.', 'Protege do veneno.', 'Quão exigente é ao escolher com quem tem crias.', 'Vê melhor de noite, e pior de dia.', 'Quanto tempo aguenta debaixo de água.', 'Com ele chega às folhas mais altas.', 'O jeito para cavar tocas e chegar às raízes.', 'Sem elas quase não se anda em terra.', 'Se enterra fruta para comer mais tarde.', 'Uma barriga grande leva mais comida de cada vez.', 'Guarda o calor: bom no frio, mau onde faz calor.', 'Quanto pode parecer maior do que é, quando a eriça.',
  'Se é mais comprido ou mais largo do que o corpo de sempre. O comprido nada mais depressa e vira-se mais devagar.', 'Se é mais largo à frente ou atrás. A meio é igual dos dois lados.', 'Empurra na água, mas custa a virar e perde calor.', 'Travam na água. Longe do meio do corpo, servem de leme.', 'Tira a maior parte do mal da fruta venenosa, e gasta energia todos os dias.', 'Faz tudo mais devagar e na mesma medida: gasta menos, anda, come e morde mais devagar, espera mais entre crias e envelhece mais tarde.',
  'Dentes de moer: com eles a erva rija custa menos a arrancar e alimenta mais. Gastam energia todos os dias, e mordem pior.',
  'O jeito para fazer represas: parado à beira de um rio, larga paus na água, e atrás deles forma-se um charco. Cada pau custa energia.',
  'Quanto ainda mudam em vida as ligações do que sente do próprio corpo, como a fome e a sede. Gasta energia.',
  'Quanto ainda mudam em vida as ligações da comida que vê. Gasta energia.',
  'Quanto ainda mudam em vida as ligações dos outros bichos que vê. Gasta energia.',
  'Quanto ainda mudam em vida as ligações do que sente do sítio onde está, como a água e a luz. Gasta energia.',
  'Quanto ainda mudam em vida as ligações dos cheiros. Gasta energia.',
  'Quanto ainda mudam em vida as ligações do que ouve. Gasta energia.',
  'Até que idade mudam as ligações que nasceram abertas.',
  'Quanto do corpo falta ao nascer. A mãe gasta menos, e a cria tem de fazer o resto com o que come.',
  'Dá da sua energia às próprias crias se estiverem perto e com mais fome, e sente quem as morde. Estar atento gasta energia todos os dias.',
  'Sangue que agarra o ar da água mesmo quando há pouco. Gasta energia todos os dias.',
  'Quanto o corpo se repara. Quem o faz mais pode viver mais anos, até ao dobro, e gasta mais energia todos os dias.',
  'Quanto lhe sabe bem ter perto uma cria sua que ainda cresce. Só muda o que aprende, se tiver o cérebro por fechar. Gasta um pouco de energia todos os dias.',
  'Quanto o cérebro lhe volta a abrir quando tem uma cria. Só reabre o que nasceu aberto, e enquanto estiver aberto gasta energia.',
  'Quantas vezes o corpo é maior do que o tamanho dele daria. Um corpo assim pesa muito mais, e paga-o em comida, em pernas e em calor.',
  'Quanto aprende, em cria, com a avó, um irmão adulto ou uma tia, quando não tem perto quem o gerou. Só serve a quem tem o cérebro por fechar.',
  'Quanto a boca coa a água e fica com o plâncton, como a das baleias. Trava quem nada e rapa pior as algas do fundo.',
  'Quanto da sua energia passa a quem está encostado a ele e mais vazio. Quem dá fica com menos.',
  'O quão parecido com ele tem de ser quem recebe. A zero, dá a qualquer um.',
  'Quanto se agarra ao fundo do mar baixo, como um mexilhão. Preso gasta menos e a corrente traz-lhe água para coar, mas não foge, e o pé trava-o quando nada.',
  'Quanto se lembra de quem lhe deu comida. Dá sempre a um desconhecido, e vai dando menos a quem só leva. Lembrar-se gasta energia.',
  'Quanto abranda o corpo quando adormece com fome, como um ouriço no inverno. Gasta muito menos, mas dorme durante dias, não come nem foge, e acordar custa energia.',
  'Quanto repara em quem dá e em quem leva à sua volta. A quem viu só levar dá menos, mesmo que nunca tenha tido nada com ele. Reparar gasta energia, e às vezes engana-se.',
  'Quanto se atira a quem estiver a morder alguém ao seu lado. Cada golpe gasta energia, e um corpo maior magoa quem se chega a ele. Vários ao mesmo tempo já metem respeito.',
  'Que parte do tempo de se formar a cria passa num ovo, cá fora. A mãe fica livre mais cedo, mas o ovo não foge e qualquer um o pode comer.',
  'Quanto calor tem de haver para um ovo pronto se abrir. Pode esperar que o inverno passe, mas vai gastando o que tem.',
  'Quanto se atira a quem se chegar à fruta que enterrou ou ao ovo que pôs. Só o pode fazer se estiver por perto. Cada golpe gasta energia, e um corpo maior magoa-o de volta.',
  'Quanto sente onde estão os seus ovos e as suas crias. Encostado a um ovo, aquece-o, e ele abre-se mais cedo. Gasta energia, e enquanto lá está não come.',
  'Quanto o corpo muda de meio ao crescer. Acima de zero nasce mais peixe e acaba mais bicho de terra, como uma rã. Abaixo de zero é ao contrário. Refazer o corpo gasta energia.',
  'Com que força ainda anda por baixo do chão, em vez de sair de uma toca para a luz. Precisa também de garras. Cavar gasta muita energia, e lá em baixo não se bebe. Abaixo de zero não faz nada.',
];
