import { GW, H, TILE, TW, W } from './config.ts';

/**
 * O mundo dá a volta. Quem sai pelo lado leste entra pelo oeste, e tudo o que se vê, cheira, ouve, voa ou corre faz o mesmo. A norte e a sul continua a acabar: são os polos.
 * Não é uma esfera, é um rolo com um polo em cada ponta, que é o que dá com um mapa direito e um equador a meio.
 *
 * Vale para o processo inteiro, como o tamanho do mundo (ver config.ts), porque é uma conta feita milhões de vezes por segundo. Sem VOLTA=1 cada uma destas funções devolve exatamente o que
 * o motor fazia antes.
 */
export const ROUND = process.env.VOLTA === '1';
const HALF = W / 2;
/** A diferença entre dois sítios de leste a oeste, pelo caminho mais curto. */
export const gap: (d: number) => number = ROUND ? (d) => d > HALF ? d - W : d < -HALF ? d + W : d : (d) => d;
/** O mesmo, contado em casas. */
export const gapTiles: (d: number) => number = ROUND ? (d) => d > TW / 2 ? d - TW : d < -TW / 2 ? d + TW : d : (d) => d;
/** Um sítio dentro do mapa: dá a volta, ou para a `edge` passos da borda. */
export const lon: (x: number, edge: number) => number = ROUND ? (x) => { const r = x % W; return r < 0 ? r + W : r; } : (x, edge) => x < edge ? edge : x > W - edge ? W - edge : x;
export const lat = (y: number, edge: number): number => y < edge ? edge : y > H - edge ? H - edge : y;
/** Se este leste-oeste cai fora do mapa. Num mundo que dá a volta nada cai. */
export const off: (x: number) => boolean = ROUND ? () => false : (x) => x < 0 || x >= W;
/** A coluna de casas, ou da grelha dos vizinhos, a que corresponde uma que pode estar fora. */
export const column: (x: number) => number = ROUND ? (x) => { const r = x % TW; return r < 0 ? r + TW : r; } : (x) => x;
export const gridColumn: (x: number) => number = ROUND ? (x) => { const r = x % GW; return r < 0 ? r + GW : r; } : (x) => x;
/** As casas de cada lado, ou −1 se o mapa acabar ali. */
export const westOf: (i: number) => number = ROUND ? (i) => i % TW ? i - 1 : i + TW - 1 : (i) => i % TW ? i - 1 : -1;
export const eastOf: (i: number) => number = ROUND ? (i) => i % TW < TW - 1 ? i + 1 : i - TW + 1 : (i) => i % TW < TW - 1 ? i + 1 : -1;
/** Onde começa e acaba uma procura de casas, ou da grelha, à volta de um sítio: num mundo que dá a volta pode passar da borda, e depois usa-se `column`. */
export const fromColumn = (x: number): number => ROUND ? x : Math.max(0, x);
export const toColumn = (x: number, last: number): number => ROUND ? x : Math.min(last, x);
/** Meio da casa, em passos. */
export const middle = (i: number): number => (i % TW + 0.5) * TILE;
