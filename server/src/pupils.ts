/**
 * Onde se aprende com o que acontece, a evolução quer aprender? E quem aprende segue o cheiro no vento? Uma linha de JSON por ilha. Uso: pupils [semente] [anos] [braço]
 *   braço: «certo» (a regra) ou «baralhado» (a mesma ilha, em que uma moeda diz a cada vez se o prémio e a dor valem ao contrário).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { airAt, sniffed } from './engine/breeze.ts';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { learned } from './engine/lessons.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Quanto tem de cheirar, e quanto de lado tem de vir o vento, para o caso contar. */
const SMELLS = 0.2, SIDEWAYS = 0.3;
/** De quantos em quantos instantes se olha. Não acerta com o dia nem com o andar do ar. */
const LOOK = 97;
const [what = '1361', years = '25', arm = 'certo'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['certo', 'baralhado'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level(); w.teach(arm === 'baralhado');
  const from = years > 15 ? 15 : Math.floor(years / 2), n = { fruit: 0, meat: 0, hunt: 0 }, to = { fruit: 0, meat: 0, hunt: 0 }, day: Record<string, number[]> = {}, t0 = performance.now(); let blown = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t <= from * YEAR) { blown = w.sown.forgotten; continue; }
    if (t % LOOK === 0) for (const c of w.creatures) {
      const side = Math.sin(w.wind.angle + Math.PI - c.a), turn = c.out[1]!; if (Math.abs(side) < SIDEWAYS || !turn) continue; const p = airAt(c.x, c.y);
      for (const k of ['fruit', 'meat', 'hunt'] as const) if (sniffed(w.air![k]![p]!) >= SMELLS) { n[k]++; if (turn > 0 === side > 0) to[k]++; }
    }
    if (t % DAY === 0) for (const [k, v] of Object.entries({ gene: mean(w.creatures.map((c) => c.genome[G.learn]!)), sabem: mean(w.creatures.map((c) => learned(c.lore))), habitantes: w.creatures.length, arvores: w.trees.length, modos: waysOfLife(w.creatures) })) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), fruta: to.fruit / n.fruit, carne: to.meat / n.meat, cacadores: to.hunt / n.hunt, casosFruta: n.fruit, casosCarne: n.meat, levadas: (w.sown.forgotten - blown) / (years - from), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number | null) => v?.toFixed(3) ?? 'nada';
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'certo') && of(s, 'baralhado')); if (seeds.length < 2) return;
  for (const k of ['gene', 'sabem', 'fruta', 'carne', 'cacadores', 'casosFruta', 'casosCarne', 'levadas', 'habitantes', 'arvores', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'certo')[k]!), b = seeds.map((s) => of(s, 'baralhado')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, baralhado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
