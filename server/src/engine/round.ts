import { GW, TW, W } from './config.ts';

/**
 * O mundo dá a volta. Quem sai pelo lado leste entra pelo oeste, e tudo o que se vê, cheira, ouve, voa ou corre faz o mesmo. A norte e a sul continua a acabar: são os polos.
 * Não é uma esfera, é um rolo com um polo em cada ponta, que é o que dá com um mapa direito e um equador a meio.
 *
 * Vale para o processo inteiro, como o tamanho do mundo (ver config.ts), porque é uma conta feita milhões de vezes por segundo. Sem VOLTA=1 cada uma destas funções devolve exatamente o que
 * o motor fazia antes.
 */
export const GLOBE = process.env.VOLTA === '1';
const HALF = W / 2;
/** A diferença entre dois sítios de leste a oeste, pelo caminho mais curto. */
export const across: (d: number) => number = GLOBE ? (d) => d > HALF ? d - W : d < -HALF ? d + W : d : (d) => d;
/** O mesmo, contado em casas. */
export const acrossTiles: (d: number) => number = GLOBE ? (d) => d > TW / 2 ? d - TW : d < -TW / 2 ? d + TW : d : (d) => d;
/** Um sítio dentro do mapa: dá a volta, ou fica preso entre `lo` e `hi`. */
export const lon: (x: number, lo: number, hi: number) => number = GLOBE ? (x) => { if (x >= 0 && x < W) return x; const r = x % W, v = r < 0 ? r + W : r; return v < W ? v : 0; } : (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
/** Se este leste-oeste cai fora do mapa. Num mundo que dá a volta nada cai. */
export const off: (x: number) => boolean = GLOBE ? () => false : (x) => x < 0 || x >= W;
/** A coluna de casas, ou da grelha dos vizinhos, a que corresponde uma que pode estar fora, a menos de uma volta. Sem restos de divisão: são o dobro do tempo, e davam zeros negativos. */
export const column: (x: number) => number = GLOBE ? (x) => x < 0 ? x + TW : x >= TW ? x - TW : x : (x) => x;
export const gridColumn: (x: number) => number = GLOBE ? (x) => x < 0 ? x + GW : x >= GW ? x - GW : x : (x) => x;
/** As casas de cada lado, ou −1 se o mapa acabar ali. */
export const westOf: (i: number) => number = GLOBE ? (i) => i % TW ? i - 1 : i + TW - 1 : (i) => i % TW ? i - 1 : -1;
export const eastOf: (i: number) => number = GLOBE ? (i) => i % TW < TW - 1 ? i + 1 : i - TW + 1 : (i) => i % TW < TW - 1 ? i + 1 : -1;
/** Onde começa e acaba uma procura de casas, ou da grelha, à volta de um sítio: num mundo que dá a volta pode passar da borda, e depois usa-se `column`. */
export const fromColumn = (x: number): number => GLOBE ? x : Math.max(0, x);
export const toColumn = (x: number, last: number): number => GLOBE ? x : Math.min(last, x);
/** A casa a `dx` e `dy` desta. Sem a volta é a soma de sempre, e quem chama é que vê se a distância faz sentido. */
export const beside: (i: number, dx: number, dy: number) => number = GLOBE ? (i, dx, dy) => (Math.floor(i / TW) + dy) * TW + column(i % TW + dx) : (i, dx, dy) => i + dy * TW + dx;
/** Quantas casas de cada lado se mexem para coser a borda. */
export const HEM = 12;
/** O relevo com os dois lados cosidos: na borda ficam os dois à altura do meio, e cada casa para dentro mexe-se menos, até não se mexer. A norte e a sul não se toca. */
export function hem(e: Float32Array): Float32Array {
  const out = e.slice(); for (let y = 0; y < e.length; y += TW) {
    const w = e[y]!, l = e[y + TW - 1]!, half = (l - w) / 2; for (let k = 0; k < HEM; k++) { const t = 1 - (k + 0.5) / HEM, by = half * t * t * (3 - 2 * t); out[y + k]! += by; out[y + TW - 1 - k]! -= by; }
  }
  return out;
}
