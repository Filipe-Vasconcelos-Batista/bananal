/**
 * Quantos neurónios usam? Uso: neurons [base de dados, ou semente de uma ilha nova com dez anos] [calados, p. ex. 3 ou 0+4+7, ou memoria, ou nenhum] [provas] [anos de cada prova] [primeira]
 *
 * Uma semente seguida de `@pomares` (`591@pomares`) evolui e compete numa ilha com comida com lugar e com tempo (ver `groves.ts`).
 * Vários cortes separados por vírgulas (`memoria,nenhum`) provam-se na mesma ilha, com os mesmos sorteios.
 *
 * Tira os bichos vivos de uma ilha guardada e põe-nos a competir com cópias suas em que alguns neurónios do meio deixam de
 * responder: em vez do que calculavam, dão sempre o valor médio que tinham. Se a cópia se sai igual, aquele cálculo não fazia falta.
 *
 * Com `memoria` cala-se outra coisa: as duas saídas que voltam a entrar no instante seguinte. Passam a entrar com o valor médio.
 */
import { duel } from './duel.ts';
import { YEAR } from './engine/config.ts';
import { INPUTS, NG, NH, NI, NO, think, type Genome } from './engine/genome.ts';
import { World } from './engine/world.ts';
import { groves } from './groves.ts';
import { Store } from './store.ts';

const [file, which, tries, years, first] = [process.argv[2]!, process.argv[3] ?? 'nenhum', Number(process.argv[4] ?? 10), Number(process.argv[5] ?? 0.5), Number(process.argv[6] ?? 0)];
const seasonal = file.endsWith('@pomares'), rules = seasonal ? (w: World) => { groves(w); } : undefined, MEMORY = ['memória 1', 'memória 2'].map((x) => (INPUTS as readonly string[]).indexOf(x));
const w = file.endsWith('.db') ? World.load(new Store(file).restore()!) : new World(parseInt(file)), island = w.seed;
rules?.(w);
if (w.minds) throw new Error('nesta ilha os cérebros crescem, e este programa só conhece os de dez neurónios');
if (!file.endsWith('.db')) while (w.tick < 10 * YEAR) { w.step(); w.events.length = 0; }
// O valor médio de cada neurónio de cada bicho, ao longo de um dia em que a ilha continua a viver.
const seen = new Map<number, { g: Genome; sum: Float64Array; kept: number[]; n: number }>(), inp = new Float64Array(NI), out = new Float32Array(NO), hid = new Float32Array(NH);
for (let t = 0; t < 1200; t++) {
  w.step(); w.events.length = 0; if (t % 40) continue;
  w['index']();
  for (const c of w.creatures) {
    let s = seen.get(c.id); if (!s) seen.set(c.id, s = { g: c.genome.slice(), sum: new Float64Array(NH), kept: [0, 0], n: 0 });
    w['sense'](c, inp); MEMORY.forEach((m, k) => { s!.kept[k]! += inp[m]!; }); think(c.genome, inp, out, hid); for (let h = 0; h < NH; h++) s.sum[h]! += hid[h]!; s.n++;
  }
}
const full = [...seen.values()].filter((s) => s.n >= 5);
for (const cutting of which.split(',')) {
  const forget = cutting === 'memoria', quiet = cutting === 'nenhum' || forget ? [] : cutting.split('+').map(Number);
  const cut = full.map((s) => {
    const g = s.g.slice();
    for (let k = 0; k < NO; k++) { const o = NG + NI * NH + k * (NH + 1); for (const h of quiet) { g[o + NH]! += g[o + h]! * s.sum[h]! / s.n; g[o + h] = 0; } }
    // A entrada 0 vale sempre 1: serve para somar a média do que se esqueceu.
    if (forget) for (let h = 0; h < NH; h++) MEMORY.forEach((m, k) => { const o = NG + h * NI; g[o]! += g[o + m]! * s.kept[k]! / s.n; g[o + m] = 0; });
    return g;
  });
  for (let r = first; r < first + tries; r++) {
    const [a, b] = duel(full.map((s) => s.g), cut, island, 5000 + r, years, undefined, rules);
    console.log(JSON.stringify({ ilha: file.split('/').pop(), calados: cutting, prova: r, bichos: full.length, intactos: a, calados_ficaram: b, parte: a + b ? +(b / (a + b)).toFixed(3) : null }));
  }
}
