/**
 * Reconhecer a família serve para alguma coisa? Uso: kin [semente] [anos] [familia | falso | nenhum] [cuidado: 0 ou 1] [frequência do falso]
 *
 * O sentido `bicho: parente` passa a valer 1 para mãe, cria e irmãos, e 0,5 para o resto da espécie. No controlo o 1 acende-se com
 * a mesma frequência, mas para desconhecidos sorteados: há sinal, e não quer dizer nada. No fim pergunta-se aos bichos vivos, nas
 * situações em que se encontram, se a vontade de morder muda quando o vizinho passa de «da espécie» a «da família», e mais nada muda.
 */
import { YEAR } from './engine/config.ts';
import { G, NI, NO, think } from './engine/genome.ts';
import { family, World, wayOf, type Creature } from './engine/world.ts';

const [seed, years, mode, care, often] = [Number(process.argv[2] ?? 531), Number(process.argv[3] ?? 20), process.argv[4] ?? 'familia', process.argv[5] === '1', Number(process.argv[6] ?? 0.3)];
/** Sempre a mesma resposta para o mesmo par, seja quem for a olhar. */
const chance = (c: Creature, o: Creature): boolean => { const a = Math.min(c.id, o.id), b = Math.max(c.id, o.id); let n = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35); n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) / 4294967296 < often; };
const w = new World(seed); w.care = w.careMutates = care; w.kin = mode === 'familia' ? family : mode === 'falso' ? chance : null;
const inp = new Float64Array(NI), out = new Float32Array(NO), mean = (v: number[]) => v.length ? +(v.reduce((s, x) => s + x, 0) / v.length).toFixed(4) : null;
const bite = { familia: 0, especie: 0 }, met = { familia: 0, especie: 0 }, shift: number[] = [], flips: number[] = [], coexist: number[] = [], pop: number[] = [], gene: number[] = [];
const last = (years - 2) * YEAR;
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (t > 3 * YEAR && t % 600 === 0) { const n = [0, 0, 0]; for (const c of w.creatures) n[wayOf(c.genome)]!++; coexist.push(Math.min(...n) >= 5 ? 1 : 0); pop.push(w.creatures.length); }
  if (t < last || t % 200) continue;
  w['index']();
  for (const c of w.creatures) {
    w['sense'](c, inp); if (!inp[15]) continue;
    // Só interessa quando a escolha existe: o vizinho está à distância de uma dentada, ou quase.
    if (inp[11]! < 0.5) continue;
    const kind = inp[15] === 1 ? 'familia' : 'especie'; think(c.genome, inp, out); met[kind]++; if (out[2]! > 0.3) bite[kind]++;
    inp[15] = 1; think(c.genome, inp, out); const near = out[2]!; inp[15] = 0.5; think(c.genome, inp, out); shift.push(near - out[2]!); flips.push((near > 0.3 ? 1 : 0) - (out[2]! > 0.3 ? 1 : 0));
  }
  if (t % 1200 === 0) gene.push(mean(w.creatures.map((c) => c.genome[G.care]!)) ?? 0);
}
console.log(JSON.stringify({ semente: seed, modo: mode, cuidado: care, encontros: met.familia + met.especie, parte_familia: +(met.familia / (met.familia + met.especie)).toFixed(3), morde_familia: +(bite.familia / met.familia).toFixed(3), morde_especie: +(bite.especie / met.especie).toFixed(3), vontade: mean(shift), dentadas: mean(flips), gene_cuidado: mean(gene), convivem: mean(coexist), bichos: mean(pop) }));
