/**
 * Aprender durante a vida compensa? Uma linha de JSON por ilha. Uso: learning [semente] [anos] [braço] [cópias] [anos da prova]
 *   braço: «certo» (cada um sente a opinião que tem da fruta à frente), «baralhado» (a cada refeição sorteia-se se a passa a sentir
 *   certa ou ao contrário: há sinal, com a mesma força, e não diz qual é a boa), «mudo» (o gene custa o mesmo e não se sente nada) ou
 *   «sem» (ilha de sempre). Há ainda «trocado», em que metade dos bichos a sente ao contrário a vida toda. Parecia um bom controlo e não
 *   é: quem segue o sinal aposta a vida numa das cores, metade acerta, e os que acertam enchem a ilha.
 * No fim faz-se a prova direta: em cópias da ilha, metade dos bichos e das suas crias deixa de sentir o que aprende, e conta-se quem
 * deixa descendentes. Quem deixa de sentir paga o mesmo pelo gene. Faz-se de duas maneiras: ou sente sempre zero, como quem nasceu
 * agora («nada»), ou sente sempre o valor médio da ilha, seja a fruta qual for («média»).
 * No braço «mudo» as duas metades são iguais, e a prova tem de dar metade para cada uma.
 */
import { DAY, SEASON, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World, type Creature } from './engine/world.ts';

const [seed = '831', years = '30', arm = 'certo', copies = '6', span = '0.5'] = process.argv.slice(2);
if (!['certo', 'baralhado', 'trocado', 'mudo', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
/** Uma moeda ao ar por cada par de números, sempre com o mesmo resultado: não gasta a sorte da ilha. */
const wrongWay = (id: number, meal = 0): boolean => { let n = Math.imul(id ^ Math.imul(meal, 0x27d4eb2f) ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); return ((n ^ n >>> 13) & 1) === 1; };
/** O que se sente neste braço em vez da opinião verdadeira. */
const sham = arm === 'baralhado' ? (c: Creature, v: number) => wrongWay(c.id, c.eaten + 1) ? -v : v : arm === 'trocado' ? (c: Creature, v: number) => wrongWay(c.id) ? -v : v : arm === 'mudo' ? () => 0 : (_: Creature, v: number) => v;
let felt = 0, looks = 0;
const w = new World(+seed), end = +years * YEAR, LATE = (+years - 10) * YEAR; if (arm !== 'sem') w.deceive();
w.feel = (c, v) => { v = sham(c, v); if (w.tick > end - YEAR) { felt += v; looks++; } return v; };
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
const gene = (c: Creature) => c.genome[G.learn]!, lands = (c: Creature) => wayOf(c.genome) === 2;

const path: (number | null)[] = [], late: number[] = [], lateLand: number[] = [], most: number[] = [];
const days = { n: 0, pop: 0, hunters: 0, swimmers: 0, landers: 0, all: 0 }, meals = { all: 0, ill: 0, knows: 0, knowsIll: 0 }; let flips = 0;
// Quem já tem opinião: aprende depressa e já comeu cinco vezes.
w.tasted = (c, ill) => { if (w.tick <= LATE) return; meals.all++; if (ill) meals.ill++; if (gene(c) >= 0.2 && c.eaten > 5) { meals.knows++; if (ill) meals.knowsIll++; } };
for (let t = 1; t <= end; t++) {
  w.step(); for (const e of w.events) if (e.type === 'troca') flips++; w.events.length = 0;
  if (t % DAY) continue;
  if (t > 3 * YEAR) { const n = [0, 0, 0]; for (const c of w.creatures) n[wayOf(c.genome)]!++; const ok = [n[0]! >= 5, n[1]! >= 15, n[2]! >= 15]; days.n++; days.pop += w.creatures.length; if (ok[0]) days.hunters++; if (ok[1]) days.swimmers++; if (ok[2]) days.landers++; if (ok.every((x) => x)) days.all++; }
  if (t % YEAR === 0) path.push(mean(w.creatures.map(gene)));
  if (t <= LATE || t % SEASON || !w.creatures.length) continue;
  late.push(mean(w.creatures.map(gene))!); most.push(w.creatures.filter((c) => gene(c) >= 0.2).length / w.creatures.length);
  const land = w.creatures.filter(lands); if (land.length >= 5) lateLand.push(mean(land.map(gene))!);
}
w.tasted = null;

/** Que parte dos descendentes vem de quem continua a sentir o que aprende (metade, se não servir para nada), e que parte da fruta de cada lado fez mal. */
function trial(copy: number, still: number): { part: number | null; land: number | null; ill: number[] } {
  const o = World.load(JSON.parse(JSON.stringify(w.save()))), dice = new Rng(+seed * 1000 + copy), team = new Map<number, 0 | 1>(), ate = [[0, 0], [0, 0]];
  o.spontaneous = o.learnMutates = false; for (let i = 0; i <= copy; i++) o.rng.next();
  const v = [...o.creatures]; for (let i = v.length - 1; i > 0; i--) { const j = dice.int(i + 1); [v[i], v[j]] = [v[j]!, v[i]!]; }
  v.forEach((c, i) => team.set(c.id, (i + copy) % 2 as 0 | 1));
  const side = (c: Creature): 0 | 1 => { let s = team.get(c.id); if (s === undefined) { s = team.get(c.parent)!; team.set(c.id, s); } return s; };
  o.feel = (c, v) => side(c) ? sham(c, v) : still; o.tasted = (c, ill) => { const k = ate[side(c)]!; k[0]!++; if (ill) k[1]!++; };
  let seen = o.nextId;
  for (let t = 0; t < +span * YEAR; t++) { o.step(); o.events.length = 0; if (o.nextId > seen) { for (const c of o.creatures) if (c.id >= seen) side(c); seen = o.nextId; } }
  const part = (l: Creature[]) => l.length ? l.filter((c) => side(c) === 1).length / l.length : null;
  return { part: part(o.creatures), land: part(o.creatures.filter(lands)), ill: ate.map(([n, k]) => n ? k! / n : 0) };
}
const average = looks ? felt / looks : 0;
function trials(still: number) {
  const all = Array.from({ length: +copies }, (_, k) => trial(k, still)), of = (f: (x: typeof all[number]) => number | null) => mean(all.map(f).filter((x) => x !== null));
  return { parte: of((x) => x.part), terra: of((x) => x.land), maSem: of((x) => x.ill[0]!), maCom: of((x) => x.ill[1]!), n: all.length };
}
const tested = w.creatures.length > 1 && arm !== 'sem';
console.log(JSON.stringify({
  seed: +seed, arm, gene: mean(late), geneTerra: mean(lateLand), aprendem: mean(most), caminho: path, trocas: flips, ger: w.maxGen, fim: w.creatures.length,
  pop: days.pop / days.n, convivem: days.all / days.n, cacadores: days.hunters / days.n, nadadores: days.swimmers / days.n, terrestres: days.landers / days.n,
  fruta: meals.all, ma: meals.all ? meals.ill / meals.all : null, frutaSabem: meals.knows, maSabem: meals.knows ? meals.knowsIll / meals.knows : null,
  sente: average, nada: tested ? trials(0) : null, media: tested && arm === 'certo' ? trials(average) : null,
}));
