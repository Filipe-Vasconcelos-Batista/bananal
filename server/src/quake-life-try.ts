// Um mundo vivo em que a terra treme: o que se conta dele, e quem morre. Uso: MUNDO=2 node src/quake-life-try.ts <semente> <anos>
import { DAY, YEAR } from './engine/config.ts'; import { RAIN } from './engine/rain.ts'; import { World } from './engine/world.ts'; import { narrate } from './chronicle.ts';
const seed = +(process.argv[2] ?? 1), years = +(process.argv[3] ?? 10), w = new World(seed, true, 2), t0 = Date.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.irrigate(); w.salty = true; w.warm(); w.pasture(); w.burrow(); w.overgrow(); w.hark(); w.shatter(); w.tremble();
let n = 0, was = -1, holes = 0; while (w.tick < years * YEAR) {
  w.step(); if (w.quakes!.last && w.quakes!.last.at !== was) { was = w.quakes!.last.at; n++; }
  for (const e of w.events.splice(0)) if (['terramoto', 'onda', 'barragem'].includes(e.type)) console.log((e.tick / YEAR).toFixed(1), JSON.stringify(e.data), '\n    ', narrate(e)!.text); else if (e.type === 'ano') console.log('ano', e.data.ano, 'bichos', e.data.total, 'árvores', e.data.arvores, 'tocas', w.burrows!.holes.length, 'mortos no terramoto', e.data.terramoto);
  if (w.tick % DAY === 0) holes += w.burrows!.holes.length;
}
console.log(`${n} abanões, ${(holes / w.tick * DAY).toFixed(1)} tocas em média, ${((Date.now() - t0) / w.tick).toFixed(2)} ms por instante`);
