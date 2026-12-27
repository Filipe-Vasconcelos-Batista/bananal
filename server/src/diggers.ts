/**
 * Num mundo em que o chão treme, escava-se menos perto das bordas das placas? Uma linha de JSON por ilha. Uso: diggers [semente] [anos] [braço]
 *   braço: «treme» (a regra inteira) ou «oco» (as mesmas datas, as mesmas forças e o mesmo barulho, mas nada desaba, nada tomba, nada escorrega e não há ondas).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Contar tocas não servia: onde a terra treme há menos porque caíram. Conta-se o esforço, ou seja, a parte do tempo que se passa a escavar.
 * A medida: do tempo a escavar por bicho perto das bordas e longe delas, que parte é a de perto. Meio quer dizer que se escava tanto num lado como no outro.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, TH, TILE, TW, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { platesOf } from './engine/plates.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '2121', years = '30', arm = 'treme'] = process.argv.slice(2), LAST = 10, BESIDE = 6, LIMIT = 2.78, PAIRS = 5, ARMS = ['treme', 'oco'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`não conheço: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.irrigate(); w.salty = true; w.warm(); w.pasture(); w.burrow(); w.overgrow(); w.hark(); w.shatter(); w.tremble();
  const q = w.quakes!, end = years * YEAR, edge = platesOf(seed).seams.flatMap((s) => s.tiles), beside = Uint8Array.from({ length: TW * TH }, (_, i) => +edge.some((j) => Math.hypot(i % TW - j % TW, Math.floor(i / TW) - Math.floor(j / TW)) <= BESIDE)); q.harmless = arm === 'oco';
  /** De cada lado, primeiro longe e depois perto: instantes a escavar, instantes vividos em terra, e a soma do gene. */
  const digging = [0, 0], lived = [0, 0], gene = [0, 0], all: Record<string, number[]> = {}, add = (k: string, v: number) => { (all[k] ??= []).push(v); }, path: number[][] = [], shocks: number[] = []; let split = '', was = -1, dead = 0, caved = 0;
  while (w.tick < end) {
    w.step(); if (q.last && q.last.at !== was) { was = q.last.at; shocks.push(neat(q.last.force)); }
    for (const e of w.events) { if (e.type === 'ano') dead += +(e.data.terramoto ?? 0)!; if (e.type === 'terramoto') caved += +e.data.tocas!; } w.events.length = 0;
    if (w.tick > end - LAST * YEAR) for (const c of w.creatures) { const i = Math.floor(c.y / TILE) * TW + Math.floor(c.x / TILE); if (w.terrain.elevation[i]! <= w.sea) continue; const k = beside[i]!; lived[k]!++; gene[k]! += c.genome[G.dig]!; if (c.spade === w.tick) digging[k]!++; }
    if (w.tick % DAY) continue; if (!shocks.length) split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`;
    if (w.tick > end - LAST * YEAR) { const { holes } = w.burrows!; add('bichos', w.creatures.length); add('tocas', holes.length); add('tocasPerto', holes.filter((h) => beside[h.at]).length); }
    if (w.tick % YEAR === 0) path.push([w.creatures.length, w.burrows!.holes.length]);
  }
  const rate = digging.map((v, k) => v / lived[k]!), last = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, mean(v)]));
  console.log(JSON.stringify({ seed, arm, medida: rate[1]! / (rate[0]! + rate[1]!), escavaPerto: rate[1]! * 100, escavaLonge: rate[0]! * 100, genePerto: gene[1]! / lived[1]!, geneLonge: gene[0]! / lived[0]!, vividoPerto: lived[1]! / (lived[0]! + lived[1]!), ...last, terramotos: shocks.length, fortes: shocks.filter((f) => f >= 3).length, forca: neat(shocks.reduce((a, v) => a + v, 0)), mortos: dead, tocasCaidas: caved, anos: path, partida: split, abaloes: shocks.join(' '), ms: neat((performance.now() - t0) / end) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; abaloes: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, '| bichos/tocas por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && (q.partida !== r.partida || q.abaloes !== r.abaloes))) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha, ou não tremeram igual`);
  for (const k of ['medida', 'escavaPerto', 'escavaLonge', 'genePerto', 'geneLonge', 'vividoPerto', 'bichos', 'tocas', 'tocasPerto', 'mortos', 'tocasCaidas', 'terramotos', 'fortes', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: treme ${mean(pairs.map((p) => p[0])).toFixed(4)}, oco ${mean(pairs.map((p) => p[1])).toFixed(4)}, diferença ${m.toFixed(4)} (erro-padrão ${se.toFixed(4)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'medida') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z < -LIMIT ? 'sim' : z > LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
