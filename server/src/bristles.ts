/**
 * Onde há quem paste, a erva fica mais rija? Uma linha de JSON por ilha. Uso: bristles [semente] [anos] [braço]
 *   braço: «rija» (a rijeza segura a erva e fá-la alimentar menos) ou «cortado» (o gene herda-se, muda e custa o mesmo a crescer, mas não faz mais nada).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Numa ilha pequena quase ninguém pasta. Aqui, nos dois braços, todos nascem com o corpo de quem vive de erva, e as árvores dão um terço da fruta. O resto deles muda como sempre.
 * Nos primeiros cinco anos a erva não tem gene em nenhum dos braços, por isso a ilha é a mesma, bicho a bicho. Aí entra a regra, com a rijeza a zero.
 * A medida: a rijeza média, pesada pela erva que há em cada casa, vista todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { plots } from './engine/brush.ts';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { grazer } from './engine/grass.ts';
import { RAIN } from './engine/rain.ts';
import { tileAt } from './engine/terrain.ts';
import { toughness } from './engine/tussock.ts';
import { World } from './engine/world.ts';

const [what = '2011', years = '30', arm = 'rija'] = process.argv.slice(2), TWINS = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5, SCARCE = 3, ARMS = ['rija', 'cortado'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4, sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
const link = (p: (readonly [number, number])[]) => { const a = mean(p.map((x) => x[0])), b = mean(p.map((x) => x[1])), s = sd(p.map((x) => x[0])) * sd(p.map((x) => x[1])); return s ? mean(p.map((x) => (x[0] - a) * (x[1] - b))) / s : 0; };
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); herd(w);
  const late = Math.max(TWINS, years - LAST) * YEAR, day: Record<string, number[]> = { rija: [], casas: [], comida: [], intacta: [], dePe: [], bichos: [], pastam: [], tamanho: [], especies: [], arvores: [] }, path: number[][] = [], news: string[] = [];
  let split = '', turns = 0, energy = 0, all = 0, year = 0; const eaten = new Float32Array(w.terrain.elevation.length), tough = new Float32Array(eaten.length); let lately = new Float32Array(eaten.length);
  // Onde se pastou no último ano: serve para ver, dentro da mesma ilha, a erva que tem quem a coma e a que não tem.
  w.munched = (c, gain) => { const i = tileAt(c.x, c.y); year += gain; lately[i]! += gain; if (w.tick > late) { eaten[i]! += gain; energy += gain; } };
  w.dined = (_c, gain) => { if (w.tick > late) all += gain; };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; w.bristle(arm === 'cortado'); const seed = w['seedIn'].bind(w); w['seedIn'] = (g, lawn, i, pace) => { const was = g.tough[i]; seed(g, lawn, i, pace); if (g.tough[i] !== was) turns++; }; }
    w.step(); for (const e of w.events) if (e.type === 'rijeza') news.push(`${neat(t / YEAR)} ${e.data.rija}`); w.events.length = 0; if (t % DAY) continue;
    const lawn = w.grass!.lawn, gene = w.tussock?.tough, cap = w.lawnCaps();
    if (t > late && gene) {
      let v = 0, room = 0, mild = 0, n = 0, some = 0, few = 0, bitten = 0, spared = 0; const order = [...lately.keys()].filter((i) => cap[i]! > 0 && lawn[i]! > 0).sort((a, b) => lately[b]! - lately[a]!), half = Math.floor(order.length / 4);
      order.forEach((i, k) => { v += lawn[i]!; room += cap[i]!; mild += gene[i]!; n++; tough[i]! += gene[i]!; if (k < half) { some++; bitten += gene[i]!; } else if (k >= order.length - half) { few++; spared += gene[i]!; } });
      day.rija!.push(toughness(lawn, gene)); day.casas!.push(mild / n); day.comida!.push(bitten / some); day.intacta!.push(spared / few); day.dePe!.push(v / room);
      const c = w.creatures; day.bichos!.push(c.length); day.pastam!.push(c.filter((x) => grazer(x.menu)).length / Math.max(1, c.length)); day.tamanho!.push(mean(c.map((x) => x.genome[G.size]!))); day.especies!.push([...w.species.values()].filter((s) => s.recognised && s.count).length); day.arvores!.push(w.trees.length);
    }
    if (t % YEAR === 0) { let a = 0, b = 0; cap.forEach((v, i) => { a += lawn[i]!; b += v; }); path.push([neat(gene ? toughness(lawn, gene) : 0), neat(a / b), w.creatures.length, Math.round(year)]); year = 0; lately = new Float32Array(lately.length); }
  }
  const cap = w.lawnCaps(), a = plots(eaten, cap), b = plots(tough, cap), pairs = a.map((v, i) => [v, b[i]!] as const).filter((p) => p[0] >= 0 && p[1] >= 0);
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), ligada: link(pairs), daErva: energy / all, energia: energy / LAST, /** quantas vezes por ano muda a erva de uma casa, desde que há gene */ trocas: turns / cap.filter((v) => v > 0).length / (years - TWINS), anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/** Todos os que nascem são grandes, de terra e de verduras, e só uma em cada três frutas chega a cair. */
function herd(w: World): void {
  const spawn = w.spawn.bind(w), bear = w['bear'].bind(w); let n = 0; w['bear'] = (...a: Parameters<typeof bear>) => { if (n++ % SCARCE === 0) bear(...a); };
  w.spawn = (g, ...rest) => { g = g.slice(); g[G.size] = 0.9; g[G.diet] = 0.05; g[G.aqua] = 0.1; return spawn(g, ...rest); }; for (const c of w.creatures.splice(0)) w.spawn(c.genome, c.x, c.y, null, 200);
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| rijeza/de pé/bichos/energia pastada por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['rija', 'casas', 'comida', 'intacta', 'ligada', 'trocas', 'dePe', 'daErva', 'energia', 'pastam', 'bichos', 'tamanho', 'especies', 'arvores', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: rija ${mean(pairs.map((p) => p[0])).toFixed(3)}, cortado ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'rija') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
