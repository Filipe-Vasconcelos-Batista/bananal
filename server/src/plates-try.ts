import { TH, TW } from './engine/config.ts'; import { platesOf, veins } from './engine/plates.ts'; import { faults } from './engine/craters.ts'; import { rangeOf } from './engine/crust.ts';
for (const seed of process.argv.slice(2).map(Number)) {
  const p = platesOf(seed), way = new Map<number, string>(); for (const s of p.seams) for (const i of s.tiles) way.set(i, s.way === 'choca' ? '#' : s.way === 'afasta' ? '=' : '-');
  console.log(`semente ${seed}: ${p.plates.length} placas`); for (let y = 0; y < TH; y += 3) { let l = ''; for (let x = 0; x < TW; x += 2) { let c = '·'; for (let b = 0; b < 3; b++) for (let a = 0; a < 2; a++) c = way.get((y + b) * TW + x + a) ?? c; l += c; } console.log(l); }
  console.log(p.seams.map((s) => `${s.a}-${s.b} ${s.way} ${s.closing.toFixed(2)}/${s.sliding.toFixed(2)} ${s.tiles.length}`).join(' | ')); console.log('linhas', veins(seed, faults(seed)).map((v) => `${v.share.toFixed(0)}×${v.doze}`).join(' '));
  console.log('serras', [0, 1, 2, 3].map((k) => { const r = rangeOf(seed, k, true); return `${r.start.toFixed(0)}@${r.x},${r.y}`; }).join(' '));
}
