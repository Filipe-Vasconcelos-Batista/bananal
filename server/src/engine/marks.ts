import { DAY, H, TILE, TW, W } from './config.ts';
import { FAMILIES } from './insects.ts';
import { rainAt } from './rain.ts';
import { Rng } from './rng.ts';
import { lon } from './round.ts';

/**
 * O cheiro. Quem está num sítio deixa lá o seu, e ele fica depois de se ir embora: diz a quem vier que ali vive alguém. Há uma quantidade por cor,
 * das seis que os bichos distinguem, e por pedaço de terra de quatro casas por quatro. Ninguém decide marcar, e o cheiro não dá nem tira nada a
 * ninguém: são só dois sentidos, quanto cheira aqui aos da minha cor e quanto cheira aos outros. Não há territórios escritos em lado nenhum.
 */
/** O lado de um pedaço, e quantos há de cada lado do mapa. */
export const PATCH = 4 * TILE, PW = Math.ceil(W / PATCH), PH = Math.ceil(H / PATCH);
/** De quantos em quantos instantes se deixa cheiro e ele se vai. */
export const BEAT = 20;
/** O cheiro de um corpo médio (raio 9) que nunca saia dali, nas unidades em que se guarda. Cheira-se metade do máximo com esta quantidade. */
export const FULL = 2048;
/** Ao fim de um dia normal resta pouco mais de um terço do cheiro, e ao fim de dois um sétimo. Metade do que se perde leva-o a chuva, a outra metade o tempo. */
const FADE = BEAT / DAY;
/** O que chove numa seca e num ano de fartura, em vezes o normal. */
const SHOWERS: Record<string, number> = { seca: 0, abundância: 2 };
/** Cheiro abaixo do qual já não se diz de quem é um sítio. */
export const TRACE = FULL / 20;
/** Notícia: uma cor que tinha pelo menos esta parte da terra ficou sem nenhuma. */
export const REALM = 0.1;

/** `scent` tem seis números inteiros por pedaço; `held` é o mais que cada cor já teve, em pedaços, desde a última vez que não tinha nenhum. */
export interface Marks { scent: Uint16Array; held: number[] }
export const noMarks = (): Marks => ({ scent: new Uint16Array(PW * PH * FAMILIES), held: new Array<number>(FAMILIES).fill(0) });
export const patchAt = (x: number, y: number): number => Math.min(PH - 1, Math.max(0, Math.floor(y / PATCH))) * PW + Math.min(PW - 1, Math.floor(lon(x, 0, W - 1) / PATCH));
/** Os pedaços com alguma terra seca: nos outros a água leva tudo. */
export function dryPatches(elevation: Float32Array, sea: number, fresh: Uint8Array | undefined): Uint8Array {
  const dry = new Uint8Array(PW * PH); for (let i = 0; i < elevation.length; i++) if (elevation[i]! > sea && !fresh?.[i]) dry[Math.floor(i / TW / 4) * PW + Math.floor(i % TW / 4)] = 1; return dry;
}
/** Vai-se um pouco do cheiro de cada pedaço. Perde sempre pelo menos uma unidade: ao fim de uns dias não sobra nada. */
export function wane(scent: Uint16Array, dry: Uint8Array, rain: number, weather: string, tick: number, equator?: number): void {
  const wet = SHOWERS[weather] ?? 1; for (let y = 0, k = 0; y < PH; y++) {
    const lost = 1 - Math.exp(-FADE * (0.5 + 0.5 * wet * (rain ? rainAt(rain, (y + 0.5) * PATCH, tick, 0.5, equator) : 1)));
    for (let x = 0; x < PW; x++) for (let f = 0; f < FAMILIES; f++, k++) { const v = scent[k]!; if (v) scent[k] = dry[y * PW + x] ? v - Math.ceil(v * lost) : 0; }
  }
}
/** Um corpo deixa o cheiro da sua pele, que cresce com o quadrado do tamanho. */
export function leave(scent: Uint16Array, patch: number, family: number, r: number): void { const k = patch * FAMILIES + family; scent[k] = Math.min(65535, scent[k]! + Math.round(FULL * FADE * (r / 9) ** 2)); }
/** Uma quantidade tal como se sente, de 0 a 1. */
export const felt = (v: number): number => v / (v + FULL);
export const allAt = (scent: Uint16Array, patch: number): number => { let n = 0; for (let k = patch * FAMILIES, end = k + FAMILIES; k < end; k++) n += scent[k]!; return n; };
/** A cor que mais se cheira num pedaço e a parte que lhe cabe, ou null se quase não cheira a nada. */
export function owner(scent: Uint16Array, patch: number): { family: number; share: number } | null {
  const all = allAt(scent, patch); if (all < TRACE) return null;
  let family = 0; for (let f = 1; f < FAMILIES; f++) if (scent[patch * FAMILIES + f]! > scent[patch * FAMILIES + family]!) family = f; return { family, share: scent[patch * FAMILIES + family]! / all };
}
/** Quantos pedaços tem cada cor, os que cheiram sobretudo a uma só (mais de metade), e os que têm terra. */
export function realms(scent: Uint16Array, dry: Uint8Array): { own: number[]; single: number; land: number } {
  const own = new Array<number>(FAMILIES).fill(0); let single = 0, land = 0;
  for (let p = 0; p < dry.length; p++) if (dry[p]) { land++; const o = owner(scent, p); if (!o) continue; own[o.family]!++; if (o.share > 0.5) single++; } return { own, single, land };
}
/** Guarda-se tal e qual, em base64: dois bytes por número. */
export const packScent = (s: Uint16Array): string => Buffer.from(s.buffer, s.byteOffset, s.byteLength).toString('base64');
export const unpackScent = (s: string): Uint16Array => new Uint16Array(Uint8Array.from(Buffer.from(s, 'base64')).buffer);
/**
 * Só para as experiências: que pedaço se cheira em vez de cada um, durante um dia. São tirados à sorte, e tanto mais vezes quanto mais lá cheira, porque
 * é onde há mais cheiro que há mais bichos: assim sente-se tanto cheiro como na ilha certa, mas que não diz nada do sítio. O dado só depende do dia.
 */
export function elsewhere(scent: Uint16Array, seed: number, day: number): Uint16Array {
  const rng = new Rng(Math.imul(seed ^ 0x4b1d5e27, 31) + day), n = PW * PH, upTo = new Float64Array(n); let all = 0; for (let p = 0; p < n; p++) upTo[p] = all += allAt(scent, p);
  const draw = (): number => { const v = rng.next() * all; let a = 0, b = n - 1; while (a < b) { const m = a + b >> 1; if (upTo[m]! > v) b = m; else a = m + 1; } return a; };
  return Uint16Array.from({ length: n }, (_, p) => { let q = draw(); for (let k = 0; q === p && k < 9; k++) q = draw(); return q; });
}
