/**
 * Se a mudança se repetir, a variedade fica? Uma linha de JSON por ilha. Uso: flux [semente] [anos] [braço]
 *   braço: «alterna» (a fruta verde é dura cinco anos, mole outros cinco, e assim por diante) ou «fica» (passa a dura uma vez, e fica).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * O gene está seguro em 0,3 em todas as árvores. Nos primeiros dez anos os dois braços são iguais, bicho a bicho: cinco anos moles e cinco duros.
 * A medida: quantos modos de vida há de facto, sem depender de quantos bichos há (`evenWays`, em ways.ts), contados todos os dias dos últimos vinte anos, que são dois vaivéns completos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';
import { evenWays, waysOfLife } from './ways.ts';

const [what = '1951', years = '35', arm = 'alterna', last = '20'] = process.argv.slice(2), TWINS = 10, TURN = 5, LAST = +last, HELD = 0.3, LIMIT = 2.78, PAIRS = 5, ARMS = ['alterna', 'fica'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.toughen(); w.unripeSoft = true;
  const even: number[] = [], ways: number[] = [], ripe: number[] = [], n: number[] = [], kinds: number[] = [], hunger: number[] = [], path: number[][] = []; let split = ''; const hold = () => { for (const t of w.trees) if (t.genes![F.green] !== HELD) t.genes = t.genes!.map((v, k) => k === F.green ? HELD : v); };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) {  split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    if ((t - 1) % (TURN * YEAR) === 0) { const turn = (t - 1) / (TURN * YEAR); w.unripeSoft = turn === 0 || arm === 'alterna' && turn % 2 === 0; }
    hold(); w.step(); const y = w.events.find((e) => e.type === 'ano'); if (y && t > (years - LAST) * YEAR) hunger.push(+y.data.fome! / (+y.data.fome! + +y.data.predacao! + +y.data.velhice!)); w.events.length = 0;
    if (t > (years - LAST) * YEAR && t % DAY === 0) { even.push(evenWays(w.creatures)); ways.push(waysOfLife(w.creatures)); n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
    if (t % YEAR) continue; const [a, b] = w.unripe!.last!; if (t > (years - LAST) * YEAR) ripe.push(b / a); path.push([neat(evenWays(w.creatures)), neat(b / a), w.trees.length, w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, iguais: mean(even), modos: mean(ways), madura: mean(ripe), bichos: mean(n), especies: mean(kinds), fome: mean(hunger), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'modos/maturação do que se come/árvores/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['iguais', 'modos', 'madura', 'bichos', 'especies', 'fome', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: alterna ${mean(pairs.map((p) => p[0])).toFixed(3)}, fica ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'iguais') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
