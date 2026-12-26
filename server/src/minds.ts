/**
 * A evolução quer um cérebro maior, e só onde há em que pensar? Uma linha de JSON por ilha. Uso: minds [semente] [anos] [braço] [mundo] [cópias] [anos da prova]
 *   braço: «cresce»; «mudo» (os neurónios a mais nascem, herdam-se e custam o mesmo, mas ninguém os ouve: as saídas deles não contam, e o
 *   original fica com a força toda) ou «fixo» (dez neurónios de graça, como nas ilhas de sempre).
 *   mundo: «simples» ou «engana» (a fruta tem duas cores, uma faz mal e trocam: há em que pensar).
 * No fim faz-se a prova direta: em cópias da ilha, metade dos bichos e das suas crias deixa de ouvir os neurónios a mais, que continuam a
 * pagar, e conta-se quem deixa descendentes. Faz-se de duas maneiras. Em «calados» as saídas deles deixam de contar, e perde-se também a
 * força que o original lhes deu ao dividir-se. Em «devolvidos» cada um devolve essa força àquele de que foi copiado: só se perde o que a
 * cópia passou a fazer de diferente. No braço «mudo» as duas metades são iguais, e a prova tem de dar metade para cada uma.
 */
import { DAY, SEASON, YEAR } from './engine/config.ts';
import { HEAD, OUT, UNIT, type Genome } from './engine/genome.ts';
import { BORN, NEURON_COST } from './engine/mind.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World, type Creature } from './engine/world.ts';

const [seed = '951', years = '20', arm = 'cresce', place = 'simples', copies = '6', span = '0.5'] = process.argv.slice(2);
if (!['cresce', 'mudo', 'fixo'].includes(arm) || !['simples', 'engana'].includes(place)) throw new Error(`braço ou mundo desconhecido: ${arm} ${place}`);
const added = (g: Genome): number[] => { const v: number[] = []; for (let o = HEAD; o < g.length; o += UNIT) if (g[o]! > BORN) v.push(o); return v; };
/** Os neurónios a mais deixam de se ouvir. */
const hush = (genome: Genome): Genome => { const g = genome.slice(); for (const o of added(g)) g.fill(0, o + OUT, o + UNIT); return g; };
/** Cada um devolve a força àquele de que foi copiado, dos mais novos para os mais velhos. Quem já não tem original fica como está. */
const undo = (genome: Genome): Genome => {
  const g = genome.slice(), at = new Map<number, number>(); for (let o = HEAD; o < g.length; o += UNIT) at.set(g[o]!, o);
  for (const o of added(g).sort((a, b) => g[b]! - g[a]!)) { const from = at.get(g[o + 1]!); if (from === undefined) continue; for (let k = OUT; k < UNIT; k++) { g[from + k]! += g[o + k]!; g[o + k] = 0; } }
  return g;
};
const w = new World(+seed), end = +years * YEAR, LATE = Math.max(0, +years - 10) * YEAR, mute = arm === 'mudo';
if (place === 'engana') w.deceive();
if (arm !== 'fixo') w.minds = w.mindsMutate = true;
if (mute) w.express = (c) => hush(c.genome);

const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, extra = (c: Creature) => arm === 'fixo' ? 0 : added(c.genome).length;
const path: (number | null)[] = [], late: number[] = [], lateExtra: number[] = [], rest: number[] = [], days = { n: 0, pop: 0, hunters: 0, swimmers: 0, landers: 0, all: 0 }; let most = 0, species = 0;
for (let t = 1; t <= end; t++) {
  w.step(); for (const e of w.events) if (e.type === 'espécie') species++; w.events.length = 0;
  if (t % DAY) continue;
  if (t > 3 * YEAR) { const n = [0, 0, 0]; for (const c of w.creatures) n[wayOf(c.genome)]!++; const ok = [n[0]! >= 5, n[1]! >= 15, n[2]! >= 15]; days.n++; days.pop += w.creatures.length; if (ok[0]) days.hunters++; if (ok[1]) days.swimmers++; if (ok[2]) days.landers++; if (ok.every((x) => x)) days.all++; }
  if (t % YEAR === 0) path.push(mean(w.creatures.map((c) => c.neurons)));
  if (t <= LATE || t % SEASON || !w.creatures.length) continue;
  late.push(mean(w.creatures.map((c) => c.neurons))!); lateExtra.push(mean(w.creatures.map(extra))!); rest.push(mean(w.creatures.map((c) => c.upkeep))!); for (const c of w.creatures) most = Math.max(most, c.neurons);
}

/** Que parte dos descendentes vem de quem continua a ouvir o cérebro todo: metade, se o que se cortou não servir para nada. */
function trial(copy: number, cut: (g: Genome) => Genome): number | null {
  const o = World.load(JSON.parse(JSON.stringify(w.save()))), dice = new Rng(+seed * 1000 + copy), team = new Map<number, 0 | 1>();
  o.spontaneous = o.mindsMutate = false; for (let i = 0; i <= copy; i++) o.rng.next();
  const v = [...o.creatures]; for (let i = v.length - 1; i > 0; i--) { const j = dice.int(i + 1); [v[i], v[j]] = [v[j]!, v[i]!]; }
  v.forEach((c, i) => team.set(c.id, (i + copy) % 2 as 0 | 1));
  const side = (c: Creature): 0 | 1 => { let s = team.get(c.id); if (s === undefined) { s = team.get(c.parent)!; team.set(c.id, s); } return s; };
  o.express = (c) => side(c) ? mute ? hush(c.genome) : c.genome : cut(c.genome); for (const c of o.creatures) o['derive'](c);
  for (let t = 0; t < +span * YEAR; t++) { o.step(); o.events.length = 0; }
  return o.creatures.length ? o.creatures.filter((c) => side(c) === 1).length / o.creatures.length : null;
}
const trials = (cut: (g: Genome) => Genome) => mean(Array.from({ length: +copies }, (_, k) => trial(k, cut)).filter((x) => x !== null));
const tested = w.creatures.length > 1 && arm !== 'fixo';
console.log(JSON.stringify({
  seed: +seed, arm, place, neuronios: mean(late), aMais: mean(lateExtra), maior: most, caminho: path, parado: mean(rest), custo: NEURON_COST, ger: w.maxGen, fim: w.creatures.length, especies: species,
  pop: days.pop / days.n, convivem: days.all / days.n, cacadores: days.hunters / days.n, nadadores: days.swimmers / days.n, terrestres: days.landers / days.n,
  copiados: w.minds ? w.nextPiece - BORN - 1 : null, calados: tested ? trials(hush) : null, devolvidos: tested && !mute ? trials(undo) : null,
}));
