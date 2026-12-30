import { SEASON, SIZE, TW, YEAR } from './config.ts';
import type { Waters } from './rivers.ts';
import { pieces } from './tide.ts';
import { GLOBE, beside as nextTo } from './round.ts';

/**
 * A terra que muda. Uma vez por estação a água, as ondas e o fundo mexem no relevo (ver erosion.ts), e tudo o que dele vem conta-se outra vez.
 * Aqui está o que a ilha tem de guardar para isso, e o que faz de uma mudança uma notícia.
 */
export interface Geography {
  /** Com que relevo nasceu. Vem da semente, e não se guarda. */
  root: Float32Array;
  /** Leitos sem água, três números por casa: qual é, para onde corria a água (−1 se era lago), e em que estação secou. */
  beds: number[];
  /** O mapa da última vez que se procuraram notícias, e em que estação foi: 0 terra, 1 rio, 2 lago, 3 mar. */
  was: Uint8Array; since: number;
  /** A terra da estação seguinte, enquanto se faz. */
  next: Float32Array | null; waters: Waters | null;
}
export interface SavedGeography { relief: string; beds: number[]; was: string; since: number }
/** Em quantos instantes se reparte o trabalho de uma estação. */
export const STAGES = 4;
/** Anos que se vê um leito sem água, e de quantos em quantos anos se procuram notícias. */
export const BED_YEARS = 10, NEWS_YEARS = 5;
/** Casas que um lago, um rio e um pedaço de terra precisam de ter para serem notícia. Num mundo maior há mais de tudo, e pede-se mais. */
export const LARGE = 10 * SIZE, COURSE = 8 * SIZE, PART = 150;

export const seasonOf = (tick: number): number => Math.floor(tick / SEASON);
/** O relevo guarda-se inteiro, sem arredondar: o que se lê é o que lá estava. */
export const packRelief = (e: Float32Array): string => Buffer.from(e.buffer, e.byteOffset, e.byteLength).toString('base64');
export const unpackRelief = (s: string): Float32Array => new Float32Array(Uint8Array.from(Buffer.from(s, 'base64')).buffer);
export const packChart = (m: Uint8Array): string => { const b = Buffer.alloc(Math.ceil(m.length / 4)); m.forEach((v, i) => { b[i >> 2]! |= v << (i & 3) * 2; }); return b.toString('base64'); };
export const unpackChart = (s: string, n: number): Uint8Array => { const b = Buffer.from(s, 'base64'); return Uint8Array.from({ length: n }, (_, i) => b[i >> 2]! >> (i & 3) * 2 & 3); };
export const chart = (w: Waters): Uint8Array => w.fresh.map((f, i) => w.down[i]! < 0 ? 3 : f);

/** Os leitos à vista depois de a água passar a correr por outro lado. */
export function bedsAfter(beds: readonly number[], old: Waters, now: Waters, season: number): number[] {
  const out: number[] = [], bare = (i: number) => !now.fresh[i] && now.down[i]! >= 0;
  for (let k = 0; k < beds.length; k += 3) if (bare(beds[k]!) && season - beds[k + 2]! < BED_YEARS * YEAR / SEASON) out.push(beds[k]!, beds[k + 1]!, beds[k + 2]!);
  old.fresh.forEach((f, i) => { if (f && bare(i)) out.push(i, f === 2 ? -1 : old.down[i]!, season); });
  return out;
}

export interface News { type: 'leito' | 'lago cheio' | 'lago novo' | 'terra partida' | 'terra junta'; /** uma casa que diz onde foi */ at: number; size: number; /** para um rio: se há um leito novo por perto */ near?: boolean; /** para um lago novo: se era mar, e a areia o fechou */ sea?: boolean }
/** O que mudou entre dois mapas. De cada coisa só a maior. */
export function newsBetween(was: Uint8Array, now: Uint8Array): News[] {
  const out: News[] = [], groups = (m: Uint8Array, of: (v: number) => boolean) => pieces(Float32Array.from(m, (v) => of(v) ? 1 : 0), 0.5), lake = (v: number) => v === 2, river = (v: number) => v === 1, land = (v: number) => v < 3;
  const around = (i: number, r: number, of: (j: number) => boolean) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if ((GLOBE || i % TW + a >= 0 && i % TW + a < TW) && of(nextTo(i, a, b))) return true; return false; };
  const middle = (g: number[]) => g[g.length >> 1]!, share = (g: number[], of: (i: number) => boolean) => g.filter(of).length / g.length;
  const lost = groups(was, lake).find((g) => g.length >= LARGE && share(g, (i) => now[i] === 2) <= 0.1 && share(g, (i) => now[i]! < 2) > 0.5); if (lost) out.push({ type: 'lago cheio', at: middle(lost), size: lost.length });
  const born = groups(now, lake).find((g) => g.length >= LARGE && share(g, (i) => was[i] === 2) <= 0.1); if (born) out.push({ type: 'lago novo', at: middle(born), size: born.length, sea: share(born, (i) => was[i] === 3) > 0.5 });
  const left = groups(was, river).find((g) => g.length >= COURSE && share(g, (i) => around(i, 1, (j) => now[j] === 1 || now[j] === 2)) < 1 / 3);
  if (left) out.push({ type: 'leito', at: middle(left), size: left.length, near: left.some((i) => around(i, 8, (j) => now[j] === 1 && !around(j, 1, (k) => was[k] === 1))) });
  // A terra: que pedaços grandes de antes têm hoje dois, e que pedaço de hoje junta dois de antes.
  const parts = (from: Uint8Array, to: Uint8Array) => {
    const mark = new Int32Array(to.length); groups(to, land).forEach((g, k) => { for (const i of g) mark[i] = k + 1; });
    for (const g of groups(from, land)) {
      if (g.length < 2 * PART) continue; const n = new Map<number, number>(); for (const i of g) if (mark[i]) n.set(mark[i]!, (n.get(mark[i]!) ?? 0) + 1);
      const second = [...n].sort((a, b) => b[1] - a[1])[1]; if (second && second[1] >= PART) return g.filter((i) => mark[i] === second[0]);
    }
    return null;
  };
  const split = parts(was, now), joined = parts(now, was);
  if (split) out.push({ type: 'terra partida', at: middle(split), size: split.length }); if (joined) out.push({ type: 'terra junta', at: middle(joined), size: joined.length });
  return out;
}
