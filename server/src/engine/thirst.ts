import { DAY, H, TH, TILE, TW } from './config.ts';
import { drought } from './rain.ts';
import { drain, nearestFresh, SPRING, type Waters } from './rivers.ts';
import { column, fromColumn, toColumn } from './round.ts';

/**
 * A sede. Cada bicho leva água consigo, e só a volta a encher num rio, num lago ou na margem deles: o mar não se bebe, mas quem está feito para ele gasta ali menos água, e quem nada na perfeição não gasta nenhuma. Gasta mais quem corre
 * e quem anda ao calor. Sem água perde-se saúde. Os rios são baixos: passa-se a pé, devagar, e quem nada bem mexe-se e morde ali como no mar.
 */
/** Água que se gasta por instante, da reserva de um corpo sem o gene: parado e à sombra dá para dois dias. */
export const LOSS = 1 / (2 * DAY);
/** O que se soma a esse gasto no verão, na ponta quente de uma ilha com clima, e a correr com toda a força, em vezes o normal. */
export const SUMMER = 0.5, HOT = 0.5, RUN = 1;
/** Parte de uma reserva normal que se bebe por instante: vazia, enche em cinco segundos. */
export const DRINK = 1 / 150;
/**
 * Quanto a água do mar enche uma reserva, a quem lá está: nada até metade do gene de nadar, e toda a quem nada na perfeição. É só nas ilhas em
 * que o sal se deita fora. Sem isto uma família que nunca saísse do mar morria de sede: gastava pouco, mas não enchia, e cada cria nascia com
 * a falta que a mãe já tinha.
 */
export const brackish = (swim: number): number => Math.max(0, 2 * swim - 1);
/** Saúde que se perde por instante sem água nenhuma. */
export const PARCH = 1 / 600;
/** O gene `cantil`, no máximo: quantas reservas leva a mais, e o que soma ao gasto do corpo parado. */
export const STORE = 2, STORE_KEEP = 0.25;
/** Num rio, o menos que se anda e que se morde, em vezes o que se faria no seu meio. No mar quem não nada fica-se por 0,25 e 0,15. */
export const FORD = 0.6;

/** Quanta água corre em cada estação, da primavera ao inverno, em vezes a média, e o que muda com o tempo que faz. */
const SEASONAL = [1.25, 0.6, 0.9, 1.25] as const, SPELL: Record<string, number> = { seca: 0.5, 'abundância': 1.3 };
export const flowing = (season: number, weather: string): number => SEASONAL[season]! * (SPELL[weather] ?? 1);
/** O mais que um rio leva numa estação sem nada de especial: abaixo disto nunca é rio. */
export const FULLEST = Math.max(...SEASONAL);
/** Notícia: uma seca que deixa sem água pelo menos esta parte dos rios de sempre. */
export const PARCHED = 0.5;

/** Por onde corre a água, com o mar nesta altura. Os rios são mais fracos onde chove menos. */
export const basin = (elevation: Float32Array, sea: number, rain: number, equator?: number): Waters => drain(elevation, sea, rain ? equator ? (i) => 1 + rain * (1 - 2 * drought(((i / TW | 0) + 0.5) * TILE, equator)) : (i) => 1 + rain * (1 - 2 * ((i / TW | 0) + 0.5) * TILE / H) : undefined);
/** O que há nesta estação: `fresh` 1 rio e 2 lago, `bank` 1 onde se bebe, `near` a água doce mais próxima de cada casa, a direito. Os lagos nunca secam. */
export interface Fresh { fresh: Uint8Array; bank: Uint8Array; near: Int32Array; /** lagos fora do que já era mar baixo: também têm algas */ ponds: number[] }
export function freshNow(b: Waters, elevation: Float32Array, sea: number, k: number): Fresh {
  return edged(b.fresh.map((f, i) => f === 2 ? 2 : b.down[i]! >= 0 && b.flow[i]! * k >= SPRING ? 1 : 0), elevation, sea);
}
/** O mesmo, quando já se sabe que casas têm água doce: as margens, e onde fica a mais próxima. */
export function edged(fresh: Uint8Array, elevation: Float32Array, sea: number): Fresh {
  const bank = new Uint8Array(fresh.length), ponds: number[] = [];
  for (let i = 0; i < fresh.length; i++) {
    if (!fresh[i]) continue; if (fresh[i] === 2 && elevation[i]! > sea + 0.01) ponds.push(i);
    const x = i % TW, y = i / TW | 0; for (let v = Math.max(0, y - 1); v <= Math.min(TH - 1, y + 1); v++) for (let u = fromColumn(x - 1); u <= toColumn(x + 1, TW - 1); u++) bank[v * TW + column(u)] = 1;
  }
  // Vê-se por cima do mar, por isso aqui ele não corta o caminho.
  return { fresh, bank, near: nearestFresh(fresh, elevation, -1), ponds };
}
/** Os rios desta estação que ficaram secos, entre os que costumam ter água. */
export function driedUp(b: Waters, now: Fresh): { dry: number; of: number } { let dry = 0, of = 0; b.fresh.forEach((f, i) => { if (f === 1) { of++; if (!now.fresh[i]) dry++; } }); return { dry, of }; }
