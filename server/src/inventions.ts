/** As invenções: quantas vezes cada coisa apareceu de novo na árvore das espécies com nome, como as asas nas aves e nos morcegos. Só observa. */
import { adultOf } from './engine/giants.ts';
import { GIFTS } from './chronicle.ts';
import { decodeGenome, G, NG, type Genome } from './engine/genome.ts';
import { liftOf } from './engine/wings.ts';
import type { World } from './engine/world.ts';
import { portrait, type Fossil } from './museum.ts';
import type { SpeciesRow, Store } from './store.ts';

type Genes = ArrayLike<number>;
/** O que se conta: quanto tem um corpo disto, a partir de quanto se diz que tem, e abaixo de quanto se diz que o perdeu. */
export interface Trait { key: string; of: (g: Genes) => number; from: number; under: number; /** só nas ilhas com esta regra */ on: (w: World) => boolean }
/**
 * São dois limites, e não um. Uma linha que anda à volta do primeiro passava-o dezenas de vezes sem inventar nada: no mundo das asas, com um só
 * limite, voar era inventado 150 vezes, e quase todas eram a mesma asa num corpo um pouco maior ou mais pequeno. Por isso só se diz que uma linha
 * perdeu uma coisa quando lhe resta menos de metade do que é preciso para a ter, e só depois disso a pode voltar a inventar.
 */
export const HALF = 0.5;
const half = (key: string, of: Trait['of'], from: number, on: Trait['on'] = () => true): Trait => ({ key, of, from, under: from * HALF, on });
/** Os mesmos limites da crónica, para as duas nunca se desmentirem. */
const gift = (key: string, gene: number, on: Trait['on']): Trait => half(key, (g) => g[gene]!, GIFTS.find((x) => x[0] === gene)![1], on);
const size = (g: Genes) => adultOf(g[G.size]!, g[G.giant] ?? 0), lift = (g: Genes) => liftOf(g[G.wings]!, 4 + 10 * size(g));
export const TRAITS: readonly Trait[] = [
  half('voar', lift, 1, (w) => w.wings), gift('mergulhar', G.dive, (w) => !!w.depths), half('nadar', (g) => g[G.aqua]!, 0.6), half('carne', (g) => g[G.diet]!, 0.6),
  half('gigante', size, 2 / 3),
  // Um terço da escala ainda é um pequeno vulgar. Aqui vale o que a crónica chama miúdo, abaixo de um quarto, e perde-se com o dobro do tamanho.
  { key: 'minúsculo', of: (g) => -size(g), from: -0.25, under: -0.25 / HALF, on: () => true },
  gift('pescoço', G.neck, (w) => !!w.leaves), gift('noite', G.night, (w) => !!w.nights), gift('escavar', G.dig, (w) => !!w.burrows), gift('guardar', G.hoard, (w) => !!w.larder), gift('pelo', G.fur, (w) => w.warmth), gift('juba', G.mane, (w) => !!w.display), gift('veneno', G.venom, (w) => w.attacks), gift('carapaça', G.shell, (w) => w.armour), gift('patas', G.legs, (w) => !!w.brine), gift('devagar', G.pace, (w) => w.paced), gift('mós', G.mill, (w) => !!w.mills), gift('obra', G.dam, (w) => !!w.dams),
];

export type Named = Omit<SpeciesRow, 'genome'>;
/** Uma vez em que apareceu: na primeira espécie que o teve. `came` é quem já o trazia, sem mãe conhecida. */
export interface Mark { id: number; name: string; born: number; came: boolean; /** quantas espécies com nome o herdaram desta, sem contar com ela */ heirs: number; /** quantas das vivas o têm hoje e vêm daqui */ living: number }
export interface Told { key: string; marks: Mark[]; /** quantas vezes uma linha o perdeu */ lost: number; /** espécies vivas que o têm hoje */ living: number; /** destas, as que só o ganharam depois de já terem nome */ late: number }

/**
 * Desce a árvore das mães para as filhas com o que cada linha tem. `rows` vem por ordem de número, e uma filha tem sempre um número maior do que a
 * mãe. De cada espécie conta o primeiro bicho; das vivas também a média de hoje, `now`, só para dizer se ainda o têm.
 *
 * A base guarda a última antepassada que já tinha nome quando a espécie nasceu. Se a mãe verdadeira ainda não o tinha, as duas aparecem como irmãs, e
 * uma invenção só parecia duas. Quando uma irmã mais velha teve a mesma mudança e ainda não tinha nome, conta-se tudo como uma vez só.
 */
export function trace(t: Pick<Trait, 'key' | 'of' | 'from' | 'under'>, rows: readonly Named[], genes: ReadonlyMap<number, Genes>, now: ReadonlyMap<number, Genes>): Told {
  const from = new Map<number, Mark | null>(), changed = new Map<string, Named[]>(), marks: Mark[] = []; let lost = 0, living = 0, late = 0;
  for (const s of rows) {
    const known = from.has(s.parent), was = from.get(s.parent) ?? null, v = t.of(genes.get(s.id)!), has = v >= (was ? t.under : t.from); let mark = has ? was : null;
    if (has !== !!was) {
      const k = `${s.parent} ${has}`, twins = changed.get(k) ?? [], twin = known ? twins.find((o) => o.recognised >= s.born) : undefined; changed.set(k, [...twins, s]);
      if (!has) { if (!twin) lost++; } else if (twin) mark = from.get(twin.id)!; else marks.push(mark = { id: s.id, name: s.name, born: s.born, came: !known, heirs: -1, living: 0 });
    }
    from.set(s.id, mark); if (mark) mark.heirs++;
    const today = now.get(s.id); if (today && t.of(today) >= t.from) { living++; if (mark) mark.living++; else late++; }
  }
  return { key: t.key, marks: marks.sort((a, b) => a.born - b.born || a.id - b.id), lost, living, late };
}

/** Maneira de viver: o meio (0 no ar, 1 em terra, 2 à tona, 3 no mar fundo), a dieta em três e o tamanho em três, com os cortes de web/src/lives.ts. */
export type Way = [band: number, diet: number, size: number];
const third = (v: number, a: number, b: number) => v > b ? 2 : v > a ? 1 : 0;
export const wayOf = (g: Genes): Way => [lift(g) >= 1 ? 0 : g[G.aqua]! > 0.6 ? g[G.dive]! >= 0.3 ? 3 : 2 : 1, third(g[G.diet]!, 0.35, 0.6), third(size(g), 1 / 3, 2 / 3)];
const same = (a: Way, b: Way) => a.every((v, i) => v === b[i]);
/** Quanto se mudou, no que decide a diferença entre duas maneiras de viver, de 0 a 1. A maior das mudanças é a que conta. */
function gap(a: Genes, b: Genes): number {
  const [x, y] = [wayOf(a), wayOf(b)], d = (k: number) => Math.abs(a[k]! - b[k]!), bands = [x[0], y[0]];
  return Math.max(x[0] === y[0] ? 0 : bands.includes(0) ? Math.abs(lift(a) - lift(b)) : bands.includes(1) ? d(G.aqua) : d(G.dive), x[1] === y[1] ? 0 : d(G.diet), x[2] === y[2] ? 0 : d(G.size));
}
/** Menos do que isto é estar em lados diferentes de um corte, e não viver de outra maneira. */
export const FAR = 0.1;
export interface Pair { a: number; b: number; /** a última antepassada comum */ from: number; /** quando a primeira das duas linhas se separou */ parted: number; way: Way; was: Way }
/** A última antepassada comum de duas espécies, e as filhas dela por onde seguiu cada linha. */
export function meet(a: number, b: number, by: ReadonlyMap<number, Named>): { from: Named; a: Named; b: Named } | null {
  const seen = new Map<number, Named | null>(); for (let s = by.get(a), below: Named | null = null; s; below = s, s = by.get(s.parent)) seen.set(s.id, below);
  for (let s = by.get(b), below: Named | null = null; s; below = s, s = by.get(s.parent)) if (seen.has(s.id)) { const x = seen.get(s.id); return x && below ? { from: s, a: x, b: below } : null; }
  return null;
}
/**
 * Pares de espécies vivas que vivem da mesma maneira, vindas de uma antepassada que vivia de outra: cada linha teve de lá chegar sozinha. Primeiro as
 * que mudaram de meio, depois as que mudaram mais. Uma espécie só entra num par.
 */
export function converge(rows: readonly Named[], genes: ReadonlyMap<number, Genes>, now: ReadonlyMap<number, Genes>, most = 3): Pair[] {
  const by = new Map(rows.map((r) => [r.id, r])), all: (Pair & { score: number })[] = [], ways = new Map<string, [id: number, way: Way][]>();
  // Só entra quem já era assim ao nascer e continua a ser: quem está em cima de um corte não serve de exemplo.
  for (const [id, g] of now) { const way = wayOf(g); if (genes.has(id) && same(way, wayOf(genes.get(id)!))) ways.set(way.join(), [...(ways.get(way.join()) ?? []), [id, way]]); }
  for (const l of ways.values()) for (let j = 1; j < l.length; j++) for (let i = 0; i < j; i++) {
    const [a, way] = l[i]!, b = l[j]![0], m = meet(a, b, by); if (!m) continue;
    const old = genes.get(m.from.id)!, was = wayOf(old), score = Math.min(gap(old, now.get(a)!), gap(old, now.get(b)!)), [x, y] = m.a.id < m.b.id ? [m.a, m.b] : [m.b, m.a];
    // A mais nova pode ser filha da outra, que ainda não tinha nome: se essa já vivia assim, foi uma vez só.
    if (same(was, way) || score < FAR || x.recognised >= y.born && same(wayOf(genes.get(x.id)!), way)) continue;
    all.push({ a, b, from: m.from.id, parted: Math.min(m.a.born, m.b.born), way, was, score: score + (was[0] === way[0] ? 0 : 1) });
  }
  const used = new Set<number>(), out: Pair[] = [];
  for (const { score: _, ...p } of all.sort((p, q) => q.score - p.score || p.a - q.a || p.b - q.b)) { if (out.length === most) break; if (used.has(p.a) || used.has(p.b)) continue; used.add(p.a).add(p.b); out.push(p); }
  return out;
}

export interface Face { id: number; name: string; look: Fossil['look'] | ReturnType<World['portrait']> }
export interface Inventions { now: number; named: number; /** espécies cuja mãe a base já não conhece: contam como tendo chegado assim */ orphans: number; traits: Told[]; pairs: (Omit<Pair, 'a' | 'b' | 'from'> & { a: Face; b: Face; from: Face & { born: number } })[] }

/** Só os genes do corpo de cada fundador. Não mudam, por isso cada genoma só se lê uma vez; `last` diz até onde já se leu. */
const read = new WeakMap<Store, { genes: Map<number, Genome>; last: number }>(), ready = new WeakMap<Store, { at: number; v: Inventions }>();
/** Durante quantos milissegundos serve a mesma resposta. */
const FRESH = 10_000;
/** Os genes do corpo do primeiro bicho de cada espécie com nome. */
export function bodies(store: Store): ReadonlyMap<number, Genome> {
  let r = read.get(store); if (!r) read.set(store, r = { genes: new Map(), last: 0 });
  for (const s of store.founders(r.last)) { if (!r.genes.has(s.id)) r.genes.set(s.id, decodeGenome(s.genome).slice(0, NG)); r.last = Math.max(r.last, s.recognised); }
  return r.genes;
}
export function inventions(store: Store, w: World): Inventions {
  const old = ready.get(store); if (old && Date.now() - old.at < FRESH) return old.v;
  const rows = store.lineages(), by = new Map(rows.map((s) => [s.id, s])), genes = bodies(store), sums = new Map<number, { n: number; g: Float64Array }>();
  for (const c of w.creatures) if (by.has(c.species)) { let o = sums.get(c.species); if (!o) sums.set(c.species, o = { n: 0, g: new Float64Array(NG) }); o.n++; for (let i = 0; i < NG; i++) o.g[i]! += c.genome[i]!; }
  const now = new Map([...sums].map(([id, { n, g }]) => [id, g.map((v) => v / n)]));
  const alive = (id: number): Face => ({ id, name: by.get(id)!.name, look: w.portrait(id) });
  const v: Inventions = {
    now: w.tick, named: rows.length, orphans: rows.filter((s) => s.parent && !by.has(s.parent)).length, traits: TRAITS.filter((t) => t.on(w)).map((t) => trace(t, rows, genes, now)),
    pairs: converge(rows, genes, now).map((p) => ({ ...p, a: alive(p.a), b: alive(p.b), from: { id: p.from, name: by.get(p.from)!.name, born: by.get(p.from)!.born, look: portrait(store, p.from) } })),
  };
  ready.set(store, { at: Date.now(), v }); return v;
}
