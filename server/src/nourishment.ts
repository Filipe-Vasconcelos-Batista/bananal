/**
 * Se a fruta trouxer pouca matéria para fazer crias, a dieta aproxima-se da carne? Uma linha de JSON por ilha. Uso: nourishment [semente] [anos] [braço]
 *   braço: «qualidade» (a regra) ou «igual» (a mesma conta e o mesmo custo, mas toda a comida enche a reserva por igual). «sem» é a ilha sem a regra, só para afinar.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, MEAT, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { HOLDS, matter, PROTEIN, type Fare } from './engine/quality.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1446', years = '25', arm = 'qualidade'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['qualidade', 'igual', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true; if (arm !== 'sem') w.nourish(arm === 'igual');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, dead: Record<string, number> = {}, t0 = performance.now(), fares = [0, 0, 0], source = { carne: 0, cardumes: 0, enxames: 0 }; let on = false, births = 0, given = 0, filled = 0;
  // O que cada um comeu na vida, para comparar no fim quem só comeu fruta e algas com quem misturou: crias por mil de energia comida.
  const lives = new WeakMap<Creature, [all: number, flesh: number]>(), kinds = { 'sem carne': [0, 0], mistura: [0, 0], carne: [0, 0] };
  const inner = w as unknown as { die(c: Creature, why: string): void }, die = inner.die, spawn = w.spawn;
  inner.die = function (c, why) { if (on) { dead[why] = (dead[why] ?? 0) + 1; const [all, flesh] = lives.get(c) ?? [0, 0], k = kinds[flesh < 0.02 * all ? 'sem carne' : flesh < 0.5 * all ? 'mistura' : 'carne']; k[0]! += c.kids; k[1]! += all; } die.call(this, c, why); };
  w.spawn = function (g, x, y, parent, energy, ...rest) { if (on && parent) { births++; given += energy / 0.9; } return spawn.call(this, g, x, y, parent, energy, ...rest); };
  w.dined = (c, gain, fare: Fare) => { const l = lives.get(c); if (l) { l[0] += gain; if (fare === PROTEIN) l[1] += gain; } else lives.set(c, [gain, fare === PROTEIN ? gain : 0]); if (on) { fares[fare]! += gain; filled += gain * matter(fare, w.evenFare); } };
  w.ate = (i, _gain, kept) => { if (on && w.fk[i] === MEAT) source.carne += kept; }; w.netted = (_, gain) => { if (on) source.cardumes += gain; }; w.robbed = (_c, _s, eaten) => { if (on) source.enxames += eaten; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t === from * YEAR) on = true; if (t % DAY || t <= from * YEAR) continue;
    const n = w.creatures.length || 1, able = w.creatures.filter((c) => c.out[3]! > 0 && c.cooldown <= 0 && c.energy > c.emax * (0.45 + 0.4 * c.genome[G.invest]!));
    for (const [k, v] of Object.entries({ dieta: mean(w.creatures.map((c) => c.genome[G.diet]!)), habitantes: w.creatures.length, carnivoros: w.creatures.filter((c) => c.genome[G.diet]! > 0.6).length / n, modos: waysOfLife(w.creatures), tamanho: mean(w.creatures.map((c) => c.genome[G.size]!)), da: mean(w.creatures.map((c) => c.genome[G.invest]!)), cheia: mean(w.creatures.map((c) => c.stuff / (HOLDS * c.emax))), /** dos que já podiam ter uma cria, os que esperam por matéria */ espera: able.length / n })) (day[k] ??= []).push(v);
  }
  const all = Object.values(dead).reduce((a, b) => a + b, 0) || 1, eaten = fares[0]! + fares[1]! + fares[2]! || 1, span = years - from;
  console.log(JSON.stringify({
    seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), cacados: (dead['predação'] ?? 0) / all, nascem: births / span,
    fruta: fares[0]! / eaten, algas: fares[1]! / eaten, materia: fares[2]! / eaten, ...Object.fromEntries(Object.entries(source).map(([k, v]) => [k, v / eaten])),
    /** matéria por energia comida, e a parte do que se come que vai para as crias */ enche: filled / eaten, crias: given / eaten, porMil: Object.fromEntries(Object.entries(kinds).map(([k, [kids, food]]) => [k, [1000 * kids! / (food! || 1), food! / eaten]])),
  }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'qualidade') && of(s, 'igual')); if (seeds.length < 2) return;
  for (const k of ['dieta', 'carnivoros', 'cacados', 'fruta', 'algas', 'materia', 'carne', 'cardumes', 'enxames', 'enche', 'crias', 'cheia', 'espera', 'nascem', 'habitantes', 'modos', 'tamanho', 'da', 'ms']) {
    const a = seeds.map((s) => of(s, 'qualidade')[k]!), b = seeds.map((s) => of(s, 'igual')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: qualidade ${show(mean(a))}, igual ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
