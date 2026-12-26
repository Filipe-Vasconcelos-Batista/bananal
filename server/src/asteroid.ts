/**
 * Um inverno longo derruba os grandes? Uso: asteroid [base de dados] [réplica] [anos] [inverno | acaso | nada] [estações] [comida que resta]
 *
 * Parte de uma ilha ou de um mundo guardado. Em «inverno» a fruta e as algas quase deixam de nascer durante umas estações, e cada um
 * aguenta o que o corpo aguentar. Em «acaso» morrem logo tantos como o inverno teria deixado a menos, sorteados. Em «nada», nada.
 * As outras regras ficam como estavam. Mede-se quem sobra e quem lá vive de ano a ano.
 */
import { SEASON, YEAR } from './engine/config.ts';
import { distance, G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World } from './engine/world.ts';
import { Store } from './store.ts';

const [file, copy, years, arm, seasons, left] = [process.argv[2]!, Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 15), process.argv[5] ?? 'inverno', Number(process.argv[6] ?? 2), Number(process.argv[7] ?? 0.1)];
const saved = JSON.stringify(new Store(file).restore()!);
const fresh = () => { const s = JSON.parse(saved), w = World.load(s); w.flora = !!s.flora; w.rng = new Rng(6000 + copy); return w; };
const small = (w: World) => w.creatures.filter((c) => c.genome[G.size]! < 0.5).length / w.creatures.length;
const mean = (w: World, i: number) => w.creatures.reduce((s, c) => s + c.genome[i]!, 0) / w.creatures.length;
/** O inverno: em cada instante as plantas só crescem com esta sorte. Devolve os poucos que chegaram a ser. */
function winter(w: World): { low: number; born: number } {
  const dice = new Rng(400 + copy), grow = w['stepPlants'].bind(w); let low = w.creatures.length, born = 0;
  w['stepPlants'] = (m?: number) => { if (dice.chance(left)) grow(m); };
  for (let t = 0; t < seasons * SEASON; t++) { w.step(); low = Math.min(low, w.creatures.length); for (const e of w.events) if (e.type === 'espécie') born++; w.events.length = 0; }
  w['stepPlants'] = grow; return { low, born };
}
function note(w: World) {
  const dice = new Rng(77), n = w.creatures.length; let far = 0; for (let i = 0; i < 3000; i++) far += distance(dice.pick(w.creatures).genome, dice.pick(w.creatures).genome) / 3000;
  return { bichos: n, tamanho: mean(w, G.size), pequenos: small(w), /** acima de 0,8, como na experiência do peso */ gigantes: w.creatures.filter((c) => c.genome[G.size]! > 0.8).length / n, mutacao: mean(w, G.mutation), variedade: far, modos: [0, 1, 2].map((k) => w.creatures.filter((c) => wayOf(c.genome) === k).length), especies: [...w.species.values()].filter((s) => s.recognised && s.count >= 5).length };
}
const w = fresh(), before = note(w), alive = new Set(w.creatures.map((c) => c.species)); let low = 0, done = 0;
if (arm === 'inverno') { low = winter(w).low; done = seasons * SEASON; }
if (arm === 'acaso') {
  low = winter(fresh()).low; const dice = new Rng(500 + copy), pool = [...w.creatures];
  while (pool.length > low) pool.splice(dice.int(pool.length), 1)[0]!.health = 0;
}
const after: ReturnType<typeof note>[] = [], born: number[] = []; let n = 0, first: ReturnType<typeof note> | null = done ? note(w) : null;
for (let t = done + 1; t <= years * YEAR; t++) {
  w.step(); for (const e of w.events) if (e.type === 'espécie') n++; w.events.length = 0; first ??= note(w);
  if (t % YEAR === 0) { after.push(note(w)); born.push(n); n = 0; }
}
console.log(JSON.stringify({ replica: copy, braco: arm, restaram: low, antes: before, logo: first, anos: after, nascem: born,
  /** parte dos vivos cuja espécie já cá estava antes */ antigas: w.creatures.filter((c) => alive.has(c.species)).length / w.creatures.length }));
