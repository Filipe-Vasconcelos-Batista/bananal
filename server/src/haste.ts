/**
 * As árvores de pressa ficam ao sol, e as de paciência à sombra? Uma linha de JSON por ilha. Uso: haste [semente] [anos] [braço]
 *   braço: «certo» (cada árvore vive com a sua pressa) ou «trocado» (vive com a de outra árvore à sorte: o gene herda-se e muda, mas não lhe faz nada).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * A pressa das primeiras árvores é ao acaso. Nos primeiros cinco anos os dois braços são o trocado, por isso a ilha é a mesma, bicho a bicho.
 * A medida: nas árvores que pegaram e chegaram a grandes nos últimos quinze anos, a correlação entre a pressa e a luz que havia no sítio quando pegaram, de −1 a 1.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { lightAt } from './engine/clearing.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { World, type Tree } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1931', years = '25', arm = 'certo'] = process.argv.slice(2), TWINS = 5, LAST = 10, SPAN = 15, LIMIT = 2.78, PAIRS = 5, ARMS = ['certo', 'trocado'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4, sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
const link = (p: [number, number][]) => { const a = mean(p.map((x) => x[0])), b = mean(p.map((x) => x[1])), s = sd(p.map((x) => x[0])) * sd(p.map((x) => x[1])); return s ? mean(p.map((x) => (x[0] - a) * (x[1] - b))) / s : 0; };
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.gale(); w.crowd(); w.clear(); w.raise(true); spread(w, seed);
  const apart: number[] = [], gene: number[] = [], trees: number[] = [], big: number[] = [], ways: number[] = [], n: number[] = [], kinds: number[] = [], hunger: number[] = [], path: number[][] = []; let split = '', most = 0;
  // De cada árvore nascida nos últimos anos: a luz que havia no sítio quando pegou, a pressa dela, e se chegou a grande.
  const spot = new Map<Tree, number>(), took: [number, number][] = [], grew: [number, number][] = []; let known = new Set<Tree>(w.trees); const pressa = (t: Tree) => t.genes![F.haste]!;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.hasteAstray = arm === 'trocado'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); const y = w.events.find((e) => e.type === 'ano'), late = t > (years - LAST) * YEAR; if (y && late) hunger.push(+y.data.fome! / (+y.data.fome! + +y.data.predacao! + +y.data.velhice!)); w.events.length = 0; most = Math.max(most, w.trees.length);
    if (t % 100 === 0) {
      if (t > (years - SPAN) * YEAR) for (const x of w.trees) if (!known.has(x)) { const lit = lightAt(w.trees.filter((o) => o !== x), x.x, x.y); spot.set(x, lit); took.push([lit, pressa(x)]); }
      const now = new Set(w.trees); for (const [x, lit] of spot) if (!x.full) { grew.push([lit, pressa(x)]); spot.delete(x); } else if (!now.has(x)) spot.delete(x); known = now;
    }
    if (late && t % DAY === 0) { apart.push(sd(w.trees.map(pressa))); gene.push(mean(w.trees.map(pressa))); trees.push(w.trees.length); big.push(w.trees.filter((x) => !x.full).length); ways.push(waysOfLife(w.creatures)); n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
    if (t % YEAR === 0) path.push([neat(mean(w.trees.map(pressa))), neat(sd(w.trees.map(pressa))), w.trees.length, w.trees.filter((x) => !x.full).length, w.creatures.length, ...w.saplings!.last ?? []]);
  }
  console.log(JSON.stringify({ seed, arm, difere: mean(apart), pressa: mean(gene), pegou: link(took), cresceu: link(grew), pegaram: took.length, cresceram: grew.length, luzPegou: mean(took.map((x) => x[0])), luzCresceu: mean(grew.map((x) => x[0])), arvores: mean(trees), grandes: mean(big), maximo: most, modos: mean(ways), bichos: mean(n), especies: mean(kinds), fome: mean(hunger), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/** As pressas de partida, ao acaso e de uma ponta à outra: a começar todas a meio, 25 anos mal chegavam para haver do que escolher. */
function spread(w: World, seed: number): void {
  const rng = new Rng(seed ^ 0x2b7e1516); for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.haste ? Math.round(rng.next() * 1000) / 1000 : v);
  for (let i = 0; i < w.nf; i++) w.fg[i * w.ng + F.haste] = Math.round(rng.next() * 1000) / 1000;
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'pressa/desvio/árvores/grandes/bichos/pegaram/cresceram/morreram à sombra por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['cresceu', 'pegou', 'difere', 'pressa', 'pegaram', 'cresceram', 'luzPegou', 'luzCresceu', 'arvores', 'grandes', 'maximo', 'modos', 'bichos', 'especies', 'fome', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: certo ${mean(pairs.map((p) => p[0])).toFixed(3)}, trocado ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'cresceu') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
