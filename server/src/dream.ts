/**
 * Sentir o cansaço serve para escolher quando dormir? Uma linha de JSON por ilha. Uso: dream [semente] [anos] [braço]
 *   braço: «sente» (a regra) ou «trocado» (tudo igual, mas cada um sente o cansaço de outro).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '1681', years = '25', arm = 'sente'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['sente', 'trocado'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.acquaint(); w.level(); w.thrift(); w.alone = true; w.blend(); w.tuck(); w.sleepAstray = arm === 'trocado';
  const from = years > 15 ? 15 : Math.floor(years / 2), naps = [0, 0, 0, 0], path: number[] = [], day: Record<string, number[]> = {}, add = (k: string, v: number) => (day[k] ??= []).push(v), t0 = performance.now(); let hunted = 0, dead = 0, dreaming = 0, on = false;
  const inner = w as unknown as { die(c: Creature, why: string): void }, die = inner.die; inner.die = function (c, why) { if (on) { dead++; if (why === 'predação') { hunted++; if (c.asleep || c.tired > 0.35) dreaming++; } } die.call(this, c, why); };
  for (let t = 1; t <= years * YEAR; t++) {
    on = t > from * YEAR; w.step(); w.events.length = 0;
    if (t % YEAR === 0) { const s = w.sleep!.last!; path.push(+(s[0] / (s[0] + s[1] || 1)).toFixed(3)); if (on) s.forEach((v, i) => { naps[i]! += v; }); }
    if (on && t % (DAY / 8) === 0) { const c = w.creatures; add('habitantes', c.length); if (c.length) { add('dormem', c.filter((x) => x.asleep).length / c.length); add('noite', w.light < 0.3 ? 1 : 0); add('dormemDeNoite', w.light < 0.3 ? c.filter((x) => x.asleep).length / c.length : NaN); add('veem', mean(c.map((x) => w.veiled(x)))); } }
  }
  const night = (day.dormemDeNoite ?? []).filter((v) => !Number.isNaN(v)); day.dormemDeNoite = night;
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), escolhido: naps[0]! / (naps[0]! + naps[1]! || 1), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), morreCaca: hunted / (dead || 1), caidosNaCaca: dreaming / (hunted || 1), caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; caminho: number[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => (v ?? NaN).toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'sente') && of(s, 'trocado')); if (seeds.length < 2) return;
  for (const k of ['escolhido', 'habitantes', 'dormem', 'dormemDeNoite', 'veem', 'morreCaca', 'caidosNaCaca', 'ms']) {
    const a = seeds.map((s) => of(s, 'sente')[k]!), b = seeds.map((s) => of(s, 'trocado')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: sente ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
  for (const r of rows) console.log(r.seed, r.arm, r.caminho.join(' '));
}
