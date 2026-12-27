// Só a tensão nas bordas, sem mundo nenhum: quantos terramotos há e de que tamanhos. Uso: MUNDO=2 node src/strain-try.ts <anos> <semente>...
import { DAY, YEAR } from './engine/config.ts'; import { GREAT, Quakes } from './engine/quakes.ts';
const [years = 5000, ...seeds] = process.argv.slice(2).map(Number), steps = [0, 0.5, 1, 2, 3, 5, 8, 11, GREAT, 20, 30, 50];
for (const seed of seeds) {
  const q = new Quakes(seed), all: number[] = [], when: number[] = []; for (let d = 0; d < years * YEAR / DAY; d++) { const b = q.strain(); if (b.length) { const f = b.reduce((a, [, v]) => a + v, 0); all.push(f); if (f >= GREAT) when.push(Math.round(d * DAY / YEAR)); } }
  console.log(`semente ${seed}: ${q.patches.length} troços, por século:`, steps.map((s) => `≥${s}: ${(all.filter((f) => f >= s).length / years * 100).toFixed(1)}`).join('  '), `maior ${Math.max(...all).toFixed(1)}`, 'grandes', when.slice(0, 12).join(' '));
}
