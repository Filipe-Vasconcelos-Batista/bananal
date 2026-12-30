import { AREA, H, SEA, TH, TILE, TW, W, YEAR } from './config.ts';
import type { Genome } from './genome.ts';
import { isleAt, type Isle } from './isles.ts';
import { Rng } from './rng.ts';
import { across, acrossTiles, column, westOf, eastOf, fromColumn, toColumn } from './round.ts';

/**
 * As fontes. A vida não nasce igual em todo o lado: há poucas fontes de água quente no mar baixo, longe umas das outras, e cada uma tem o seu
 * antepassado. As cópias dele só nascem ali perto. As algas também começam só à volta delas, e ocupam o resto do mar baixo casa a casa.
 *
 * Cada bicho descende de uma fonte, contada pela linha das mães. Uma fonte cuja gente acabou pode tentar outra vez nos primeiros anos, se ali não viver
 * ninguém. Depois cala-se de vez. Só se morrerem todos os bichos do mundo é que as fontes voltam ao princípio.
 */
/** Quantas fontes há, pelo menos. Num mundo de muitas ilhas há uma por ilha. */
export const WELLS = 4;
/** Cópias que cada antepassado deixa. */
export const BROOD = 40;
/** A que distância da fonte nascem, e até onde se conta que ainda lá vive alguém, em casas. */
export const HATCHES = 6, LIVES = 12;
/** Anos em que uma fonte pode tentar outra vez, e bichos com que o mundo já está cheio de vida para isso. */
export const TRYING = 6, FULL = 150 * AREA;
/** O raio das algas no princípio, em casas. */
export const GARDEN = 9;
/** A hipótese de uma casa ganhar as primeiras algas a cada volta, por cada vizinha que já as tenha crescidas, e quantas tem de ter essa vizinha. */
export const CREEPS = 0.08, RIPE = 0.12;
/** Com quantas algas começa uma casa. */
export const SPECK = 0.05;
/** Pedaços de alga que a corrente leva para longe, por ilha e por dia, e até onde, em casas. É assim que passam o mar fundo e chegam aos lagos. */
export const RAFTS = 0.5, AFAR = 45;
/** Algas soltas que cada fonte deita à volta dela, por instante: a água quente alimenta. */
export const SPILLS = 0.06;
/** Lado dos quadrados em que se procura quem se encontrou, e bichos que uma linha tem de ter tido para o fim dela ser notícia. */
export const MEETS = 100, KNOWN = 12;

export interface Well {
  /** a casa do mapa */ at: number; name: string;
  /** o antepassado de agora, a espécie das cópias, quantas faltam nascer, e quantos antepassados já teve */
  eve: Genome | null; kin: number; left: number; tries: number;
  /** quantos vivem que dele descendem, quantos chegaram a ser, e desde quando há esta linha; −1 se acabou */ alive: number; peak: number; since: number;
}
export interface Springs { wells: Well[]; /** quando começou a vida, ou recomeçou */ since: number; /** o dado é só desta regra */ rng: [number, number, number, number]; /** pares de linhas que já se encontraram */ met: number[]; /** já se disse que só resta uma */ one: boolean }
export type SavedSprings = Omit<Springs, 'wells'> & { wells: (Omit<Well, 'eve'> & { eve: string | null })[] };

const NAMES = ['Fonte Morna', 'Fonte Clara', 'Fonte do Fumo', 'Fonte da Lapa', 'Fonte Ruiva', 'Fonte do Sal', 'Fonte Velha', 'Fonte Mansa', 'Fonte da Moura', 'Fonte Funda', 'Fonte das Bolhas', 'Fonte Escondida'];
/** Casas a menos de `r` desta. */
export function around(at: number, r: number): number[] {
  const x = at % TW, y = Math.floor(at / TW), n = Math.ceil(r), out: number[] = [];
  for (let b = Math.max(0, y - n); b <= Math.min(TH - 1, y + n); b++) for (let a = fromColumn(x - n); a <= toColumn(x + n, TW - 1); a++) if ((a - x) ** 2 + (b - y) ** 2 <= r * r) out.push(b * TW + column(a));
  return out;
}
/** Escolhe os sítios: mar baixo com espaço à volta, o mais longe possível das que já há. Num mundo de ilhas, a primeira volta dá uma a cada. */
export function makeSprings(seed: number, shallow: readonly number[], elevation: Float32Array, isles: readonly Isle[]): Springs {
  const rng = new Rng(seed ^ 0x3c79ac49), names = [...NAMES], wells: Well[] = [], wet = shallow.filter((i) => elevation[i]! <= SEA), on = new Set(wet);
  const place = (i: number) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const, far = (i: number) => { let d = Infinity; const [x, y] = place(i); for (const w of wells) { const [a, b] = place(w.at); d = Math.min(d, (across(x - a) / W) ** 2 + ((y - b) / H) ** 2); } return d; };
  for (let k = 0; k < Math.max(WELLS, isles.length); k++) {
    const own = isles.length > k ? wet.filter((i) => isleAt(isles, ...place(i)) === k) : wet; if (!own.length) continue;
    let best = -1, high = -1; for (let n = 0; n < 40; n++) {
      const i = rng.pick(own), room = around(i, HATCHES).filter((j) => on.has(j)).length / (3 * HATCHES ** 2), score = Math.min(1, room / 0.5) * (wells.length ? Math.sqrt(far(i)) : 1); if (score > high) { high = score; best = i; }
    }
    wells.push({ at: best, name: names.splice(rng.int(names.length), 1)[0]!, eve: null, kin: 0, left: 0, tries: 0, alive: 0, peak: 0, since: -1 });
  }
  return { wells, since: 0, rng: rng.s, met: [], one: false };
}
/** As algas do princípio: cheias junto a cada fonte, cada vez menos até à borda. */
export function garden(f: Springs, algae: Float32Array, on: Uint8Array): void {
  algae.fill(0); for (const w of f.wells) for (const i of around(w.at, GARDEN)) if (on[i]) algae[i] = Math.max(algae[i]!, Math.min(1, 1.4 * (1 - Math.hypot(acrossTiles(i % TW - w.at % TW), Math.floor(i / TW) - Math.floor(w.at / TW)) / (GARDEN + 1))));
}
/** Quantas das quatro casas do lado têm mais do que `least`. */
export const beside = (v: Float32Array, i: number, least: number): number => { return +(v[westOf(i)]! > least) + +(v[eastOf(i)]! > least) + +(i >= TW && v[i - TW]! > least) + +(i + TW < v.length && v[i + TW]! > least); };
/** Os pares de linhas que têm gente no mesmo quadrado do mapa. O bicho 0 de cada par é o que se viu primeiro. */
export function meetings<C extends { x: number; y: number; well: number }>(all: readonly C[]): Map<number, [C, C]> {
  const cells = new Map<number, C[]>(), out = new Map<number, [C, C]>();
  for (const c of all) {
    if (!c.well) continue; const k = Math.floor(c.y / MEETS) * 1000 + Math.floor(c.x / MEETS), here = cells.get(k); if (!here) { cells.set(k, [c]); continue; } if (here.some((o) => o.well === c.well)) continue;
    for (const o of here) { const p = pairOf(o.well, c.well); if (!out.has(p)) out.set(p, [o, c]); } here.push(c);
  }
  return out;
}
export const pairOf = (a: number, b: number): number => Math.min(a, b) * 100 + Math.max(a, b);
/** Se já passou o tempo em que uma fonte calada podia tentar outra vez. */
export const settled = (f: Springs, tick: number): boolean => tick - f.since >= TRYING * YEAR;
/** Em cada cem bichos, os que descendem de cada fonte. */
export function shares(f: Springs, all: readonly { well: number }[]): number[] { const n = f.wells.map(() => 0); for (const c of all) if (c.well) n[c.well - 1]!++; return n.map((v) => all.length ? Math.round(v / all.length * 100) : 0); }
export const DAILY_RAFTS = RAFTS * AREA;
