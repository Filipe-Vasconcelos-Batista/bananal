/**
 * Quem come e pisa o mato protege as árvores do fogo? Uma linha de JSON por ilha. Uso: embers [semente] [anos] [braço]
 *   braço: «certo» (o mato que se come ou se parte desaparece) ou «intacto» (come-se e pisa-se da mesma maneira, com o mesmo ganho e o mesmo gasto, mas o mato fica).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Nos primeiros cinco anos os dois braços são o certo, por isso a ilha é a mesma, bicho a bicho.
 * Para haver casos, a ilha começa com o mato já meio fechado e tem três vezes mais secas do que as outras. É igual nos dois braços.
 * A medida: das árvores que havia, a parte que morreu queimada por ano, em centésimos, do sexto ano em diante.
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
  if (!['certo', 'intacto'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); w.ignite(); w.droughts = 3; w.brush!.wood = w.brushCaps().map((v) => v * 0.6);
  const cork: number[] = [], late: number[] = [], path: (number | null)[][] = [], news: string[] = [], n: number[] = [], kinds: number[] = []; let split = '', burned = 0, killed = 0, stood = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.brushIdle = arm === 'intacto'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); for (const e of w.events) if (e.type === 'fogo') news.push(`${neat(t / YEAR)} ${e.data.casas} ${e.data.tempo}`); w.events.length = 0;
    if (t % DAY === 0) { const m = mean(w.trees.map((x) => x.genes![F.cork] ?? 0)); if (t > (years - LAST) * YEAR) late.push(m); if (t > TWINS * YEAR) { n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); } }
    if (t % YEAR) continue; const f = w.fire?.last ?? [0, 0, 0, 0]; if (t > TWINS * YEAR) { burned += f[1]; killed += f[3]; stood += w.trees.length; } const m = neat(mean(w.trees.map((x) => x.genes![F.cork] ?? 0))); cork.push(m); path.push([...f, w.brushCover(), w.trees.length, w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, queimadas: 100 * killed / stood, cortica: mean(late), ardeu: burned, terra: w.terrain.land.length, bichos: mean(n), especies: mean(kinds), caminho: cork, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = { seed: number; arm: string; queimadas: number; cortica: number; ardeu: number; terra: number; bichos: number; especies: number; caminho: number[]; anos: number[][]; noticias: string[]; partida: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row);
  for (const r of rows) console.log(r.seed, r.arm, 'árvores queimadas por ano (%)', r.queimadas.toFixed(2), 'cortiça', r.cortica.toFixed(4), 'ardeu', r.ardeu, 'de', r.terra, 'bichos', r.bichos.toFixed(0), 'espécies', r.especies.toFixed(1), '\n  cortiça por ano', r.caminho.join(' '), '\n  fogos, casas, árvores apanhadas, mortas, mato, árvores, bichos:', r.anos.map((a) => a.join('/')).join(' '), '\n  notícias', r.noticias.join('; '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const d = [...new Set(rows.map((r) => r.seed))].map((s) => ['certo', 'intacto'].map((a) => rows.find((r) => r.seed === s && r.arm === a)?.queimadas)).filter((p) => p[0] !== undefined && p[1] !== undefined).map((p) => p[0]! - p[1]!);
  if (d.length < 2) return; const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length);
  console.log(`\ndiferença ${m.toFixed(4)}, erro-padrão ${se.toFixed(4)}, ${(m / se).toFixed(2)} erros-padrão em ${d.length} pares: ${d.length < PAIRS ? 'são poucos pares' : m / se < -LIMIT ? 'sim' : m / se > LIMIT ? 'ao contrário' : 'não sei'}`);
}
