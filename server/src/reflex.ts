/**
 * Reflexo: de quantos bichos se pode dizer que sabem ir buscar comida?
 * Põe cada um sozinho, com um alimento à vista e de lado, e vê se lá chega em dez segundos.
 * Compara cérebros ao acaso com os de uma ilha ao fim de vários anos. Uso: reflex [semente] [anos]
 */
import { YEAR } from './engine/config.ts';
import { randomGenome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World, type Creature } from './engine/world.ts';
import { reaches } from './skill.ts';

const [seed, years] = ['1', '7'].map((d, i) => Number(process.argv[i + 2] ?? d)) as [number, number];

const pct = (list: Creature[]) => `${list.filter(reaches).length} de ${list.length} (${Math.round(list.filter(reaches).length / list.length * 100)}%)`;
const nursery = new World(seed, false), rng = new Rng(seed);
for (let i = 0; i < 500; i++) nursery.spawn(randomGenome(rng), 1000, 700, null, 50);
const w = new World(seed);
// Sem epidemias: aqui mede-se o que o cérebro aprendeu, não a sorte com os parasitas.
w.parasites = false;
for (let t = 0; t < years * YEAR; t++) { w.step(); w.events.length = 0; }
console.log(`semente ${seed}: ao acaso ${pct(nursery.creatures)}; ano ${years} ${pct(w.creatures)}`);
