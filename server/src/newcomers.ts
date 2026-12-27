/**
 * Regras que chegam a um mundo que já vive. As ilhas nascem com as suas e não as mudam, para se poderem comparar. Um mundo feito para durar é outra coisa:
 * recebe cada regra nova quando ela fica pronta, uma vez, e a crónica diz o dia em que chegou. Pede-se ao arrancar, com JUNTAR=«nome da ilha:regra,regra».
 */
import type { World } from './engine/world.ts';

interface Newcomer { has: (w: World) => boolean; join: (w: World) => void; title: string; text: string }
export const NEWCOMERS: Readonly<Record<string, Newcomer>> = {
  sabores: { has: (w) => !!w.flavours, join: (w) => w.savour(), title: 'A fruta ganhou sabores', text: 'Até aqui uma banana valia o mesmo para todos. Agora cada árvore tem um sabor e cada bicho um paladar, e da fruta do seu paladar tira-se mais. Os parentes começam parecidos.' },
  mato: { has: (w) => !!w.brush, join: (w) => w.overgrow(), title: 'Começou a crescer mato', text: 'Um mato baixo começa a pegar em terra. Fechado, tapa a vista mas não o cheiro. Come-se pouco dele, e quem é pesado parte-o ao passar.' },
  socorro: { has: (w) => !!w.outcry, join: (w) => w.cryOut(), title: 'Uma folha roída já pode cheirar', text: 'Há um gene novo nas árvores, que começa a zero em todas. Quem o tiver larga um cheiro no vento quando lhe arrancam as folhas, e paga-o em fruta. Qualquer um o pode sentir.' },
  estrume: { has: (w) => !!w.dung, join: (w) => w.manure(), title: 'O chão passou a contar', text: 'Comer uma planta tira alimento ao chão, e o estrume devolve-o onde cair. Onde há mais, a erva e a fruta crescem mais depressa. Onde é fresco há mais carraças.' },
  barulho: { has: (w) => !!w.noise, join: (w) => w.hark(), title: 'Já se ouvem uns aos outros', text: 'Até aqui eram todos surdos. Agora quem se mexe faz barulho, mais quanto mais pesado e mais depressa for, e os outros ouvem-no, também de noite e no mato. Não sabem de quem é. Nenhum nasce a saber o que fazer com isso.' },
  grito: { has: (w) => !!w.shout, join: (w) => w.speak(), title: 'Já têm voz', text: 'Agora cada um pode gritar. Custa energia, ouve-se longe, e quem caça também ouve. Um grito não quer dizer nada: ninguém nasce a saber porque é que o outro grita.' },
  fogo: { has: (w) => !!w.fire, join: (w) => w.ignite(), title: 'Já pode haver fogo', text: 'Agora caem raios, e o mato seco pega. O fogo passa de casa em casa com o vento e para na água, na terra húmida e onde já ardeu. As árvores têm um gene novo, a cortiça, que começa a zero em todas: protege do fogo e paga-se em fruta.' },
  veneno: { has: (w) => !!w.poison, join: (w) => w.taint(), title: 'A fruta já pode ser venenosa', text: 'Há um gene novo nas árvores, que começa a zero em todas. Quem o tiver põe veneno na fruta, e paga-o dando menos. O veneno fica algum tempo no corpo de quem a comeu, e passa para quem o morder ou lhe comer a carne. Nenhum bicho nasce a saber qual é a fruta má.' },
  festa: { has: (w) => !!w.feast, join: (w) => w.revel(), title: 'Já se pode guardar a fruta para uma festa', text: 'Há um gene novo nas árvores, que começa a zero em todas. Quem o tiver guarda parte da fruta, e larga-a toda depois de uma seca ou de um frio a sério. Guardar custa, e quem morre antes perde tudo.' },
  clareira: { has: (w) => w.clearings, join: (w) => w.clear(), title: 'A floresta já não tem um número certo', text: 'Até aqui havia um máximo de árvores para o mundo todo, posto por mim. Quando se chegava lá, uma semente só pegava se tivesse morrido uma árvore em qualquer lado. Agora conta o sítio: pega onde lhe chega luz, e debaixo das outras quase nunca.' },
  mangal: { has: (w) => !!w.mangroves, join: (w) => w.silt(), title: 'Já pode haver árvores no mar', text: 'Até aqui uma semente só pegava em terra, e a fruta que caísse sobre a água perdia-se. Agora, no mar baixo, ela fica a boiar. E há um gene novo nas árvores, que começa a zero em todas: quem o tiver aguenta ter as raízes dentro de água, mais fundo quanto mais tiver. Paga-o em fruta.' },
  crescer: { has: (w) => !!w.saplings, join: (w) => w.raise(), title: 'As árvores já crescem', text: 'Até aqui uma semente que pegasse era logo uma árvore feita. Agora nasce rasteira e cresce com a luz que apanha. Só dá fruta quando for grande, e se passar tempo a mais à sombra morre. As que já cá estavam contam como grandes. Há um gene novo, a pressa, que começa a meio em todas: madeira leve, que cresce depressa e dura pouco, ou densa, ao contrário.' },
  sombra: { has: (w) => !!w.gloom, join: (w) => w.overshade(), title: 'Já se morre à sombra', text: 'Até aqui uma árvore feita a que as vizinhas tapassem o sol deixava de dar fruta e ficava de pé até à idade dela, a ocupar o lugar. Agora vive das reservas, e se a luz não voltar morre. As de madeira densa aguentam mais tempo.' },
  rijeza: { has: (w) => !!w.tussock, join: (w) => w.bristle(), title: 'A erva já tem um gene', text: 'Até aqui a erva era toda igual. Agora a de cada casa pode ser mais ou menos rija, e começa a zero em todo o lado. A rija perde menos quando a comem e alimenta menos quem a come, mas cresce mais devagar. Passa às casas do lado, com pequenas mudanças. Ninguém a distingue da outra.' },
  travo: { has: (w) => !!w.unripe, join: (w) => w.toughen(), title: 'A fruta verde já pode ser dura', text: 'Até aqui a fruta comia-se tão bem verde como madura, só que valia menos. Há agora um gene novo nas árvores, que começa a zero em todas: quem o tiver dá fruta que custa a abrir enquanto não estiver pronta. Paga-o em fruta.' },
  hospedes: { has: (w) => !!w.lodgers, join: (w) => w.lodge(), title: 'Chegou um parasita com duas casas', text: 'Os ovos dele estão no chão, e engole-os quem ali come. Vive primeiro nesse bicho, e só se reproduz na barriga de quem o comer. Tem um gene que começa a zero em todos: quanto a larva enfraquece o bicho onde está. Quanto mais o faz, mais fundo lhe entram as dentadas e mais ele gasta.' },
  ritmo: { has: (w) => w.paced, join: (w) => w.dawdle(), title: 'Já se pode viver mais devagar', text: 'Há um gene novo, o ritmo, que começa a zero em todos. Quem o tiver faz tudo mais devagar e na mesma medida: gasta menos, mas também anda, come e morde mais devagar, espera mais entre crias e envelhece mais tarde.' },
  emboscada: { has: (w) => !!w.ambush, join: (w) => w.lurk(), title: 'Já se pode atacar de dentro da toca', text: 'Até aqui quem estava numa toca não mordia ninguém cá fora. Agora pode, e fica à vista quando o faz.' },
  forma: { has: (w) => !!w.shape, join: (w) => w.sculpt(), title: 'A forma do corpo já se herda', text: 'Até aqui todos tinham a mesma silhueta. Agora as crias podem sair mais compridas, mais largas de um lado, com cauda ou com barbatanas, sempre com a mesma área. Todos começam com o corpo de sempre.' },
  juba: { has: (w) => !!w.display, join: (w) => w.flaunt(), title: 'Já se pode parecer maior', text: 'Há um gene novo, a juba, que começa a zero em todos. Quem a tiver pode eriçá-la e parecer maior do que é.' },
};
/** O que falta juntar a esta ilha, pela ordem pedida. Um nome que não existe é um engano de quem pediu, e diz-se logo. */
export function asked(order: string | undefined, name: string): string[] {
  const at = (order ?? '').indexOf(':'); if (at < 0 || order!.slice(0, at).trim() !== name) return [];
  const list = order!.slice(at + 1).split(',').map((r) => r.trim()).filter(Boolean); for (const r of list) if (!Object.hasOwn(NEWCOMERS, r)) throw new Error(`regra desconhecida em JUNTAR: ${r}`); return list;
}
/** Junta as que a ilha ainda não tem, e deixa uma notícia por cada uma. Diz quais juntou. */
export function welcome(w: World, rules: readonly string[]): string[] {
  const fresh = rules.filter((r) => !NEWCOMERS[r]!.has(w));
  for (const r of fresh) { NEWCOMERS[r]!.join(w); w.events.push({ tick: w.tick, type: 'regra nova', data: { qual: r, vivos: w.creatures.length } }); }
  return fresh;
}
