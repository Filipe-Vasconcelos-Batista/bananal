/**
 * Com fruta que amadurece há mais maneiras de viver? Uma linha de JSON por ilha. Uso: slack [semente] [anos] [braço] [últimos anos que contam, 10 por omissão]
 *   braço: «dura» (a fruta verde é dura, e quase só se come perto do ponto) ou «mole» (as árvores têm o mesmo gene e pagam o mesmo, mas ela abre-se à primeira).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * O gene está seguro em 0,3 em todas as árvores, nos dois braços. Nos primeiros cinco anos os dois são o mole, por isso a ilha é a mesma, bicho a bicho.
 * A medida: quantos modos de vida há (ver ways.ts), contados todos os dias dos últimos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1911', years = '25', arm = 'dura', last = '10'] = process.argv.slice(2), TWINS = 5, LAST = +last, HELD = 0.3, LIMIT = 2.78, PAIRS = 5, ARMS = ['dura', 'mole'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.toughen(); w.unripeSoft = true;
  const ways: number[] = [], ripe: number[] = [], n: number[] = [], kinds: number[] = [], hunger: number[] = [], path: number[][] = []; let split = ''; const hold = () => { for (const t of w.trees) if (t.genes![F.green] !== HELD) t.genes = t.genes!.map((v, k) => k === F.green ? HELD : v); };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.unripeSoft = arm === 'mole'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    hold(); w.step(); const y = w.events.find((e) => e.type === 'ano'); if (y && t > (years - LAST) * YEAR) hunger.push(+y.data.fome! / (+y.data.fome! + +y.data.predacao! + +y.data.velhice!)); w.events.length = 0;
    if (t > (years - LAST) * YEAR && t % DAY === 0) { ways.push(waysOfLife(w.creatures)); n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
    if (t % YEAR) continue; const [a, b] = w.unripe!.last!; if (t > (years - LAST) * YEAR) ripe.push(b / a); path.push([waysOfLife(w.creatures), neat(b / a), w.trees.length, w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, modos: mean(ways), madura: mean(ripe), bichos: mean(n), especies: mean(kinds), fome: mean(hunger), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'modos/maturação do que se come/árvores/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['modos', 'madura', 'bichos', 'especies', 'fome', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: dura ${mean(pairs.map((p) => p[0])).toFixed(3)}, mole ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'modos') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
