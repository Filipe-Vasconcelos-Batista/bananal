/**
 * Uma floresta que se cruza ajusta-se mais depressa a um clima que mudou? Uma linha de JSON por ilha. Uso: matchmakers [semente] [anos] [braço] [ano da mudança] [quanto aquece] [enxames]
 *   braço: «cruza» (o pai é outra árvore) ou «sozinha» (escolhe-se o pai na mesma e com a mesma sorte, mas a semente leva os genes da própria mãe).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Durante os primeiros anos a ilha é a mesma nos dois braços, já com enxames e sem pólen, e as árvores ajeitam-se ao clima do sítio. Depois, no mesmo instante, o clima aquece em toda a
 * parte e entra o pólen. Com «presos» todos os enxames vivem de néctar, nos dois braços; com «livres» vivem do que calhar.
 * A medida: a distância média entre o gene do clima de cada árvore e o calor do sítio onde está, vista todos os dias desde a mudança até ao fim.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F, SORTS, splitOf, suits } from './engine/flora.ts';
import { BUG } from './engine/insects.ts';
import { asunder } from './engine/pollen.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '2061', years = '28', arm = 'cruza', turns = '8', warmer = '0.6', bugs = 'presos'] = process.argv.slice(2), LIMIT = 2.78, PAIRS = 5, ARMS = ['cruza', 'sozinha'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years, +turns * YEAR, +warmer); else table(what);

function run(seed: number, years: number, turn: number, warmer: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`); if (!(turn > 0 && turn < years * YEAR)) throw new Error('a mudança tem de cair a meio');
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.hive(); if (bugs === 'presos') tame(w);
  const day: Record<string, number[]> = {}, add = (k: string, v: number) => { if (!Number.isNaN(v)) (day[k] ??= []).push(v); }, path: number[][] = [], news: string[] = [], total = [0, 0, 0, 0, 0];
  const warmth = (t: { x: number; y: number }) => (w.heat(t.x, t.y) + 1) / 2, gap = () => mean(w.trees.map((t) => Math.abs(t.genes![F.clime]! - warmth(t)))); let split = '', before = 0, t0 = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === turn + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')} ${w.insects!.rng.join(' ')} ${w.trees.length} ${w.trees.reduce((a, x) => a + x.genes!.reduce((p, q) => p + q, 0), 0)}`; before = gap(); w.drift = warmer; w.treesRev++; w.pollinate(arm === 'sozinha'); t0 = performance.now(); }
    w.step(); for (const e of w.events) if (e.type === 'pólen' || e.type === 'tipos') news.push(`${neat(t / YEAR)} ${e.type}`); w.events.length = 0;
    if (t > turn && t % YEAR === 0) w.pollen!.last!.forEach((v, i) => { total[i]! += v; }); if (t % DAY) continue;
    const trees = w.trees; if (t > turn) { add('distancia', gap()); add('serve', mean(trees.map((x) => suits(x.genes![F.clime]!, warmth(x))))); add('visitadas', mean(trees.map((x) => x.bees ?? 0))); add('arvores', trees.length); add('bichos', w.creatures.length); add('especies', [...w.species.values()].filter((s) => s.recognised && s.count).length); add('doisPais', trees.filter((x) => x.kin?.length === 4).length / trees.length); }
    if (t % YEAR) continue; const all: number[] = []; for (let i = 0; i < trees.length; i++) for (let j = 0; j < i; j++) all.push(asunder(trees[i]!.genes!, trees[j]!.genes!));
    const parts = SORTS.map((k) => splitOf(trees.map((x) => x.genes![k]!), k === F.epoch) ? 1 : 0); if (t > turn) { add('variedade', mean(all)); add('tiposClima', parts[0]!); add('tiposEpoca', parts[1]!); } path.push([neat(gap()), trees.length, w.creatures.length, neat(mean(all)), neat(mean(trees.map((x) => x.bees ?? 0)))]);
  }
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), antes: before, fim: path.at(-1)![0], cruzadas: total[2]! / total[0]!, sementes: total[0]! / (years - turn / YEAR), nascidas: total[3]! / (years - turn / YEAR), anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR - turn) }));
}
/** Todos os enxames vivem só de néctar, e assim ficam. */
function tame(w: World): void { const bend = () => { for (const s of w.insects!.swarms) s.genes[BUG.diet] = 0; }, round = w['stepBugs'].bind(w); w['stepBugs'] = (b) => { round(b); bend(); }; bend(); }
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| distância/árvores/bichos/variedade/visitas por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['distancia', 'antes', 'fim', 'serve', 'variedade', 'tiposClima', 'tiposEpoca', 'cruzadas', 'doisPais', 'visitadas', 'sementes', 'nascidas', 'arvores', 'bichos', 'especies', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: cruza ${mean(pairs.map((p) => p[0])).toFixed(4)}, sozinha ${mean(pairs.map((p) => p[1])).toFixed(4)}, diferença ${m.toFixed(4)} (erro-padrão ${se.toFixed(4)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(4)}/${p[1].toFixed(4)}`).join(' ')}`);
    // Ajustar-se mais depressa é ter uma distância menor.
    if (k === 'distancia') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z < -LIMIT ? 'sim' : z > LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
