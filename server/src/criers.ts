/**
 * Vale a pena gritar? Uma linha de JSON por ilha. Uso: criers [semente] [anos] [braço]
 *   braço: «certo» (a regra) ou «trocado» (cada um ouve o que se grita ao pé de outro bicho, o mesmo durante algum tempo: grita-se e ouve-se o mesmo tanto, mas nada do que se ouve é dali).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços. Contam os últimos dez anos.
 *
 * Nos primeiros cinco anos são todos mudos, e por isso a ilha é a mesma nos dois braços, bicho a bicho.
 * A medida é a força média com que se grita, de 0 a 1, a contar com quem está calado. Gritar custa energia: se ninguém tirar nada disso, a voz deve apagar-se nos dois braços por igual.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, TILE, TW, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { voice } from './engine/shout.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '1851', years = '25', arm = 'certo'] = process.argv.slice(2), LATE = 10, TWINS = 5, LIMIT = 2.78, PAIRS = 5, HUNTS = 0.6, LEAST = 20;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, hunter = (c: Creature) => c.genome[G.diet]! > HUNTS;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (arm !== 'certo' && arm !== 'trocado') throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), rng = new Rng(seed ^ 0x2f6b1d07), late = Math.max(TWINS, years - LATE) * YEAR, t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); w.overgrow(); w.darken();
  let split = '', stock: Genome[] = [], added = 0; const day: Record<string, number[]> = {}, add = (k: string, v: number) => { if (!Number.isNaN(v)) (day[k] ??= []).push(v); }, path: number[] = [], dead: Record<string, number> = { fome: 0, velhice: 0, predacao: 0 };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; w.speak(arm === 'trocado'); }
    w.step(); for (const e of w.events) if (e.type === 'ano' && t > late) for (const k in dead) dead[k]! += +(e.data[k] ?? 0)!; w.events.length = 0;
    // Seguram-se 20 caçadores, da mesma maneira nos dois braços e com um dado à parte: sem isso quase não os há, e um grito de alarme não teria de que avisar.
    if (t % DAY === 0) { const now = w.creatures.filter(hunter); if (now.length) stock = now.map((c) => c.genome); for (let n = now.length; n < LEAST && stock.length; n++) { const k = rng.pick(w['ground']()); w.spawn(w['child'](rng.pick(stock), null), (k % TW + 0.5) * TILE, (Math.floor(k / TW) + 0.5) * TILE, null, 70); added++; } }
    if (t % 100) continue; const all = w.creatures, v = all.map((c) => voice(c.out[4]!)); if (w.shout && t % YEAR === 0) path.push(+mean(v).toFixed(3)); if (t <= late || !all.length) continue;
    add('voz', mean(v)); add('gritam', mean(v.map((x) => x ? 1 : 0))); add('bichos', all.length); add('cacadores', all.filter(hunter).length); add('especies', [...w.species.values()].filter((s) => s.recognised).length);
    // Com um caçador à vista e sem ele: quem não caça grita mais?
    const prey = all.filter((c) => !hunter(c)), near = prey.map((c) => all.some((o) => o !== c && hunter(o) && o.r > c.r && (o.x - c.x) ** 2 + (o.y - c.y) ** 2 < 120 ** 2)), of = (b: boolean) => mean(prey.filter((_, i) => near[i] === b).map((c) => voice(c.out[4]!))); add('comCacador', of(true)); add('semCacador', of(false));
  }
  const deaths = dead.fome! + dead.velhice! + dead.predacao!;
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), caca: dead.predacao! / deaths, chegaram: added, partida: split, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; partida: string; caminho: number[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), show = (v: number) => v.toFixed(4); for (const r of rows) console.log(r.seed, r.arm, r.caminho.join(' '));
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ['certo', 'trocado'].map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1]); for (const [a, b] of pairs) if (a.partida !== b.partida) throw new Error(`os dois braços de ${a.seed} não partiram da mesma ilha`);
  for (const k of ['voz', 'gritam', 'comCacador', 'semCacador', 'bichos', 'cacadores', 'especies', 'caca', 'chegaram', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`); if (k === 'voz') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
