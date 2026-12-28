/**
 * Quanto se vive. O mundo só sabe quem está vivo: quem morre deixa um corpo e mais nada. Aqui conta-se com que idade morreu cada um, e se foi de fome. Não mexe em nada, e guarda-se
 * uma conta por estação ao lado da história da ilha, para um reinício não a perder.
 *
 * As medidas são sempre do último ano completo. Uma estação sozinha diria mais sobre o inverno do que sobre a vida.
 */
import { DAY, SEASON } from './engine/config.ts';
import type { Cause } from './engine/world.ts';
/** Abaixo disto não se diz nada: com poucas mortes, uma ou duas mudam a conta toda. */
export const ENOUGH = 200;
/** Uma hora deles. */
export const HOUR = DAY / 24;
/** Quantos morreram com cada idade, em horas, e quantos ao todo morreram de fome. */
export interface Toll { ages: Record<string, number>; hunger: number }
export const noToll = (): Toll => ({ ages: {}, hunger: 0 });
export function count(t: Toll, age: number, cause: Cause): void { const h = Math.floor(age / HOUR); t.ages[h] = (t.ages[h] ?? 0) + 1; if (cause === 'fome') t.hunger++; }
export interface Span { /** a idade, em horas, antes da qual morre metade */ vida: number | null; /** em cada 100 que morrem, os que chegaram a viver uma estação, e os que morreram de fome */ estacao: number | null; fome: number | null }
/** A medida de um ano, a partir das quatro estações dele. */
export function spanOf(year: readonly Toll[]): Span {
  const all = new Map<number, number>(); let n = 0, long = 0, hunger = 0; for (const t of year) { hunger += t.hunger; for (const [h, k] of Object.entries(t.ages)) { all.set(+h, (all.get(+h) ?? 0) + k); n += k; if (+h * HOUR >= SEASON) long += k; } }
  if (year.length < 4 || n < ENOUGH) return { vida: null, estacao: null, fome: null };
  let seen = 0, mid = 0; for (const [h, k] of [...all].sort((a, b) => a[0] - b[0])) { seen += k; if (seen * 2 >= n) { mid = h; break; } } return { vida: mid, estacao: Math.round(long / n * 100), fome: Math.round(hunger / n * 100) };
}
