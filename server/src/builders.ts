/**
 * Onde há quem faça represas há mais vida à volta? Uma linha de JSON por ilha. Uso: builders [semente] [anos] [braço] [ano da regra] [gene]
 *   braço: «prende» (os paus represam) ou «leva» (custam o mesmo e contam-se na mesma, mas a corrente leva-os e a água fica como estava).
 *   gene: «preso» (todos o têm a meio, sempre) ou «solto» (começam a meio, e daí em diante herda-se e muda), só para descrever.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Até entrar a regra a ilha é a mesma nos dois braços, bicho a bicho.
 * A medida: quantos bichos há fora do mar, em terra ou em água doce, vistos dez vezes por dia nos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, TILE, TW, YEAR } from './engine/config.ts';
import { LEAST } from './engine/dams.ts';
import { G } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { tileAt } from './engine/terrain.ts';
import { World } from './engine/world.ts';

const [what = '2081', years = '25', arm = 'prende', enters = '5', gene = 'preso'] = process.argv.slice(2), LAST = 10, LIMIT = 2.78, PAIRS = 5, HALF = 0.5, NEAR = 5 * TILE, ARMS = ['prende', 'leva'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years, +enters * YEAR); else table(what);

function run(seed: number, years: number, twins: number): void {
  if (!ARMS.includes(arm) || !['preso', 'solto'].includes(gene)) throw new Error(`não conheço: ${arm} ${gene}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.irrigate(); w.salty = true; w.pasture(); w.burrow(); w.overgrow();
  // Quem nasce traz sempre meio gene, se estiver preso. Se estiver solto, quem vem do nada traz o de um dos vivos, para não o apagar.
  const spawn = w.spawn.bind(w); w.spawn = (g, x, y, parent, ...rest) => {
    if (gene === 'preso' || !w.dams) { g = g.slice(); g[G.dam] = HALF; } else if (!parent && w.creatures.length) { g = g.slice(); g[G.dam] = w.creatures[(Math.imul(w.nextId, 0x9e3779b1) >>> 0) % w.creatures.length]!.genome[G.dam]!; } return spawn(g, x, y, parent, ...rest);
  }; for (const c of w.creatures) c.genome[G.dam] = HALF;
  const late = (years - LAST) * YEAR, all: Record<string, number[]> = {}, add = (k: string, v: number) => { all[k] ??= []; if (!Number.isNaN(v)) all[k]!.push(v); }, path: number[][] = [], news: string[] = [], dead: Record<string, number> = { sede: 0, fome: 0, velhice: 0, predacao: 0 }; let split = '', laid = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === twins + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')} ${w.trees.length} ${w.brush!.wood.reduce((a, v) => a + v, 0)}`; w.embank(arm === 'leva'); }
    w.step();
    for (const e of w.events) { if (e.type === 'represa') news.push(`${neat(t / YEAR)}: ${e.data.casas} casas`); if (e.type === 'ano' && t > late) { for (const k of Object.keys(dead)) dead[k]! += +(e.data[k] ?? 0)! / LAST; laid += w.dams!.last![0] / LAST; } } w.events.length = 0;
    const c = w.creatures, e = w.terrain.elevation, fresh = w.now!.fresh;
    if (t > late && t % (DAY / 10) === 0) {
      const d = w.dams!, heaps = [...d.heap.keys()].filter((i) => d.heap[i]! >= LEAST).map((i) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const); let out = 0, swim = 0, near = 0, bank = 0, pond = 0;
      for (const x of c) { const i = tileAt(x.x, x.y); if (fresh[i] || e[i]! > w.sea) { out++; if (fresh[i] === 2) swim++; if (w.now!.bank[i]) bank++; if (d.of.has(i)) pond++; if (heaps.some(([a, b]) => Math.hypot(a - x.x, b - x.y) <= NEAR)) near++; } }
      add('fora', out); add('agua', swim); add('perto', near); add('margem', bank); add('noCharco', pond); add('bichos', c.length); add('represas', d.pools.size); add('montes', heaps.length); add('charco', d.of.size); add('maior', Math.max(0, ...[...d.pools.values()].map((p) => p.length))); add('paus', d.heap.reduce((a, v) => a + v, 0));
      let river = 0, lake = 0; fresh.forEach((f, i) => { if (f === 1) river++; else if (f === 2 && !d.of.has(i)) lake++; }); add('rio', river); add('lago', lake);
      if (t % DAY === 0) { add('especies', [...w.species.values()].filter((s) => s.recognised && s.count).length); add('arvores', w.trees.length); add('mato', w.brushCover()!); add('tocas', w.burrows!.holes.length); add('obra', mean(c.map((x) => x.genome[G.dam]!))); add('tamanho', mean(c.map((x) => x.genome[G.size]!))); }
    }
    if (t % YEAR === 0) path.push([c.length, w.dams?.of.size ?? 0, neat(mean(c.map((x) => x.genome[G.dam]!)) || 0)]);
  }
  console.log(JSON.stringify({ seed, arm, gene, ...Object.fromEntries(Object.entries(all).map(([k, v]) => [k, mean(v)])), ...dead, postos: laid, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| bichos/casas de charco/gene por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['fora', 'bichos', 'especies', 'sede', 'fome', 'velhice', 'predacao', 'perto', 'margem', 'agua', 'noCharco', 'represas', 'montes', 'charco', 'maior', 'paus', 'postos', 'rio', 'lago', 'arvores', 'mato', 'tocas', 'obra', 'tamanho', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: prende ${mean(pairs.map((p) => p[0])).toFixed(3)}, leva ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'fora') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
