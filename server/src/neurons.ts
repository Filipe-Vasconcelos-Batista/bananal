/**
 * Quantos neurónios usam? Uso: neurons [base de dados] [calados, p. ex. 3 ou 0+4+7, ou nenhum] [provas] [anos de cada prova] [primeira]
 *
 * Tira os bichos vivos de uma ilha guardada e põe-nos a competir com cópias suas em que alguns neurónios do meio deixam de
 * responder: em vez do que calculavam, dão sempre o valor médio que tinham. Se a cópia se sai igual, aquele cálculo não fazia falta.
 */
import { duel } from './duel.ts';
import { NG, NH, NI, NO, think, type Genome } from './engine/genome.ts';
import { World } from './engine/world.ts';
import { Store } from './store.ts';

const [file, which, tries, years, first] = [process.argv[2]!, process.argv[3] ?? 'nenhum', Number(process.argv[4] ?? 10), Number(process.argv[5] ?? 0.5), Number(process.argv[6] ?? 0)];
const quiet = which === 'nenhum' ? [] : which.split('+').map(Number);
const w = World.load(new Store(file).restore()!), island = w.seed;
// O valor médio de cada neurónio de cada bicho, ao longo de um dia em que a ilha continua a viver.
const seen = new Map<number, { g: Genome; sum: Float64Array; n: number }>(), inp = new Float64Array(NI), out = new Float32Array(NO), hid = new Float32Array(NH);
for (let t = 0; t < 1200; t++) {
  w.step(); w.events.length = 0; if (t % 40) continue;
  w['index']();
  for (const c of w.creatures) {
    let s = seen.get(c.id); if (!s) seen.set(c.id, s = { g: c.genome.slice(), sum: new Float64Array(NH), n: 0 });
    w['sense'](c, inp); think(c.genome, inp, out, hid); for (let h = 0; h < NH; h++) s.sum[h]! += hid[h]!; s.n++;
  }
}
const full = [...seen.values()].filter((s) => s.n >= 5), cut = full.map((s) => {
  const g = s.g.slice();
  for (let k = 0; k < NO; k++) { const o = NG + NI * NH + k * (NH + 1); for (const h of quiet) { g[o + NH]! += g[o + h]! * s.sum[h]! / s.n; g[o + h] = 0; } }
  return g;
});
for (let r = first; r < first + tries; r++) {
  const [a, b] = duel(full.map((s) => s.g), cut, island, 5000 + r, years);
  console.log(JSON.stringify({ calados: which, prova: r, bichos: full.length, intactos: a, calados_ficaram: b, parte: a + b ? +(b / (a + b)).toFixed(3) : null }));
}
