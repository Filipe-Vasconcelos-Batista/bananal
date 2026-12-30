import { AREA, H, TH, TILE, TW, W } from './config.ts';
import { fold } from './plates.ts';
import { Rng } from './rng.ts';
import { column, fromColumn, toColumn } from './round.ts';

/**
 * Serras que nascem, e o mar que sobe e desce ao longo dos séculos. Quem mexe é a terra: baixar toda a gente ou subir o mar é a mesma coisa
 * para quem lá está, e assim a altura conta-se sempre a partir da água, como nas outras regras. Tudo só depende da semente e do ano.
 */
/** Anos de um ciclo inteiro do mar. Ao princípio está em cima, e há pouca terra. */
export const CYCLE = 300;
/** Quanto a terra está abaixo da altura de nascença com o mar em cima, e acima dela com o mar em baixo. */
export const SUNK = 0.13, RAISED = 0.04;
/** De quantos em quantos anos começa uma serra num mundo pequeno (num maior, mais amiúde), quanto demora a crescer, e quanto dura ao todo. */
export const EVERY = 80, GROWS = 90, LASTS = 340;
/** Altura que uma serra acrescenta no cimo, e meia largura e comprimento, em casas. */
export const PEAK = 0.42, WIDE = 3.2, LONG = 34;

/** Quanto está a terra acima (ou abaixo) da altura de nascença, por causa do mar. */
export const lift = (year: number): number => (RAISED - SUNK) / 2 - (RAISED + SUNK) / 2 * Math.cos(year / CYCLE * 2 * Math.PI);
export interface Range { /** a quantas começou, desde o princípio do mundo */ k: number; start: number; x: number; y: number; turn: number; bend: number; long: number }
const every = EVERY / AREA;
/** A serra número `k` desta semente. Num mundo com placas nasce onde duas chocam; se nenhuma chocar, não chega a ter altura. */
export function rangeOf(seed: number, k: number, plates = false): Range {
  const rng = new Rng(seed ^ 0x2c1b3c6d ^ Math.imul(k + 1, 0x9e3779b1));
  const r = { k, start: (k + rng.range(0.1, 0.6)) * every, x: rng.range(0.15, 0.85) * TW, y: rng.range(0.15, 0.85) * TH, turn: rng.range(0, Math.PI), bend: rng.range(-0.6, 0.6), long: LONG * rng.range(0.6, 1.3) };
  if (!plates) return r; const at = fold(seed, rng.next(), rng.next()); return at ? { ...r, ...at } : { ...r, start: Infinity };
}
/** De 0 a 1: cresce, e depois gasta-se devagar. */
export function stature(age: number): number { return age <= 0 || age >= LASTS ? 0 : age < GROWS ? Math.sin(age / GROWS * Math.PI / 2) ** 2 : Math.cos((age - GROWS) / (LASTS - GROWS) * Math.PI / 2) ** 2; }
/** As serras que há nesse ano, das mais antigas para as mais novas. */
export function ranges(seed: number, year: number, plates = false): Range[] { const out: Range[] = []; for (let k = Math.max(0, Math.floor((year - LASTS) / every) - 1); k * every <= year; k++) { const r = rangeOf(seed, k, plates); if (stature(year - r.start) > 0) out.push(r); } return out; }
/** A altura que cabe a cada sítio nesse ano: a de nascença, com o mar onde estiver e as serras que houver. */
export function resting(root: Float32Array, seed: number, year: number, plates = false): Float32Array {
  const up = lift(year), out = Float32Array.from(root, (v) => v + up);
  for (const r of ranges(seed, year, plates)) {
    const tall = PEAK * stature(year - r.start), cos = Math.cos(r.turn), sin = Math.sin(r.turn), reach = Math.ceil(r.long / 2 + WIDE * 3);
    for (let y = Math.max(0, Math.floor(r.y) - reach); y <= Math.min(TH - 1, r.y + reach); y++) for (let x = fromColumn(Math.floor(r.x) - reach); x <= toColumn(r.x + reach, TW - 1); x++) {
      const dx = x - r.x, dy = y - r.y, along = (dx * cos + dy * sin) / (r.long / 2), across = (dy * cos - dx * sin - r.bend * WIDE * 3 * (1 - along * along)) / WIDE; if (Math.abs(along) >= 1) continue;
      // Cimos e colos, para se poder passar por algum lado.
      out[y * TW + column(x)]! += tall * (1 - along * along) * (0.75 + 0.25 * Math.cos(along * 9 + r.k)) * Math.exp(-across * across);
    }
  }
  return out;
}
/** O que é notícia entre um ano e o seguinte: uma serra a meio de crescer, ou o mar a virar. */
export function news(seed: number, year: number, plates = false): { type: 'serra' | 'mar baixo' | 'mar alto'; x: number; y: number }[] {
  const out: ReturnType<typeof news> = [], at = year % CYCLE; if (year && at === CYCLE / 2) out.push({ type: 'mar baixo', x: W / 2, y: H / 2 }); if (year && !at) out.push({ type: 'mar alto', x: W / 2, y: H / 2 });
  for (const r of ranges(seed, year, plates)) if (Math.floor(r.start + GROWS / 2) === year) out.push({ type: 'serra', x: r.x * TILE, y: r.y * TILE });
  return out;
}
/** Notícia: a parte do mapa que ainda é terra, em percentagem, da maior para a mais pequena. Cada uma é dita uma vez ao descer. Ao subir só se diz com folga, para uma praia que vai e vem não encher a crónica. */
export const REMAINS = [20, 10, 5, 2, 1], SLACK = 1.25;
/** Quantas destas marcas ficaram para cima da terra que há. `was` é o que se sabia, ou null se ainda não se tinha visto. */
export function sunkTo(part: number, was: number | null): number { const at = REMAINS.filter((m) => part < m).length; return was === null || at >= was ? at : Math.min(was, REMAINS.filter((m) => part < m * SLACK).length); }
