/**
 * Quando se morre à sombra, as árvores ficam mais diferentes umas das outras? Uma linha de JSON por ilha. Uso: understory [semente] [anos] [braço]
 *   braço: «sombra» (morre a árvore feita a que a luz não chega) ou «sorte» (quando a uma lhe acabam as reservas, morre outra ao acaso).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Nos primeiros cinco anos não se morre à sombra em nenhum, por isso a ilha é a mesma, bicho a bicho.
 * A medida: quanto diferem as árvores vivas entre si. Para a polpa, a casca, a raiz, o clima, a pressa, a altura e a copa tira-se o desvio-padrão, e faz-se a média. A época fica de fora: anda à roda, e o desvio não a mede bem.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '2001', years = '25', arm = 'sombra'] = process.argv.slice(2), TWINS = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5, ARMS = ['sombra', 'sorte'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.gale(); w.raise();
  const apart: number[] = [], ways: number[] = [], trees: number[] = [], n: number[] = [], kinds: number[] = [], hunger: number[] = [], fell: number[] = [], tall: number[] = [], haste: number[] = [], path: number[][] = []; let split = ''; const GENES = [F.pulp, F.husk, F.root, F.clime, F.haste], sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
  const differ = () => mean([...GENES.map((k) => sd(w.trees.map((t) => t.genes![k]!))), sd(w.trees.map((t) => t.full?.[0] ?? t.tall!)), sd(w.trees.map((t) => t.full?.[1] ?? t.crown!))]);
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.overshade(arm === 'sorte'); split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); const y = w.events.find((e) => e.type === 'ano'); if (y && t > (years - LAST) * YEAR) hunger.push(+y.data.fome! / (+y.data.fome! + +y.data.predacao! + +y.data.velhice!)); w.events.length = 0; if (t > (years - LAST) * YEAR && t % YEAR === 0) fell.push(w.gloom!.last ?? 0);
    if (t > (years - LAST) * YEAR && t % DAY === 0) { apart.push(differ()); tall.push(mean(w.trees.map((x) => x.full?.[0] ?? x.tall!))); haste.push(mean(w.trees.map((x) => x.genes![F.haste]!))); trees.push(w.trees.length); ways.push(waysOfLife(w.creatures)); n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
    if (t % YEAR === 0) path.push([neat(differ()), w.trees.length, w.creatures.length, w.gloom?.last ?? 0]);
  }
  console.log(JSON.stringify({ seed, arm, diferem: mean(apart), arvores: mean(trees), modos: mean(ways), bichos: mean(n), especies: mean(kinds), fome: mean(hunger), altura: mean(tall), pressa: mean(haste), morreram: mean(fell), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'quanto diferem/árvores/bichos/mortas à sombra por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['diferem', 'arvores', 'modos', 'bichos', 'especies', 'fome', 'altura', 'pressa', 'morreram', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: sombra ${mean(pairs.map((p) => p[0])).toFixed(3)}, sorte ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'diferem') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
