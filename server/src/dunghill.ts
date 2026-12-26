/**
 * O estrume faz com que se pasta nos mesmos sítios durante mais tempo? Uma linha de JSON por ilha. Uso: dunghill [semente] [anos] [braço]
 *   braço: «certo» (cada um larga onde está) ou «trocado» (larga onde está outro, sempre o mesmo: o chão gasta-se e recebe a mesma conta, mas noutro sítio).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Nos primeiros cinco anos os dois braços são o trocado, por isso a ilha é a mesma, bicho a bicho.
 * A medida: em cada pedaço de 8 casas por 8, a energia de plantas que lá se comeu num ano. A ligação (Pearson) entre esse mapa e o de cinco anos depois, em média.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { PLOT, plots } from './engine/brush.ts';
import { TW, YEAR } from './engine/config.ts';
import { PROTEIN } from './engine/quality.ts';
import { RAIN } from './engine/rain.ts';
import { tileAt } from './engine/terrain.ts';
import { World } from './engine/world.ts';

const [what = '1831', years = '25', arm = 'certo'] = process.argv.slice(2), TWINS = 5, FROM = 8, LATER = 5, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
const tie = (a: number[], b: number[]) => { const p = mean(a), q = mean(b); return mean(a.map((x, i) => (x - p) * (b[i]! - q))) / (sd(a) * sd(b)); };
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (arm !== 'certo' && arm !== 'trocado') throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); w.infest(); w.manure(true);
  let split = '', eaten = new Float32Array(w.terrain.elevation.length); const maps: number[][] = [], chem: number[] = [], n: number[] = [], lawn: number[] = [], kinds: number[] = [], back: number[] = [], news: string[] = [], where: number[] = [];
  w.dined = (c, _gain, fare, raw) => { const i = tileAt(c.x, c.y); if (fare !== PROTEIN && w.terrain.elevation[i]! > w.sea) eaten[i]! += raw; };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w['dungAstray'] = arm === 'trocado'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); for (const e of w.events) if (e.type === 'estrume') news.push(`${t / YEAR} ${e.data.vezes}`); w.events.length = 0; if (t % YEAR) continue;
    const { land } = w.terrain, cap = Float32Array.from(w.terrain.elevation, (v) => v > w.sea ? 1 : 0); maps.push(plots(eaten, cap)); eaten = new Float32Array(eaten.length);
    const c = land.map((i) => w.dung!.chem[i]!); chem.push(sd(c)); where.push(tie(c, land.map((i) => w.grass!.lawn[i]!))); back.push(mean(c)); n.push(w.creatures.length); lawn.push(mean(land.map((i) => w.grass!.lawn[i]!))); kinds.push([...w.species.values()].filter((s) => s.recognised && s.count).length);
  }
  const ties: number[] = []; for (let y = FROM; y + LATER < maps.length; y++) { const ok = maps[y]!.map((v, i) => [v, maps[y + LATER]![i]!] as const).filter(([a, b]) => a >= 0 && b >= 0); ties.push(tie(ok.map((p) => p[0]), ok.map((p) => p[1]))); }
  const late = (v: number[]) => mean(v.slice(FROM));
  console.log(JSON.stringify({ seed, arm, teima: mean(ties), pedacos: maps[0]!.filter((v) => v >= 0).length, manchas: late(chem), chao: late(back), comErva: late(where), erva: late(lawn), bichos: late(n), especies: late(kinds), partida: split, noticias: news, lado: Math.ceil(TW / PLOT), ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; partida: string; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), show = (v: number) => v.toFixed(4);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ['certo', 'trocado'].map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1]);
  for (const [a, b] of pairs) if (a.partida !== b.partida) throw new Error(`os dois braços de ${a.seed} não partiram da mesma ilha`); for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; '));
  for (const k of ['teima', 'manchas', 'chao', 'comErva', 'erva', 'bichos', 'especies', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')}`); if (k === 'teima') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
