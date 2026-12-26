/**
 * A sede junta espécies diferentes? Uma linha de JSON por ilha. Uso: waterhole [semente] [anos] [braço]
 *   braço: «sede»; «rios» (a mesma terra, os mesmos rios e os mesmos sentidos, mas ninguém tem sede) ou «sem» (a ilha de sempre, sem rios).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara «sede» com «rios», semente a semente.
 *
 * Nos últimos cinco anos, quatro vezes por dia, pergunta-se a cada bicho quem é o vizinho mais próximo que vê, tal como o cérebro dele o sente.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G, INPUTS } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { tileAt } from './engine/terrain.ts';
import { wayOf, World } from './engine/world.ts';

const [what = '991', years = '25', arm = 'sede'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['sede', 'rios', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); w.thirstNumb = arm === 'rios'; if (arm !== 'sem') w.irrigate();
  const SEES = INPUTS.indexOf('bicho: perto'), KIN = INPUTS.indexOf('bicho: parente'), inp = new Float64Array(INPUTS.length + w.extras.toString(2).length);
  const met = { all: 0, seen: 0, other: 0, bank: 0 }, days = { n: 0, pop: 0, all: 0, species: 0, ways: [0, 0, 0] }, chance: number[] = [], dead = { fome: 0, velhice: 0, predacao: 0, sede: 0 }, flask: number[] = [], path: number[] = [];
  for (let t = 1; t <= years * YEAR; t++) {
    w.step();
    for (const e of w.events) if (e.type === 'ano') for (const k of Object.keys(dead) as (keyof typeof dead)[]) dead[k] += +(e.data[k] ?? 0)!;
    w.events.length = 0;
    if (t % DAY === 0 && t > 3 * YEAR) {
      const n = [0, 0, 0]; for (const c of w.creatures) n[wayOf(c.genome)]!++; const ok = [n[0]! >= 5, n[1]! >= 15, n[2]! >= 15];
      days.n++; days.pop += w.creatures.length; ok.forEach((x, k) => { if (x) days.ways[k]!++; }); if (ok.every((x) => x)) days.all++; for (const s of w.species.values()) if (s.recognised) days.species++;
    }
    if (t % YEAR === 0) path.push(w.creatures.length);
    if (t <= (years - 5) * YEAR || t % (DAY / 4) || !w.creatures.length) continue;
    // Perguntar gasta acaso: usa-se um dado emprestado.
    const dice = w.rng; w.rng = new Rng([...dice.s]); w['index'](); const kinds = new Map<number, number>();
    for (const c of w.creatures) {
      kinds.set(c.species, (kinds.get(c.species) ?? 0) + 1); w.sense(c, inp); met.all++; if (w.now?.bank[tileAt(c.x, c.y)]) met.bank++;
      if (inp[SEES]! > 0) { met.seen++; if (!inp[KIN]) met.other++; }
    }
    w.rng = dice; let same = 0; for (const n of kinds.values()) same += (n / w.creatures.length) ** 2; chance.push(1 - same); flask.push(mean(w.creatures.map((c) => c.genome[G.flask]!))!);
  }
  console.log(JSON.stringify({ seed, arm, outra: met.seen ? met.other / met.seen : null, ve: met.seen / met.all, acaso: mean(chance), margem: met.bank / met.all, cantil: mean(flask),
    pop: days.pop / days.n, especies: days.species / days.n, convivem: days.all / days.n, cacadores: days.ways[0]! / days.n, nadadores: days.ways[1]! / days.n, terrestres: days.ways[2]! / days.n, mortos: dead, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; mortos: Record<string, number> };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => ['sede', 'rios'].every((a) => rows.some((r) => r.seed === s && r.arm === a)));
  const of = (seed: number, a: string) => rows.find((r) => r.seed === seed && r.arm === a)!, show = (v: number) => v.toFixed(3);
  for (const k of ['outra', 've', 'acaso', 'margem', 'cantil', 'pop', 'especies', 'convivem', 'cacadores', 'nadadores', 'terrestres']) {
    const a = seeds.map((s) => of(s, 'sede')[k]!), b = seeds.map((s) => of(s, 'rios')[k]!), d = a.map((x, i) => x - b[i]!), m = mean(d)!, se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: sede ${show(mean(a)!)}, rios ${show(mean(b)!)}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')}`);
  }
  for (const r of rows) console.log(r.seed, r.arm, JSON.stringify(r.mortos));
}
