import { gutOf } from './giants.ts';
import { SEA, TILE, TW } from './config.ts';
import { SAND } from './grass.ts';

/**
 * O mato. É uma quantidade por casa do mapa, de 0 a 1, como a erva, mas é lenha e não folha: demora anos a fechar e quase não alimenta. Só o há em
 * terra. Começa em meia dúzia de pés soltos e espalha-se para as casas do lado.
 *
 * Tapa a vista, a todos por igual: a quem procura comida, a quem caça e a quem foge. Ver é a parte mais cara do motor, por isso não se traçam raios.
 * Conta só o mato da casa de quem olha e o da casa do que é olhado, e manda o mais fechado dos dois. Quem está num carreiro aberto vê outro carreiro
 * aberto do outro lado de uma mata: é o preço de ser barato. Os cheiros e os ruídos passam.
 *
 * Ninguém o limpa de propósito, nem ganha nada por o limpar, e ninguém o sente. Tiram-lhe rebentos os dentes de quem anda de cabeça baixa, partem-no os
 * corpos grandes ao passar, e mirra debaixo das copas. Sem nada disso não volta a abrir: não há limpeza por tempo.
 */
/** De quantos em quantos instantes cresce. É a ilha toda de uma vez: assim as contas do sítio fazem-se uma só vez. */
export const ROUND = 240;
/** Quanto cresce por volta em terra encharcada e no meio-termo do ano, e a parte disso que mirra o que já não cabe no sítio. */
export const GROW = 0.09, WITHER = 0.02;
/** O que pesam as casas do lado no que rebenta aqui, e as raízes que há sempre. */
export const SPREAD = 0.1, ROOTS = 0.002;
/** O que uma copa inteira tira ao mais que cada casa pode ter. */
export const UMBRA = 0.9;
/** Quanto do alcance se perde em mato fechado, e a distância até onde se vê sempre. */
export const DIM = 0.75, ARM = 30;
/** O raio até ao qual se passa por baixo sem partir nada, e o que falta daí ao maior dos corpos. */
export const UNDER = 7, OVER = 7;
/** A parte do mato que o maior dos corpos parte ao atravessar uma casa, e o que perde de andamento em mato fechado. */
export const BREAK = 0.6, DRAG = 0.3;
/** Rebentos que um corpo do meio arranca por instante, com quanto mato já só tira metade, e a energia de uma casa inteira para ele. */
export const NIP = 0.001, SPARSE = 0.3, POOR = 6;
/** A energia que o mato tem: a que tiraria o maior dos corpos. */
export const WOODY = POOR * 14 / 9;

/** Pedaços de terra que se vigiam, em casas de lado, e as casas com mato possível sem as quais não contam. */
export const PLOT = 8, FEW = PLOT * PLOT / 2;
/** Um pedaço está fechado ou aberto a partir daqui, e só é notícia se o esteve em tantos fins de ano. Entre duas notícias iguais passam pelo menos estes anos. */
export const CLOSED = 0.5, OPEN = 0.2, STEADY = 4, QUIET = 5;

/** Mato que tiraram os dentes, os corpos a passar e a sombra, em casas cheias. */
export type Cleared = [teeth: number, weight: number, shade: number];
export interface Brush { wood: Float32Array; year: Cleared; last: Cleared | null; /** por pedaço, em quantos fins de ano foi visto fechado desde a última vez que esteve aberto, ou o contrário, abaixo de zero */ seen: number[]; /** o ano da última notícia de cada lado: abriu, fechou */ told: [number, number] }
export type SavedBrush = Omit<Brush, 'wood'> & { wood: string };

/** O mais que cada casa pode ter, antes da sombra: nada na água, na areia, nos rios ou em rocha nova. */
export function room(elevation: Float32Array, fertility: Float32Array, sea: number, fresh: Uint8Array | undefined): Float32Array {
  const cap = new Float32Array(elevation.length); for (let i = 0; i < cap.length; i++) if (elevation[i]! > sea + SAND - SEA && !fresh?.[i] && fertility[i]) cap[i] = Math.min(1, 0.3 + fertility[i]!); return cap;
}
/** Quão molhado está o mato, de 0 a 1: conta a chuva do sítio, a água que há perto e se é tempo de seca. */
export const moist = (rainy: number, damp: number, dry: boolean): number => (rainy + damp) / 2 * (dry ? 0.35 : 1);
/** Uma casa com `v`, que pode ter `cap`, com `beside` em média nas do lado, uma volta depois. */
export const thicken = (v: number, beside: number, cap: number, pace: number): number =>
  v > cap ? Math.max(cap, v - WITHER * v) : Math.min(cap, v + pace * (v + SPREAD * beside + ROOTS) * (1 - v / cap));
/** Até onde se vê com este mato pelo meio, quando em campo aberto se via até `far`. */
export const through = (far: number, wood: number): number => Math.max(Math.min(far, ARM), far * (1 - DIM * wood));
/** Quanto um corpo deste raio faz de peso no mato: 0 passa por baixo, 1 é o maior de todos. */
export const heft = (r: number): number => Math.max(0, (r - UNDER) / OVER) ** 1.5;
/** O mato que um corpo parte ao andar isto, e o andamento que lhe fica. */
export const crushed = (r: number, wood: number, walked: number): number => wood * Math.min(1, BREAK * heft(r) * walked / TILE);
export const wade = (r: number, wood: number): number => 1 - DRAG * wood * Math.min(1, heft(r));
/** Os rebentos que um corpo arranca num instante. `slow` é a parte do tempo de cabeça baixa. */
export const nip = (r: number, wood: number, slow: number): number => Math.min(wood, NIP * (r / 9) ** 2 * slow * wood / (wood + SPARSE));
export const chew = (r: number, diet: number): number => POOR * gutOf(r) / 9 * (1 - diet);
/** O pedaço de terra de uma casa. */
export const plotAt = (i: number): number => Math.floor(Math.floor(i / TW) / PLOT) * Math.ceil(TW / PLOT) + Math.floor(i % TW / PLOT);
/** Quanto mato há em cada pedaço de terra, em média, de 0 a 1, ou −1 onde quase não o pode haver. */
export function plots(wood: Float32Array, cap: Float32Array): number[] {
  const n = plotAt(wood.length - 1) + 1, sum = new Array<number>(n).fill(0), all = new Array<number>(n).fill(0); for (let i = 0; i < wood.length; i++) if (cap[i]) { const p = plotAt(i); sum[p]! += wood[i]!; all[p]!++; }
  return sum.map((s, p) => all[p]! >= FEW ? s / all[p]! : -1);
}
/** O que um fim de ano junta ao que já se sabia de um pedaço, e se mudou de lado depois de lá ter estado muito tempo. */
export function watch(seen: number, now: number): { seen: number; turned: 'abriu' | 'fechou' | null } {
  if (now >= CLOSED) return seen > 0 ? { seen: seen + 1, turned: null } : { seen: 1, turned: -seen >= STEADY ? 'fechou' : null };
  if (now >= 0 && now <= OPEN) return seen < 0 ? { seen: seen - 1, turned: null } : { seen: -1, turned: seen >= STEADY ? 'abriu' : null };
  return { seen: now < 0 ? 0 : seen, turned: null };
}
