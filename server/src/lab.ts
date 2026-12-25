/** Laboratório: corre um mundo sem servidor e mostra o que evoluiu. Uso: lab [semente] [ticks] [cada] [parasitas: 1 ou 0] */
import { YEAR } from './engine/config.ts';
import { GENES } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed = '1', ticks = '200000', every = '20000', parasites = '1'] = process.argv.slice(2);
const w = new World(Number(seed));
w.parasites = parasites !== '0';
const t0 = performance.now();
let outbreaks = 0, kills = 0, starved = 0, old = 0, spont = 0, recognised = 0, extinct = 0;
for (let i = 1; i <= Number(ticks); i++) {
  w.step();
  for (const e of w.events) {
    if (e.type === 'ano') { kills += +e.data.predacao!; starved += +e.data.fome!; old += +e.data.velhice!; spont += +e.data.espontaneos!; }
    if (e.type === 'espécie') recognised++;
    if (e.type === 'extinção') extinct++;
    if (e.type === 'epidemia') outbreaks++;
  }
  w.events.length = 0;
  if (i % Number(every)) continue;
  const n = w.creatures.length || 1;
  const mean = GENES.map((name, g) => `${name.slice(0, 4)}=${(w.creatures.reduce((s, c) => s + c.genome[g]!, 0) / n).toFixed(2)}`).slice(0, 8);
  const sick = w.creatures.filter((c) => c.plague).length;
  const kinds = [0, 0, 0, 0];
  for (let f = 0; f < w.nf; f++) kinds[w.fk[f]!]!++;
  const carn = w.creatures.filter((c) => c.genome[4]! > 0.45).length, swim = w.creatures.filter((c) => c.genome[5]! > 0.6).length;
  console.log(`ano ${(i / YEAR).toFixed(1)} pop=${w.creatures.length} ger=${w.maxGen} esp=${[...w.species.values()].filter((s) => s.recognised).length} (+${recognised}/-${extinct}) carn=${carn} nad=${swim} arv=${w.trees.length} com=${kinds.slice(1)} | fome=${starved} velh=${old} pred=${kills} espont=${spont} doentes=${sick} epid=${outbreaks} | ${mean.join(' ')} | ${((performance.now() - t0) / i).toFixed(3)}ms/t`);
}
