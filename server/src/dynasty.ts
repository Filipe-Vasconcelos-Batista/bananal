import type { Entry } from './chronicle.ts';
import { YEAR } from './engine/config.ts';
import type { World } from './engine/world.ts';
import { motherOf } from './museum.ts';
import type { Store } from './store.ts';

/**
 * Uma família que fica com o mundo. No Pélago, uma espécie nascida no ano 228 era dez em cada cem bichos no ano 232 e oitenta e oito no 247, e a crónica só o disse no fim, quando já não havia mais
 * ninguém («O antepassado de todos»). Aqui olha-se uma vez por ano para a árvore das espécies, e diz-se quando metade dos vivos já descende de uma só que há pouco era uma entre muitas.
 *
 * Não muda nada no mundo. Só lê o que já está escrito.
 */
/** Que parte dos vivos, em quantas espécies pelo menos, há quantos anos no máximo, e entre quantas nasceu, para ser notícia. */
export const HALF = 0.5, KINDS = 3, RECENT = 60 * YEAR, AMONG = 8;
export interface Row { id: number; name: string; born: number; died: number | null }
export interface Dynasty { id: number; name: string; born: number; /** de 0 a 1 */ share: number; kinds: number; /** quantas espécies havia quando nasceu */ among: number }
/** A espécie mais nova de que descende pelo menos metade dos vivos. Só contam as que nasceram depois de `since`, para não se contar a mesma história todos os anos. */
export function dynasty(rows: Row[], up: (id: number) => number, living: Map<number, number>, now: number, since = 0): Dynasty | null {
  const named = new Map(rows.map((r) => [r.id, r])), heirs = new Map<number, [count: number, kinds: number]>(); let all = 0;
  for (const [id, n] of living) { all += n; const kind = +named.has(id); for (let k = id, last = Infinity; k && k < last; last = k, k = up(k)) { const h = heirs.get(k) ?? [0, 0]; h[0] += n; h[1] += kind; heirs.set(k, h); } }
  let best: Row | null = null; for (const r of rows) { const h = heirs.get(r.id); if (h && h[0] >= HALF * all && h[1] >= KINDS && r.born > since && r.born > now - RECENT && (!best || r.born > best.born)) best = r; }
  if (!best) return null; const b = best.born, among = rows.filter((r) => r.born < b && (r.died === null || r.died > b)).length, [n, kinds] = heirs.get(best.id)!;
  return among < AMONG ? null : { id: best.id, name: best.name, born: b, share: n / all, kinds, among };
}
export function hail(d: Dynasty, tick: number): Entry {
  const years = Math.round((tick - d.born) / YEAR), per = Math.round(d.share * 100);
  return { tick, type: 'dinastia', title: per >= 90 ? 'Uma família ficou com o mundo' : 'Uma família está a ficar com o mundo', text: `Há ${years === 1 ? 'um ano' : `${years} anos`} nasceu uma espécie, ${d.name}, ao lado de outras ${d.among}. Hoje ${d.share === 1 ? 'descendem dela todos os bichos do mundo' : `${per} em cada cem bichos descendem dela`}, repartidos por ${d.kinds} espécies. Pode ser do que têm no corpo, e pode ser de terem estado no sítio certo.`, weight: 3, ref: d.id };
}
/** Vê se há uma, a contar da última que se contou. */
export function reign(store: Store, w: World): Entry | null {
  const rows = store.lineages(), known = new Map(rows.map((r) => [r.id, r])), living = new Map<number, number>(); for (const c of w.creatures) living.set(c.species, (living.get(c.species) ?? 0) + 1);
  const d = dynasty(rows, motherOf(known, w), living, w.tick, store.typed('dinastia').at(-1)?.tick); return d && hail(d, w.tick);
}
