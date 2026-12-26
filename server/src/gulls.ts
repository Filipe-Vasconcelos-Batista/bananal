/**
 * Se quem voa pescar no mar e o vento o levar, há mais quem voe? Uma linha de JSON por ilha. Uso: gulls [semente] [anos] [braço]
 *   braço: «mar» (a regra) ou «terra» (a mesma ilha, com asas, cardumes e vento, em que quem voa não apanha nada no mar nem é empurrado).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { deepAt } from './engine/depths.ts';
import { G } from './engine/genome.ts';
import { tileAt } from './engine/terrain.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '1436', years = '25', arm = 'mar'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['mar', 'terra'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true;
  w.wings = w.wingsMutate = true; w.deepen(); if (arm === 'mar') w.skim();
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, news: [string, number][] = [], t0 = performance.now(); let on = false, ate = 0, sea = 0, air = 0;
  const inner = w as unknown as { fed(c: Creature, gain: number): void }, fed = inner.fed; inner.fed = function (c, gain) { if (on) ate += gain; fed.call(this, c, gain); };
  w.netted = (c, gain) => { if (!on) return; sea += gain; if (c.swooped === w.tick) air += gain; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (['aves do mar', 'voo', 'mar adentro'].includes(e.type)) news.push([e.type, e.tick / YEAR]); w.events.length = 0; if (t === from * YEAR) on = true; if (t % DAY || t <= from * YEAR) continue;
    const c = w.creatures, n = c.length || 1, part = (f: (c: Creature) => boolean) => c.filter(f).length / n;
    for (const [k, v] of Object.entries({ voam: part((x) => x.lift >= 1), ar: part((x) => w.aloft(x)), largo: part((x) => w.aloft(x) && deepAt(w.terrain.elevation[tileAt(x.x, x.y)]!, w.sea)), asas: mean(c.map((x) => x.genome[G.wings]!)), tamanho: mean(c.map((x) => x.genome[G.size]!)), habitantes: c.length, especies: [...w.species.values()].filter((s) => s.recognised).length })) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), pesca: air / (ate || 1), cardumes: sea / (ate || 1), news }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'mar') && of(s, 'terra')); if (seeds.length < 2) return;
  for (const k of ['voam', 'ar', 'largo', 'asas', 'tamanho', 'pesca', 'cardumes', 'habitantes', 'especies', 'ms']) {
    const a = seeds.map((s) => of(s, 'mar')[k]!), b = seeds.map((s) => of(s, 'terra')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: mar ${show(mean(a))}, terra ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
