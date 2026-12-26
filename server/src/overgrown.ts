/**
 * Num mundo com mato que tapa a vista, a caça e as espécies mudam? Uma linha de JSON por ilha. Uso: overgrown [semente] [anos] [braço]
 *   braço: «tapa» (a regra), «vidro» (o mesmo mato, com o mesmo crescimento, custo e comida, mas vê-se através dele) ou «sem» (a ilha sem mato, só para a afinação).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os anos depois do décimo: antes disso o mato ainda está a fechar.
 *
 * Nos primeiros cinco anos vê-se através do mato nos dois braços, por isso a ilha é a mesma, bicho a bicho. Depois, num deles, passa a tapar a vista.
 *
 * A medida é a parte das mortes que foi por caça.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '1761', years = '25', arm = 'tapa'] = process.argv.slice(2), EARLY = 10, TWINS = 5, ARMS = ['tapa', 'vidro', 'sem'], LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e3) / 1e3;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), late = Math.min(EARLY, years / 2) * YEAR, t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); let split = ''; if (arm !== 'sem') w.overgrow(true);
  const dead: Record<string, number> = { fome: 0, velhice: 0, predacao: 0 }, cleared = [0, 0, 0], day: Record<string, number[]> = {}, add = (k: string, v: number) => (day[k] ??= []).push(v), seen = new Map<number, [number, number]>(), path: number[][] = [], news: string[] = [];
  // Comida à vista: cada vez que um bicho pensa, se via alguma planta ou carne. Só observa.
  const look = { all: 0, food: 0, other: 0 }, sense = w.sense.bind(w); w.sense = (c, inp) => { sense(c, inp); if (w.tick <= late) return; look.all++; if (inp[5] || inp[6] || inp[9] || inp[10]) look.food++; if (inp[12] || inp[13]) look.other++; };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.brushClear = arm === 'vidro'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step();
    for (const e of w.events) {
      if (e.type === 'mato') news.push(`${t / YEAR} ${e.data.lado} ${e.data.anos}`); if (e.type !== 'ano') continue;
      const d = e.data, all = +d.fome! + +d.velhice! + +d.predacao!; if (t > late) for (const k in dead) dead[k]! += +d[k]!;
      const b = w.brush; if (b?.last && t > late) b.last.forEach((v, k) => { cleared[k]! += v; });
      path.push([w.brushCover() ?? 0, w.creatures.length, neat(+d.predacao! / (all || 1)), ...(b?.last ?? []).map(Math.round)]);
    }
    w.events.length = 0; if (t % DAY) continue;
    let named = 0; for (const s of w.species.values()) if (s.recognised) { named++; const x = seen.get(s.id); if (x) x[1] = t; else seen.set(s.id, [t, t]); }
    if (t <= late) continue; const n = w.creatures.length; add('bichos', n); add('especies', named); add('arvores', w.trees.length); if (!n) continue;
    for (const [k, i] of [['dieta', G.diet], ['tamanho', G.size], ['visao', G.vision]] as const) add(k, mean(w.creatures.map((c) => c.genome[i]!))); add('cacadores', w.creatures.filter((c) => c.genome[G.diet]! > 0.6).length);
    if (!w.brush) continue; const { land } = w.terrain, { wood } = w.brush; let shut = 0, bare = 0, sum = 0; for (const i of land) { sum += wood[i]!; if (wood[i]! >= 0.5) shut++; if (wood[i]! < 0.1) bare++; }
    add('mato', sum / land.length); add('fechado', shut / land.length); add('aberto', bare / land.length);
  }
  const all = dead.fome! + dead.velhice! + dead.predacao!;
  console.log(JSON.stringify({ seed, arm, caca: dead.predacao! / all, mortes: all, ...dead, aVista: look.food / look.all, alguem: look.other / look.all, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), dentes: cleared[0], peso: cleared[1], sombra: cleared[2], nomeadas: seen.size, duram5: [...seen.values()].filter(([a, b]) => b - a >= 5 * YEAR).length, partida: split, noticias: news, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; partida: string; noticias: string[]; caminho: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'mortes', r.mortes, 'notícias', r.noticias.join('; '), '\n  mato por ano', r.caminho.map((p) => p[0]).join(' '), '\n  bichos por ano', r.caminho.map((p) => p[1]).join(' '), '\n  caça por ano', r.caminho.map((p) => p[2]).join(' '));
  for (const r of rows) if (r.arm !== 'sem' && rows.some((q) => q.arm !== 'sem' && q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ARMS.slice(0, 2).map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1]);
  for (const k of ['caca', 'mortes', 'predacao', 'fome', 'velhice', 'aVista', 'alguem', 'bichos', 'cacadores', 'dieta', 'tamanho', 'visao', 'especies', 'nomeadas', 'duram5', 'arvores', 'mato', 'fechado', 'aberto', 'dentes', 'peso', 'sombra', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: tapa ${show(mean(a))}, vidro ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'caca') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim, há mais caça' : 'sim, há menos caça'}`);
  }
}
