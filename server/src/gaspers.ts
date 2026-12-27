/**
 * Depois de um mar sem ar há mais gente em terra? Uma linha de JSON por ilha. Uso: gaspers <semente> <pasta> [braço] [anos] [ano da erupção] [força]
 *   braço: «falta» (a regra inteira) ou «oco» (a mesma erupção e o mesmo ar, volta a volta, mas a falta dele não faz mal a ninguém). O «falta» corre primeiro: deixa na pasta a fita do ar que o «oco» lê.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Até à erupção a ilha é a mesma nos dois braços, bicho a bicho. Não há mais nenhum vulcão, nem este torna a acordar. Ninguém chega de fora.
 * A medida: quantos bichos há em terra, vistos uma vez por dia nos últimos dez anos.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DAY, TH, TILE, TW, YEAR } from './engine/config.ts';
import type { Crater } from './engine/craters.ts';
import { G } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { CH, CW, EVERY, HALFWAY } from './engine/seaair.ts';
import { World } from './engine/world.ts';

const [what = '2141', dir = '.', arm = 'falta', years = '30', bursts = '12', force = '14'] = process.argv.slice(2), LAST = 10, SOON = 3, LIMIT = 2.78, PAIRS = 5, ARMS = ['falta', 'oco'], PLOTS = CW * CH;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years, +bursts * YEAR); else table(what);

function run(seed: number, years: number, at: number): void {
  if (!ARMS.includes(arm)) throw new Error(`não conheço: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(), hollow = arm === 'oco', reel = `${dir}/${seed}.fita`; w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.irrigate(); w.salty = true; w.pasture(); w.burrow(); w.overgrow(); w.spring(); w.alone = true; w.crack(); w.aerate();
  const c = w.craters!, a = w.seaAir!, end = years * YEAR, all: Record<string, number[]> = {}, add = (k: string, v: number) => { (all[k] ??= []).push(v); }, path: number[][] = [], tape: Float32Array[] = [], played = hollow ? new Float32Array(new Uint8Array(readFileSync(reel)).buffer) : null; c.next = Infinity;
  let split = '', where = '', dead = 0, starved = 0, before = 0, worst = 0, days = 0, turns = 0;
  for (let t = 1; t <= end; t++) {
    if (t === at + 1) {
      split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')} ${w.trees.length} ${a.air.reduce((x, y) => x + y, 0)}`; let v: Crater | null = null; for (let k = 0; !v && k < 50; k++) v = c.open(w); if (!v) throw new Error('não há onde abrir');
      c.wake(w, v, +force); c.next = v.ends = Infinity; where = `${v.x},${v.y} ${v.sea ? 'mar' : 'terra'}`; if (played) { a.harmless = true; a.tape = () => played.subarray(turns * PLOTS, (turns + 1) * PLOTS); }
    }
    w.step(); if (c.all.length) c.all[0]!.next = Infinity; if (t > at && w.tick % EVERY === HALFWAY) { turns++; if (!hollow) tape.push(a.air.slice()); }
    for (const e of w.events) if (e.type === 'ano') { if (t <= at) before += +(e.data.ar ?? 0)!; else { dead += +(e.data.ar ?? 0)!; if (t <= at + SOON * YEAR) starved += +e.data.fome!; } } w.events.length = 0;
    if (t % DAY) continue; const land = w.creatures.filter((x) => w.terrain.elevation[Math.floor(x.y / TILE) * TW + Math.floor(x.x / TILE)]! > w.sea), n = w.creatures.length, sea = n - land.length;
    if (t > at) { const { all: m, none, block } = a.airless(); worst = Math.max(worst, block.length / m); days += +(none > 0); }
    const gene = (k: number) => mean(w.creatures.map((x) => x.genome[k]!)), see = (tag: string) => { add(`terra${tag}`, land.length); add(`mar${tag}`, sea); add(`parte${tag}`, land.length / Math.max(1, n)); if (n) { add(`agua${tag}`, gene(G.aqua)); add(`patas${tag}`, gene(G.legs)); add(`sangue${tag}`, gene(G.blood)); } };
    if (t > at - YEAR && t <= at) see('Antes'); if (t > at && t <= at + SOON * YEAR) see('Logo'); if (t > end - LAST * YEAR) { see(''); add('especies', [...w.species.values()].filter((s) => s.recognised && s.count).length); }
    if (t % YEAR === 0) path.push([land.length, sea]);
  }
  if (!hollow) { const film = new Float32Array(tape.length * PLOTS); tape.forEach((x, k) => film.set(x, k * PLOTS)); writeFileSync(reel, Buffer.from(film.buffer)); }
  console.log(JSON.stringify({ seed, arm, casas: TW * TH, onde: where, ...Object.fromEntries(Object.entries(all).map(([k, v]) => [k, neat(mean(v))])), mortosAntes: before, mortos: dead, fomeLogo: starved, maior: neat(worst * 100), dias: days, voltas: turns, anos: path, partida: split, ms: neat((performance.now() - t0) / end) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; onde: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, r.onde, '| em terra/no mar por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && (q.partida !== r.partida || q.onde !== r.onde))) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  // O relevo pode ser um pouco outro (a chuva leva terra onde não há mato), e com ele quais são manchas de mar: por isso o tamanho do buraco compara-se à vista e não se exige igual.
  for (const k of ['terra', 'mar', 'parte', 'terraAntes', 'marAntes', 'terraLogo', 'marLogo', 'parteLogo', 'agua', 'patas', 'sangue', 'aguaLogo', 'especies', 'mortosAntes', 'mortos', 'fomeLogo', 'maior', 'dias', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: falta ${mean(pairs.map((p) => p[0])).toFixed(3)}, oco ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(2)}/${p[1].toFixed(2)}`).join(' ')}`);
    if (k === 'terra') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
