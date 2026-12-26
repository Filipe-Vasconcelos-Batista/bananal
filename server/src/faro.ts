/**
 * As árvores perfumam-se porque alguém responde? Uma linha de JSON por ilha. Uso: faro [semente] [anos] [braço]
 *   braço: «verdade» (a regra) ou «acaso» (o mesmo ar e o mesmo custo, mas os sentidos que dizem para onde fica a fruta têm o sinal tirado à sorte em cada pensamento).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { FAINTEST, foodSmell, SCENT, whiffAt } from './engine/perfume.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Quem tem fome, de quantos em quantos instantes se olha, quanto tempo se espera para ver para onde foi, e quanto tem de ter andado para contar. */
const HUNGRY = 0.6, LOOK = 300, WAIT = 40, MOVED = 5;
const [what = '1521', years = '25', arm = 'verdade'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['verdade', 'acaso'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true; w.scented(arm === 'acaso');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, yearly: number[] = [], t0 = performance.now(); let had = { ...w.sown }, hungry = 0, only = 0, moved = 0, up = 0, looking = false;
  let asked: { c: Creature; x: number; y: number; here: number }[] = [], fruit = w.air!.fruit, meat = w.air!.meat;
  const at = (c: Creature, x: number, y: number) => foodSmell(whiffAt(fruit, SCENT, x, y), whiffAt(meat, SCENT, x, y), c.genome[G.diet]!);
  const inner = w as unknown as { sense(c: Creature, inp: Float64Array): void }, sense = inner.sense;
  // Olha-se para o que cada um acabou de sentir: tem fome, não vê comida nenhuma, e cheira-lhe a que lhe serve.
  inner.sense = function (c, inp) { sense.call(this, c, inp); if (!looking || c.energy >= HUNGRY * c.emax) return; hungry++; fruit = w.air!.fruit; meat = w.air!.meat; if (inp[4] || inp[8]) return; const here = at(c, c.x, c.y); if (here >= FAINTEST) { only++; asked.push({ c, x: c.x, y: c.y, here }); } };
  for (let t = 1; t <= years * YEAR; t++) {
    const on = t > from * YEAR; looking = on && t % LOOK < 2;
    w.step(); w.events.length = 0; if (t === from * YEAR) had = { ...w.sown };
    if (t % YEAR === 0) yearly.push(Math.round(mean(w.trees.map((x) => x.genes![F.perfume]!)) * 1000) / 1000);
    // O ar troca de tabela a cada passo e nunca mexe na antiga: compara-se o sítio de agora com o de há pouco, no mesmo ar.
    if (on && t % LOOK === WAIT) { for (const { c, x, y, here } of asked) if (c.health > 0 && Math.hypot(c.x - x, c.y - y) >= MOVED) { moved++; if (at(c, c.x, c.y) > here) up++; } asked = []; }
    if (t % DAY || !on) continue;
    const p = w.trees.map((x) => x.genes![F.perfume]!), m = mean(p), pulp = (keep: (v: number) => boolean) => mean(w.trees.filter((x) => keep(x.genes![F.perfume]!)).map((x) => x.genes![F.pulp]!));
    for (const [k, v] of Object.entries({ perfume: m, polpaPerfumadas: pulp((v) => v > m), polpaOutras: pulp((v) => v <= m), arvores: w.trees.length, habitantes: w.creatures.length, modos: waysOfLife(w.creatures) })) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, years, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), sobe: up / (moved || 1), casos: moved, soCheiram: only / (hungry || 1), comidas: w.sown.eaten - had.eaten, esquecidas: w.sown.forgotten - had.forgotten, vento: w.sown.blown - had.blown, porAno: yearly }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'verdade') && of(s, 'acaso')); if (seeds.length < 2) return;
  for (const k of ['perfume', 'sobe', 'casos', 'soCheiram', 'polpaPerfumadas', 'polpaOutras', 'comidas', 'esquecidas', 'vento', 'arvores', 'habitantes', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'verdade')[k]!), b = seeds.map((s) => of(s, 'acaso')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: verdade ${show(mean(a))}, acaso ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
