import { SIZE, TH, TW } from './config.ts';
import { Rng } from './rng.ts';

/**
 * As placas. O chão do mundo está partido em bocados, e cada um anda para o seu lado. Nada acontece no meio deles: é nas bordas que se nota. Onde duas chocam o chão
 * dobra-se em serras, e o que uma empurra para baixo da outra derrete e arranja saída ao fim de muito tempo calado. Onde duas se afastam a rocha sobe a toda a hora, com pouca
 * força. Onde só roçam não há vulcões nem serras.
 *
 * As placas só dizem onde. O que um vulcão faz está em craters.ts, e como uma serra cresce e se gasta em crust.ts. Aqui elas não saem do sítio: um mundo destes dura séculos, e uma
 * placa anda umas unhas por ano. Tudo depende só da semente.
 */
/** Quantas placas há num mundo com esta largura, no menos e no mais. */
export const COUNT = [4 + SIZE, 7 + SIZE] as const;
/** Quantas casas as bordas se torcem para cada lado, e o mais perto que dois centros podem ficar, em partes do lado do mundo. */
export const CROOKED = 7, SPACED = 0.2;
/** Uma borda que se aproxima ou afasta menos do que isto, por cada tanto que desliza, só roça. E as casas que uma borda precisa de ter para contar. */
export const GRAZES = 0.4, SHORT = 10;
/** Quanto dorme um vulcão de cada borda, em vezes o sono de sempre, e quantos nascem por cada casa dela. Quem dorme mais junta mais força, e isso já está em craters.ts. */
export const NATURE = { choca: { doze: 2.5, births: 1 }, afasta: { doze: 0.5, births: 2 } } as const;
/** Os sítios quentes que não têm que ver com as bordas, como o Havai: quantos há, e que parte dos vulcões nasce neles. */
export const HOTSPOTS = 1, ASTRAY = 0.2;

export interface Plate { /** o centro, em casas */ x: number; y: number; /** para onde anda, e quanto: 1 é o mais depressa que alguma anda */ vx: number; vy: number }
export type Way = 'choca' | 'afasta' | 'roça';
export interface Seam { a: number; b: number; way: Way; /** a que ritmo se aproximam (ou afastam, se for negativo), e a que ritmo deslizam */ closing: number; sliding: number; /** as casas da borda, de uma ponta à outra */ tiles: number[] }
export interface Plates { plates: Plate[]; /** a que placa pertence cada casa */ of: Uint8Array; seams: Seam[] }

function broken(seed: number): Plates {
  const rng = new Rng(seed ^ 0x51a7e5), plates: Plate[] = [], n = COUNT[0] + rng.int(COUNT[1] - COUNT[0] + 1);
  for (let tries = 0; plates.length < n && tries < 400; tries++) {
    const x = rng.next() * TW, y = rng.next() * TH, turn = rng.next() * Math.PI * 2, fast = rng.range(0.3, 1);
    if (plates.every((p) => Math.hypot((p.x - x) / TW, (p.y - y) / TH) >= SPACED)) plates.push({ x, y, vx: Math.cos(turn) * fast, vy: Math.sin(turn) * fast });
  }
  const w = Array.from({ length: 6 }, () => rng.next() * Math.PI * 2), of = new Uint8Array(TW * TH);
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const px = x + CROOKED * (0.6 * Math.sin(y / 9 + w[0]!) + 0.3 * Math.sin((x + y) / 5 + w[1]!) + 0.1 * Math.sin(y / 2 + w[2]!)), py = y + CROOKED * (0.6 * Math.sin(x / 9 + w[3]!) + 0.3 * Math.sin((x - y) / 5 + w[4]!) + 0.1 * Math.sin(x / 2 + w[5]!));
    let best = 0, least = Infinity; plates.forEach((p, k) => { const d = (p.x - px) ** 2 + (p.y - py) ** 2; if (d < least) { least = d; best = k; } }); of[y * TW + x] = best;
  }
  // As casas de cada borda, e para que lado, em média, se passa da primeira placa para a segunda.
  const met = new Map<number, { nx: number; ny: number; tiles: Set<number> }>();
  const meet = (i: number, j: number, dx: number, dy: number): void => {
    const p = of[i]!, q = of[j]!; if (p === q) return; const [a, b, s] = p < q ? [p, q, 1] : [q, p, -1], key = a * 256 + b; let m = met.get(key); if (!m) met.set(key, m = { nx: 0, ny: 0, tiles: new Set() }); m.nx += dx * s; m.ny += dy * s; m.tiles.add(i);
  };
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x; if (x + 1 < TW) meet(i, i + 1, 1, 0); if (y + 1 < TH) meet(i, i + TW, 0, 1); }
  const seams: Seam[] = [];
  for (const [key, m] of [...met].sort((p, q) => p[0] - q[0])) {
    const long = Math.hypot(m.nx, m.ny); if (m.tiles.size < SHORT || !long) continue; const a = Math.floor(key / 256), b = key % 256, nx = m.nx / long, ny = m.ny / long, p = plates[a]!, q = plates[b]!;
    const closing = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny, sliding = Math.abs((p.vy - q.vy) * nx - (p.vx - q.vx) * ny), way: Way = Math.abs(closing) < GRAZES * sliding ? 'roça' : closing > 0 ? 'choca' : 'afasta';
    const along = (i: number): number => Math.floor(i / TW) * nx - i % TW * ny; seams.push({ a, b, way, closing, sliding, tiles: [...m.tiles].sort((i, j) => along(i) - along(j) || i - j) });
  }
  return { plates, of, seams };
}
let last: { seed: number; made: Plates } | null = null;
/** As placas desta semente. */
export function platesOf(seed: number): Plates { if (last?.seed !== seed) last = { seed, made: broken(seed) }; return last.made; }

/** Tira um destes ao acaso, com mais sorte para os que pesam mais. `u` vai de 0 a 1. */
export function pick(weights: readonly number[], u: number): number { let left = u * weights.reduce((a, v) => a + v, 0); for (let k = 0; k < weights.length; k++) { left -= weights[k]!; if (left < 0) return k; } return weights.length - 1; }

/** Por onde pode sair a rocha derretida: as casas por ordem, a sorte que cabe a esta linha, e quanto lá dormem os vulcões. */
export interface Vein { tiles: number[]; share: number; doze: number }
/** As linhas de vulcões de um mundo com placas. `stray` são linhas que não têm que ver com as bordas. */
export function veins(seed: number, stray: readonly number[][]): Vein[] {
  const edge = 6, dry = (i: number): boolean => i % TW >= edge && i % TW < TW - edge && i >= edge * TW && i < (TH - edge) * TW;
  const out: Vein[] = platesOf(seed).seams.flatMap((s) => { const tiles = s.tiles.filter(dry); if (s.way === 'roça' || tiles.length < SHORT) return []; const n = NATURE[s.way]; return [{ tiles, share: Math.abs(s.closing) * tiles.length * n.births, doze: n.doze }]; });
  const all = out.reduce((a, v) => a + v.share, 0) || 1, few = stray.slice(0, HOTSPOTS); return [...out, ...few.map((tiles) => ({ tiles, share: all * ASTRAY / (1 - ASTRAY) / few.length, doze: 1 }))];
}

/** Onde nasce uma serra, e para que lado corre: numa borda em que duas placas chocam, mais vezes onde chocam com mais força. Sem nenhuma, não há serras. */
export function fold(seed: number, u: number, v: number): { x: number; y: number; turn: number } | null {
  const hits = platesOf(seed).seams.filter((s) => s.way === 'choca'); if (!hits.length) return null;
  const { tiles } = hits[pick(hits.map((s) => s.closing * s.tiles.length), u)]!, at = Math.floor((0.1 + 0.8 * v) * tiles.length), i = tiles[at]!, reach = 9;
  const p = tiles[Math.max(0, at - reach)]!, q = tiles[Math.min(tiles.length - 1, at + reach)]!; return { x: i % TW, y: Math.floor(i / TW), turn: Math.atan2(Math.floor(q / TW) - Math.floor(p / TW), q % TW - p % TW) };
}
