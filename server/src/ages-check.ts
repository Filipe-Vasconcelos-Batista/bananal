/** Quantas eras inventa a conta de ages.ts em mundos onde não há nenhuma. Corre-se com uma semente: node src/ages-check.ts 5 */
import { boundaries } from './ages.ts'; import { Rng } from './engine/rng.ts';
// Mundos sem nenhuma era: doze medidas com inércia de `keep`, metade delas ligadas a uma causa comum.
const rng = new Rng(+process.argv[2]! || 5), g = () => Math.sqrt(-2 * Math.log(rng.next() + 1e-12)) * Math.cos(6.2832 * rng.next());
for (const keep of [0.8, 0.95, 1]) for (const n of [60, 200]) { let any = 0, all = 0; const T = 30; for (let t = 0; t < T; t++) { const x = new Array(12).fill(0), s: number[][] = x.map(() => []); for (let i = -50; i < n; i++) { const c = g(); for (let k = 0; k < 12; k++) { x[k] = keep * x[k] + g() + (k < 6 ? c : 0); if (i >= 0) s[k]!.push(x[k]); } } const b = boundaries(s, t).length; any += +!!b; all += b; } console.log('inércia', keep, 'anos', n, 'mundos com fronteiras inventadas', any, 'de', T, '| ao todo', all); }
