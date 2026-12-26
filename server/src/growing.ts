/**
 * Quando se nasce pequeno e se cresce com o que se come, dá-se mais a cada cria? Uma linha de JSON por ilha. Uso: growing [semente] [anos] [braço]
 *   braço: «crescem» (a regra) ou «feitos» (a mesma ilha, em que se nasce com o corpo todo).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, MATURITY, YEAR } from './engine/config.ts';
import { STAGES } from './engine/childhood.ts';
import { G } from './engine/genome.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1426', years = '25', arm = 'crescem'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['crescem', 'feitos'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.care = w.careMutates = true; w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level(); w.thrift(); if (arm === 'crescem') w.rear();
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, t0 = performance.now(), given: number[] = [], grew: number[] = [], pop: number[] = []; let on = false, dead = 0, young = 0, hungry = 0, hunted = 0, sprung = 0;
  const done = (c: Creature) => c.stage >= STAGES && w.tick - c.born >= MATURITY;
  type Inner = { die(c: Creature, why: string): void; derive(c: Creature): void; spawn(...a: unknown[]): Creature };
  const inner = w as unknown as Inner, { die, derive, spawn } = inner;
  inner.die = function (c, why) { if (on) { dead++; if (!done(c)) { young++; if (why === 'fome') hungry++; if (why === 'predação') hunted++; } } die.call(this, c, why); };
  inner.derive = function (c) { const was = c.stage; derive.call(this, c); if (on && was < STAGES && c.stage === STAGES) grew.push((w.tick - c.born) / DAY); };
  inner.spawn = function (...a) { const c = spawn.apply(this, a); if (!a[3]) sprung++; else if (on) given.push(a[4] as number); return c; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t === from * YEAR) { on = true; sprung = 0; } if (t % YEAR === 0) pop.push(w.creatures.length); if (t % DAY || t <= from * YEAR) continue;
    for (const [k, v] of Object.entries({ da: mean(w.creatures.map((c) => c.genome[G.invest]!)), cuida: mean(w.creatures.map((c) => c.genome[G.care]!)), habitantes: w.creatures.length, tamanho: mean(w.creatures.map((c) => c.genome[G.size]!)), carnivoros: w.creatures.filter((c) => c.genome[G.diet]! > 0.6).length / (w.creatures.length || 1), adultos: w.creatures.filter(done).length / (w.creatures.length || 1), modos: waysOfLife(w.creatures) })) (day[k] ??= []).push(v);
  }
  const span = years - from;
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), recebe: mean(given), crias: given.length / span, semmae: sprung / span, novos: young / (dead || 1), novosfome: hungry / (young || 1), novospresa: hunted / (young || 1), dias: mean(grew), pop }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'crescem') && of(s, 'feitos')); if (seeds.length < 2) return;
  for (const k of ['da', 'cuida', 'recebe', 'habitantes', 'tamanho', 'novos', 'novosfome', 'novospresa', 'adultos', 'dias', 'crias', 'semmae', 'carnivoros', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'crescem')[k]!), b = seeds.map((s) => of(s, 'feitos')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: crescem ${show(mean(a))}, feitos ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
