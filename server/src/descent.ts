/** A árvore da vida: como todas as espécies vivas se juntam em antepassados comuns, e quantas ficaram pelo caminho. Só observa. */
import { YEAR } from './engine/config.ts';
import { G, NG } from './engine/genome.ts';
import type { World } from './engine/world.ts';
import { placeOf } from './census.ts';
import { bodies, wayOf, type Named } from './inventions.ts';
import { motherOf } from './museum.ts';
import type { Store } from './store.ts';

/**
 * Um ramo, em lista e não em objeto, porque vão centenas de uma vez. `heirs` diz quantas espécies vivas saem dele, contando com ele próprio: zero é
 * um ramo que acabou. `medium` é o meio em que vive, ou em que vivia o primeiro (0 no ar, 1 em terra, 2 à tona, 3 no mar fundo). `changed` são os genes
 * em que o primeiro bicho mais diferia do primeiro da espécie-mãe, do maior para o menor: o número do gene mais um, com sinal menos se diminuiu.
 */
export type Twig = [id: number, mother: number, name: string, born: number, died: number | null, peak: number, heirs: number, medium: number, changed: number[]];
/** Um tronco com alguém vivo: `root` é a primeira espécie dele e `last` a antepassada mais nova de que descendem todas as vivas que dele vêm. */
export interface Family { root: number; last: number; living: number }
export interface Told { id: number; name: string; born: number; died: number | null; peak: number }
export interface Descent {
  now: number; /** onde começa o que se mostra */ from: number; /** espécies com nome desde sempre, as vivas, e as que acabaram sem deixar nenhuma viva */ total: number; living: number; lost: number;
  families: { root: Told; last: Told; living: number }[]; twigs: Twig[];
  /** ramos extintos que não couberam, e o máximo de bichos a que algum deles chegou */ hidden: number; under: number;
}

export type Kin = Pick<Named, 'id' | 'parent' | 'born' | 'died' | 'peak'>;
/** Quantas espécies vivas saem de cada uma, e os troncos que chegam a hoje, do que tem mais espécies para o que tem menos. As filhas têm sempre um número maior do que a mãe. */
export function trunks(rows: readonly Kin[]): { heirs: Map<number, number>; families: Family[] } {
  const by = new Map(rows.map((r) => [r.id, r])), heirs = new Map<number, number>(), order = [...rows].sort((a, b) => b.id - a.id), up = (r: Kin) => r.parent < r.id && by.has(r.parent) ? r.parent : 0;
  for (const r of order) { const n = (heirs.get(r.id) ?? 0) + (r.died === null ? 1 : 0); if (!n) continue; heirs.set(r.id, n); const p = up(r); if (p) heirs.set(p, (heirs.get(p) ?? 0) + n); }
  const families = new Map<number, Family>(), root = new Map<number, number>();
  for (const r of order.reverse()) {
    const n = heirs.get(r.id); if (!n) continue; const p = up(r), top = p ? root.get(p)! : r.id; root.set(r.id, top);
    // Enquanto uma só filha leva consigo todas as vivas do tronco, a antepassada comum está mais acima.
    if (!p) families.set(top, { root: top, last: r.id, living: n }); else if (n === families.get(top)!.living) families.get(top)!.last = r.id;
  }
  return { heirs, families: [...families.values()].sort((a, b) => b.living - a.living || a.root - b.root) };
}

/**
 * O que se desenha: todas as vivas e todas as antepassadas delas, e depois as extintas que chegaram a ser mais, cada uma com as suas antepassadas, até
 * não caberem mais. Ordena-se pelo máximo de bichos, e não pela duração, para se poder dizer ao certo o que falta: nenhuma das que faltam passou de `under`.
 */
export function prune(rows: readonly Kin[], heirs: ReadonlyMap<number, number>, most: number): { kept: Set<number>; hidden: number; under: number } {
  const by = new Map(rows.map((r) => [r.id, r])), kept = new Set(rows.filter((r) => heirs.has(r.id)).map((r) => r.id)), limit = Math.max(most, kept.size + Math.floor(most / 3));
  for (const r of [...rows].sort((a, b) => b.peak - a.peak || a.id - b.id)) {
    const line: number[] = []; for (let s: Kin | undefined = r; s && !kept.has(s.id); s = s.parent < s.id ? by.get(s.parent) : undefined) line.push(s.id);
    if (kept.size + line.length > limit) break; for (const id of line) kept.add(id);
  }
  const out = rows.filter((r) => !kept.has(r.id)); return { kept, hidden: out.length, under: out.reduce((m, r) => Math.max(m, r.peak), 0) };
}

/** Menos do que isto, numa escala de 0 a 1, não se nota num bicho. É o mesmo corte do painel das espécies. */
const SEEN = 0.08;
const QUIET = new Set<number>([G.hue, G.pattern, G.fancy]);
export function changes(mother: ArrayLike<number>, child: ArrayLike<number>, most = 5): number[] {
  return Array.from({ length: NG }, (_, k) => ({ k, d: child[k]! - mother[k]! })).filter(({ k, d }) => !QUIET.has(k) && Math.abs(d) >= SEEN).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, most).map(({ k, d }) => d > 0 ? k + 1 : -k - 1);
}

const ready = new WeakMap<Store, Map<string, { at: number; v: Descent }>>();
/** Durante quantos milissegundos serve a mesma resposta. */
const FRESH = 5_000;
/** `span` são os últimos anos que se querem ver, ou zero para todos. */
export function descent(store: Store, w: World, span = 0, most = 1200, fresh = FRESH): Descent {
  let kept = ready.get(store); if (!kept) ready.set(store, kept = new Map());
  const key = `${span} ${most}`, old = kept.get(key); if (old && Date.now() - old.at < fresh) return old.v;
  const v = grow(store, w, span, most); if (kept.size > 20) kept.clear(); kept.set(key, { at: Date.now(), v }); return v;
}
function grow(store: Store, w: World, span: number, most: number): Descent {
  const named = store.lineages(), known = new Map(named.map((r) => [r.id, r])), up = motherOf(known, w), genes = bodies(store);
  // A mãe de uma espécie viva pode ainda não ter nome: sobe-se até à primeira que o tem.
  const mother = (id: number) => { let p = up(id), k = id; while (p && p < k && !known.has(p)) { k = p; p = up(p); } return known.has(p) && p < id ? p : 0; };
  const rows = named.map((r) => ({ ...r, parent: mother(r.id), peak: Math.max(r.peak, w.species.get(r.id)?.peak ?? 0) })), by = new Map(rows.map((r) => [r.id, r]));
  const { heirs, families } = trunks(rows), from = span ? Math.max(0, w.tick - span * YEAR) : 0;
  // Uma antepassada pode ter acabado antes de a filha dela dar nas vistas: conta até ao nascimento da última filha.
  const reach = new Map(rows.map((r) => [r.id, r.died ?? w.tick])); for (const r of rows) if (r.parent) reach.set(r.parent, Math.max(reach.get(r.parent)!, r.born));
  const inside = rows.filter((r) => reach.get(r.id)! >= from), cut = prune(inside, heirs, most);
  const media = new Map<number, number[]>(); for (const c of w.creatures) if (by.has(c.species)) { let m = media.get(c.species); if (!m) media.set(c.species, m = [0, 0, 0, 0]); m[Math.floor(placeOf(c) / 9)]!++; }
  const medium = (id: number) => { const m = media.get(id); return m ? m.indexOf(Math.max(...m)) : wayOf(genes.get(id)!)[0]; };
  const told = (id: number): Told => { const { name, born, died, peak } = by.get(id)!; return { id, name, born, died, peak }; };
  return {
    now: w.tick, from, total: rows.length, living: rows.filter((r) => r.died === null).length, lost: rows.filter((r) => !heirs.has(r.id)).length,
    families: families.slice(0, 12).map((f) => ({ root: told(f.root), last: told(f.last), living: f.living })),
    twigs: inside.filter((r) => cut.kept.has(r.id)).map((r): Twig => [r.id, r.parent, r.name, r.born, r.died, r.peak, heirs.get(r.id) ?? 0, medium(r.id), r.parent ? changes(genes.get(r.parent)!, genes.get(r.id)!) : []]),
    hidden: cut.hidden, under: cut.under,
  };
}
