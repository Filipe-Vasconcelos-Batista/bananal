import { SUNK } from './crust.ts';
import { DEEP, ISLES, OPEN, SEA, SIZE, TH, TILE, TW } from './config.ts';
import { islesOf } from './isles.ts';
import { column, GLOBE } from './round.ts';
import { Rng } from './rng.ts';

/**
 * Num mundo só de mar conta-se com o mar que sobe e desce com os séculos (ver crust.ts), e que ao princípio está em cima. É nessa altura que nenhum monte chega
 * à superfície, por esta distância. Os mais altos ficam onde a luz chega, que sem algas não há vida, e são os primeiros a sair quando a água baixar.
 */
export const DROWNED = 0.012, PLAIN = 0.03;
/** O relevo de uma ilha qualquer, espalmado até caber todo debaixo desse mar. */
export const drown = (e: number): number => PLAIN + Math.max(0, Math.min(1, (e - 0.35) / 0.55)) * (SEA + SUNK - DROWNED - PLAIN);

export interface Terrain { elevation: Float32Array; fertility: Float32Array; shallow: number[]; land: number[]; /** a humidade de cada sítio, que não muda com o relevo */ moist: Float64Array }

function noise(rng: Rng): (x: number, y: number) => number {
  const N = 64;
  const g = Float32Array.from({ length: N * N }, () => rng.next());
  const at = (x: number, y: number) => g[(y & (N - 1)) * N + (x & (N - 1))]!;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
    const a = at(xi, yi) * (1 - u) + at(xi + 1, yi) * u;
    const b = at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u;
    return a * (1 - v) + b * v;
  };
}

/** Quanto a terra desce por estar longe do meio: nada no centro, 0,62 na borda. Com várias ilhas conta o centro mais próximo. */
function shoreline(seed: number): (x: number, y: number) => number {
  const drop = (dx: number, dy: number) => Math.pow(Math.abs(dx), 3.2) + Math.pow(Math.abs(dy), 3.2);
  if (SIZE === 1 || !ISLES) return (x, y) => drop((x + 0.5) / TW * 2 - 1, (y + 0.5) / TH * 2 - 1);
  const w = TW / SIZE, h = TH / SIZE, heart = islesOf(seed).map((p) => [p.x / TILE, p.y / TILE] as const);
  return (x, y) => { let low = Infinity; for (const [a, b] of heart) low = Math.min(low, drop((x + 0.5 - a) / w * 2, (y + 0.5 - b) / h * 2)); return low; };
}

/** Quanto dá a terra, com esta humidade e a esta altura. */
export const richness = (moist: number, e: number): number => Math.max(0.05, Math.min(1, moist * 1.5 - 0.2 - Math.max(0, e - 0.68) * 2));
/** A ilha depende só da semente, por isso só se guarda se o relevo dela mudar (ver geography.ts). */
export function makeTerrain(seed: number): Terrain {
  const rng = new Rng(seed ^ 0x51a7d);
  const n1 = noise(rng), n2 = noise(rng);
  const elevation = new Float32Array(TW * TH), fertility = new Float32Array(TW * TH), moist = new Float64Array(TW * TH);
  const shallow: number[] = [], land: number[] = [], edgeAt = shoreline(seed);
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const i = y * TW + x;
    let e = 0, amp = 0.55, f = 0.055;
    for (let o = 0; o < 4; o++) { e += amp * n1(x * f + o * 17, y * f + o * 9); amp *= 0.5; f *= 2.1; }
    const edge = OPEN ? 0 : edgeAt(x, y);
    e = Math.max(0, Math.min(1, e * 1.05 + 0.08 - edge * 0.62)); if (OPEN) e = drown(e);
    elevation[i] = e;
    const m = moist[i] = n2(x * 0.09, y * 0.09) * 0.7 + n2(x * 0.24 + 5, y * 0.24) * 0.3;
    fertility[i] = e > SEA ? richness(m, e) : 0;
    if (e > SEA + 0.01) land.push(i); else if (e > DEEP) shallow.push(i);
  }
  return { elevation, fertility, shallow, land, moist };
}

export function tileAt(x: number, y: number): number {
  const tx = GLOBE ? column(Math.floor(x / TILE)) : Math.max(0, Math.min(TW - 1, Math.floor(x / TILE)));
  const ty = Math.max(0, Math.min(TH - 1, Math.floor(y / TILE)));
  return ty * TW + tx;
}
