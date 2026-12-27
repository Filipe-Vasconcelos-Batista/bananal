/**
 * Aprendem a evitar a fruta que faz mal? Uma linha de JSON por ilha. Uso: tasters [semente] [anos] [braço]
 *   braço: «certo» (a regra), «trocado» (o mesmo veneno, mas o de cada fruta é o de outra árvore à sorte, e por isso a cor não diz nada),
 *   «degrau» (árvores e bichos livres, que partem todos de genes pequenos à sorte: conta-se quem deixa filhos) ou «sem» (sem a regra, para o custo).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 *
 * Nos braços «certo» e «trocado» as árvores estão seguras, da mesma maneira: cada uma nasce com uma das seis cores à sorte, e em três dessas cores a fruta
 * tem todo o veneno que pode ter, nas outras três nenhum. Nos primeiros cinco anos os dois braços são «trocado», bicho a bicho. Depois só um passa a «certo».
 *
 * A medida é quanto a opinião puxa um cérebro para a fruta. Pega-se em cada bicho que tem uma banana como planta mais próxima, com tudo o que está a sentir,
 * e troca-se só a opinião: boa e má. Vê-se quanto mais anda e vira para a fruta quando é boa. Positivo é ir atrás da que tem por boa e largar a que tem por má.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { G, NI, NO, think } from './engine/genome.ts';
import { FAMILIES } from './engine/insects.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { World, type Creature, type Tree } from './engine/world.ts';

const [what = '1841', years = '25', arm = 'certo'] = process.argv.slice(2), LATE = 10, TWINS = 5, ARMS = ['certo', 'trocado', 'degrau', 'sem'], LIMIT = 2.78, PAIRS = 5, BANANA = 1;
/** De quantos em quantos instantes se mede, a opinião com que se prova cada cérebro, e bichos em média sem os quais um par não conta. */
const EACH = 1000, PROBE = 0.5, ENOUGH = 20;
/** No degrau: em que ano começam os genes pequenos, e até quanto vão. */
const START = 2, SMALL = 0.3;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
const bad = (hue: number) => Math.floor(hue * FAMILIES + 0.5) % FAMILIES % 2;

function island(seed: number): World { const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); return w; }
/** Quanto a opinião puxa este cérebro para a fruta que tem à frente, ou nada se a planta mais próxima não é uma banana. Não gasta a sorte da ilha. */
function pull(w: World, c: Creature): number {
  const at = NI + w['extra'].findIndex((e) => e.name === 'fruta: opinião'), inp = new Float64Array(w['inp'].length), a = new Float32Array(NO), b = new Float32Array(NO), rng = w.rng, p = w.poison!, real = p.view, luck = new Rng([...rng.s]); let fruit = false;
  w['index'](); p.view = () => { fruit = true; return 0; }; w.rng = luck; w.sense(c, inp); w.rng = rng; p.view = real; if (!fruit) return NaN;
  inp[at] = PROBE; think(c.mind, inp, a); inp[at] = -PROBE; think(c.mind, inp, b); return (a[1]! - b[1]!) * inp[5]! + (a[0]! - b[0]!) * inp[6]!;
}

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = island(seed), held = arm === 'certo' || arm === 'trocado', luck = new Rng(seed ^ 0x3c1a55e7), late = (held ? Math.max(TWINS, years - LATE) : START) * YEAR, day: Record<string, number[]> = {}, path: number[][] = [], add = (k: string, v: number) => { if (!Number.isNaN(v)) (day[k] ??= []).push(v); };
  const known = new WeakSet<Tree>(), dead: Record<string, number> = { fome: 0, velhice: 0, predacao: 0, veneno: 0 }, ate = { all: 0, bad: 0 }, step = { tree: [] as number[], liver: [] as number[] }; let split = '', newest = 0, on = false;
  /** Cor à sorte, e o veneno que essa cor traz. Só as que nasceram agora. */
  const hold = () => { for (const t of w.trees) if (!known.has(t)) { known.add(t); const g = [...t.genes!]; g[F.hue] = luck.next(); g[F.poison] = bad(g[F.hue]!); t.genes = g; } };
  if (held) { w.taint(true); hold(); for (let i = 0; i < w['nf']; i++) if (w['fk'][i] === BANANA) { const hue = luck.next(); w['fg'][i * w.ng + F.hue] = hue; w['fg'][i * w.ng + F.poison] = bad(hue); } }
  const eat = w['ingest'].bind(w); w['ingest'] = (c, p, i, part, meal) => { if (on && w['fk'][i] === BANANA) { const n = w['toxin'](i, part), whole = w['pulp'](i) * part; ate.all += whole; ate.bad += n; } eat(c, p, i, part, meal); };
  // De quem é filha cada árvore que nasce, comparada com a média das que estão vivas: positivo é o gene deixar mais filhas.
  if (arm === 'degrau') { const sprout = w.sprout.bind(w); w.sprout = (x, y, mother, tall, crown) => { const m = mean(w.trees.map((t) => t.genes![F.poison]!)), ok = sprout(x, y, mother, tall, crown); if (ok && on && mother) step.tree.push(mother[F.poison]! - m); return ok; }; }
  const t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    if (held && t === TWINS * YEAR + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; w.poison!.astray = arm === 'trocado'; }
    if (arm === 'degrau' && t === START * YEAR + 1) { w.taint(); for (const x of w.trees) { const g = [...x.genes!]; g[F.poison] = luck.next() * SMALL; x.genes = g; } for (const c of w.creatures) { c.genome[G.liver] = luck.next() * SMALL; w['derive'](c); } newest = w.nextId; }
    on = t > late; w.step(); if (held) hold();
    if (w.poison && on) { const livers = mean(w.creatures.map((c) => c.genome[G.liver]!)); for (const c of w.creatures) if (c.id >= newest && c.parent) { const m = w.byId.get(c.parent); if (m) step.liver.push(m.genome[G.liver]! - livers); } }
    newest = w.nextId;
    for (const e of w.events) if (e.type === 'ano') { const d = e.data; if (on) for (const k in dead) dead[k]! += +(d[k] ?? 0)!; if (w.poison) path.push([w.creatures.length, w.trees.length, neat(mean(w.creatures.map((c) => c.genome[G.liver]!))), neat(mean(w.trees.map((x) => x.genes![F.poison]!))), neat(mean(w.creatures.map((c) => pull(w, c)).filter((v) => !Number.isNaN(v))))]); } w.events.length = 0;
    if (t % EACH || !on || !w.creatures.length) continue;
    const list = w.creatures; add('bichos', list.length); add('arvores', w.trees.length); add('especies', [...w.species.values()].filter((s) => s.recognised).length); if (!w.poison) continue; w['index']();
    const all = list.map((c) => pull(w, c)).filter((v) => !Number.isNaN(v)); add('puxa', mean(all)); add('forca', mean(all.map(Math.abs))); add('figado', mean(list.map((c) => c.genome[G.liver]!))); add('levam', mean(list.map((c) => w.poison!.of(c.id) > 0.01 ? 1 : 0)));
    let sum = 0, foul = 0; for (let i = 0; i < w['nf']; i++) if (w['fk'][i] === BANANA) { const n = w['pulp'](i); sum += n; foul += w['toxin'](i, 1); } add('oferta', sum ? foul / sum : NaN);
  }
  const deaths = Object.values(dead).reduce((a, b) => a + b, 0), out = Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), se = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + (x - mean(v)) ** 2, 0) / (v.length - 1) / v.length);
  console.log(JSON.stringify({ seed, arm, ...out, comida: ate.bad / ate.all, foge: out.oferta! - ate.bad / ate.all, porVeneno: dead.veneno! / deaths, mortes: deaths, ...dead, degrauFigado: mean(step.liver), erroFigado: se(step.liver), crias: step.liver.length, ...(arm === 'degrau' && { degrauArvore: mean(step.tree), erroArvore: se(step.tree), filhas: step.tree.length }), partida: split, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}

function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; partida: string; caminho: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row).filter((r) => r.arm === 'certo' || r.arm === 'trocado'), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, '\n  bichos por ano', r.caminho.map((p) => p[0]).join(' '), '\n  fígado por ano', r.caminho.map((p) => p[2]).join(' '), '\n  a opinião puxa, por ano', r.caminho.map((p) => p[4]).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ['certo', 'trocado'].map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1] && p.every((r) => r!.bichos! >= ENOUGH));
  for (const k of ['puxa', 'forca', 'foge', 'comida', 'oferta', 'porVeneno', 'veneno', 'mortes', 'figado', 'degrauFigado', 'levam', 'bichos', 'arvores', 'especies', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'puxa') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
if (Number.isInteger(+what)) run(+what, +years); else table(what);
