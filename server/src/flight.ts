/**
 * As asas evoluem sozinhas? E que fazem à ilha? Uma linha de JSON por ilha. Uso: flight [semente] [anos] [braço] [impulsos] [cópias] [anos de prova]
 *   braço: «asas» (a regra toda), «neutro» (a mesma copa e o mesmo gene, que muda mas não serve para nada nem custa nada) ou «sem» (a ilha de sempre)
 * No braço «asas» faz-se no fim a prova direta: em cópias da ilha sorteia-se a cada bicho um dos impulsos dados (1 é
 * o que chega para voar), acerta-se o gene ao corpo dele e conta-se quem deixa descendentes.
 */
import { DAY, SEASON, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { liftOf, TAKEOFF } from './engine/wings.ts';
import { World, type Creature } from './engine/world.ts';

const [seed = '881', years = '30', arm = 'asas', lots = '0,0.5,1.25', copies = '4', trial = '1'] = process.argv.slice(2);
if (!['asas', 'neutro', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
const w = new World(+seed), end = +years * YEAR, LOTS = lots.split(',').map(Number);
w.wings = arm !== 'sem'; w.wingsNumb = arm === 'neutro'; w.wingsMutate = true;

const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
const gene = (c: Creature) => c.genome[G.wings]!, could = (c: Creature) => liftOf(gene(c), c.r) >= 1;
const hunter = (c: Creature) => c.genome[G.diet]! > 0.45, swims = (c: Creature) => c.genome[G.aqua]! > 0.6;
const days = { n: 0, all: 0, pop: 0, hunters: 0, swimmers: 0, landers: 0, species: 0, swim: 0, hunt: 0 }, meals = { all: 0, high: 0, energy: 0 };
const path = { gene: [] as (number | null)[], voam: [] as number[], noAr: [] as number[], tamanho: [] as (number | null)[], habitantes: [] as number[] }, news: number[] = [];
let kills = 0; const now = { gene: [] as number[], can: 0, up: 0, size: [] as number[], pop: 0 };

// Conta o que se come, sem mexer em nada: o motor pergunta a energia de um alimento quando alguém o come.
const energy = w['foodEnergy'].bind(w); w['foodEnergy'] = (i: number) => { const v = energy(i); if (w.tick > 3 * YEAR && w.fk[i] !== 3) { meals.all++; meals.energy += v; if (w.hangs(i)) meals.high++; } return v; };

for (let t = 1; t <= end; t++) {
  w.step();
  for (const e of w.events) { if (e.type === 'ano') kills += +e.data.predacao!; if (e.type === 'voo') news.push(t / YEAR); }
  w.events.length = 0;
  const all = w.creatures;
  if (t % SEASON === 0) { now.gene.push(mean(all.map(gene)) ?? 0); now.can += all.filter(could).length / (all.length || 1) / 4; now.up += all.filter((c) => w.aloft(c)).length / (all.length || 1) / 4; now.size.push(mean(all.map((c) => c.genome[G.size]!)) ?? 0); now.pop += all.length / 4; }
  if (t % YEAR === 0) { path.gene.push(mean(now.gene)); path.voam.push(now.can); path.noAr.push(now.up); path.tamanho.push(mean(now.size)); path.habitantes.push(now.pop); now.gene = []; now.size = []; now.can = now.up = now.pop = 0; }
  if (t % DAY || t <= 3 * YEAR) continue;
  const h = all.filter(hunter).length, s = all.filter(swims).length, l = all.length - s;
  days.n++; days.pop += all.length; days.hunt += h; days.swim += s; days.species += [...w.species.values()].filter((x) => x.recognised).length;
  if (h >= 5) days.hunters++; if (s >= 15) days.swimmers++; if (l >= 15) days.landers++; if (h >= 5 && s >= 15 && l >= 15) days.all++;
}
/** Que parte dos descendentes vem de quem recebeu cada impulso. Sem seleção, partes iguais. */
function draw(copy: number): number[] | null {
  const o = World.load(JSON.parse(JSON.stringify(w.save()))), dice = new Rng(+seed * 1000 + copy), line = new Map<number, number>(), v = [...o.creatures], n = LOTS.map(() => 0);
  o.wingsMutate = o.spontaneous = false; for (let i = 0; i <= copy; i++) o.rng.next();
  for (let i = v.length - 1; i > 0; i--) { const j = dice.int(i + 1); [v[i], v[j]] = [v[j]!, v[i]!]; }
  const from = dice.int(LOTS.length); v.forEach((c, i) => { const lot = (i + from) % LOTS.length; c.genome[G.wings] = Math.min(1, LOTS[lot]! * TAKEOFF * c.r / 9); o['derive'](c); line.set(c.id, lot); });
  let seen = o.nextId;
  for (let t = 0; t < +trial * YEAR; t++) { o.step(); o.events.length = 0; if (o.nextId > seen) { for (const c of o.creatures) if (c.id >= seen) line.set(c.id, line.get(c.parent)!); seen = o.nextId; } }
  for (const c of o.creatures) n[line.get(c.id)!]!++;
  return o.creatures.length ? n.map((x) => x / o.creatures.length) : null;
}
const trials = arm === 'asas' ? Array.from({ length: +copies }, (_, k) => draw(k)).filter((x) => !!x) : [], share = (n: number) => n / days.n;
console.log(JSON.stringify({
  seed: +seed, arm, ...path, noticia: news[0] ?? null, eram: w.creatures.length, naoPodem: w.creatures.filter((c) => liftOf(1, c.r) < 1).length,
  equilibrio: { convivem: share(days.all), habitantes: share(days.pop), cacadores: share(days.hunters), nadadores: share(days.swimmers), terrestres: share(days.landers), quantosNadam: share(days.swim), quantosCacam: share(days.hunt), especies: share(days.species), presasPorAno: kills / +years },
  comida: { porAno: meals.all / (+years - 3), energiaPorAno: meals.energy / (+years - 3), daCopa: meals.high / (meals.all || 1) },
  prova: trials.length ? { valores: LOTS, partes: LOTS.map((_, i) => mean(trials.map((x) => x[i]!))) } : null,
}));
