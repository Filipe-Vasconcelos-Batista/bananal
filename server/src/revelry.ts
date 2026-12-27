/**
 * Quando as árvores dão a fruta guardada todas ao mesmo tempo, os bichos passam por mais altos e baixos? Uma linha de JSON por ilha. Uso: revelry [semente] [anos] [braço]
 *   braço: «juntas» (largam a fruta guardada todas na mesma estação) ou «desencontradas» (guardam e largam da mesma maneira, cada uma com o seu atraso).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Nos primeiros cinco anos os dois braços são o desencontrado, por isso a ilha é a mesma, bicho a bicho.
 * Para haver festas, o gene está seguro em 0,8 em todas as árvores, e há duas vezes mais secas. É igual nos dois braços.
 * A medida: quanto oscila o número de bichos do sexto ano em diante, contado todos os dias: o desvio-padrão a dividir pela média.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '1881', years = '25', arm = 'juntas'] = process.argv.slice(2), TWINS = 5, HELD = 0.8, LIMIT = 2.78, PAIRS = 5, ARMS = ['juntas', 'desencontradas'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.revel(true); w.droughts = 2;
  const sum = [0, 0, 0, 0], path: number[][] = [], n: number[] = [], kinds: number[] = [], trees: number[] = []; let split = '', feasts = 0, sown = 0, from = 0;
  const hold = () => { for (const t of w.trees) if (t.genes![F.feast] !== HELD) t.genes = t.genes!.map((v, k) => k === F.feast ? HELD : v); };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t % 50 === 1) hold();
    if (t === TWINS * YEAR + 1) { w.feast!.astray = arm === 'desencontradas'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; from = w.sown.eaten + w.sown.forgotten; }
    w.step(); for (const e of w.events) if (e.type === 'festa' && t > TWINS * YEAR) feasts++; w.events.length = 0;
    if (t % DAY === 0 && t > TWINS * YEAR) { n.push(w.creatures.length); trees.push(w.trees.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
    if (t % YEAR) continue; const y = w.feast!.last!; if (t > TWINS * YEAR) y.forEach((v, k) => { sum[k]! += v; }); path.push([...y, w.trees.length, w.creatures.length]);
  }
  sown = w.sown.eaten + w.sown.forgotten - from; const fell = sum[0]! - sum[1]! + sum[2]!, m = mean(n);
  console.log(JSON.stringify({ seed, arm, sobra: 100 * sum[3]! / fell, caiu: fell, festas: feasts, nascidas: sown, bichos: m, oscila: Math.sqrt(mean(n.map((v) => (v - m) ** 2))) / m, arvores: mean(trees), especies: mean(kinds), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'nasceu/guardou/largou/sobrou/árvores/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['oscila', 'sobra', 'caiu', 'festas', 'nascidas', 'bichos', 'arvores', 'especies', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: juntas ${mean(pairs.map((p) => p[0])).toFixed(3)}, desencontradas ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'oscila') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
