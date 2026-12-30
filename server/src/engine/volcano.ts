import { DAY, SEA, SEASON, TH, TW, YEAR } from './config.ts';
import { Rng } from './rng.ts';
import { acrossTiles, column, fromColumn, toColumn, GLOBE, beside as nextTo } from './round.ts';

/**
 * O vulcão. Uma boca no fundo do mar, longe de qualquer costa, que dorme anos e acorda por uns dias. Cada erupção levanta o relevo à volta dela
 * um pouco de cada vez: a primeira faz um ilhéu, e às vezes pouco mais do que um baixio, e as seguintes fazem-no crescer até um certo tamanho. Entre uma e outra a
 * rocha assenta e o mar gasta-a, como a qualquer terra (ver erosion.ts).
 *
 * A lava queima o que está nas casas por onde passa, e mais nada. A rocha nova não dá nada durante um ano, e depois, aos poucos, torna-se
 * na melhor terra que há. Ninguém é posto lá, e nenhum bicho sabe que ela existe: chega quem voar, nadar ou for à deriva.
 */
/** Anos até à primeira erupção, anos entre o fim de uma e o princípio da seguinte, e os dias que dura cada uma. */
export const FIRST = [6, 12] as const, SLEEP = [10, 20] as const, LASTS = [3, 6] as const;
/** De quantos em quantos instantes a terra sobe durante uma erupção. A meio de cada intervalo, para nunca calhar com a geologia da estação. */
export const PULSE = DAY / 6;
/** O raio da ilha ao nível do mar, em casas: o que pode ter no máximo, com que começa a conta, e o que cada erupção lhe soma. A maior fica com perto de um vigésimo da terra de uma ilha. */
export const WIDEST = 9, SEED = -0.5, GROWS = [3, 6] as const;
/** O que o cone sobe por casa, acima da água e debaixo dela. */
export const SLOPE = 0.022, FLANK = 0.045;
/** Raio da cratera, a fundura dela e o raio que a ilha precisa de ter para ficar com uma. A chuva faz ali um lago, e é a única água doce da ilha. */
export const CRATER = 1.5, PIT = 0.045, HOLLOW = 3.5;
/** Parte do raio com que a ilha há de ficar se passar muito tempo sem erupções. */
export const KEEPS = 0.75;
/** Rios de lava por erupção, e quanto tempo uma casa queima depois de a lava lá passar. */
export const STREAMS = [3, 5] as const, COOLS = DAY / 3;
/** Anos em que a rocha não dá nada, e ao fim dos quais é a terra mais rica que há. */
export const BARREN = 1, RICH = 5;
/** Casas de terra a partir das quais já é uma ilha, e abaixo das quais o mar a levou. */
export const ISLET = 8, GONE = 3;
/** Distância da boca à costa mais próxima, em casas: a menor e a maior. */
export const OFFING = [13, 18] as const;
/** Enquanto lá não houver nenhuma árvore, a hipótese por dia de dar à costa um fruto que o mar trouxe: um por ano. */
export const WASHED = DAY / YEAR;

export interface Volcano {
  /** o dado é só desta regra */ rng: [number, number, number, number]; /** o nome da ilha */ name: string; /** a boca, em casas, e o maior raio que ali cabe */ x: number; y: number; most: number; /** o que faz a costa não ser um círculo */ bends: [number, number, number];
  /** quando começa a próxima erupção, quantas já houve, as vezes que a terra ainda há de subir nesta, e as que são ao todo */ next: number; count: number; left: number; pulses: number;
  /** quando acabou a última, ou −1 */ quiet: number; /** o raio que a ilha tem agora, ou que terá no fim desta erupção */ reach: number; /** por onde corre a lava nesta */ streams: number[];
  /** a rocha nova: de que instante é a de cada casa */ laid: Map<number, number>; /** as casas a arder, e até quando */ hot: Map<number, number>; /** quantas casas de terra tem, e desde quando */ land: number; since: number;
  /** mortos pela lava nesta erupção */ burnt: number;
  /** quem anda no mar enquanto ninguém lá chegou, e como: 1 baixio, 2 mar fundo, 3 pelo ar */ way: Map<number, number>; /** os vivos que lá nasceram, e as espécies com fundador de lá que ainda não têm nome */ natives: Set<number>; kinds: number[];
  /** o que já foi notícia */ told: { land: boolean; again: boolean; plant: boolean; foot: boolean; birth: boolean; kind: boolean };
}
export type SavedVolcano = Omit<Volcano, 'laid' | 'hot' | 'way' | 'natives'> & { laid: [number, number][]; hot: [number, number][]; way: [number, number][]; natives: number[] };
const plain = <T extends Volcano | SavedVolcano>(v: T) => ({ ...v, rng: [...v.rng] as Volcano['rng'], bends: [...v.bends] as Volcano['bends'], streams: [...v.streams], kinds: [...v.kinds], told: { ...v.told } });
export const packVolcano = (v: Volcano): SavedVolcano => ({ ...plain(v), laid: [...v.laid], hot: [...v.hot], way: [...v.way], natives: [...v.natives] });
export const unpackVolcano = (v: SavedVolcano): Volcano => ({ ...plain(v), laid: new Map(v.laid), hot: new Map(v.hot), way: new Map(v.way), natives: new Set(v.natives) });

const NAMES = ['Faísca', 'Brasa', 'Fuligem', 'Fumarola', 'Escória', 'Lume', 'Caldeira', 'Centelha'];
/** Distância de cada casa de mar à costa mais próxima, em casas, ou `far` se for pelo menos isso. */
function offshore(e: Float32Array, far: number): Float32Array {
  const away = new Float32Array(e.length).fill(far); e.forEach((v, i) => {
    if (v <= SEA) return; const x = i % TW, y = Math.floor(i / TW); away[i] = 0;
    // Só contam as casas de terra com mar ao lado.
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => (GLOBE || x + a! >= 0 && x + a! < TW) && y + b! >= 0 && y + b! < TH && e[nextTo(i, a!, b!)]! <= SEA)) return;
    for (let b = Math.max(0, y - far); b <= Math.min(TH - 1, y + far); b++) for (let a = fromColumn(x - far); a <= toColumn(x + far, TW - 1); a++) { const d = Math.hypot(a - x, b - y), j = b * TW + column(a); if (d < away[j]!) away[j] = d; }
  });
  return away;
}
/** Escolhe a boca: um sítio de mar ao acaso, nem perto de uma costa nem da borda do mapa. Onde não há nenhum, o mais folgado, e a ilha fica mais pequena. */
export function makeVolcano(seed: number, e: Float32Array, first?: number): Volcano {
  const rng = new Rng(seed ^ 0x61c88647), far = OFFING[1] + 1, away = offshore(e, far), good: number[] = []; let best = 0, room = -1;
  away.forEach((d, i) => {
    const x = i % TW, y = Math.floor(i / TW), edge = Math.min(x, y, TW - 1 - x, TH - 1 - y), fits = Math.min(edge - 1, d - (OFFING[0] - WIDEST));
    if (fits >= WIDEST && d < far) good.push(i); if (fits > room) { room = fits; best = i; }
  });
  const at = good.length ? rng.pick(good) : best;
  return { rng: rng.s, name: rng.pick(NAMES), x: at % TW, y: Math.floor(at / TW), most: Math.max(2, Math.min(WIDEST, room)), bends: [rng.next(), rng.next(), rng.next()], next: first ?? Math.round(rng.range(...FIRST) * YEAR), count: 0, left: 0, pulses: 0, quiet: -1, reach: SEED, streams: [], laid: new Map(), hot: new Map(), land: 0, since: -1, burnt: 0, way: new Map(), natives: new Set(), kinds: [], told: { land: false, again: false, plant: false, foot: false, birth: false, kind: false } };
}
/** O raio da ilha nesta direção, em vezes o médio. */
const bend = (v: Volcano, turn: number): number => 1 + 0.14 * Math.sin(2 * turn + 6.2832 * v.bends[0]) + 0.1 * Math.sin(3 * turn + 6.2832 * v.bends[1]) + 0.05 * Math.sin(5 * turn + 6.2832 * v.bends[2]);
/** A altura que o cone com este raio dá a esta casa. `open` abre-lhe a cratera. */
export function cone(v: Volcano, i: number, reach: number, open: boolean): number {
  const dx = acrossTiles(i % TW - v.x), dy = Math.floor(i / TW) - v.y, d = Math.hypot(dx, dy), edge = Math.max(0, reach) * bend(v, Math.atan2(dy, dx)), up = edge - d, high = SEA + 0.01 + up * (up > 0 ? SLOPE : FLANK) + Math.min(0, reach) * FLANK;
  // Lá dentro é tudo da mesma altura, um pouco abaixo da beira: a chuva faz o resto.
  return open && d <= CRATER ? SEA + 0.01 + (reach * 0.75 - CRATER - 1) * SLOPE - PIT : high;
}
export const inPit = (v: Volcano, i: number): boolean => Math.hypot(acrossTiles(i % TW - v.x), Math.floor(i / TW) - v.y) <= CRATER;
/** As casas a que este cone chega. */
export function footprint(v: Volcano): number[] {
  const out: number[] = [], n = Math.ceil(v.most * 1.29 + (SEA + 0.01) / FLANK); for (let y = Math.max(0, v.y - n); y <= Math.min(TH - 1, v.y + n); y++) for (let x = fromColumn(v.x - n); x <= toColumn(v.x + n, TW - 1); x++) if (Math.hypot(x - v.x, y - v.y) <= n) out.push(y * TW + column(x)); return out;
}
/** Se a ilha tem tamanho para ficar com uma cratera. */
export const hollow = (v: Volcano): boolean => v.reach >= HOLLOW;
/** Para onde o fundo empurra cada casa: para o relevo de sempre, ou para o que há de restar do cone quando assentar. */
export function resting(v: Volcano, root: Float32Array): Float32Array {
  if (!v.count) return root; const out = root.slice(), wide = Math.max(v.reach * KEEPS, Math.min(v.reach, HOLLOW)); for (const i of footprint(v)) out[i] = Math.max(out[i]!, cone(v, i, wide, hollow(v) && !v.left)); return out;
}
/** As casas da boca, que ardem enquanto dura a erupção, mesmo debaixo de água. */
export function mouth(v: Volcano): number[] { const out: number[] = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) out.push((v.y + y) * TW + v.x + x); return out; }
/** O caminho da lava num rio, da boca até um pouco dentro do mar, até onde já chegou (`part`, de 0 a 1). */
export function flow(v: Volcano, turn: number, part: number): number[] {
  const out = new Set<number>(), end = (v.reach * bend(v, turn) + 1.5) * part;
  for (let d = 1; d <= end; d += 0.4) { const a = turn + 0.3 * Math.sin(d * 0.55 + turn * 7), x = column(Math.round(v.x + Math.cos(a) * d)), y = Math.round(v.y + Math.sin(a) * d); if (x >= 0 && y >= 0 && x < TW && y < TH) out.add(y * TW + x); }
  return [...out];
}
/** Quanto dá a rocha desta idade, em estações: nada, depois cada vez mais. */
export const soil = (seasons: number): number => { const years = seasons * SEASON / YEAR; return years < BARREN ? 0 : Math.min(1, 0.05 + 0.95 * (years - BARREN) / (RICH - BARREN)); };
