/**
 * Várias fontes acabam numa só família? Uma linha de JSON por mundo. Uso: MUNDO=2 node src/cradles.ts <semente> <anos> [sorte] [regras]
 *   sorte: 0 é a do mundo; outro número dá as mesmas fontes, os mesmos antepassados e a mesma terra, com outra sorte a partir do primeiro instante.
 *   regras: «todas» (as da Alvorada) ou «poucas» (só as que toda a página traz), sempre com fontes, terra nua, sem cérebro à partida e as dificuldades aos poucos.
 * Só descreve: não há braço de controlo nem veredicto.
 */
import { DAY, YEAR } from './engine/config.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';

const [seed = '1611', years = '40', luck = '0', rules = 'todas'] = process.argv.slice(2), NEWS = ['linhas encontram-se', 'linha acaba', 'só uma linha', 'recomeço', 'terra firme', 'das árvores', 'primeiro verde', 'primeira árvore', 'meio verde', 'dificuldade'];
const w = new World(+seed, true, 2); w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.climate = { force: 0.6, years: 0, told: false };
if (rules === 'todas') { w.float(); w.wings = w.wingsMutate = w.attacks = w.attacksMutate = true; w.hive(); }
w.irrigate(); w.salty = true;
if (rules === 'todas') { w.acquaint(); w.mould(); w.band(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.kindle(); }
w.level(); w.thrift(); w.delay(['estomago', 'calor', 'qualidade']); w.alone = true; w.spring(true); if (rules === 'todas') { w.skim(); w.hoard(); } w.well(); w.strip();
const t0 = performance.now(), path: unknown[] = [], news: unknown[] = []; w.step();
if (+luck) { w.rng = new Rng(Math.imul(+luck, 0x9e3779b1) ^ +seed); w.springs!.rng = new Rng(+luck * 7919 ^ +seed).s; w.verdure!.rng = new Rng(+luck * 104729 ^ +seed).s; w['floraRng'] = new Rng(+luck * 1299709 ^ +seed); }
const full = (v: ArrayLike<number>, on: readonly number[], least: number) => { let n = 0; for (const i of on) if (v[i]! > least) n++; return Math.round(n / Math.max(1, on.length) * 100); };
for (let t = 2; t <= +years * YEAR; t++) {
  w.step(); for (const e of w.events) if (NEWS.includes(e.type)) news.push([+(t / YEAR).toFixed(2), e.type, ...Object.values(e.data).slice(0, 7)]); w.events.length = 0;
  if (t % YEAR) continue; const n = w.springs!.wells.map((_, k) => w.creatures.filter((c) => c.well === k + 1).length), dry = w.creatures.filter((c) => !w['bathing'](c)).length;
  const row = { ano: t / YEAR, linhas: n, tentativas: w.springs!.wells.map((x) => x.tries), vivos: w.creatures.length, terra: dry, mar: full(w.brine!.algae, w.terrain.shallow, 0), verde: full(w.verdure!.film, w.terrain.land, 0), solo: full(w.verdure!.soil, w.terrain.land, 0.3), arvores: w.trees.length, especies: [...w.species.values()].filter((s) => s.recognised).length, ms: +((performance.now() - t0) / t).toFixed(2) };
  path.push(row); console.error(JSON.stringify(row));
}
console.log(JSON.stringify({ seed: +seed, sorte: +luck, regras: rules, fontes: w.springs!.wells.map((x) => x.name), dia: DAY, noticias: news, caminho: path }));
