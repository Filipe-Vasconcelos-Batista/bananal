/**
 * A carapaça e os dentes correm um contra o outro? Uma linha de JSON por ilha.
 *
 * race evolui [semente] [anos] [braço] [anos a guardar]
 *   braço: «ligado» (a regra toda) ou «neutro» (os dois genes mudam e herdam-se, mas não fazem nada nem custam nada, e por isso a história
 *   é a de uma ilha sem a regra). Ano a ano guarda os genes de quem caça e de quem não caça, e nos anos pedidos os próprios genomas.
 *   No fim faz a prova direta: em cópias da ilha sorteia-se a cada bicho não ter carapaça ou tê-la a meio, e um ano depois conta-se quem deixou
 *   descendentes. O mesmo para os dentes, só entre os caçadores.
 * race prova [ficheiro do anterior] [repetições] [dias] [ligado | dormente]
 *   Põe caçadores de um ano, com o corpo e o cérebro que tinham, a caçar presas de cada um dos outros. «dormente» repete tudo sem que a
 *   carapaça e os dentes façam nada, e separa assim o que se deve a eles do que se deve ao resto.
 */
import { readFileSync } from 'node:fs';
import { DAY, SEASON, TILE, TW, YEAR } from './engine/config.ts';
import { decodeGenome, encodeGenome, G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World, type Creature } from './engine/world.ts';

/** Quem conta como caçador, e quantas presas e caçadores há em cada prova. */
const hunts = (g: Genome) => g[G.diet]! > 0.45, PREY = 60, HUNTERS = 20;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
/** Um bicho guardado: a espécie, para saberem quem são os seus, e o genoma. */
type Kept = [species: number, genome: string];
interface Pool { year: number; prey: Kept[]; hunters: Kept[] }

function evolve(seed: number, years: number, arm: string, keep: number[]): void {
  if (arm !== 'ligado' && arm !== 'neutro') throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed), pools: Pool[] = keep.map((year) => ({ year, prey: [], hunters: [] })), news: Record<string, number> = {};
  w.armour = w.armourMutates = true; w.armourNumb = arm === 'neutro';
  const path = { carapaca: [] as (number | null)[], carapacaPresas: [] as (number | null)[], carapacaCacadores: [] as (number | null)[], dentesPresas: [] as (number | null)[], dentesCacadores: [] as (number | null)[], mutacao: [] as (number | null)[], tamanhoPresas: [] as (number | null)[], habitantes: [] as (number | null)[], cacadores: [] as (number | null)[], presas: [] as number[] };
  const days = { n: 0, all: 0, pop: 0, hunters: 0, swimmers: 0, landers: 0, hunt: 0, swim: 0, species: 0 }; let year: number[][] = Array.from({ length: 9 }, () => []);
  for (let t = 1; t <= years * YEAR; t++) {
    w.step();
    for (const e of w.events) { if (e.type === 'ano') path.presas.push(+e.data.predacao!); if (e.type === 'carapaça' || e.type === 'dentes') news[e.type] = t / YEAR; }
    w.events.length = 0;
    if (t % DAY === 0 && t > 3 * YEAR) {
      const h = w.creatures.filter((c) => hunts(c.genome)).length, s = w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length, l = w.creatures.length - s;
      days.n++; days.pop += w.creatures.length; days.hunt += h; days.swim += s; days.species += [...w.species.values()].filter((x) => x.recognised).length;
      if (h >= 5) days.hunters++; if (s >= 15) days.swimmers++; if (l >= 15) days.landers++; if (h >= 5 && s >= 15 && l >= 15) days.all++;
    }
    if (t % SEASON) continue;
    const h = w.creatures.filter((c) => hunts(c.genome)), p = w.creatures.filter((c) => !hunts(c.genome)), of = (v: Creature[], gene: number) => v.map((c) => c.genome[gene]!);
    // Junta os bichos das quatro medidas do ano, e só depois faz a média: um ano com poucos caçadores num dia não pesa como os outros.
    [of(p, G.shell), of(h, G.shell), of(p, G.teeth), of(h, G.teeth), of(w.creatures, G.mutation), of(p, G.size)].forEach((v, i) => { for (const x of v) year[i]!.push(x); }); year[6]!.push(w.creatures.length); year[7]!.push(h.length); year[8]!.push(...of(w.creatures, G.shell));
    const pool = pools.find((x) => x.year === Math.ceil(t / YEAR));
    if (pool) { const pack = (v: Creature[]): Kept[] => v.map((c) => [c.species, encodeGenome(c.genome)]); pool.prey.push(...pack(p)); pool.hunters.push(...pack(h)); }
    if (t % YEAR) continue;
    [path.carapacaPresas, path.carapacaCacadores, path.dentesPresas, path.dentesCacadores, path.mutacao, path.tamanhoPresas, path.habitantes, path.cacadores, path.carapaca].forEach((v, i) => v.push(mean(year[i]!))); year = year.map(() => []);
  }
  const share = (n: number) => n / days.n;
  const lots = (gene: number, who: (g: Genome) => boolean) => { const v = Array.from({ length: COPIES }, (_, k) => draw(w, seed, k, gene, who)).filter((x) => x !== null); return v.length ? mean(v) : null; };
  const prova = { carapaca: lots(G.shell, () => true), dentes: lots(G.teeth, hunts) };
  console.log(JSON.stringify({ seed, arm, ...path, prova, noticia: news, equilibrio: { convivem: share(days.all), habitantes: share(days.pop), comCacadores: share(days.hunters), comNadadores: share(days.swimmers), comTerrestres: share(days.landers), cacadores: share(days.hunt), nadadores: share(days.swim), especies: share(days.species) }, pools }));
}

/** Cópias da ilha na prova direta, e o valor que metade recebe. */
const COPIES = 4, HALF = 0.5;
/** Que parte dos descendentes do grupo vem de quem recebeu o gene a meio, ao fim de um ano. Sem seleção, metade. Mede-se sempre com a regra a funcionar. */
function draw(w: World, seed: number, copy: number, gene: number, who: (g: Genome) => boolean): number | null {
  const o = World.load(JSON.parse(JSON.stringify(w.save()))), dice = new Rng(seed * 1000 + copy), line = new Map<number, number>(), v = o.creatures.filter((c) => who(c.genome)); if (v.length < 2 * FEW) return null;
  o.armourNumb = o.armourMutates = o.spontaneous = false; for (let i = 0; i <= copy; i++) o.rng.next();
  for (let i = v.length - 1; i > 0; i--) { const j = dice.int(i + 1); [v[i], v[j]] = [v[j]!, v[i]!]; }
  v.forEach((c, i) => { c.genome[gene] = (i + copy) % 2 ? HALF : 0; line.set(c.id, (i + copy) % 2); }); for (const c of o.creatures) o['derive'](c);
  let seen = o.nextId;
  for (let t = 0; t < YEAR; t++) { o.step(); o.events.length = 0; if (o.nextId > seen) { for (const c of o.creatures) if (c.id >= seen && line.has(c.parent)) line.set(c.id, line.get(c.parent)!); seen = o.nextId; } }
  const left = o.creatures.filter((c) => line.has(c.id)); return left.length ? left.filter((c) => line.get(c.id)).length / left.length : null;
}
/** Menos caçadores do que isto de cada lado não dão prova. */
const FEW = 5;

/**
 * Presas mortas por caçador e por dia. A ilha é a deles, vazia de outros. Ninguém tem crias nem passa fome, os caçadores não morrem, e uma presa
 * morta dá lugar a outra do mesmo ano: assim há sempre o mesmo número de cada lado, e só conta a caça.
 */
function hunt(seed: number, prey: Kept[], hunters: Kept[], luck: number, days: number, numb: boolean): number {
  const w = new World(seed), dice = new Rng(seed * 1000 + luck), side = new Map<Creature, boolean>(), kin = new Map<string, number>(); let kills = 0;
  w.spontaneous = false; w.armour = true; w.armourNumb = numb;
  const put = (from: Kept[], hunter: boolean) => {
    const [species, code] = dice.pick(from), g = decodeGenome(code), t = dice.pick(g[G.aqua]! > 0.6 ? w.terrain.shallow : w.terrain.land);
    const c = w.spawn(g, (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 1000); c.cooldown = Infinity; side.set(c, hunter);
    // Reconhecem os da sua espécie do seu lado, mas nunca os do outro: senão, só quem é do mesmo ano se podia reconhecer.
    const key = `${hunter} ${species}`, home = kin.get(key), s = home && w.species.get(home);
    if (s) { w.species.delete(c.species); c.species = s.id; s.count++; } else kin.set(key, c.species);
  };
  for (let i = 0; i < PREY; i++) put(prey, false); for (let i = 0; i < HUNTERS; i++) put(hunters, true);
  for (let t = 0; t < days * DAY; t++) {
    for (const [c, hunter] of side) { c.energy = c.emax / 2; if (hunter) c.health = 1; }
    w.step(); w.events.length = 0;
    for (const [c, hunter] of side) if (!w.byId.has(c.id)) { side.delete(c); if (!hunter && [...side].some(([o, h]) => h && o.id === c.attacker)) kills++; put(hunter ? hunters : prey, hunter); }
  }
  return kills / HUNTERS / days;
}
function trial(file: string, reps: number, days: number, mode: string): void {
  if (mode !== 'ligado' && mode !== 'dormente') throw new Error(`prova desconhecida: ${mode}`);
  const o = JSON.parse(readFileSync(file, 'utf8')) as { seed: number; arm: string; pools: Pool[] };
  // Em cada repetição os lugares e a sorte à partida são os mesmos em todos os pares.
  const table = o.pools.map((p) => o.pools.map((h) => p.prey.length && h.hunters.length ? Array.from({ length: reps }, (_, k) => hunt(o.seed, p.prey, h.hunters, k, days, mode === 'dormente')) : null));
  console.log(JSON.stringify({ seed: o.seed, arm: o.arm, mode, anos: o.pools.map((p) => p.year), quantos: o.pools.map((p) => [p.prey.length, p.hunters.length]), /** [ano das presas][ano dos caçadores][repetição] */ presas: table }));
}

const [what, a, b, c, d] = process.argv.slice(2);
if (what === 'evolui') evolve(Number(a ?? 921), Number(b ?? 30), c ?? 'ligado', (d ?? '10,20,30').split(',').map(Number));
else if (what === 'prova') trial(a!, Number(b ?? 6), Number(c ?? 2), d ?? 'ligado');
else throw new Error('race evolui | race prova');
