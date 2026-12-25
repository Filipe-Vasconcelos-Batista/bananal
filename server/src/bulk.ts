/**
 * Se um corpo grande pagar o seu peso, ainda há gigantes? Uso: bulk [semente] [anos] [peso | leve]
 *
 * A mesma ilha com e sem a regra do peso. Quatro vezes por ano, a partir do ano 21: tamanho médio, quanto variam os tamanhos, os
 * muito grandes e os muito pequenos, os três modos de vida e quantos vivem.
 */
import { YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { wayOf, World } from './engine/world.ts';

const [seed, years, arm] = [Number(process.argv[2] ?? 901), Number(process.argv[3] ?? 30), process.argv[4] ?? 'peso'];
const w = new World(seed); w.weight = arm === 'peso';
const log = { tamanho: [] as number[], desvio: [] as number[], grandes: [] as number[], pequenos: [] as number[], habitantes: [] as number[], convivem: [] as number[], nadadores: [] as number[], cacadores: [] as number[] }, path: number[] = [];
let luck = 0, rafts = 0;
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); for (const e of w.events) { if (e.type === 'ano') luck += +e.data.espontaneos!; if (e.type === 'jangada') rafts++; } w.events.length = 0;
  if (t % (YEAR / 4)) continue;
  const v = w.creatures.map((c) => c.genome[G.size]!), n = v.length, m = v.reduce((a, b) => a + b, 0) / n, ways = [0, 0, 0]; for (const c of w.creatures) ways[wayOf(c.genome)]!++;
  if (t % YEAR === 0) path.push(m);
  if (t <= Math.min(20, years / 2) * YEAR) continue;
  log.tamanho.push(m); log.desvio.push(Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / n)); log.grandes.push(v.filter((x) => x > 0.8).length / n); log.pequenos.push(v.filter((x) => x < 0.2).length / n);
  log.habitantes.push(n); log.convivem.push(ways.every((k) => k >= 5) ? 1 : 0); log.nadadores.push(ways[1]!); log.cacadores.push(ways[0]!);
}
console.log(JSON.stringify({ semente: seed, braco: arm, ...Object.fromEntries(Object.entries(log).map(([k, x]) => [k, x.reduce((a, b) => a + b, 0) / x.length])), percurso: path, espontaneos: luck, jangadas: rafts }));
