/**
 * Os caçadores passam mais tempo escondidos quando podem atacar da toca? Uma linha de JSON por ilha. Uso: ambushers [semente] [anos] [braço]
 *   braço: «morde» (a regra) ou «inofensiva» (de dentro da toca pode morder-se na mesma e quem morde denuncia-se na mesma, mas não magoa ninguém).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { FITS } from './engine/burrows.ts';
import { surprises } from './engine/ambush.ts';
import { G } from './engine/genome.ts';
import { wayOf, World, type Creature } from './engine/world.ts';

const [what = '1791', years = '25', arm = 'morde'] = process.argv.slice(2), ARMS = ['morde', 'inofensiva'], LATE = 10, EACH = 20;
/** As garras de todos os que nascem do nada, nos dois braços: sem elas há poucas tocas, e a pergunta não é se as garras aparecem. */
const BORN = 0.5;
/** Caçadores ao mesmo tempo, em média, sem os quais uma ilha não conta, e o limite em erros-padrão para cinco pares. */
const LEAST = 10, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), late = Math.max(0, years - LATE) * YEAR, t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.acquaint(); w.level(); w.thrift(); w.alone = true; w.burrow(); w.lurk(arm === 'inofensiva');
  const spawn = w.spawn.bind(w); w.spawn = (g, x, y, parent, ...rest) => { if (!parent) { g = g.slice(); g[G.dig] = BORN; } return spawn(g, x, y, parent, ...rest); };
  // Tempo de bichos: ao todo, dentro de uma toca, e lá dentro de boca aberta. Primeiro os caçadores, depois os outros.
  const time = [[0, 0, 0], [0, 0, 0]], small = [0, 0], strikes = { all: 0, first: 0, hunters: 0, kills: 0 }, dead: Record<string, number> = {}, day: Record<string, number[]> = {}, path: number[][] = [], add = (k: string, v: number) => (day[k] ??= []).push(v); let news: number | null = null, looks = 0, span = [0, 0];
  const pounce = w['pounce'].bind(w), tally = w['tally'].bind(w);
  w['pounce'] = (c: Creature, o: Creature) => { if (w.tick > late) { strikes.all++; if (surprises(c, o, w.tick)) { strikes.first++; if (wayOf(c.genome) === 0) strikes.hunters++; } } return pounce(c, o); };
  w['tally'] = (c: Creature, o: Creature, harm: number) => { if (w.tick > late && o.health <= 0) strikes.kills++; tally(c, o, harm); };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) { if (e.type === 'emboscada') news = +(t / YEAR).toFixed(2); if (e.type === 'ano' && t > late) for (const k of ['fome', 'velhice', 'predacao']) dead[k] = (dead[k] ?? 0) + +(e.data[k] ?? 0)!; } w.events.length = 0;
    if (t % EACH === 0) for (const c of w.creatures) { const hunter = wayOf(c.genome) === 0; if (hunter) { span[0]!++; if (c.hid) span[1]!++; } if (t <= late) continue; const v = time[hunter ? 0 : 1]!; v[0]!++; if (hunter && c.r <= FITS) small[0]!++; if (c.hid) { v[1]!++; if (c.out[2]! > 0.3) v[2]!++; } }
    if (t > late && t % EACH === 0) looks++;
    if (t % YEAR === 0) { path.push([w.creatures.length, +(span[0]! / (YEAR / EACH)).toFixed(1), +(span[1]! / (span[0]! || 1)).toFixed(4), w.burrows!.holes.length]); span = [0, 0]; }
    if (t % DAY || t <= late) continue; add('habitantes', w.creatures.length); add('tocas', w.burrows!.holes.length); if (w.creatures.length) { add('garras', mean(w.creatures.map((c) => c.genome[G.dig]!))); add('tamanho', mean(w.creatures.map((c) => c.genome[G.size]!))); }
  }
  const [h, o] = time as [number[], number[]];
  console.log(JSON.stringify({ seed, arm, escondidos: h[1]! / h[0]!, espera: h[2]! / h[0]!, outros: o[1]! / o[0]!, cacadores: h[0]! / looks, cabem: small[0]! / h[0]!, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), ataques: strikes.first, deCacadores: strikes.hunters, dentadas: strikes.all, mortesDaToca: strikes.kills, mortos: dead, noticia: news, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; mortos: unknown; noticia: number | null };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'caçadores', show(r.cacadores!), 'escondidos', show(r.escondidos!), 'notícia', r.noticia, 'mortos', JSON.stringify(r.mortos));
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'morde'), of(s, 'inofensiva')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => r.cacadores! >= LEAST));
  for (const k of ['escondidos', 'espera', 'outros', 'cacadores', 'cabem', 'habitantes', 'tocas', 'garras', 'tamanho', 'ataques', 'deCacadores', 'dentadas', 'mortesDaToca', 'ms']) {
    const used = k === 'escondidos' ? full : pairs, a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: morde ${show(mean(a))}, inofensiva ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'escondidos') console.log(`  → ${used.length} pares: ${used.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
