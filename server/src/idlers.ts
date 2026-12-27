/**
 * Onde há menos comida, vive-se mais devagar? Uma linha de JSON por ilha. Uso: idlers [semente] [anos] [braço]
 *   braço: «escassa» (crescem menos fruta, erva e algas), «farta» (crescem mais) ou «cega» (a comida da escassa, mas o gene existe, muda e não faz nada ao corpo).
 *   Para afinar, também serve um número: quantas vezes o normal cresce a comida.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara a escassa com a farta, semente a semente.
 *
 * Nos primeiros cinco anos os braços são a mesma ilha, bicho a bicho, com a comida de sempre e sem o gene. Depois liga-se a regra e muda a comida, ao mesmo tempo.
 * A medida é a média do gene, de 0 a 1, em todos os bichos vivos, contada todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { BANANA, DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { WHOLE } from './engine/grass.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '1961', years = '30', arm = 'escassa'] = process.argv.slice(2), TWINS = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5;
/** Quantas vezes o normal cresce a comida em cada braço. */
const FOOD: Record<string, number> = { escassa: 0.5, farta: 2, cega: 0.5 };
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  const food = FOOD[arm] ?? +arm; if (!(food > 0)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); w.satiate(); w.rear();
  const day: Record<string, number[]> = {}, add = (k: string, v: number) => { (day[k] ??= []).push(v); }, path: number[][] = [], dead: Record<string, number> = { fome: 0, predacao: 0, velhice: 0, nasceram: 0 }; let split = '', eaten = 0, lived = 0, need = 0;
  w.dined = (_c, gain) => { eaten += gain; };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; w.dawdle(arm === 'cega'); w.harvest = food; }
    const late = t > (years - LAST) * YEAR; w.step();
    for (const e of w.events) if (e.type === 'ano') { if (late) for (const k in dead) dead[k]! += +(e.data[k] ?? 0)!; path.push([w.creatures.length, neat(mean(w.creatures.map((c) => c.genome[G.pace]!))), +e.data.fome!, +e.data.predacao!, +e.data.velhice!]); } w.events.length = 0;
    if (t % DAY) continue; const all = w.creatures, n = all.length; if (!late || !n) { eaten = 0; continue; }
    let fruit = 0; for (let i = 0; i < w['nf']; i++) if (w['fk'][i] === BANANA) fruit += w['foodEnergy'](i); let lawn = 0; for (const v of w.grass!.lawn) lawn += v * WHOLE;
    add('ritmo', mean(all.map((c) => c.genome[G.pace]!))); add('bichos', n); add('arvores', w.trees.length); add('reserva', mean(all.map((c) => c.energy / c.emax))); add('fruta', fruit / n); add('erva', lawn / n); add('tamanho', mean(all.map((c) => c.genome[G.size]!))); add('velocidade', mean(all.map((c) => c.genome[G.speed]!)));
    add('carne', mean(all.map((c) => c.genome[G.diet]!))); add('crescidos', mean(all.map((c) => +(c.stage >= 20)))); add('especies', [...w.species.values()].filter((s) => s.recognised).length); lived += n; need += eaten; eaten = 0;
  }
  const deaths = dead.fome! + dead.predacao! + dead.velhice!;
  console.log(JSON.stringify({ seed, arm, food, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), dias: day.ritmo?.length ?? 0, comeu: need / lived, fome: dead.fome! / deaths, cacados: dead.predacao! / deaths, velhos: dead.velhice! / deaths, crias: dead.nasceram! / (lived / (LAST * YEAR / DAY)) / LAST, anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))], of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'bichos/ritmo/fome/caça/velhice por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os braços de ${r.seed} não partiram da mesma ilha`);
  for (const [x, y] of [['escassa', 'farta'], ['escassa', 'cega']] as const) for (const k of ['ritmo', 'fruta', 'erva', 'comeu', 'reserva', 'crescidos', 'fome', 'cacados', 'velhos', 'crias', 'bichos', 'arvores', 'especies', 'tamanho', 'velocidade', 'carne', 'dias', 'ms']) {
    const pairs = seeds.map((s) => [of(s, x)?.[k], of(s, y)?.[k]]).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, v) => a + (v - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: ${x} ${show(mean(pairs.map((p) => p[0])))}, ${y} ${show(mean(pairs.map((p) => p[1])))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${show(p[0])}/${show(p[1])}`).join(' ')}`);
    if (k === 'ritmo' && y === 'farta') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
