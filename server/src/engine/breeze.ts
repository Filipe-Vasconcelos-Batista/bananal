import { BANANA, DAY, H, MEAT, SEASON, TILE, W, YEAR } from './config.ts';
import { Rng } from './rng.ts';
import { lon, GLOBE } from './round.ts';

/**
 * O vento. Sopra sobre o mundo todo, muda de rumo aos poucos e nunca pára de vez. Leva o cheiro da fruta madura e da carne para longe de onde estão, e
 * leva as sementes leves. Quem tem nariz sabe duas coisas: quanto cheira, e de que lado vem o vento, que é de onde vem o cheiro. Ninguém ensina a segui-lo.
 *
 * O rumo e a força são contas com a semente do mundo e a data: não há dado nem nada para guardar. O cheiro que anda no ar, sim, guarda-se.
 */
/** O lado de um pedaço de ar, e quantos há de cada lado do mapa. */
export const AIRY = 4 * TILE, AW = Math.ceil(W / AIRY), AH = Math.ceil(H / AIRY);
/** De quantos em quantos instantes o ar anda. */
export const GUST = 20;
/** O que o ar anda por instante com o vento mais forte, e o tempo ao fim do qual resta pouco mais de um terço de um cheiro: com o vento mais forte, a umas 650 unidades dali. */
export const SPEED = 2.2, LINGER = DAY / 4;
/** O cheiro de uma banana bem madura e o de um pedaço de carne, por instante, e com quanto se sente metade do máximo. */
export const FRUITY = 0.02, MEATY = 0.05, HALF = 0.6;
/** Até onde uma semente esquecida pode voar: a de um fruto pequeno com o vento mais forte. As de fruta grande caem ao pé. */
export const FLIGHT = 420;
/** A parte dos frutos esquecidos cuja semente chega a levantar voo. A maior parte cai no mar, em areia ou à sombra de outra árvore. */
export const SETS = 0.04;
/**
 * Sementes leves. Uma árvore de fruto pequeno deita ao vento uma parte dos frutos que daria, já sem polpa: ninguém os come, e ninguém os leva a não ser o
 * vento. Com a polpa a meio ou acima, nenhum; com a polpa a zero, esta parte. É uma escolha entre pagar a quem leve a semente e não pagar a ninguém.
 */
export const AIRBORNE = 0.8;
export const airborne = (pulp: number): number => AIRBORNE * Math.max(0, 1 - 2 * pulp);
/** A parte das sementes leves que pega em terra boa. São muitas e trazem poucas reservas. */
export const TAKES = 0.02;

export interface Wind { angle: number; force: number }
/** O rumo para onde sopra e a força, de 0,25 a 1. Há um rumo dominante, que a estação e os dias desviam. */
export function windAt(seed: number, tick: number): Wind {
  const r = new Rng(seed ^ 0x2f6e2b1d), main = r.next() * 2 * Math.PI, [a, b, c, d] = [r.next(), r.next(), r.next(), r.next()].map((v) => v * 2 * Math.PI) as [number, number, number, number];
  const angle = main + 0.9 * Math.sin(2 * Math.PI * tick / YEAR + a) + 0.8 * Math.sin(2 * Math.PI * tick / (SEASON * 0.37) + b) + 0.35 * Math.sin(2 * Math.PI * tick / (DAY * 0.61) + c);
  return { angle, force: 0.625 + 0.25 * Math.sin(2 * Math.PI * tick / (SEASON * 0.23) + d) + 0.125 * Math.sin(2 * Math.PI * tick / (DAY * 0.45) + a) };
}
/** Os dois cheiros que andam no ar, um número por pedaço. */
export interface Air { fruit: Float32Array; meat: Float32Array; /** o cheiro de quem come carne; falta nos mundos com vento de antes de haver */ hunt?: Float32Array }
export const stillAir = (): Air => ({ fruit: new Float32Array(AW * AH), meat: new Float32Array(AW * AH) });
export const airAt = (x: number, y: number): number => Math.min(AH - 1, Math.max(0, Math.floor(y / AIRY))) * AW + Math.min(AW - 1, Math.floor(lon(x, 0, W - 1) / AIRY));
/** O ar anda um passo: o que está em cada pedaço é o que lá chegou de onde sopra o vento, um pouco mais fraco. Fora do mapa não cheira a nada. */
export function blow(f: Float32Array, wind: Wind): Float32Array {
  const out = new Float32Array(f.length), k = Math.exp(-GUST / LINGER), dx = Math.cos(wind.angle) * wind.force * SPEED * GUST / AIRY, dy = Math.sin(wind.angle) * wind.force * SPEED * GUST / AIRY;
  const at = (x: number, y: number) => GLOBE ? y < 0 || y >= AH ? 0 : f[y * AW + (x % AW + AW) % AW]! : x < 0 || y < 0 || x >= AW || y >= AH ? 0 : f[y * AW + x]!;
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { const u = x - dx, v = y - dy, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j; const n = k * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t); out[y * AW + x] = n < 1e-4 ? 0 : n; }
  return out;
}
/** O que cada comida deita ao ar por passo: a fruta verde quase não cheira, a madura sim, e a carne mais. */
export const reek = (kind: number, ripeness: number): number => GUST * (kind === MEAT ? MEATY : kind === BANANA ? FRUITY * Math.min(1.5, ripeness) ** 2 : 0);
/** O cheiro que deixa no ar, por passo, quem come carne: nada quem vive de plantas, e tanto mais quanto maior o corpo. */
export const musk = (diet: number, r: number): number => GUST * 0.012 * Math.max(0, 2 * diet - 0.8) * (r / 9) ** 2;
export const sniffed = (v: number): number => v / (v + HALF);
