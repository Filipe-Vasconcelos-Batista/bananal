/**
 * Quem se pode esconder ganha a cor do chão onde vive? Uma linha de JSON por ilha. Uso: guise [semente] [anos] [braço]
 *   braço: «chão» (a regra) ou «trocado» (tudo igual, mas a cor que esconde em cada chão é a de outro).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { blends, groundOf } from './engine/disguise.ts';
import { G } from './engine/genome.ts';
import { tileAt } from './engine/terrain.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '1651', years = '25', arm = 'chão'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['chão', 'trocado'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.acquaint(); w.level(); w.thrift(); w.alone = true; w.blend(arm === 'trocado');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, dead: Record<string, number> = {}, t0 = performance.now(), add = (k: string, v: number) => (day[k] ??= []).push(v); let on = false;
  const inner = w as unknown as { die(c: Creature, why: string): void }, die = inner.die; inner.die = function (c, why) { if (on) dead[why] = (dead[why] ?? 0) + 1; die.call(this, c, why); };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; on = t > from * YEAR; if (!on || t % (DAY / 4)) continue; const all = w.creatures; if (!all.length) { add('habitantes', 0); continue; }
    // Quanto se parece cada um com o seu chão, menos o que se parece em média com os outros dois.
    const on3 = all.map((c) => { const i = tileAt(c.x, c.y); return groundOf(w.terrain.elevation[i]!, w.terrain.fertility[i]!, w.sea); }), match = all.map((c, i) => [0, 1, 2].map((k) => blends(c.genome[G.hue]!, k)).reduce((s, v, k) => s + (k === on3[i] ? v : -v / 2), 0));
    add('parecidos', mean(match)); add('habitantes', all.length); add('quietos', mean(all.map((c) => c.still))); add('mostram', mean(all.map((c) => Math.max(0, c.out[4]!)))); add('veem', mean(all.map((c) => w.veiled(c)))); add('dieta', mean(all.map((c) => c.genome[G.diet]!)));
    [0, 1, 2].forEach((k) => add(['mar', 'areia', 'verde'][k]!, on3.filter((x) => x === k).length / all.length));
    // Mostram-se mais quando o vizinho é maior? Só para descrever.
    const big: number[] = [], small: number[] = []; for (const c of all) { let o: Creature | null = null, d = 80 * 80; for (const x of all) { const e = (x.x - c.x) ** 2 + (x.y - c.y) ** 2; if (x !== c && x.species !== c.species && e < d) { d = e; o = x; } } if (o) (o.r > c.r ? big : small).push(Math.max(0, c.out[4]!)); }
    if (big.length && small.length) add('mostramAoMaior', mean(big) - mean(small));
  }
  const all = Object.values(dead).reduce((a, b) => a + b, 0) || 1;
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), morreCaca: (dead['predação'] ?? 0) / all, mortes: all }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => (v ?? NaN).toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'chão') && of(s, 'trocado')); if (seeds.length < 2) return;
  for (const k of ['parecidos', 'habitantes', 'quietos', 'veem', 'mostram', 'mostramAoMaior', 'dieta', 'mar', 'areia', 'verde', 'morreCaca', 'ms']) {
    const a = seeds.map((s) => of(s, 'chão')[k]!), b = seeds.map((s) => of(s, 'trocado')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: chão ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
