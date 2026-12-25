/**
 * Um mundo que muda impede que a ilha trave a própria evolução? Uso: ages [semente] [anos] [eras | parado]
 *
 * A mesma ilha, com um lado gelado e outro quente e com árvores de seis genes. Em «eras» o clima inteiro aquece e arrefece; em «parado» não.
 * De ano a ano: o gene da mutação, o tamanho, as espécies que nascem e quantos vivem.
 */
import { YEAR } from './engine/config.ts';
import { ERAS } from './engine/eras.ts';
import { G } from './engine/genome.ts';
import { CLIMATE, World } from './engine/world.ts';

const [seed, years, arm] = [Number(process.argv[2] ?? 851), Number(process.argv[3] ?? 30), process.argv[4] ?? 'eras'];
const w = new World(seed, true, 2); w.climate = { force: CLIMATE, years: 0, told: false, ...(arm === 'eras' && { eras: ERAS }) };
const out = { gene: [] as number[], tamanho: [] as number[], nascem: [] as number[], habitantes: [] as number[], espontaneos: [] as number[] };
const mean = (i: number) => w.creatures.reduce((s, c) => s + c.genome[i]!, 0) / w.creatures.length;
for (let y = 0; y < years; y++) {
  let n = 0, luck = 0, people = 0, gene = 0, size = 0;
  for (let t = 1; t <= YEAR; t++) {
    w.step(); for (const e of w.events) { if (e.type === 'espécie') n++; if (e.type === 'ano') luck += +e.data.espontaneos!; } w.events.length = 0;
    if (t % (YEAR / 4) === 0) { people += w.creatures.length / 4; gene += mean(G.mutation) / 4; size += mean(G.size) / 4; }
  }
  out.gene.push(gene); out.tamanho.push(size); out.nascem.push(n); out.habitantes.push(people); out.espontaneos.push(luck);
}
console.log(JSON.stringify({ semente: seed, braco: arm, ...out }));
