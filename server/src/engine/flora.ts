import { YEAR } from './config.ts';
import type { Rng } from './rng.ts';

/**
 * O ADN das bananeiras. Quatro genes em [0,1]; com todos a meio, a árvore é a de sempre. Cada um tem um preço:
 * - polpa: frutos grandes e raros, ou pequenos e muitos. A comida total é a mesma. A semente de um fruto grande tem
 *   mais reservas e pega mais vezes, na mesma proporção: sem ninguém a escolher frutos, a polpa não dá vantagem.
 * - casca: o fruto dura mais no chão e resiste a corpos pequenos, mas a árvore dá menos frutos.
 * - raiz: quem a tem funda dá quase o normal na seca; quem a tem curta pode secar. Nos outros tempos, a funda dá menos.
 * - cor: não faz nada. Mostra parentescos, e quanto muda diz quanto pode o acaso.
 *
 * As ilhas com a segunda versão da flora têm mais dois genes, em que ninguém pode ser bom em tudo:
 * - clima: a temperatura para que a árvore é feita, de 0 (o maior frio) a 1 (o maior calor). Numa ilha toda igual não faz nada.
 * - época: a altura do ano em que dá fruta, de 0 (o princípio da primavera) a 1 (o fim do inverno). Dá a volta, como a cor.
 *
 * E as que nascem com a regra do cheiro (ver perfume.ts) têm mais um, no fim, que começa a zero em todas:
 * - perfume: até onde cheira a fruta madura. Paga-se em fruta.
 *
 * As que nascem com a regra dos sabores (ver flavours.ts) têm ainda outro, a seguir ao lugar do perfume, haja-o ou não:
 * - sabor: a que sabe a fruta. Dá a volta, como a cor. Não se paga: um sabor não é melhor do que outro.
 *
 * E as que nascem com a regra do cheiro a folha roída (ver outcry.ts) têm mais um, a seguir ao lugar dos outros dois, que também começa a zero:
 * - socorro: quanto cheiro larga por cada folha que lhe arrancam. Paga-se em fruta, e só quando se usa.
 *
 * E as das ilhas com fogo (ver fire.ts) têm ainda outro, no fim, também a zero no princípio:
 * - cortiça: quantas vezes escapa quando o fogo lhe chega. Paga-se em fruta, todos os dias.
 *
 * As que têm a regra da fruta venenosa (ver poison.ts) têm mais um a seguir a esses, e também começa a zero:
 * - veneno: quanto faz mal a fruta a quem a come. Paga-se em fruta.
 *
 * E as das ilhas com festas (ver feast.ts) têm ainda outro, também a zero no princípio:
 * - festa: que parte da fruta guardam, para a largar toda depois de uma seca ou de um frio a sério.
 *
 * E as das ilhas em que a fruta verde pode ser dura (ver unripe.ts) têm ainda outro, também a zero no princípio:
 * - travo: quanto custa abrir a fruta enquanto está verde. Paga-se em fruta.
 *
 * E as das ilhas em que as árvores crescem (ver sapling.ts) têm ainda outro, que começa a meio em todas, porque aqui os dois lados são um modo de vida:
 * - pressa: madeira leve, que cresce depressa e dura pouco, ou densa. Não se paga em fruta: paga-se em anos de vida.
 *
 * E as das ilhas com mangal (ver mangrove.ts) têm ainda outro, a zero no princípio:
 * - lodo: até que fundura do mar aguentam ter as raízes. Paga-se em fruta.
 *
 * E as das ilhas com seiva doce (ver guards.ts) têm ainda outro, também a zero no princípio:
 * - seiva: quanto néctar dão fora das flores, todo o ano. Paga-se em fruta, e só o que alguém beber.
 *
 * E as das ilhas com árvores de inverno (ver winter.ts) têm ainda outro, a zero no princípio:
 * - queda: que parte da copa largam quando começa a gelar onde estão. Não se paga em fruta: pagam-se as folhas novas.
 *
 * E as das ilhas com pinhas (ver cones.ts) têm ainda outro, a zero no princípio:
 * - espera: que parte da fruta e das sementes fecham em pinhas, que só o fogo abre. O que se guarda não cai.
 */
export const FLORA = ['polpa', 'casca', 'raiz', 'cor', 'clima', 'época', 'perfume', 'sabor', 'socorro', 'cortiça', 'veneno', 'festa', 'travo', 'pressa', 'lodo', 'seiva', 'queda', 'espera'] as const;
export const F = { pulp: 0, husk: 1, root: 2, hue: 3, clime: 4, epoch: 5, perfume: 6, flavour: 7, outcry: 8, cork: 9, poison: 10, feast: 11, green: 12, haste: 13, mud: 14, sap: 15, fall: 16, bide: 17 } as const;
/** A versão pertence à ilha e guarda-se com ela: diz quantos genes tem cada árvore e cada fruto. */
export type FloraVersion = 1 | 2;
/** Genes da primeira versão. */
export const NF = 4;
export const genesOf = (version: FloraVersion): number => version === 2 ? 6 : NF;
const ROUND = new Set<number>([F.hue, F.epoch, F.flavour]);
export type Flora = readonly number[];
/** Genes de uma árvore de antes de haver ADN. */
export const MEAN: Flora = [0.5, 0.5, 0.5, 0.5];

/** Tamanho do fruto: de metade ao dobro. Multiplica a energia e a força da semente, e divide o ritmo. */
export const pulpOf = (pulp: number): number => 2 ** (2 * pulp - 1);
/** Parte do tempo normal que o fruto dura depois de maduro. */
export const lasts = (husk: number): number => 0.6 + 0.8 * husk;
/** Probabilidade de um corpo de tamanho `size` abrir o fruto em cada instante em que lhe toca. */
export const opens = (husk: number, size: number): number => (1 - Math.max(0, 2 * husk - 1) * (1 - size)) ** 4;
/** Parte dos frutos que se perde por ter a casca mais grossa possível em vez da média. */
export const HUSK_COST = 0.2;
/** O mesmo para a raiz, quando não há seca. Quem a tem curta ganha outro tanto. */
export const ROOT_COST = 0.15;
/** Parte dos frutos que se perde por ter todo o perfume. Quem não tem nenhum não paga nada. */
export const PERFUME_COST = 0.15;
/** Parte dos frutos que se perde por ter a cortiça toda. */
export const CORK_COST = 0.12;
/** O mesmo para a fruta toda venenosa. */
export const POISON_COST = 0.15;
/** Parte dos frutos que se perde por ter o travo todo. */
export const GREEN_COST = 0.1;
/** Parte dos frutos que se perde por aguentar o sal todo. */
export const MUD_COST = 0.15;
/** Quantas vezes o ritmo de sempre dá esta árvore, com este tempo. */
export const yieldOf = (g: Flora, dry: boolean): number =>
  (1 - HUSK_COST * (2 * g[F.husk]! - 1)) * (1 + (dry ? 1 : -ROOT_COST) * (2 * g[F.root]! - 1)) * (1 - PERFUME_COST * (g[F.perfume] ?? 0)) * (1 - CORK_COST * (g[F.cork] ?? 0)) * (1 - POISON_COST * (g[F.poison] ?? 0)) * (1 - GREEN_COST * (g[F.green] ?? 0)) * (1 - MUD_COST * (g[F.mud] ?? 0)) / pulpOf(g[F.pulp]!);
/** Probabilidade de uma árvore secar quando começa uma seca: só quem tem a raiz mais curta do que a média. */
export const WITHER = 0.5;
export const withers = (root: number): number => WITHER * Math.max(0, 1 - 2 * root);

/** Desvio-padrão de uma mudança, e o mesmo para os genes que dão a volta. */
export const STEP = 0.08, HUE_STEP = 0.03;
/** Três casas chegam, e o que se guarda fica pequeno. */
const neat = (v: number): number => Math.round(v * 1000) / 1000;
export const wildFlora = (rng: Rng, genes = NF): Flora => Array.from({ length: genes }, (_, i) => ROUND.has(i) ? neat(rng.next()) % 1 : neat(rng.next()));
/** Cada gene muda metade das vezes: as árvores têm poucas gerações para se adaptarem. Os genes `asleep` só guardam lugar, e ficam como estão. */
export function mutateFlora(g: Flora, rng: Rng, asleep: number | readonly number[] = -1): Flora {
  return g.map((v, i) => {
    if (typeof asleep === 'number' ? i === asleep : asleep.includes(i)) return v;
    if (!rng.chance(0.5)) return v;
    const n = v + rng.gauss() * (ROUND.has(i) ? HUE_STEP : STEP);
    return ROUND.has(i) ? neat(n - Math.floor(n)) % 1 : neat(Math.max(0, Math.min(1, n)));
  });
}
/** Média dos três genes que contam. */
export function meanFlora(trees: readonly { genes?: Flora }[]): [number, number, number] {
  const s: [number, number, number] = [0, 0, 0];
  for (const t of trees) for (let i = 0; i < 3; i++) s[i]! += (t.genes ?? MEAN)[i]!;
  return s.map((v) => trees.length ? v / trees.length : 0.5) as [number, number, number];
}

// ---------- a segunda versão: clima e época ----------
/** Distância entre a temperatura da árvore e a do sítio a que a fruta já desceu para 61%. */
export const CLIME_WIDTH = 0.3;
/** Quanto se junta a fruta à volta da época. Com 2, cai dois terços numa só estação e 92% em meio ano. */
export const EPOCH_FOCUS = 2;
/** Parte da fruta que a árvore dá num sítio com a temperatura `warmth`: 1 se for a sua, menos quanto mais longe. */
export const suits = (clime: number, warmth: number): number => Math.exp(-(((clime - warmth) / CLIME_WIDTH) ** 2) / 2);

/** Média de e^(k cos) à volta do círculo, com ou sem o cosseno a pesar: serve para acertar as contas do ano. */
const around = (k: number, weighed: boolean): number => { let s = 0; for (let i = 0; i < 64; i++) { const c = Math.cos(i / 64 * 2 * Math.PI); s += Math.exp(k * c) * (weighed ? c : 1); } return s / 64; };
const FLAT = around(EPOCH_FOCUS, false), LEAN = around(EPOCH_FOCUS, true) / FLAT;
/** O crescimento das plantas sobe e desce 0,4 à volta de 0,95, com o máximo a meio do verão (ver `World.growth`). */
const SWING = 0.4 / 0.95, SUMMER = 0.375;
/**
 * Quantas vezes o ritmo normal dá, na altura do ano `phase`, uma árvore desta época. Já conta com o verão dar mais e o inverno
 * menos: num ano sem secas nem farturas, todas as épocas somam a mesma fruta. Sem este acerto, a melhor dava 29% a mais.
 */
export const inSeason = (epoch: number, phase: number): number =>
  Math.exp(EPOCH_FOCUS * Math.cos((phase - epoch) * 2 * Math.PI)) / FLAT / (1 + SWING * LEAN * Math.cos((epoch - SUMMER) * 2 * Math.PI));

type Rooted = { x: number; y: number; genes?: Flora };
/**
 * Por quanto se multiplica a fruta de todas para que o gene do clima não crie nem gaste comida: as árvores repartem o que a ilha dá,
 * e o que uma mal posta deixa de dar, dão-no as outras. `base` é o que cada uma daria sem o gene.
 */
export function share(trees: readonly Rooted[], base: (t: number) => number, warmth: (t: Rooted) => number): number {
  let all = 0, fit = 0;
  for (let i = 0; i < trees.length; i++) { const b = base(i); all += b; fit += b * suits(trees[i]!.genes![F.clime]!, warmth(trees[i]!)); }
  return fit > 0 ? all / fit : 1;
}
export const phaseOf = (tick: number): number => tick % YEAR / YEAR;

// ---------- tipos ----------
/** Os genes em que se procuram grupos separados. */
export const SORTS = [F.clime, F.epoch] as const;
/**
 * Mais apertada do que parece preciso, porque as árvores são todas de poucas famílias e um gene que não faz nada também se parte em grupos.
 * Assim, em 30 anos o acaso só a engana numa ilha em cada vinte ou menos (ver docs/experiencias.md).
 */
export const SORT = { /** largura do vazio */ gap: 0.2, /** parte das árvores que pode lá estar perdida */ stray: 0.03, /** parte mínima de cada grupo */ side: 0.2, /** anos seguidos que tem de durar */ years: 10 } as const;
export interface Split { /** centro e número de árvores de cada grupo */ a: { at: number; n: number }; b: { at: number; n: number } }
/**
 * Dois grupos com um vazio entre eles, ou null. Um vazio é uma janela com a largura `gap` quase sem árvores. Num gene que dá a volta
 * são precisos dois, um de cada lado. Das maneiras de partir, fica a mais equilibrada, e entre iguais a que deixa menos árvores de fora.
 */
export function splitOf(values: readonly number[], round: boolean, rule: { gap: number; stray: number; side: number } = SORT): Split | null {
  const n = values.length; if (n < 20) return null;
  const v = [...values].sort((a, b) => a - b), few = Math.floor(n * rule.stray), least = Math.ceil(n * rule.side);
  // Cada vazio começa logo a seguir a uma árvore: `i` é essa árvore, `skip` quantas ficam perdidas lá dentro.
  const at = (i: number) => v[i % n]! + Math.floor(i / n), gaps: { i: number; skip: number }[] = [];
  for (let i = 0; i < n; i++) {
    let skip = 0; while (skip <= few && (round || i + skip + 1 < n) && at(i + skip + 1) - at(i) < rule.gap) skip++;
    if (skip <= few && (round || i + skip + 1 < n)) gaps.push({ i, skip });
  }
  const group = (from: number, to: number) => { let s = 0; for (let i = from; i <= to; i++) s += at(i); const m = s / (to - from + 1); return { at: m - (round ? Math.floor(m) : 0), n: to - from + 1 }; };
  let best: Split | null = null, score = 0;
  const weigh = (a: [number, number], b: [number, number]) => { const m = a[1] - a[0] + 1, o = b[1] - b[0] + 1, k = Math.min(m, o) * n + m + o; if (Math.min(m, o) >= least && k > score) { score = k; best = { a: group(...a), b: group(...b) }; } };
  if (!round) for (const g of gaps) weigh([0, g.i], [g.i + g.skip + 1, n - 1]);
  else for (let p = 0; p < gaps.length; p++) for (let q = p + 1; q < gaps.length; q++) {
    const g = gaps[p]!, h = gaps[q]!; if (g.skip + h.skip > few || h.i < g.i + g.skip + 1) continue;
    if (h.i + h.skip + 1 > g.i + n) continue;
    weigh([g.i + g.skip + 1, h.i], [h.i + h.skip + 1, g.i + n]);
  }
  return best;
}
/** Há quantos anos seguidos há dois grupos (ou, se for negativo, há quantos deixou de haver), e se já foi notícia. */
export interface Sort { years: number; told: boolean }
/** Uma vez por ano, para cada gene. Devolve a notícia quando os grupos duram o bastante; depois de a dar, só volta a contar se desaparecerem outro tanto tempo. */
export function watchSort(s: Sort, split: Split | null, years = SORT.years): boolean {
  s.years = split ? Math.max(0, s.years) + 1 : Math.min(0, s.years) - 1;
  if (s.years <= -years) { s.years = -years; s.told = false; }
  if (s.told || s.years < years) return false;
  return s.told = true;
}
/** Nomes próprios, um por cada oitavo do gene: das terras geladas às quentes, e do princípio da primavera ao fim do inverno. */
const NAMES: Record<number, readonly string[]> = {
  [F.clime]: ['Glaciais', 'Nevadas', 'Serranas', 'Frescas', 'Amenas', 'Soalheiras', 'Ardentes', 'Tórridas'],
  [F.epoch]: ['Temporãs', 'Floridas', 'Estivais', 'Caniculares', 'Vindimeiras', 'Serôdias', 'Natalícias', 'Invernais'],
};
/** O nome de um grupo com este centro. O vazio garante que dois grupos nunca caem no mesmo oitavo. */
export const sortName = (gene: number, at: number): string => NAMES[gene]![Math.min(7, Math.floor(at * 8))]!;
