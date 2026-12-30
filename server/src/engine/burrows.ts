import { mouthOf } from './giants.ts';
import { AREA, DAY, SEA, TILE, TW } from './config.ts';
import { beside as nextTo } from './round.ts';
import { SAND } from './grass.ts';

/**
 * Debaixo da terra. Há raízes, uma quantidade por casa do mapa, como a erva, mas só para quem as sabe desenterrar. E há tocas, a primeira coisa
 * que um bicho faz, que fica depois dele e que os outros podem usar.
 *
 * O gene `escavar` começa a 0 em todos: são garras em forma de pá, que se pagam a correr. Ninguém decide escavar: escava quem as tem e está
 * parado de boca fechada. O que se desenterra e o que se cava crescem com o gene em linha reta, sem degraus nem vales. Onde se cavou muito fica
 * uma toca. Não é de ninguém: entra quem cabe, se houver lugar, e ficar parado em cima dela é entrar.
 *
 * Onde há a regra `largas`, uma toca tem a largura de quem a cavou. Um corpo maior leva mais tempo, porque tira mais terra, e pode alargar uma que já lá esteja. Uma toca larga abriga mais
 * gente e protege menos: por onde entra um texugo entra quem come texugos. E quem caça e escava pode ir buscar quem está lá dentro.
 */
/** Parte de uma casa cheia que se desenterra por instante, parado, com o gene no máximo, e a energia que tem uma casa inteira. */
export const UNEARTH = 0.04, STARCH = 15;
/** Raízes com que já só se desenterra metade. */
export const SCARCE = 0.2;
/** Quanto crescem por volta, tanto no inverno como no verão. As voltas são as da erva. */
export const SPROUTS = 0.012;
/** O que cabe na areia, onde quase nada pega. */
export const POOR = 0.15;
/** Fruta que dão as árvores onde há raízes, em vezes a que dariam: a comida não vem a mais. */
export const FRUIT = 0.85;
/** Parte da velocidade em terra que se perde com as garras no máximo. */
export const SLOWER = 0.3;

/** O que é preciso cavar numa casa para lá ficar uma toca, em instantes de quem tem o gene no máximo, e a parte que fica de um dia para o outro. */
export const WORK = 40, SETTLES = 0.7;
/** O raio de quem ainda cabe, que é um corpo com o gene do tamanho a 0,4, e quantos cabem. */
export const FITS = 8, ROOM = 4;
/** Quantas tocas pode haver, a distância entre elas, e quanto tempo dura uma onde ninguém entra. */
export const MOST = 60 * AREA, APART = 60, CAVES_IN = 2 * DAY;
/** A distância ao meio de uma toca a que se está nela, a força com que ainda se está parado, para entrar, e a parte da velocidade que resta a quem trepa para sair: um bicho médio leva uns oitenta instantes. */
export const MOUTH = 22, STILL = 0.1, CLIMB = 0.15;
/** O que se vê lá de dentro. */
export const PEEK = 40;
/** A parte de um dia que é preciso passar numa toca para contar como lá ter dormido. */
export const NAP = DAY / 10;
/** Notícia: uma toca com tantos anos, sempre usada. A seguinte só é notícia com o dobro. */
export const OLD = 3;

export interface Hole { id: number; /** casa do mapa */ at: number; x: number; y: number; born: number; /** o último instante em que lá esteve alguém */ used: number; /** quantos lá estão */ n: number; /** onde cada um cava à sua medida: o raio de quem ainda cabe, se for mais do que o costume */ fit?: number }
/** O raio de quem ainda cabe nesta toca. */
export const fitOf = (h: Hole): number => h.fit ?? FITS;
/** O que é preciso cavar para uma toca de raio `from` ficar com o raio `to`: é a terra que falta tirar. */
export const widening = (from: number, to: number): number => WORK * Math.max(0, to * to - from * from) / (FITS * FITS);
/** Notícia: a primeira toca em que cabe alguém deste raio. */
export const GRAND = 11;
/** Uma parte e o todo. */
export type Part = [part: number, all: number];
export const partOf = (p: Part | null): number | null => p && p[1] > 0 ? p[0] / p[1] : null;
export interface Burrows {
  roots: Float32Array; /** o que já se cavou em cada casa que ainda não tem toca */ work: Map<number, number>; holes: Hole[]; next: number; /** anos que uma toca precisa de ter para ser notícia */ news: number;
  /** quem dormiu numa toca, bicho a bicho e dia a dia, e a energia que veio das raízes, neste ano e no último completo */ slept: Part; dug: Part; last: { slept: Part; dug: Part } | null;
  /** se cada um cava à sua medida, e se a primeira toca grande já foi notícia */ wide?: { told: boolean };
}
/** O mais que cada casa pode ter: nada na água, nos rios nem na rocha nova, pouco na areia. */
export const rootCaps = (elevation: Float32Array, fertility: Float32Array, sea: number, fresh: Uint8Array | undefined): Float32Array =>
  Float32Array.from(elevation, (e, i) => e <= sea || fresh?.[i] || !fertility[i] ? 0 : e <= sea + SAND - SEA ? POOR : Math.min(1, 0.3 + fertility[i]!));
/** Quem está a escavar passa nisto a parte do tempo em que está mesmo parado: a meia força já não escava nada. */
export const digs = (gene: number, force: number): number => gene * Math.max(0, 1 - 2 * force);
/** O que se desenterra num instante numa casa com `v`, com este esforço. Um corpo maior desenterra mais, na medida do que gasta. */
export const unearth = (r: number, v: number, effort: number): number => Math.min(v, UNEARTH * mouthOf(r) / 9 * effort * v / (v + SCARCE));
/** De dentro de uma toca chega-se também às oito casas à volta, pelas galerias: aqui, qual delas tem mais raízes. */
export function gallery(roots: Float32Array, at: number): number {
  let best = at; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = nextTo(at, dx, dy); if (roots[i]! > roots[best]!) best = i; } return best;
}
export const middle = (at: number): { x: number; y: number } => ({ x: (at % TW + 0.5) * TILE, y: (Math.floor(at / TW) + 0.5) * TILE });
export const copyBurrows = (b: Burrows): Omit<Burrows, 'roots' | 'work'> => ({ holes: b.holes.map((h) => ({ ...h })), next: b.next, news: b.news, slept: [...b.slept], dug: [...b.dug], last: b.last && { slept: [...b.last.slept], dug: [...b.last.dug] }, ...(b.wide && { wide: { ...b.wide } }) });
