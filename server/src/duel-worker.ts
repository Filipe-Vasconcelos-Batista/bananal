/** Corre o duelo noutra thread, para a ilha principal não parar. */
import { parentPort, workerData } from 'node:worker_threads';
import { duel } from './duel.ts';
import { decodeGenome } from './engine/genome.ts';

const { a, b, seed, rounds, care, breath, wings, taste, armour, attacks, minds, insects, rivers, encounters, courtship, grass, company, nights, deep, leaves, burrows, marks, cleaning, sea, larder, stomach } = workerData as { a: string[]; b: string[]; seed: number; rounds: number; care: boolean; breath: boolean; wings: boolean; taste: boolean; armour: boolean; attacks: boolean; minds: boolean; insects: boolean; rivers: boolean; encounters: boolean; courtship: boolean; grass: boolean; company: boolean; nights: boolean; deep: boolean; leaves: boolean; burrows: boolean; marks: boolean; cleaning: boolean; sea: boolean; larder: boolean; stomach: boolean };
const ga = a.map(decodeGenome), gb = b.map(decodeGenome);
for (let r = 0; r < rounds; r++) {
  const counts = duel(ga, gb, seed + r * 7919, seed ^ (r + 1), 1, (n, done) => parentPort!.postMessage({ r, n, done }), (w) => { w.care = w.careMutates = care; w.breath = w.breathMutates = breath; w.wings = w.wingsMutate = wings; if (taste) w.deceive(); w.armour = w.armourMutates = armour; w.attacks = w.attacksMutate = attacks; w.minds = w.mindsMutate = minds; if (insects) w.hive(); if (rivers) w.irrigate(); if (encounters) w.acquaint(); if (courtship) w.choose(); if (grass) w.pasture(); if (company) w.band(); if (nights) w.darken(); if (deep) w.deepen(); if (leaves) w.leaf(); if (burrows) w.burrow(); if (marks) w.mark(); if (cleaning) w.infest(); if (sea) w.spring(); if (larder) w.hoard(); if (stomach) w.satiate(); });
  parentPort!.postMessage({ r, n: counts, done: 1 });
}
