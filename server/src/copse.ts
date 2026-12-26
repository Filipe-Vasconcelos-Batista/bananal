/**
 * As árvores crescem porque as vizinhas lhes fazem sombra? Uma linha de JSON por ilha. Uso: copse [semente] [anos] [braço]
 *   braço: «luz» (a regra), «acaso» (os mesmos gastos e a mesma sombra, mas a de cada árvore cai noutra ao acaso) ou «sem» (a ilha sem a regra, só para afinar).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { BANANA, DAY, W, YEAR } from './engine/config.ts';
import { F, MEAN, pulpOf } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { fruitless } from './engine/light.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1541', years = '25', arm = 'luz'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, SURE = 2.78;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['luz', 'acaso', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true; if (arm !== 'sem') w.crowd(arm === 'acaso');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, t0 = performance.now(), path: Record<string, number[]> = {}; let made = 0, count = 0, frozen = 0, late = 0, lateFrozen = 0, news: number | null = null, sown = { ...w.sown };
  // A fruta que nasce em cada ano, em frutos do tamanho normal.
  const add = w.addFood; w.addFood = function (kind, x, y, value, born, genes, ...rest) { if (kind === BANANA) { made += pulpOf((genes ?? MEAN)[F.pulp]!); count++; } return add.call(this, kind, x, y, value, born, genes, ...rest); };
  // Quem come fruta: a energia que cada um tirou dela, e a que tirou de tudo.
  const eats = new WeakMap<Creature, [fruit: number, all: number]>(); w.dined = (c, gain, fare) => { const e = eats.get(c) ?? [0, 0]; if (fare === 0) e[0] += gain; e[1] += gain; eats.set(c, e); };
  const cold = (x: number) => x < W / 3, warm = (x: number) => x > W * 2 / 3;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'sem fruta') news = t / YEAR; w.events.length = 0;
    if (t === from * YEAR) sown = { ...w.sown };
    if (t % YEAR === 0) {
      const books = w.trees.map((_, i) => w.ledger(i)); for (const [k, v] of Object.entries({ fruta: made, frutos: count, gelada: (w.frozen - frozen) / (count || 1), altura: mean(w.trees.map((x) => x.tall ?? 0)), copa: mean(w.trees.map((x) => x.crown ?? 0)), luz: mean(books.map((b) => b?.light ?? 1)), arvores: w.trees.length, bichos: w.creatures.length, semFruta: w.trees.filter((x) => fruitless(x.genes)).length / (w.trees.length || 1) })) (path[k] ??= []).push(+v.toFixed(3));
      if (t > from * YEAR) { late += made; lateFrozen += w.frozen - frozen; } made = count = 0; frozen = w.frozen;
    }
    if (t % DAY || t <= from * YEAR) continue;
    const gene = (g: number, l = w.trees) => mean(l.map((x) => x.genes![g]!)), eaters = w.creatures.filter((c) => { const e = eats.get(c); return !!e && e[0] * 2 > e[1]; }), books = w.trees.map((_, i) => w.ledger(i)), sum = (k: 'caught' | 'left' | 'seeds') => books.reduce((s, b) => s + (b?.[k] ?? 0), 0);
    // A altura de uma árvore ao lado das vizinhas dela: as de uma família parecem-se, por isso isto só descreve.
    const now: Record<string, number> = {
      altura: mean(w.trees.map((x) => x.tall ?? 0)), copa: mean(w.trees.map((x) => x.crown ?? 0)), luz: mean(books.map((b) => b?.light ?? 1)), semFruta: w.trees.filter((x) => fruitless(x.genes)).length / (w.trees.length || 1), partida: sum('caught') ? (sum('left') - sum('seeds')) / sum('caught') : 0, polpa: gene(F.pulp), nada: books.filter((b) => b && b.left <= 0).length / (w.trees.length || 1),
      cascaFrio: gene(F.husk, w.trees.filter((x) => cold(x.x))), cascaQuente: gene(F.husk, w.trees.filter((x) => warm(x.x))), habitantes: w.creatures.length, modos: waysOfLife(w.creatures), arvores: w.trees.length,
    };
    const size = (l: Creature[]) => l.map((c) => c.genome[G.size]!), a = size(eaters.filter((c) => cold(c.x))), b = size(eaters.filter((c) => warm(c.x))); if (a.length) now['corpoFrio'] = mean(a); if (b.length) now['corpoQuente'] = mean(b);
    for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  const born = { ...w.sown }, wind = born.blown - sown.blown, all = Object.keys(born).reduce((s, k) => s + born[k as keyof typeof born] - sown[k as keyof typeof born], 0) || 1;
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), fruta: late / (years - from), gelada: lateFrozen / (years - from), vento: wind / all, noticia: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number | undefined) => v === undefined ? '—' : v.toFixed(3);
  for (const other of ['acaso', 'sem']) {
    const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'luz') && of(s, other)); if (seeds.length < 2) continue; console.log(`\nluz e ${other}, sementes ${seeds.join(' ')}`);
    for (const k of ['altura', 'copa', 'luz', 'nada', 'semFruta', 'vento', 'partida', 'polpa', 'cascaFrio', 'cascaQuente', 'corpoFrio', 'corpoQuente', 'habitantes', 'modos', 'arvores', 'fruta', 'gelada', 'ms']) {
      const pairs = seeds.map((s) => [of(s, 'luz')![k], of(s, other)![k]] as const).filter((p): p is readonly [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
      console.log(`${k}: luz ${show(mean(pairs.map((p) => p[0])))}, ${other} ${show(mean(pairs.map((p) => p[1])))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${z.toFixed(2)})${k === 'altura' && other === 'acaso' ? ` → ${z > SURE ? 'SIM' : z < -SURE ? 'AO CONTRÁRIO' : 'não sei'}` : ''} | ${pairs.map((p) => show(p[0])).join(' ')} | ${pairs.map((p) => show(p[1])).join(' ')}`);
    }
  }
}
