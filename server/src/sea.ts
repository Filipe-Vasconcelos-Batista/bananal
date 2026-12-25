/**
 * O que faz um mar que sobe e desce? Uma linha de JSON por ilha. Uso: sea [semente] [anos] [mar]
 *   mar: «vivo» (sobe e desce), «parado» (o mesmo terreno, com o mar de hoje) ou «barcas» (sobe e desce, mas enquanto a terra
 *   está partida trocam-se todos os dias de lugar alguns bichos dos dois lados: a mesma terra a menos, sem a separação)
 */
import { DAY, SEASON, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { tileAt } from './engine/terrain.ts';
import { pieces, seaAt } from './engine/tide.ts';
import { wayOf, World, type Creature } from './engine/world.ts';
import { banks, division, ENOUGH, lander } from './sides.ts';

const [seed = '561', years = '43', rule = 'vivo'] = process.argv.slice(2);
if (!['vivo', 'parado', 'barcas'].includes(rule)) throw new Error(`mar desconhecido: ${rule}`);
/** Quantos bichos se sorteiam para contar espécies, e que parte dos bichos troca de lado por dia. */
const DRAW = 50, FERRY = 0.1;
const w = new World(+seed, true, false, true), tide = { ...w.tide! }, dice = new Rng(+seed ^ 0x7e57);
if (rule === 'parado') w.tide = null;

/** Lado de cada sítio: o do pedaço grande mais próximo, com o mar em cima. */
const big = pieces(w.terrain.elevation, tide.top), side = banks(w.terrain.elevation, tide.top);
const sideOf = (c: Creature) => side[tileAt(c.x, c.y)]!, dry = (c: Creature) => w.terrain.elevation[tileAt(c.x, c.y)]! > w.sea;
const parted = (tick: number) => tide.split !== null && seaAt(tide, tick) >= tide.split;

/** Espécies com nome que se esperam ao sortear 50 bichos: não sobe nem desce só por haver mais ou menos gente. */
function drawn(counts: number[]): number {
  const n = counts.reduce((a, b) => a + b, 0), k = Math.min(DRAW, n); let s = 0;
  for (const c of counts) { let none = 1; for (let i = 0; i < k; i++) none *= Math.max(0, n - c - i) / (n - i); s += 1 - none; }
  return s;
}
/** Parte da diferença genética entre os bichos dos dois grupos que só existe por serem de grupos diferentes. */
const apartness = (a: Creature[], b: Creature[]): number | null => division(a, b, dice)?.share ?? null;
const mean = (v: (number | null)[]) => { const k = v.filter((x): x is number => x !== null); return k.length ? k.reduce((a, b) => a + b, 0) / k.length : null; };
interface Row { year: number; drawn: number; species: number; both: number; pop: number; land: number; a: number; b: number; peopled: number; div: number | null; line: number | null; la: number; lb: number; trees: number; aqua: number; size: number; hunt: number; swim: number }
const rows: Row[] = [], days = { n: 0, all: 0, pop: 0, hunters: 0, swimmers: 0, landers: 0 };
const born = { antes: 0, partida: 0, depois: 0 }, ended = { antes: 0, partida: 0, depois: 0 }, told: string[] = [];
let crossed = 0, stay = 0, rafts = 0, spontaneous = 0, joined = 0, split = 0, last = 0;
/** Último lado seco onde cada bicho de terra pisou; e, depois de a terra se juntar, de que lado era a mãe das mães. */
const home = new Map<number, number>(), line = new Map<number, number>();

for (let t = 1; t <= +years * YEAR; t++) {
  w.step(); const now = parted(t), was = parted(t - 1), when = now ? 'partida' : joined ? 'depois' : 'antes';
  if (now && !was && !split) split = t;
  for (const e of w.events) {
    if (e.type === 'espécie') born[when]++; if (e.type === 'extinção') ended[when]++; if (e.type === 'jangada') rafts++; if (e.type === 'ano') spontaneous += +e.data.espontaneos!;
    if (e.type === 'partida' || e.type === 'junta') told.push(`${e.type} ${e.tick / YEAR}`);
  }
  w.events.length = 0;
  if (was && !now && !joined) { joined = t; for (const c of w.creatures) if (lander(c)) line.set(c.id, sideOf(c)); }
  if (joined) for (const c of w.creatures) if (c.id > last && line.has(c.parent)) line.set(c.id, line.get(c.parent)!);
  last = w.nextId - 1;
  if (t % DAY) continue;
  if (now) {
    const land = w.creatures.filter((c) => lander(c) && dry(c));
    for (const c of land) { const s = sideOf(c), h = home.get(c.id); stay++; if (h !== undefined && h !== s) crossed++; home.set(c.id, s); }
    if (rule === 'barcas') {
      const [a, b] = [0, 1].map((s) => land.filter((c) => sideOf(c) === s)) as [Creature[], Creature[]];
      for (let k = Math.round(FERRY * (a.length + b.length) / 2); k > 0 && a.length && b.length; k--) {
        const [p] = a.splice(dice.int(a.length), 1), [q] = b.splice(dice.int(b.length), 1); [p!.x, p!.y, q!.x, q!.y] = [q!.x, q!.y, p!.x, p!.y];
        home.set(p!.id, 1); home.set(q!.id, 0);
      }
    }
  } else home.clear();
  if (t <= 3 * YEAR) continue;
  const ways = [0, 0, 0]; for (const c of w.creatures) ways[wayOf(c.genome)]!++;
  const h = w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, s = w.creatures.filter((c) => !lander(c)).length, l = w.creatures.length - s;
  days.n++; days.pop += w.creatures.length; if (h >= 5) days.hunters++; if (s >= 15) days.swimmers++; if (l >= 15) days.landers++; if (h >= 5 && s >= 15 && l >= 15) days.all++;
  if (t % SEASON) continue;
  const people = w.creatures.filter(lander), [a, b] = [0, 1].map((k) => people.filter((c) => sideOf(c) === k)) as [Creature[], Creature[]], [la, lb] = [0, 1].map((k) => people.filter((c) => line.get(c.id) === k)) as [Creature[], Creature[]];
  const named = [...w.species.values()].filter((x) => x.recognised), count = (v: Creature[], id: number) => v.filter((c) => c.species === id).length, avg = (v: Creature[], g: number) => v.reduce((n, c) => n + c.genome[g]!, 0) / (v.length || 1);
  rows.push({ year: t / YEAR, drawn: drawn(named.map((x) => x.count)), species: named.length, both: named.filter((x) => count(a, x.id) >= 3 && count(b, x.id) >= 3).length, pop: w.creatures.length, land: w.terrain.land.length, a: a.length, b: b.length, peopled: a.length >= ENOUGH && b.length >= ENOUGH ? 1 : 0,
    div: apartness(a, b), line: joined ? apartness(la, lb) : null, la: la.length, lb: lb.length, trees: w.trees.length, aqua: avg(people, G.aqua), size: avg(w.creatures, G.size), hunt: ways[0]!, swim: ways[1]! });
}
const span = (from: number, to: number) => rows.filter((r) => r.year > from && r.year <= to), of = (k: keyof Row, from: number, to: number) => mean(span(from, to).map((r) => r[k]));
const J = joined / YEAR, S = split / YEAR, all: [number, number] = [3, +years], phase = (k: keyof Row) => ({ antes: of(k, 3, S), partida: of(k, S, J), depois: of(k, J, +years) });
const out = {
  seed: +seed, rule, top: tide.top, split: S, joined: J, told, pieces: big.slice(0, 2).map((p) => p.length),
  sorteio: of('drawn', ...all), sorteioFase: phase('drawn'), especies: of('species', ...all), especiesFase: phase('species'), dosDois: phase('both'),
  divisao: { antes: of('div', S - 3, S), fim: of('div', J - 3, J), mais2: of('div', J + 1, J + 3), mais5: of('div', J + 4, J + 6), mais9: of('div', J + 7, J + 10) },
  doisLados: phase('peopled'), linhagem: { logo: of('line', J, J + 1), mais2: of('line', J + 1, J + 3), mais5: of('line', J + 4, J + 6), mais9: of('line', J + 7, J + 10) }, vivos: [1, 5, 10].map((k) => { const r = span(J + k - 0.25, J + k)[0]; return r ? [r.la, r.lb] : null; }),
  pop: days.pop / days.n, popFase: phase('pop'), convivem: days.all / days.n, cacadores: days.hunters / days.n, nadadores: days.swimmers / days.n, terrestres: days.landers / days.n,
  arvores: phase('trees'), terra: phase('land'), nadar: phase('aqua'), tamanho: phase('size'), nasceram: born, acabaram: ended, jangadas: rafts, espontaneos: spontaneous, travessias: stay ? crossed / stay * YEAR / DAY : null,
};
console.log(JSON.stringify(out, (_, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
