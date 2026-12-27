/**
 * As árvores que perdem a folha aparecem mais nas terras frias? Uma linha de JSON por ilha. Uso: leaffall [semente] [anos] [braço]
 *   braço: «sua» (cada árvore vive com a sua queda) ou «trocada» (vive com a de outra árvore à sorte: o gene herda-se e muda, mas não lhe faz nada).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * O mundo tem equador: o meio é quente e as pontas são frias. A queda das primeiras árvores é ao acaso, de 0 a 1. Nos primeiros cinco anos os dois braços são o
 * trocado, por isso a ilha é a mesma, bicho a bicho. O frio estraga as folhas nos dois.
 * A medida: nas árvores feitas, a queda média no terço mais frio da terra menos a do terço mais quente, vista todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, TILE, TW, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { World, type Tree } from './engine/world.ts';

const [what = '2051', years = '30', arm = 'sua'] = process.argv.slice(2), TWINS = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5, ARMS = ['sua', 'trocada'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4, sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
const link = (p: (readonly [number, number])[]) => { const a = mean(p.map((x) => x[0])), b = mean(p.map((x) => x[1])), s = sd(p.map((x) => x[0])) * sd(p.map((x) => x[1])); return s ? mean(p.map((x) => (x[0] - a) * (x[1] - b))) / s : 0; };
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.gale(); w.crowd(); w.clear(); w.raise(); w.overwinter(true); spread(w, seed);
  const late = Math.max(TWINS, years - LAST) * YEAR, fall = (t: Tree) => t.genes![F.fall]!, grown = () => w.trees.filter((t) => !t.full), warmth = w.terrain.land.map((i) => w.heat((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE)).sort((a, b) => a - b), cool = warmth[Math.floor(warmth.length / 3)]!, hot = warmth[Math.floor(warmth.length * 2 / 3)]!;
  const third = (t: Tree) => { const h = w.heat(t.x, t.y); return h <= cool ? 0 : h >= hot ? 2 : 1; }, day: Record<string, number[]> = { diferenca: [], frio: [], quente: [], ligada: [], queda: [], difere: [], arvores: [], grandes: [], noFrio: [], noQuente: [], bichos: [], especies: [] }, fruit = [0, 0, 0, 0], path: number[][] = [], news: string[] = [];
  let split = '', frozen = 0, bare = 0; const bear = w['bear'].bind(w); w['bear'] = (...a: Parameters<typeof bear>) => { if (w.tick > late) fruit[w.season]!++; bear(...a); };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.fallAstray = arm === 'trocada'; split = `${w.creatures.length} ${w.nextId} ${w.trees.length} ${w.rng.s.join(' ')}`; } if (t === late + 1) frozen = w.frozen;
    w.step(); for (const e of w.events) if (e.type === 'inverno') news.push(`${neat(t / YEAR)} ${e.data.quantas} de ${e.data.total}`); w.events.length = 0; if (t % DAY) continue;
    const all = grown(), at = [0, 1, 2].map((k) => all.filter((x) => third(x) === k).map(fall)), gap = mean(at[0]!) - mean(at[2]!);
    if (t > late) {
      if (at[0]!.length && at[2]!.length) day.diferenca!.push(gap); if (at[0]!.length) day.frio!.push(mean(at[0]!)); if (at[2]!.length) day.quente!.push(mean(at[2]!)); day.ligada!.push(link(all.map((x) => [-w.heat(x.x, x.y), fall(x)] as const))); day.queda!.push(mean(all.map(fall))); day.difere!.push(sd(all.map(fall)));
      day.arvores!.push(w.trees.length); day.grandes!.push(all.length); day.noFrio!.push(at[0]!.length); day.noQuente!.push(at[2]!.length); day.bichos!.push(w.creatures.length); day.especies!.push([...w.species.values()].filter((s) => s.recognised && s.count).length); bare = Math.max(bare, w.trees.filter((x) => x.whole && x.crown! < x.whole / 2).length);
    }
    if (t % YEAR === 0) path.push([neat(mean(at[0]!)), neat(mean(at[2]!)), at[0]!.length, at[2]!.length, w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), ...Object.fromEntries(['primavera', 'verao', 'outono', 'inverno'].map((k, i) => [k, fruit[i]! / LAST])), gelada: (w.frozen - frozen) / LAST, despidas: bare, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/** As quedas de partida, ao acaso e de uma ponta à outra: a começar todas a zero, trinta anos mal chegavam para haver do que escolher. */
function spread(w: World, seed: number): void {
  const rng = new Rng(seed ^ 0x3c6ef372); for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.fall ? Math.round(rng.next() * 1000) / 1000 : v);
  for (let i = 0; i < w.nf; i++) w.fg[i * w.ng + F.fall] = Math.round(rng.next() * 1000) / 1000; w['lendFalls']();
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| queda no frio/no quente/árvores no frio/no quente/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['diferenca', 'frio', 'quente', 'ligada', 'queda', 'difere', 'arvores', 'grandes', 'noFrio', 'noQuente', 'despidas', 'primavera', 'verao', 'outono', 'inverno', 'gelada', 'bichos', 'especies', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: sua ${mean(pairs.map((p) => p[0])).toFixed(3)}, trocada ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'diferenca') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
