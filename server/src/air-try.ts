// Só a água, sem ninguém: quanto ar tem o mar, e o que lhe faz uma erupção. Uso: MUNDO=2 node src/air-try.ts <semente> <força, ou 0 para deixar os vulcões à sorte deles> [anos] [anos das eras]
import { DAY, YEAR } from './engine/config.ts'; import { World } from './engine/world.ts'; import { narrate } from './chronicle.ts';
const [seed = 9181, force = 14, years = 5, eras = 0] = process.argv.slice(2).map(Number), w = new World(seed, false, 2); w.spontaneous = false; w.climate = { force: 0.6, years: 0, told: false, ...(eras && { eras }) }; w.spring(); w.crack(); w.aerate();
const c = w.craters!, a = w.seaAir!; if (force) c.next = Infinity; let best = 0, days = 0;
for (let t = 1; t <= years * YEAR; t++) {
  if (force && t === YEAR + 1) { let v = null; for (let k = 0; !v && k < 50; k++) v = c.open(w); c.wake(w, v!, force); v!.next = v!.ends = Infinity; }
  w.step(); for (const e of w.events.splice(0)) if (['mar sem ar', 'ar voltou', 'grande cinza'].includes(e.type)) console.log((e.tick / YEAR).toFixed(2), narrate(e)?.text ?? JSON.stringify(e));
  if (t % DAY) continue; const { all, none, block } = a.airless(), sea = [...a.air].filter((_, k) => a.sea[k]!).sort((x, y) => x - y), sum = (v: Float32Array) => v.reduce((s, x) => s + x, 0) / all; days += +(none > 0); best = Math.max(best, block.length / all);
  if (force ? t > YEAR - 2 * DAY && t < 3.5 * YEAR : t % (10 * YEAR) === 0) console.log(`dia ${t / DAY}`, 'ar', [0, 0.1, 0.5, 0.9].map((q) => sea[Math.floor(q * (sea.length - 1))]!.toFixed(2)).join(' '), 'sem ar', (none / all * 100).toFixed(0) + '%', 'adubo', sum(a.food).toFixed(3), 'algas', sum(a.bloom).toFixed(3), 'podre', sum(a.rot).toFixed(3));
}
console.log(seed, `dias com alguma mancha sem ar: ${days} de ${years * YEAR / DAY}, a maior ${(best * 100).toFixed(0)}% do mar`);
