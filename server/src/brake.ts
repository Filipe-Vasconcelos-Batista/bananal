/**
 * A ilha travou a própria evolução? Uso: brake [base de dados] [réplica] [anos] [solta | igual | corpo | cerebro | nada]
 *
 * Parte de uma ilha guardada. Em «solta» todos ficam com o gene da mutação a meio, e mais nada muda; em «igual» ficam como estavam.
 * Nos outros três começa-se como em «solta», mas o gene só manda no corpo, só no cérebro ou em nada: o resto muda sempre como se ele valesse 0,5.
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
if (arm !== 'igual') for (const c of w.creatures) c.genome[G.mutation] = 0.5;
w.fixedSteps = arm === 'corpo' ? [undefined, 0.5] : arm === 'cerebro' ? [0.5] : arm === 'nada' ? [0.5, 0.5] : [];
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const variety = () => { let s = 0; for (let i = 0; i < 3000; i++) s += distance(dice.pick(w.creatures).genome, dice.pick(w.creatures).genome); return s / 3000; };
const gene: number[] = [], born: number[] = [], people: number[] = [], differ: number[] = [], able: (number | null)[] = [];
const note = () => { gene.push(mean(w.creatures.map((c) => c.genome[G.mutation]!))); people.push(w.creatures.length); differ.push(variety()); able.push(skill(w.creatures)); };
note();
for (let y = 0; y < years; y++) {
  let n = 0; for (let t = 0; t < YEAR; t++) { w.step(); for (const e of w.events) if (e.type === 'espécie') n++; w.events.length = 0; }
  born.push(n); note();
}
console.log(JSON.stringify({ replica: copy, braco: arm, gene, nascem: born, habitantes: people, variedade: differ, sabem: able }));
