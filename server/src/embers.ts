/**
 * Numa ilha onde o mato arde, as árvores ganham cortiça? Uma linha de JSON por ilha. Uso: embers [semente] [anos] [braço]
 *   braço: «certo» (protege-as a cortiça delas) ou «trocado» (protege-as a de outra árvore à sorte, e o preço paga-o a dona). «sem» é a ilha sem fogo, só para descrever.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Nos primeiros cinco anos os dois braços são o trocado, por isso a ilha é a mesma, bicho a bicho.
 * Para haver casos, a ilha começa com o mato já meio fechado e tem três vezes mais secas do que as outras. É igual nos braços todos.
 * A medida: a cortiça média das árvores nos últimos cinco anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '1871', years = '25', arm = 'certo'] = process.argv.slice(2), TWINS = 5, LAST = 5, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['certo', 'trocado', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); if (arm === 'sem') w.overgrow(); else w.ignite(true); w.droughts = 3; w.brush!.wood = w.brushCaps().map((v) => v * 0.6);
  const cork: number[] = [], late: number[] = [], path: (number | null)[][] = [], news: string[] = [], n: number[] = [], kinds: number[] = []; let split = '', burned = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { if (w.fire) w.fire.astray = arm === 'trocado'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); for (const e of w.events) if (e.type === 'fogo') news.push(`${neat(t / YEAR)} ${e.data.casas} ${e.data.tempo}`); w.events.length = 0;
    if (t % DAY === 0) { const m = mean(w.trees.map((x) => x.genes![F.cork] ?? 0)); if (t > (years - LAST) * YEAR) late.push(m); if (t > TWINS * YEAR) { n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); } }
    if (t % YEAR) continue; const f = w.fire?.last ?? [0, 0, 0, 0]; burned += f[1]; const m = neat(mean(w.trees.map((x) => x.genes![F.cork] ?? 0))); cork.push(m); path.push([...f, w.brushCover(), w.trees.length, w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, cortica: mean(late), ardeu: burned, terra: w.terrain.land.length, bichos: mean(n), especies: mean(kinds), caminho: cork, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = { seed: number; arm: string; cortica: number; ardeu: number; terra: number; bichos: number; especies: number; caminho: number[]; anos: number[][]; noticias: string[]; partida: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row);
  for (const r of rows) console.log(r.seed, r.arm, 'cortiça', r.cortica.toFixed(4), 'ardeu', r.ardeu, 'de', r.terra, 'bichos', r.bichos.toFixed(0), 'espécies', r.especies.toFixed(1), '\n  cortiça por ano', r.caminho.join(' '), '\n  fogos, casas, árvores apanhadas, mortas, mato, árvores, bichos:', r.anos.map((a) => a.join('/')).join(' '), '\n  notícias', r.noticias.join('; '));
  for (const r of rows) if (r.arm !== 'sem' && rows.some((q) => q.arm !== 'sem' && q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const d = [...new Set(rows.map((r) => r.seed))].map((s) => ['certo', 'trocado'].map((a) => rows.find((r) => r.seed === s && r.arm === a)?.cortica)).filter((p) => p[0] !== undefined && p[1] !== undefined).map((p) => p[0]! - p[1]!);
  if (d.length < 2) return; const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length);
  console.log(`\ndiferença ${m.toFixed(4)}, erro-padrão ${se.toFixed(4)}, ${(m / se).toFixed(2)} erros-padrão em ${d.length} pares: ${d.length < PAIRS ? 'são poucos pares' : m / se > LIMIT ? 'sim' : 'não sei'}`);
}
