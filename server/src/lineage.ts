/** De quantos bichos do princípio descendem as espécies vivas de um mundo já guardado, pela linha das mães. Não simula nada: node src/lineage.ts <base.db> */
import { DatabaseSync } from 'node:sqlite';
import { YEAR } from './engine/config.ts';

interface Row { id: number; parent: number; name: string; born: number; died: number | null }
const db = new DatabaseSync(process.argv[2]!, { readOnly: true }), all = db.prepare('SELECT id, parent, name, born, died FROM species WHERE recognised > 0').all() as unknown as Row[];
const byId = new Map(all.map((s) => [s.id, s])), living = all.filter((s) => !s.died), year = (t: number) => Math.floor(t / YEAR) + 1;
/** A espécie e todos os seus antepassados com nome, do mais novo ao mais velho. */
const line = (s: Row): Row[] => { const l = [s]; for (let p = byId.get(s.parent); p; p = byId.get(p.parent)) l.push(p); return l; };
const families = new Map<number, Row[][]>(); for (const s of living) { const l = line(s), r = l.at(-1)!.id; families.set(r, [...(families.get(r) ?? []), l]); }
console.log(`${living.length} espécies vivas, ${families.size} famílias, ${(living.reduce((n, s) => n + line(s).length, 0) / living.length).toFixed(0)} espécies na linha de cada uma, em média`);
for (const f of [...families.values()].sort((a, b) => b.length - a.length)) {
  const last = f[0]!.find((s) => f.every((l) => l.includes(s)))!, root = f[0]!.at(-1)!;
  console.log(`  ${f.length} de ${root.name}, do ano ${year(root.born)}; o antepassado comum mais novo é ${last.name}, do ano ${year(last.born)}`);
}
