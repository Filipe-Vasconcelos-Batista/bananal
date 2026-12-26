/**
 * O mundo da semana: a vida nasce em poucas fontes no mar, a terra começa nua e pouca, há um equador com faixas que andam, serras, marés e sono,
 * e as dificuldades chegam aos poucos. Uma linha por ano. Uso: week [semente] [anos] [sorte]
 * Corre-se com MUNDO=2 e TERRA=continente. Os parasitas não vão no que se guarda: num mundo a sério é preciso PARASITAS=1. É também a receita com que se faz o mundo a sério (ver `week`).
 */
import { ERAS } from './engine/eras.ts';
import { YEAR } from './engine/config.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

/** Liga as regras todas, pela ordem em que `openIsland` as liga. O que muda aqui muda lá. */
export function week(w: World, eras = ERAS): World {
  w.rain = RAIN; w.weight = w.slips = true; w.swallow(); w.gale(); w.climate = { force: 0.6, years: 0, told: false, eras }; w.tropics();
  w.breath = w.breathMutates = true; w.wings = w.wingsMutate = true; w.armour = w.armourMutates = true; w.attacks = w.attacksMutate = true; w.minds = w.mindsMutate = true;
  w.hive(); w.irrigate(); w.salty = true; w.acquaint(); w.mould(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.crowd(); w.burrow(); w.mark(); w.infest(); w.level(); w.thrift();
  w.delay(['estomago', 'calor', 'qualidade']); w.scented(); w.blend(); w.tuck(); w.swash(); w.rise(); w.summits(); w.alone = true; w.spring(true); w.skim(); w.hoard(); w.well(); w.strip(); w.parasites = true; return w;
}
if (process.argv[1]?.endsWith('week.ts')) {
  const [seed = '1701', years = '10', luck = '0'] = process.argv.slice(2), w = week(new World(+seed, true, 2)); if (+luck) w.rng.next();
  let t0 = performance.now(); const news: string[] = [];
  for (let t = 1; t <= +years * YEAR; t++) {
    w.step(); for (const e of w.events) if (!['ano', 'espécie', 'extinção', 'idade', 'recorde', 'tempo', 'natal'].includes(e.type)) news.push(e.type); w.events.length = 0;
    if (t % YEAR) continue; const c = w.creatures, all = c.length || 1, v = w.verdure!, land = w.terrain.land;
    console.log(JSON.stringify({ seed: +seed, ano: t / YEAR, bichos: c.length, linhas: w.springs!.wells.map((x) => x.alive), terra: land.length, verde: +(land.filter((i) => v.film[i]! > 0.4).length / land.length).toFixed(2), solo: +(land.filter((i) => v.soil[i]! > 0.3).length / land.length).toFixed(2), arvores: w.trees.length, algas: +(w.terrain.shallow.filter((i) => w.brine!.algae[i]! > 0.12).length / w.terrain.shallow.length).toFixed(2), especies: [...w.species.values()].filter((s) => s.recognised && s.count).length, secos: +(c.filter((x) => !w['bathing'](x)).length / all).toFixed(2), patas: +(c.reduce((s, x) => s + x.genome[28]!, 0) / all).toFixed(2), dormem: +(c.filter((x) => x.asleep).length / all).toFixed(2), ms: +((performance.now() - t0) / YEAR).toFixed(2), novas: [...new Set(news)].slice(0, 12) })); t0 = performance.now(); news.length = 0;
  }
}
