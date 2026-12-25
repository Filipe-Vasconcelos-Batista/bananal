/**
 * Correr cansa: o que muda na ilha? Uma linha de JSON por ilha. Uso: breath [semente] [anos] [regra]
 *   regra: «ligado» (correr cansa e o gene escolhe como), «meio» (correr cansa da mesma maneira para todos: o gene muda, mas não
 *   faz nada) ou «desligado» (correr não cansa, e o gene também muda sem fazer nada)
 * Com a regra ligada faz-se no fim a prova direta: em cópias da ilha sorteia-se o gene a cada bicho, e conta-se quem deixa descendentes.
 */
import { Chases, type Chase } from './chase.ts';
import { DAY, SEASON, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World, type Creature } from './engine/world.ts';

const [seed = '661', years = '30', rule = 'ligado'] = process.argv.slice(2);
if (!['ligado', 'meio', 'desligado'].includes(rule)) throw new Error(`regra desconhecida: ${rule}`);
const w = new World(+seed), end = +years * YEAR, chases = new Chases(w);
w.breath = rule !== 'desligado'; w.breathEven = rule === 'meio'; w.breathMutates = true;

/** Quantos bichos são precisos para medir um grupo, e a partir de que ano se olha para o gene. */
const ENOUGH = 5, LATE = +years - 10;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
const hunter = (c: Creature) => c.genome[G.diet]! > 0.45, swims = (c: Creature) => c.genome[G.aqua]! > 0.6, gene = (c: Creature) => c.genome[G.breath]!;
const zero = () => ({ n: 0, away: 0, mean: 0, sprint: 0, last: 0, split: 0, speed: 0, wind: 0, spent: 0, force: 0 });
const groups = { cacadores: zero(), presas: zero(), nadadores: zero(), terrestres: zero() };
const days = { n: 0, all: 0, pop: 0, hunters: 0, swimmers: 0, landers: 0, species: 0 }, path: (number | null)[][] = [];
let kills = 0;

for (let t = 1; t <= end; t++) {
  w.step();
  for (const e of w.events) if (e.type === 'ano') kills += +e.data.predacao!;
  w.events.length = 0;
  if (t > LATE * YEAR) chases.watch();
  if (t % DAY) continue;
  const all = w.creatures, h = all.filter(hunter), prey = all.filter((c) => !hunter(c)), s = all.filter(swims);
  if (t > 3 * YEAR) { days.n++; days.pop += all.length; days.species += [...w.species.values()].filter((x) => x.recognised).length; if (h.length >= 5) days.hunters++; if (s.length >= 15) days.swimmers++; if (all.length - s.length >= 15) days.landers++; if (h.length >= 5 && s.length >= 15 && all.length - s.length >= 15) days.all++; }
  if (t % YEAR === 0) path.push([h, prey].map((v) => v.length >= ENOUGH ? mean(v.map(gene)) : null));
  if (t <= LATE * YEAR || t % SEASON) continue;
  for (const [k, v] of [['cacadores', h], ['presas', prey], ['nadadores', prey.filter(swims)], ['terrestres', prey.filter((c) => !swims(c))]] as const) {
    if (v.length < ENOUGH) continue;
    const o = groups[k], g = v.map(gene), low = g.filter((x) => x < 0.3).length / v.length, high = g.filter((x) => x > 0.7).length / v.length;
    o.n++; o.away += mean(g.map((x) => Math.abs(x - 0.5)))!; o.mean += mean(g)!; o.sprint += low; o.last += high; o.split += 4 * low * high;
    o.speed += mean(v.map((c) => c.genome[G.speed]!))!; o.wind += mean(v.map((c) => c.wind))!; o.spent += v.filter((c) => c.wind < 0.1).length / v.length; o.force += v.filter((c) => c.out[0]! > 0.5).length / v.length;
  }
}
const middle = (v: number[], p = 0.5) => v.length ? v.sort((a, b) => a - b)[Math.floor(v.length * p)]! : null;
const tell = (v: Chase[]) => { const ok = v.filter((c) => c.caught); return { n: v.length, presa: v.length ? ok.length / v.length : null, dura: mean(v.map((c) => c.ticks)), corre: mean(v.map((c) => c.run)), duraPresa: mean(ok.map((c) => c.ticks)), correPresa: mean(ok.map((c) => c.run)), dura90: middle(v.map((c) => c.ticks), 0.9), distancia: mean(v.map((c) => c.gap)), folego: mean(v.map((c) => c.wind)) }; };
const each = <T>(o: Record<string, T>, f: (v: T) => unknown) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const share = (n: number) => n / days.n;

/** Quantas cópias da ilha, durante quantos anos, e os três valores que se sorteiam em partes iguais dentro de cada grupo. */
const COPIES = 4, TRIAL = 1, LOTS = [0.1, 0.5, 0.9];
/** Que parte dos descendentes de cada grupo vem de quem recebeu cada valor. Sem seleção, um terço para cada. */
function trial(copy: number): (number[] | null)[] {
  const o = World.load(JSON.parse(JSON.stringify(w.save()))), dice = new Rng(+seed * 1000 + copy), line = new Map<number, number>();
  o.breathMutates = o.spontaneous = false; for (let i = 0; i <= copy; i++) o.rng.next();
  [o.creatures.filter(hunter), o.creatures.filter((c) => !hunter(c))].forEach((v, k) => {
    for (let i = v.length - 1; i > 0; i--) { const j = dice.int(i + 1); [v[i], v[j]] = [v[j]!, v[i]!]; }
    const from = dice.int(3); v.forEach((c, i) => { const lot = (i + from) % 3; c.genome[G.breath] = LOTS[lot]!; o['derive'](c); line.set(c.id, k * 3 + lot); });
  });
  let seen = o.nextId;
  for (let t = 0; t < TRIAL * YEAR; t++) { o.step(); o.events.length = 0; if (o.nextId > seen) { for (const c of o.creatures) if (c.id >= seen) line.set(c.id, line.get(c.parent)!); seen = o.nextId; } }
  const n = new Array<number>(6).fill(0); for (const c of o.creatures) n[line.get(c.id)!]!++;
  return [n.slice(0, 3), n.slice(3)].map((v) => { const all = v[0]! + v[1]! + v[2]!; return all ? v.map((x) => x / all) : null; });
}
const trials = rule === 'ligado' ? Array.from({ length: COPIES }, (_, k) => trial(k)) : [];
const share3 = (g: number) => { const v = trials.map((x) => x[g]).filter((x) => !!x); return v.length ? LOTS.map((_, i) => mean(v.map((x) => x![i]!))) : null; };
console.log(JSON.stringify({
  seed: +seed, rule, grupos: each(groups, (o) => o.n ? { ...each(o, (v) => v / o.n), n: o.n } : null), caminho: path, ger: w.maxGen,
  pop: share(days.pop), convivem: share(days.all), cacadores: share(days.hunters), nadadores: share(days.swimmers), terrestres: share(days.landers), especies: share(days.species), presasPorAno: kills / +years,
  prova: rule === 'ligado' ? { cacadores: share3(0), presas: share3(1), eram: [w.creatures.filter(hunter).length, w.creatures.filter((c) => !hunter(c)).length] } : null,
  perseguicoes: { todas: tell(chases.done), arranque: tell(chases.done.filter((c) => c.gene < 0.3)), meio: tell(chases.done.filter((c) => c.gene >= 0.3 && c.gene <= 0.7)), resistencia: tell(chases.done.filter((c) => c.gene > 0.7)) },
}));
