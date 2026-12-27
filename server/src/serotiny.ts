/**
 * Onde há fogo, compensa a uma árvore guardar sementes à espera dele? Uma linha de JSON por ilha. Uso: serotiny [semente] [anos] [braço]
 *   braço: «sua» (cada árvore guarda sementes conforme a sua espera) ou «trocada» (guarda conforme a de outra árvore à sorte: o gene herda-se e muda, mas não lhe
 *   faz nada, nem bem nem mal). Nos dois as pinhas custam o mesmo e o fogo abre-as.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * A ilha é a da experiência da pressa e do fogo (ver tinder.ts), com o mato que se come a ficar como estava, para haver o que arder. A espera das primeiras árvores
 * é ao acaso, baixa em quase todas e alta em algumas. Nos primeiros anos, os TWINS, os dois braços são o trocado, por isso a ilha é a mesma, bicho a bicho.
 * A medida: a espera média de todas as árvores, vista todos os dias dos últimos cinco anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { held } from './engine/cones.ts';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { World, type Tree } from './engine/world.ts';

const [what = '2091', years = '25', arm = 'sua'] = process.argv.slice(2), TWINS = 3, LAST = 5, LIMIT = 2.78, PAIRS = 5, ARMS = ['sua', 'trocada'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4, bide = (t: Tree) => t.genes![F.bide]!;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.gale(); w.crowd(); w.clear(); w.raise(); w.ignite(); w.seal(true); spread(w, seed);
  w.droughts = 3; w.brush!.wood = w.brushCaps().map((v) => v * 0.6); w.brushIdle = true;
  const day: Record<string, number[]> = {}, add = (k: string, v: number) => (day[k] ??= []).push(v), path: number[][] = [], news: string[] = [], late = (years - LAST) * YEAR, sum: Record<string, number> = { fogos: 0, casas: 0, apanhadas: 0, ardidas: 0, fechadas: 0, caducas: 0, soltas: 0, dePinhas: 0 }, all = { ...sum }, known = new WeakSet<Tree>(w.trees);
  let split = '', before = 0, born = 0; const own: number[] = [], other: number[] = [];
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.bideAstray = arm === 'trocada'; split = `${w.creatures.length} ${w.nextId} ${w.trees.length} ${w.rng.s.join(' ')} ${w.cones!.rng.join(' ')}`; before = mean(w.trees.map(bide)); }
    w.step(); for (const e of w.events) if (e.type === 'pinhas') news.push(`${neat(t / YEAR)} ${e.data.quantas}`); w.events.length = 0;
    // Só para descrever: a espera de quem nasce de uma pinha, e a de quem nasce de outra maneira.
    if (t % 100 === 0) for (const x of w.trees) if (!known.has(x)) { known.add(x); if (t > TWINS * YEAR) { born++; (x.risen === undefined ? other : own).push(bide(x)); } }
    if (t > late && t % DAY === 0) {
      add('espera', mean(w.trees.map(bide))); add('arvores', w.trees.length); add('guardadas', mean(w.trees.map((x) => held(x.cones)))); add('filhasDoFogo', w.trees.filter((x) => x.risen !== undefined).length / w.trees.length);
      add('cortica', mean(w.trees.map((x) => x.genes![F.cork]!))); add('pressa', mean(w.trees.map((x) => x.genes![F.haste]!))); add('mato', w.brushCover()!); add('bichos', w.creatures.length); add('especies', [...w.species.values()].filter((s) => s.recognised && s.count).length);
    }
    if (t % YEAR) continue; const f = w.fire!.last!, c = w.cones!.last!, got = { fogos: f[0], casas: f[1], apanhadas: f[2], ardidas: f[3], fechadas: c[0], caducas: c[1], soltas: c[2], dePinhas: c[3] };
    for (const [k, v] of Object.entries(got)) { if (t > late) sum[k]! += v / LAST; if (t > TWINS * YEAR) all[k]! += v / (years - TWINS); } path.push([neat(mean(w.trees.map(bide))), w.trees.length, f[0], f[1], f[2], f[3], c[2], c[3], w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), ...sum, antes: before, nasceram: born / (years - TWINS), esperaDasPinhas: mean(own), esperaDasOutras: mean(other), sempre: all, terra: w.terrain.land.length, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/** A espera de uma árvore da partida: vai de 0 a 1, metade tem menos de 0,125 e a média é 0,25. */
function first(rng: Rng): number { return Math.round(rng.next() ** 3 * 1000) / 1000; }
/** A começar todas a zero, em tão poucos anos quase não havia do que escolher. */
function spread(w: World, seed: number): void {
  const rng = new Rng(seed ^ 0x71c94a2b); for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.bide ? first(rng) : v);
  for (let i = 0; i < w.nf; i++) w.fg[i * w.ng + F.bide] = first(rng); w['lendBides']();
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| espera/árvores/fogos/casas/apanhadas/mortas/sementes soltas/nascidas delas/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['espera', 'antes', 'esperaDasPinhas', 'esperaDasOutras', 'fogos', 'casas', 'apanhadas', 'ardidas', 'fechadas', 'caducas', 'soltas', 'dePinhas', 'nasceram', 'filhasDoFogo', 'guardadas', 'arvores', 'cortica', 'pressa', 'mato', 'bichos', 'especies', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: sua ${mean(pairs.map((p) => p[0])).toFixed(3)}, trocada ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'espera') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
