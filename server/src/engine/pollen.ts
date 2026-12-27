import { F, type Flora } from './flora.ts';

/**
 * O pólen. Um enxame de néctar vai às flores que tem à volta, e já as fazia dar mais fruta. Faltava o pai. Aqui leva nas patas pólen das árvores que visita, e
 * a semente de uma flor visitada pode ter os genes de duas.
 *
 * Quem é o pai: uma flor é visitada tantas vezes como a conta das flores já dizia (`bees`, ver insects.ts). Se o foi, tira-se à sorte qual dos enxames que ali
 * andam, na medida do que cada um bebe, e depois de que árvore vinha o pólen, na medida do que esse enxame visita cada uma e das flores que ela tem abertas. A
 * própria mãe também conta, porque o enxame também anda nela, e então a semente é só dela, como a de uma flor sem visitas.
 *
 * As flores abertas de uma árvore são as que dariam a fruta que ela dá agora: pela época do ano e pelo calor do sítio, as mesmas contas da fruta. Por isso duas
 * árvores de épocas diferentes quase não se cruzam, sem nenhuma regra que o diga. O tamanho do fruto e a casca fazem-se depois da flor, e não contam.
 *
 * Quem é longe de mais não serve: acima de uma certa distância entre os genes o pólen não pega, e a flor faz a semente sozinha.
 *
 * O fruto é da mãe, e a semente é dos dois. A polpa, a casca, o sabor, o veneno e a cor de uma banana são os que a mãe lhe deu, coma-a quem a comer. Por isso os
 * genes do fruto continuam a ser os da mãe, e cada fruto só aponta para o pai. Os genes da semente fazem-se quando ela sai do fruto: de cada gene, uma moeda diz
 * de qual dos dois vem, como nas crias dos bichos. A moeda sai do próprio fruto, por isso é sempre a mesma. A altura e a copa herdam-se da mesma maneira.
 *
 * Preço não há nenhum escrito, mas há um verdadeiro: metade dos genes vem de fora. Pode juntar duas coisas boas, e pode desfazer o que já estava bem.
 */
/** Distância entre genes acima da qual o pólen não pega. Duas árvores tiradas ao acaso ficam em média a 0,37. */
export const ALIKE = 0.35;
/** Os seis genes que todas têm são a medida. Os outros só somam distância onde são diferentes. */
const BASE = 6;
const ROUND: readonly number[] = [F.hue, F.epoch, F.flavour];
/** Quão diferentes são duas árvores. Os genes que dão a volta medem-se pelo lado mais curto. */
export function asunder(a: Flora, b: Flora): number {
  let s = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i]! - (b[i] ?? a[i]!)), v = ROUND.includes(i) ? Math.min(d, 1 - d) : d; s += v * v; } return Math.sqrt(s / BASE);
}
/** Um enxame com menos jeito e operárias do que isto não conta (é o limite de `stepBugs`). */
export const VISITS = 0.5;

/** O que fica de uma árvore em cada semente que é dela, mesmo depois de ela morrer. Há um só por árvore, e os frutos apontam para ele. */
export interface Parent { readonly x: number; readonly y: number; readonly genes: Flora; readonly tall?: number; readonly crown?: number }
/** De quem é a semente de um fruto. Sem pai, é só da mãe. */
export interface Bred { readonly ma: Parent; readonly pa: Parent | null }
/** Onde estavam a mãe e, se o houve, o pai: é o que cada árvore guarda dos seus. */
export type Kin = readonly [mx: number, my: number] | readonly [mx: number, my: number, px: number, py: number];
export const kinOf = (b: Bred): Kin => { const m = [Math.round(b.ma.x), Math.round(b.ma.y)] as const; return b.pa ? [...m, Math.round(b.pa.x), Math.round(b.pa.y)] : m; };

/** Tira à sorte pelo peso: `luck` vai de 0 a 1. Sem peso nenhum, −1. */
export function draw(weights: readonly number[], luck: number): number {
  let all = 0; for (const w of weights) all += w; if (!(all > 0)) return -1;
  let left = luck * all, last = -1; for (let i = 0; i < weights.length; i++) if (weights[i]! > 0) { last = i; if ((left -= weights[i]!) < 0) return i; } return last;
}
/** Num ano: sementes, as que vieram de flores visitadas, as que têm pai, árvores que nasceram, e as que têm pai. */
export type Tally = [seeds: number, visited: number, crossed: number, trees: number, both: number];
/** O dado é só desta regra. */
export interface Pollen { rng: [number, number, number, number]; told: boolean; year: Tally; last: Tally | null }
export const pollen = (rng: Pollen['rng']): Pollen => ({ rng, told: false, year: [0, 0, 0, 0, 0], last: null });
/** O que se guarda: as árvores que são mãe ou pai de algum fruto, uma vez cada, e por banana o número da mãe e o do pai, ou −1. */
export interface SavedPollen extends Pollen { parents: Parent[]; fruit: number[] }
export const copyPollen = (p: Pollen): Pollen => ({ rng: [...p.rng], told: p.told, year: [...p.year], last: p.last && [...p.last] });
export function packBred(all: readonly (Bred | null)[]): Pick<SavedPollen, 'parents' | 'fruit'> {
  const at = new Map<string, number>(), parents: Parent[] = [], put = (p: Parent | null | undefined): number => {
    if (!p) return -1; const key = `${p.x} ${p.y} ${p.tall} ${p.crown}`; let k = at.get(key); if (k === undefined) { at.set(key, k = parents.length); parents.push({ ...p, genes: [...p.genes] }); } return k;
  };
  return { fruit: all.flatMap((b) => [put(b?.ma), put(b?.pa)]), parents };
}
export function unpackBred(s: Pick<SavedPollen, 'parents' | 'fruit'>): (Bred | null)[] {
  const parents = s.parents.map((p) => ({ ...p, genes: [...p.genes] })), out: (Bred | null)[] = [];
  for (let i = 0; i < s.fruit.length; i += 2) out.push(s.fruit[i]! < 0 ? null : { ma: parents[s.fruit[i]!]!, pa: parents[s.fruit[i + 1]!] ?? null }); return out;
}
