import { GUST, SPEED, type Wind } from './breeze.ts';
import { DAY, H, TILE, W } from './config.ts';
import { GLOBE, lon } from './round.ts';

/**
 * Um cheiro que diz de onde vem, e árvores que se perfumam. No vento de sempre (breeze.ts) o cheiro era uma nuvem de toda a parte: segui-lo não levava a lado
 * nenhum, e ninguém o seguia. Aqui o ar é feito de pedaços mais pequenos e o cheiro dura menos, por isso cada árvore e cada morto têm a sua nuvem.
 *
 * As árvores ganham um gene, `perfume` (ver flora.ts), que começa a zero em todas: diz até onde cheira a fruta madura, e paga-se em fruta. Nada o prende à
 * polpa: uma árvore pode cheirar muito e dar quase nada a comer. Os bichos ganham um sentido, no fim de extra.ts: se o cheiro da comida sobe ou desce.
 * Ninguém lhes diz para o seguir, e não há prémio por isso.
 */
/** Como anda um ar: o lado de cada pedaço, de quantos em quantos instantes anda, o que anda por instante com o vento mais forte, e ao fim de quanto tempo resta um terço de um cheiro. */
export interface Drift { cell: number; gust: number; speed: number; linger: number }
export const cols = (d: Drift): number => Math.ceil(W / d.cell), rows = (d: Drift): number => Math.ceil(H / d.cell);
export const calm = (d: Drift): Float32Array => new Float32Array(cols(d) * rows(d));
export const spot = (d: Drift, x: number, y: number): number => Math.min(rows(d) - 1, Math.max(0, Math.floor(y / d.cell))) * cols(d) + Math.min(cols(d) - 1, Math.floor(lon(x, 0, W - 1) / d.cell));
/** O ar escolhido, medido em ilhas em que nenhum bicho o sentia (ver docs/experiencias/2026-12-26-perfume.md). */
export const SCENT: Drift = { cell: 2 * TILE, gust: GUST, speed: SPEED, linger: DAY / 12 };
/** Abaixo de FAINTEST não se sente nada, e com HALFWAY sente-se metade do máximo. */
export const FAINTEST = 0.02, HALFWAY = 0.1;
export const smelt = (v: number): number => v < FAINTEST ? 0 : v / (v + HALFWAY);
/** Quantas vezes mais cheira a fruta de uma árvore com o perfume todo. Como o cheiro se perde aos poucos pelo caminho, cada décimo do gene leva-o mais longe outro tanto. */
export const STRONGEST = 10;
export const strength = (perfume: number): number => STRONGEST ** perfume;
/** Quanto cheira a comida que serve a este corpo: a fruta a quem vive de plantas, a carne a quem vive de carne. */
export const foodSmell = (fruit: number, meat: number, diet: number): number => (1 - diet) * fruit + diet * meat;
/** Quanto a lembrança do cheiro se aproxima, em cada pensamento, do que cheira agora: lembra-se de uns dez. */
export const MEMORY = 0.1;
/** 1 se o cheiro subiu muito, −1 se desceu muito, 0 se está na mesma, se não cheira a nada ou se ainda não se sabe. Um quarto a mais já é o máximo. */
export const rising = (now: number, before: number): number => before < 0 || Math.max(now, before) < FAINTEST ? 0 : Math.max(-1, Math.min(1, 8 * (now - before) / (now + before)));
/** O ar anda um passo, como em breeze.ts. O rumo é o mesmo em todo o lado, por isso as quatro partes só se calculam uma vez. */
export function carry(f: Float32Array, wind: Wind, d: Drift): Float32Array {
  const w = cols(d), h = rows(d), out = new Float32Array(f.length), k = Math.exp(-d.gust / d.linger), far = wind.force * d.speed * d.gust / d.cell, dx = -Math.cos(wind.angle) * far, dy = -Math.sin(wind.angle) * far, i = Math.floor(dx), j = Math.floor(dy), s = dx - i, t = dy - j;
  const a = k * (1 - s) * (1 - t), b = k * s * (1 - t), c = k * (1 - s) * t, e = k * s * t, x0 = Math.max(0, -i), x1 = Math.min(w, w - i - 1), y0 = Math.max(0, -j), y1 = Math.min(h, h - j - 1);
  if (GLOBE) {
    for (let y = y0; y < y1; y++) for (let x = 0, p = y * w, q = (y + j) * w; x < w; x++, p++) { const l = q + ((x + i) % w + w) % w, m = q + ((x + i + 1) % w + w) % w, n = a * f[l]! + b * f[m]! + c * f[l + w]! + e * f[m + w]!; out[p] = n < 1e-5 ? 0 : n; }
    return out;
  }
  // Pelas beiras faltam vizinhos: fora do mapa não cheira a nada, e um pedaço da beira que só tenha uma parte lá fora perde-a.
  for (let y = y0; y < y1; y++) for (let x = x0, p = y * w + x0, q = (y + j) * w + x0 + i; x < x1; x++, p++, q++) { const n = a * f[q]! + b * f[q + 1]! + c * f[q + w]! + e * f[q + w + 1]!; out[p] = n < 1e-5 ? 0 : n; }
  return out;
}
/** O cheiro num sítio, a meio caminho entre os pedaços à volta: assim cada passo conta. */
export function whiffAt(f: Float32Array, d: Drift, x: number, y: number): number {
  const w = cols(d), h = rows(d), u = Math.min(w - 1.001, Math.max(0, x / d.cell - 0.5)), v = Math.min(h - 1.001, Math.max(0, y / d.cell - 0.5)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, p = j * w + i;
  if (GLOBE) { const g = x / d.cell - 0.5, l = Math.floor(g), r = g - l, m = (l % w + w) % w, n = (m + 1) % w, q = j * w; return (f[q + m]! * (1 - r) + f[q + n]! * r) * (1 - t) + (f[q + w + m]! * (1 - r) + f[q + w + n]! * r) * t; }
  return (f[p]! * (1 - s) + f[p + 1]! * s) * (1 - t) + (f[p + w]! * (1 - s) + f[p + w + 1]! * s) * t;
}
