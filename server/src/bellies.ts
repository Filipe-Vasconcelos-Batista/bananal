/**
 * Com uma barriga por encher e por digerir, quem come plantas e quem come carne afastam-se mais? Uma linha de JSON por ilha. Uso: bellies [semente] [anos] [braço]
 *   braço: «barriga» (a regra) ou «igual» (a mesma barriga, o mesmo gene e o mesmo custo, mas toda a comida tem os mesmos três números). «sem» é a ilha sem a regra, só para afinar.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou os últimos quatro se forem 16 anos ou menos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { GREENS, PROTEIN, SUGAR } from './engine/quality.ts';
import { filled, TABLE } from './engine/stomach.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1461', years = '25', arm = 'barriga'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['barriga', 'igual', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true; if (arm !== 'sem') w.satiate(arm === 'igual');
  const from = years > 16 ? 15 : Math.max(0, years - 4), day: Record<string, number[]> = {}, dead: Record<string, number> = {}, t0 = performance.now(), raw = [0, 0, 0]; let on = false;
  // Instantes a comer e instantes vividos, de quem come plantas e de quem come carne.
  const time = { plantas: [0, 0], carne: [0, 0] }, last = new WeakMap<Creature, number>(), side = (c: Creature) => c.genome[G.diet]! > 0.6 ? time.carne : c.genome[G.diet]! < 0.35 ? time.plantas : null;
  const inner = w as unknown as { die(c: Creature, why: string): void }, die = inner.die; inner.die = function (c, why) { if (on) dead[why] = (dead[why] ?? 0) + 1; die.call(this, c, why); };
  w.dined = (c, _gain, fare, food) => { if (!on) return; raw[fare]! += food; if (last.get(c) === w.tick) return; last.set(c, w.tick); const s = side(c); if (s) s[0]!++; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t === from * YEAR) on = true; if (!on) continue; if (t % 10 === 0) for (const c of w.creatures) { const s = side(c); if (s) s[1]! += 10; } if (t % DAY || t === from * YEAR) continue;
    const all = w.creatures, diet = all.map((c) => c.genome[G.diet]!), n = all.length || 1;
    for (const [k, v] of Object.entries({ desvio: sd(diet), dieta: mean(diet), gene: mean(all.map((c) => c.genome[G.gut]!)), genePlantas: mean(all.filter((c) => c.genome[G.diet]! < 0.35).map((c) => c.genome[G.gut]!)), habitantes: all.length, carnivoros: diet.filter((d) => d > 0.6).length / n, modos: waysOfLife(all), tamanho: mean(all.map((c) => c.genome[G.size]!)), cheia: arm === 'sem' ? 0 : mean(all.map((c) => filled(c.belly) / c.holds)), energia: mean(all.map((c) => c.energy / c.emax)) })) (day[k] ??= []).push(v);
  }
  const deaths = Object.values(dead).reduce((a, b) => a + b, 0) || 1, eaten = raw[0]! + raw[1]! + raw[2]! || 1, fares = [SUGAR, GREENS, PROTEIN] as const, bulk = fares.reduce<number>((s, f) => s + raw[f]! * TABLE[f].bulk, 0);
  console.log(JSON.stringify({
    seed, arm, years, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), cacados: (dead['predação'] ?? 0) / deaths,
    comePlantas: time.plantas[0]! / (time.plantas[1]! || 1), comeCarne: time.carne[1]! ? time.carne[0]! / time.carne[1]! : 0, vividosCarne: time.carne[1]! / YEAR,
    fruta: raw[0]! / eaten, verdura: raw[1]! / eaten, carne: raw[2]! / eaten,
    /** A média do que se comeu, para o controlo: o lugar e o que se aproveita contam-se por energia, o tempo pelo lugar que cada comida ocupou. */
    media: { keeps: fares.reduce<number>((s, f) => s + raw[f]! * TABLE[f].keeps, 0) / eaten, bulk: bulk / eaten, time: fares.reduce<number>((s, f) => s + raw[f]! * TABLE[f].bulk * TABLE[f].time, 0) / (bulk || 1) },
  }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'barriga') && of(s, 'igual')); if (seeds.length < 2) return;
  for (const k of ['desvio', 'dieta', 'gene', 'genePlantas', 'comePlantas', 'comeCarne', 'vividosCarne', 'habitantes', 'carnivoros', 'cacados', 'modos', 'tamanho', 'cheia', 'energia', 'fruta', 'verdura', 'carne', 'ms']) {
    const a = seeds.map((s) => of(s, 'barriga')[k]!), b = seeds.map((s) => of(s, 'igual')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: barriga ${show(mean(a))}, igual ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
