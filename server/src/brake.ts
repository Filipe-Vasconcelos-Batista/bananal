/**
 * A ilha travou a própria evolução? Uso: brake [base de dados] [réplica] [anos] [solta | igual | corpo | cerebro | nada | presa]
 *
 * Parte de uma ilha guardada. Em «solta» todos ficam com o gene da mutação a meio, e mais nada muda; em «igual» ficam como estavam.
 * Nos outros três começa-se como em «solta», mas o gene só manda no corpo, só no cérebro ou em nada: o resto muda sempre como se ele valesse 0,5.
 * Em «presa» ninguém muda de gene, mas o corpo e o cérebro das crias mudam sempre como se ele valesse 0,5.
 * Cada réplica tem outra sorte daí em diante, a mesma nos dois braços à partida. De ano a ano vê-se o gene, as espécies que nascem e quantos vivem.
 */
import { YEAR } from './engine/config.ts';
import { distance, G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { skill } from './skill.ts';
import { Store } from './store.ts';

const [file, copy, years, arm] = [process.argv[2]!, Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 25), process.argv[5] ?? 'solta'];
const saved = new Store(file).restore()!, w = World.load(saved), dice = new Rng(300 + copy); w.flora = !!saved.flora; w.rng = new Rng(8000 + copy);
if (arm !== 'igual' && arm !== 'presa') for (const c of w.creatures) c.genome[G.mutation] = 0.5;
w.fixedSteps = arm === 'corpo' ? [undefined, 0.5] : arm === 'cerebro' ? [0.5] : arm === 'nada' || arm === 'presa' ? [0.5, 0.5] : [];
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const variety = () => { let s = 0; for (let i = 0; i < 3000; i++) s += distance(dice.pick(w.creatures).genome, dice.pick(w.creatures).genome); return s / 3000; };
const gene: number[] = [], born: number[] = [], people: number[] = [], differ: number[] = [], able: (number | null)[] = [], alive: number[] = [], hunt: number[] = [], ways: number[] = [];
/** Um modo de vida é uma casa de uma grelha: dieta em três (até 0,35, até 0,6, acima), nadador ou não (0,6), tamanho em três (0,33 e 0,67). */
const way = (g: Float32Array) => (g[G.diet]! > 0.6 ? 2 : g[G.diet]! > 0.35 ? 1 : 0) * 6 + (g[G.aqua]! > 0.6 ? 3 : 0) + Math.min(2, Math.floor(g[G.size]! * 3));
/** Quantos modos de vida têm pelo menos doze bichos. */
const waysOf = () => { const n = new Array<number>(18).fill(0); for (const c of w.creatures) n[way(c.genome)]!++; return n.filter((k) => k >= 12).length; };
const note = () => { gene.push(mean(w.creatures.map((c) => c.genome[G.mutation]!))); people.push(w.creatures.length); differ.push(variety()); able.push(skill(w.creatures)); };
note();
for (let y = 0; y < years; y++) {
  let n = 0, kinds = 0, meat = 0, modes = 0; for (let t = 0; t < YEAR; t++) { w.step(); if (t % 1200 === 0) { modes += waysOf(); for (const s of w.species.values()) if (s.recognised && s.count) kinds++; meat += w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length / w.creatures.length; } for (const e of w.events) if (e.type === 'espécie') n++; w.events.length = 0; }
  born.push(n); alive.push(kinds / (YEAR / 1200)); hunt.push(meat / (YEAR / 1200)); ways.push(modes / (YEAR / 1200)); note();
}
console.log(JSON.stringify({ replica: copy, braco: arm, gene, nascem: born, habitantes: people, variedade: differ, sabem: able, vivas: alive, cacadores: hunt, modos: ways }));
