/**
 * Quem cheira fruta no vento vira-se para o lado de onde ele vem? Uma linha de JSON por ilha. Uso: nose [semente] [anos] [braço]
 *   braço: «vento» (a regra) ou «trocado» (a mesma ilha, com o mesmo cheiro, mas cada um sente o vento de um lado errado, outro em cada dia).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { airAt, sniffed } from './engine/breeze.ts';
import { DAY, YEAR } from './engine/config.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Quanto tem de cheirar, e quanto de lado tem de vir o vento, para o caso contar. */
const SMELLS = 0.2, SIDEWAYS = 0.3;
/** De quantos em quantos instantes se olha. Não acerta com o dia nem com o andar do ar. */
const LOOK = 97;
const [what = '1321', years = '25', arm = 'vento'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['vento', 'trocado'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); w.gale(arm === 'trocado');
  const from = years > 15 ? 15 : Math.floor(years / 2), n = { fruit: 0, meat: 0 }, to = { fruit: 0, meat: 0 }, day: Record<string, number[]> = {}, t0 = performance.now(); let blown = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t <= from * YEAR) { blown = w.sown.forgotten; continue; }
    if (t % LOOK === 0) for (const c of w.creatures) {
      const side = Math.sin(w.wind.angle + Math.PI - c.a), turn = c.out[1]!; if (Math.abs(side) < SIDEWAYS || !turn) continue; const p = airAt(c.x, c.y);
      for (const k of ['fruit', 'meat'] as const) if (sniffed(w.air![k][p]!) >= SMELLS) { n[k]++; if (turn > 0 === side > 0) to[k]++; }
    }
    if (t % DAY === 0) for (const [k, v] of Object.entries({ habitantes: w.creatures.length, arvores: w.trees.length, modos: waysOfLife(w.creatures) })) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), fruta: to.fruit / n.fruit, carne: to.meat / n.meat, casosFruta: n.fruit, casosCarne: n.meat, levadas: (w.sown.forgotten - blown) / (years - from), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'vento') && of(s, 'trocado')); if (seeds.length < 2) return;
  for (const k of ['fruta', 'carne', 'casosFruta', 'casosCarne', 'levadas', 'habitantes', 'arvores', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'vento')[k]!), b = seeds.map((s) => of(s, 'trocado')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: vento ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
