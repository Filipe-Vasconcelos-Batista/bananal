/**
 * As árvores passam a defender a fruta verde? Uma linha de JSON por ilha. Uso: patience [semente] [anos] [braço]
 *   braço: «certo» (a fruta verde é tão dura como o gene da sua árvore) ou «trocado» (é tão dura como o gene de outra árvore à sorte, e o preço paga-o a dona).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * O gene começa a zero em todas. Nos primeiros cinco anos os dois braços são o trocado, por isso a ilha é a mesma, bicho a bicho.
 * A medida: o gene médio das árvores nos últimos cinco anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '1891', years = '25', arm = 'certo'] = process.argv.slice(2), TWINS = 5, LAST = 5, LIMIT = 2.78, PAIRS = 5, ARMS = ['certo', 'trocado'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.toughen(true);
  const gene: number[] = [], ripe: number[] = [], n: number[] = [], kinds: number[] = [], hunger: number[] = [], path: number[][] = []; let split = ''; const of = () => mean(w.trees.map((t) => t.genes![F.green]!));
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.unripeAstray = arm === 'trocado'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); const y = w.events.find((e) => e.type === 'ano'); if (y && t > (years - LAST) * YEAR) hunger.push(+y.data.fome! / (+y.data.fome! + +y.data.predacao! + +y.data.velhice!)); w.events.length = 0;
    if (t > (years - LAST) * YEAR && t % DAY === 0) { gene.push(of()); n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
    if (t % YEAR) continue; const [a, b] = w.unripe!.last!; if (t > (years - LAST) * YEAR) ripe.push(b / a); path.push([neat(of()), neat(b / a), w.trees.length, w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, travo: mean(gene), madura: mean(ripe), bichos: mean(n), especies: mean(kinds), fome: mean(hunger), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'gene/maturação do que se come/árvores/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['travo', 'madura', 'bichos', 'especies', 'fome', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: certo ${mean(pairs.map((p) => p[0])).toFixed(3)}, trocado ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'travo') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
