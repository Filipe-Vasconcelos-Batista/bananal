import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { gunzipSync } from 'node:zlib';
import { YEAR } from './engine/config.ts';
import { Store } from './store.ts';

/**
 * Voltar atrás. De dez em dez anos cada mundo guarda uma cópia inteira de si. Isto tira uma cópia para uma base nova, que se abre como outra ilha qualquer
 * e segue dali em diante. O mundo de onde veio não muda.
 *
 *   node src/album.ts <base>                  diz de que anos há cópias
 *   node src/album.ts <base> <ano> <nova>     faz a base nova com a cópia desse ano, ou com a última antes dele
 */
export function pull(from: string, year: number, to: string): number {
  if (existsSync(to)) throw new Error(`${to} já existe`);
  const db = new DatabaseSync(from, { readOnly: true });
  const row = db.prepare('SELECT tick, body FROM album WHERE tick < ? ORDER BY tick DESC LIMIT 1').get(year * YEAR) as { tick: number; body: Uint8Array } | undefined; db.close();
  if (!row) throw new Error(`não há nenhuma cópia do ano ${year} nem de antes`);
  const next = new Store(to); next.save(JSON.parse(gunzipSync(row.body).toString())); next.close(); return row.tick;
}
export const yearOf = (tick: number): number => Math.floor(tick / YEAR) + 1;

if (import.meta.main) {
  const [from, year, to] = process.argv.slice(2);
  if (!from) { console.log('node src/album.ts <base> [<ano> <base nova>]'); process.exit(1); }
  if (year && to) console.log(`Cópia do ano ${yearOf(pull(from, Number(year), to))} em ${to}`);
  else { const db = new DatabaseSync(from, { readOnly: true }); console.log((db.prepare('SELECT tick FROM album ORDER BY tick').all() as { tick: number }[]).map((r) => yearOf(r.tick)).join(' ') || 'ainda não há cópias'); db.close(); }
}
