/**
 * Há mais quem viva nas duas coisas, terra e água, onde há poças que secam? Uma linha de JSON por ilha. Uso: pools [semente] [anos] [braço]
 *   braço: «pocas» (a lua, as marés vivas e mortas, e a água que fica nas covas) ou «oco» (a mesma lua, as mesmas marés e as mesmas covas, mas a areia bebe a água:
 *   para quem lá passa a cova é praia).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Quem está dentro de uma poça está na água, e só por isso já contava mais água no braço que as tem. Por isso o tempo passado em cima de uma cova, com água ou sem ela, não
 * conta para nada em nenhum dos dois. O resto do tempo de cada bicho, da nascença à morte, é na água (mar, rio ou lago, com a maré como está) ou em terra. Vive nas duas coisas
 * quem passa em cada uma pelo menos um quarto dele.
 * A medida: do tempo vivido ao pé das covas que secam, que parte é de quem vive nas duas coisas.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, TH, TW, YEAR } from './engine/config.ts';
import { REACH, SUN } from './engine/ebb.ts';
import { G } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

/** De quantos em quantos instantes se olha. Não acerta com a maré nem com o dia, para apanhar a água em todas as alturas. */
const LOOK = 70;
const [what = '2151', years = '30', arm = 'pocas'] = process.argv.slice(2), LAST = 10, BESIDE = 3, SEEN = 10, SHARE = 0.25, LIMIT = 2.78, PAIRS = 5, ARMS = ['pocas', 'oco'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`não conheço: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.irrigate(); w.salty = true; w.warm(); w.pasture(); w.swash(); w.wax();
  const m = w.moon!, end = years * YEAR, start = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; m.hollow = arm === 'oco'; w.step(); while (!m.cells.length && w.tick < DAY) w.step();
  // As que a maré morta não volta a encher são as que secam. A terra desta ilha não muda: são as do primeiro dia até ao fim.
  const e = w.terrain.elevation, drying = m.cells.filter((i) => e[i]! > w.sea + REACH * (1 - SUN)), hole = new Set(m.cells);
  const around = (of: readonly number[]) => Uint8Array.from({ length: TW * TH }, (_, i) => +of.some((j) => Math.hypot(i % TW - j % TW, Math.floor(i / TW) - Math.floor(j / TW)) <= BESIDE));
  const near = around(drying), coast = around([...e.keys()].filter((i) => Math.abs(e[i]! - w.sea) <= REACH));
  /** De cada bicho vivo: vezes visto, vezes na água, e nos últimos anos vezes visto ao pé das covas e no resto da costa. */
  interface Life { all: number; wet: number; near: number; far: number }
  const lives = new Map<number, Life>(), both = [0, 0], lived = [0, 0], day: Record<string, number[]> = {}, add = (k: string, v: number) => { (day[k] ??= []).push(v); }, path: number[] = []; let dipped = 0, looks = 0;
  const close = (l: Life): void => { if (l.all < SEEN) return; const s = l.wet / l.all, two = s >= SHARE && s <= 1 - SHARE; lived[0]! += l.near; lived[1]! += l.far; if (two) { both[0]! += l.near; both[1]! += l.far; } };
  while (w.tick < end) {
    w.step(); w.events.length = 0; const late = w.tick > end - LAST * YEAR;
    if (w.tick % LOOK === 0) {
      const now = new Set<number>(); for (const c of w.creatures) {
        now.add(c.id); let l = lives.get(c.id); if (!l) lives.set(c.id, l = { all: 0, wet: 0, near: 0, far: 0 }); const i = w.tileOf(c); if (late) looks++;
        if (hole.has(i)) { if (late && !w.covered(i) && m.deep[i]! > 0) dipped++; continue; }
        l.all++; if (w.covered(i) || w.now!.fresh[i]) l.wet++; if (late) if (near[i]) l.near++; else if (coast[i]) l.far++;
      }
      for (const [id, l] of lives) if (!now.has(id)) { close(l); lives.delete(id); }
    }
    if (w.tick % DAY) continue; if (late) { add('bichos', w.creatures.length); add('nadar', mean(w.creatures.map((c) => c.genome[G.aqua]!))); add('nadarPerto', mean(w.creatures.filter((c) => near[w.tileOf(c)]).map((c) => c.genome[G.aqua]!))); add('comAgua', drying.filter((i) => m.deep[i]! > 0 && !w.covered(i)).length); }
    if (w.tick % YEAR === 0) path.push(w.creatures.length);
  }
  for (const l of lives.values()) close(l); const last = Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v.filter((x) => !Number.isNaN(x)))]));
  console.log(JSON.stringify({ seed, arm, medida: both[0]! / lived[0]!, restoDaCosta: both[1]! / lived[1]!, tempoPerto: lived[0]! / looks, tempoEmPocas: dipped / looks, vistos: lived[0], ...last, covas: m.cells.length, secam: drying.length, anos: path, partida: `${start} ${m.cells.join(',')}`, ms: neat((performance.now() - t0) / end) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, '| bichos por ano', r.anos.join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha, ou não têm as mesmas covas`);
  for (const k of ['medida', 'restoDaCosta', 'tempoPerto', 'tempoEmPocas', 'vistos', 'bichos', 'nadar', 'nadarPerto', 'comAgua', 'covas', 'secam', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: poças ${mean(pairs.map((p) => p[0])).toFixed(4)}, oco ${mean(pairs.map((p) => p[1])).toFixed(4)}, diferença ${m.toFixed(4)} (erro-padrão ${se.toFixed(4)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'medida') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
