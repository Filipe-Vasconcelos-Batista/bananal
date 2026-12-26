/**
 * Se um corpo não deixar carne vinda do nada, caça-se mais? Uma linha de JSON por ilha. Uso: carrion [semente] [anos] [braço]
 *   braço: «feitos» (a regra) ou «dados» (a mesma ilha, em que todos os corpos deixam a carne toda).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, MEAT, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1411', years = '25', arm = 'feitos'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['feitos', 'dados'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level(); if (arm === 'feitos') w.thrift();
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, dead: Record<string, number> = {}, t0 = performance.now(); let on = false, ate = 0, meat = 0;
  const inner = w as unknown as { die(c: unknown, why: string): void }, die = inner.die; inner.die = function (c, why) { if (on) dead[why] = (dead[why] ?? 0) + 1; die.call(this, c, why); };
  w.ate = (i, _gain, kept) => { if (!on) return; ate += kept; if (w.fk[i] === MEAT) meat += kept; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t === from * YEAR) on = true; if (t % DAY || t <= from * YEAR) continue;
    const n = w.creatures.length || 1, carn = w.creatures.filter((c) => c.genome[G.diet]! > 0.6).length;
    for (const [k, v] of Object.entries({ habitantes: w.creatures.length, carnivoros: carn / n, modos: waysOfLife(w.creatures), tamanho: mean(w.creatures.map((c) => c.genome[G.size]!)), da: mean(w.creatures.map((c) => c.genome[G.invest]!)) })) (day[k] ??= []).push(v);
  }
  const all = Object.values(dead).reduce((a, b) => a + b, 0) || 1;
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), cacados: (dead['predação'] ?? 0) / all, mortes: all / (years - from), carne: meat / (ate || 1), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'feitos') && of(s, 'dados')); if (seeds.length < 2) return;
  for (const k of ['cacados', 'mortes', 'carne', 'habitantes', 'carnivoros', 'modos', 'tamanho', 'da', 'ms']) {
    const a = seeds.map((s) => of(s, 'feitos')[k]!), b = seeds.map((s) => of(s, 'dados')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: feitos ${show(mean(a))}, dados ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
