import { SEASON, YEAR } from './config.ts';
import type { Rng } from './rng.ts';
import type { Tree } from './world.ts';

/**
 * A fruta em festa. Há carvalhos e faias que passam anos quase sem dar nada, e num só outono dão tudo, todos ao mesmo tempo. Ninguém os combina: reparam no
 * mesmo tempo que faz.
 *
 * As árvores ganham um gene, `festa`, que começa a zero em todas: que parte da fruta que iam dar guardam para depois. Na estação a seguir a uma seca ou a um
 * frio a sério largam o que têm guardado. Como o tempo é o mesmo para todas, as que guardam ficam a par sem saberem umas das outras. Uma árvore não sabe que é festa.
 *
 * Guardar custa: perde-se uma parte, há um limite, e quem morre antes perde tudo. Nada diz que valha a pena. Quem come fruta também a semeia, e nesse caso esconder-lha
 * pode ser um mau negócio. Mas o que ninguém consegue comer apodrece no chão, e às vezes pega.
 */
/** O mais que uma árvore guarda, em frutos, e a parte do que guarda que se perde. */
export const HOLD = 90, LOSS = 0.1;
/** Em que parte da estação sai quase tudo: com 5, ao fim de um quinto dela já só resta um terço. */
export const HASTE = 5;
/** No controlo das experiências cada árvore festeja com um atraso só dela, até tantas estações. */
export const LATE = 11;
/** É notícia uma festa em que saiu pelo menos tanta fruta guardada por árvore, e não mais do que uma vez em tantos anos. */
export const PLENTY = 8, QUIET = 6;

export interface SavedFeast { signs: number[]; given: number; year: [borne: number, kept: number, given: number, left: number]; last: SavedFeast['year'] | null; told: number }
export class Feast {
  /** Só para experiências: cada árvore festeja noutra altura. Guarda-se e larga-se o mesmo, mas não ao mesmo tempo. */
  astray: boolean;
  /** As últimas estações de festa, pelo número delas. */
  signs: number[] = [];
  /** Fruta guardada que saiu nesta festa. */
  given = 0;
  /** Num ano: a que nasceu, a que se guardou, a que saiu do guardado, e a que ninguém comeu. */
  year: SavedFeast['year'] = [0, 0, 0, 0]; last: SavedFeast['year'] | null = null; told = -QUIET * YEAR;
  constructor(astray = false) { this.astray = astray; }
  save(): SavedFeast { return { signs: [...this.signs], given: this.given, year: [...this.year], last: this.last && [...this.last], told: this.told }; }
  static load(s: SavedFeast): Feast { const f = new Feast(); f.signs = [...s.signs]; f.given = s.given; f.year = [...s.year]; f.last = s.last && [...s.last]; f.told = s.told; return f; }

  /** Começa a estação `n`. `harsh` diz se a que acabou foi de seca ou de rigor. */
  turn(n: number, harsh: boolean): void { this.signs = this.signs.filter((s) => n - s <= LATE); if (harsh) this.signs.push(n); this.given = 0; }
  /** Se esta árvore está a largar o que guardou. */
  on(t: Tree, tick: number): boolean { return this.signs.length > 0 && this.signs.includes(Math.floor(tick / SEASON) - (this.astray ? 1 + delay(t) % LATE : 0)); }
  /** Ia nascer um fruto. Se ele fica guardado, devolve true. */
  keeps(t: Tree, gene: number, tick: number, rng: Rng): boolean {
    if (!gene || (t.saved ?? 0) >= HOLD || this.on(t, tick) || !rng.chance(gene)) return false;
    t.saved = (t.saved ?? 0) + 1 - LOSS; this.year[1]++; return true;
  }
  /** Se neste instante sai um dos guardados. */
  opens(t: Tree, tick: number, rng: Rng): boolean {
    const left = t.saved ?? 0; if (left < 1 || !this.on(t, tick) || !rng.chance(left * HASTE / SEASON)) return false;
    t.saved = left - 1; this.year[2]++; this.given++; return true;
  }
}
/** O atraso de uma árvore, tirado do sítio onde está. */
const delay = (t: Tree): number => { let h = Math.imul(Math.round(t.x * 64), 0x85ebca6b) ^ Math.imul(Math.round(t.y * 64), 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return (h ^ h >>> 13) >>> 0; };
