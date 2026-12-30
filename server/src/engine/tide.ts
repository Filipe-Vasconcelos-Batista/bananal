import { DEEP, SEA, SEASON, TH, TW, YEAR } from './config.ts';
import { makeTerrain, type Terrain } from './terrain.ts';
import { column, fromColumn, toColumn } from './round.ts';

/**
 * O mar que sobe e desce. O nível só depende do instante e muda por degraus, um por estação. Fica mais de um quarto do ciclo
 * em baixo e outro tanto em cima, para a separação durar o bastante; sobe e desce devagar entre os dois.
 */
export interface Tide {
  /** De que semente vem o terreno: a da ilha, ou a primeira das seguintes que o mar consegue partir. */
  ground: number;
  period: number; /** nível mais alto */ top: number;
  /** Nível a partir do qual a terra está partida em dois pedaços grandes, ou null se nunca acontece. */
  split: number | null;
  /** Desde quando está partida. */
  since: number | null;
}
/** Anos de um ciclo inteiro. */
export const PERIOD = 40;
/** Parte da terra de hoje que fica sempre seca, e a que cada um dos dois maiores pedaços tem de ter com o mar em cima. */
export const DRY = 0.55, PIECE = 0.22;
/** Largura do braço de mar com a água em cima, em casas de 20. Mais estreito, atravessa-se quase sem dar por isso. */
export const STRAIT = 4;
/** Quantos terrenos se experimentam antes de desistir de partir a ilha, e quanta terra fica seca quando se desiste. */
const TRIES = 400, WHOLE = 0.6;
const STEP = 0.004;

/** Nível do mar nesse instante. */
export function seaAt(t: Tide | null, tick: number): number {
  if (!t) return SEA;
  const years = Math.floor(tick / SEASON) * SEASON / YEAR;
  return SEA + (t.top - SEA) * Math.max(0, Math.min(1, 0.5 - 0.75 * Math.cos(years / t.period * 2 * Math.PI)));
}
/** Os sítios secos e os de mar baixo com a água neste nível. O fundo com algas acompanha o mar. */
export function shore(elevation: Float32Array, sea: number): { land: number[]; shallow: number[] } {
  const land: number[] = [], shallow: number[] = [], deep = sea - (SEA - DEEP);
  for (let i = 0; i < elevation.length; i++) if (elevation[i]! > sea + 0.01) land.push(i); else if (elevation[i]! > deep) shallow.push(i);
  return { land, shallow };
}
/** Os pedaços de terra, do maior para o mais pequeno. Dois sítios secos a `reach` casas ou menos são do mesmo pedaço. */
export function pieces(elevation: Float32Array, sea: number, reach = 1): number[][] {
  const seen = new Uint8Array(TW * TH), out: number[][] = [];
  for (let s = 0; s < elevation.length; s++) {
    if (seen[s] || elevation[s]! <= sea) continue;
    const piece = [s]; seen[s] = 1;
    for (let n = 0; n < piece.length; n++) {
      const t = piece[n]!, x = t % TW, y = (t - x) / TW;
      for (let b = Math.max(0, y - reach); b <= Math.min(TH - 1, y + reach); b++) for (let a = fromColumn(x - reach); a <= toColumn(x + reach, TW - 1); a++) {
        const u = b * TW + column(a); if (!seen[u] && elevation[u]! > sea) { seen[u] = 1; piece.push(u); }
      }
    }
    out.push(piece);
  }
  return out.sort((a, b) => b.length - a.length);
}
const dry = (e: Float32Array, sea: number): number => { let n = 0; for (const v of e) if (v > sea) n++; return n; };

/** O menor nível que abre um braço de mar largo entre dois pedaços grandes sem afogar a ilha. */
function parting(e: Float32Array): { top: number; split: number } | null {
  const all = dry(e, SEA);
  for (let k = 1; ; k++) {
    const top = SEA + k * STEP; if (dry(e, top) < DRY * all) return null;
    // De cada lado do braço de mar conta só o maior pedaço que se percorre a pé.
    const walks = pieces(e, top).filter((p) => p.length >= PIECE * all); if (walks.length < 2) continue;
    const side = new Map(pieces(e, top, STRAIT).flatMap((p, i) => p.map((t) => [t, i] as const))), a = walks[0]!, b = walks.find((p) => side.get(p[0]!) !== side.get(a[0]!)); if (!b) continue;
    // Um pouco abaixo já estavam separados, por um braço mais estreito: procura-se onde deixa de haver passagem.
    let split = top;
    for (let j = k; j > 0; j--) {
      const low = SEA + j * STEP; if (pieces(e, low).some((p) => p.includes(a[0]!) && p.includes(b[0]!))) break;
      split = low;
    }
    return { top, split };
  }
}
/** Escolhe o terreno e as alturas do mar de uma ilha que nasce com ele. */
export function makeTide(seed: number): { tide: Tide; terrain: Terrain } {
  for (let k = 0; k < TRIES; k++) {
    const ground = (seed + Math.imul(k, 0x9e3779b1)) | 0, terrain = makeTerrain(ground), p = parting(terrain.elevation);
    if (p) return { tide: { ground, period: PERIOD, ...p, since: null }, terrain };
  }
  return { tide: unbroken(seed), terrain: makeTerrain(seed) };
}
/** Para um terreno que nunca se parte: o mar mexe-se na mesma. */
export function unbroken(seed: number): Tide {
  const e = makeTerrain(seed).elevation, all = dry(e, SEA); let k = 0;
  while (dry(e, SEA + (k + 1) * STEP) >= WHOLE * all) k++;
  return { ground: seed, period: PERIOD, top: SEA + k * STEP, split: null, since: null };
}
