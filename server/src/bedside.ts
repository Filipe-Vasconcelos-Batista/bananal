/**
 * Quanto tempo passam juntos uma cria e quem a gerou? Só mede: não há regra nenhuma a mais. Uma linha de JSON. Uso: bedside <semente ou ficheiro> <anos>
 *   semente: uma ilha pequena, cinco anos sem crias pequenas e depois com elas, e com todas as ligações abertas a 0,5.
 *   ficheiro: o que um mundo guardou, comprimido. MUNDO e TERRA têm de ser os desse mundo. Aí mede-se também com o gene a 0,5, mas sem mexer nos genes nem no gasto.
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { NEARBY } from './engine/raising.ts';
import { ajar, OPENS, shutAge } from './engine/tuning.ts';
import { World } from './engine/world.ts';

const [what = '9201', years = '3'] = process.argv.slice(2), seeded = Number.isInteger(+what), EACH = 10;
const w = seeded ? new World(+what, true, 2) : World.load(JSON.parse(gunzipSync(readFileSync(what)).toString()));
if (seeded) {
  w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level();
  for (let t = 0; t < 5 * YEAR; t++) { w.step(); w.events.length = 0; }
  w.attune(); const spawn = w.spawn.bind(w), wear = (g: Float32Array) => { const v = g.slice(); for (const k of OPENS) v[k] = 0.5; v[G.shut] = 0.5; return v; };
  for (const c of w.creatures) { c.genome = wear(c.genome); w['derive'](c); } w.spawn = (g, ...rest) => spawn(wear(g), ...rest);
}
w.belittle();
/** `beside`: instantes a menos de 240; `close`: a menos de 60; `dose`: os mesmos instantes, a contar menos quanto mais longe e quanto mais fechadas as ligações; `kin`: vezes em que havia por perto outro adulto da espécie. */
interface Kid { born: number; young: number; alive: number; beside: number; close: number; dose: number; kin: number; seen: number; gap: number }
const kids = new Map<number, Kid>(), grown: Kid[] = [], dead: Kid[] = []; let known = w.nextId;
for (let t = 1; t <= +years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (w.nextId > known) { for (let i = w.creatures.length - 1; i >= 0 && w.creatures[i]!.id >= known; i--) { const c = w.creatures[i]!; if (c.parent) kids.set(c.id, { born: w.tick, young: 0, alive: 0, beside: 0, close: 0, dose: 0, kin: 0, seen: 0, gap: 0 }); } known = w.nextId; }
  if (t % EACH) continue;
  for (const [id, k] of kids) {
    const c = w.byId.get(id); if (!c || !w.suckles(c)) { kids.delete(id); (c ? grown : dead).push(k); continue; }
    k.young += EACH; const p = w.byId.get(c.parent); if (!p || p.health <= 0) continue; k.alive += EACH; const d = Math.hypot(p.x - c.x, p.y - c.y); if (d >= NEARBY) continue;
    k.beside += EACH; if (d < 60) k.close += EACH; k.dose += EACH * (1 - d / NEARBY) * ajar(w.tick - c.born, shutAge(seeded ? c.genome : HALF(c.genome), c.life));
    if (t % 50 === 0) { let best = Infinity; for (const o of w.creatures) if (o.species === c.species && o !== p && o !== c && !w.suckles(o)) { const g = Math.abs(Math.hypot(o.x - c.x, o.y - c.y) - d); if (g < best) best = g; } k.seen++; if (best < NEARBY) { k.kin++; k.gap += best; } }
  }
}
function HALF(g: Float32Array): Float32Array { const v = g.slice(0, 64); v[G.shut] = 0.5; return v; }
const neat = (v: number) => Math.round(v * 1e3) / 1e3, at = (l: Kid[], f: (k: Kid) => number) => { const s = l.map(f).sort((a, b) => a - b); return { media: neat(s.reduce((a, b) => a + b, 0) / s.length), quartos: [0.25, 0.5, 0.75, 0.95].map((q) => neat(s[Math.floor(q * s.length)] ?? 0)) }; };
const tell = (l: Kid[]) => ({ n: l.length, infancia: at(l, (k) => k.young), vivo: at(l, (k) => k.alive), perto: at(l, (k) => k.beside), colado: at(l, (k) => k.close), dose: at(l, (k) => k.dose) }), all = [...grown, ...dead], sum = (f: (k: Kid) => number) => all.reduce((a, k) => a + f(k), 0);
console.log(JSON.stringify({ what: what.replace(/.*\//, ''), anos: +years, dia: DAY, vivos: w.creatures.length, nasceram: all.length, adultos: neat(grown.length / all.length), todos: tell(all), chegaram: tell(grown), outro_adulto_perto: neat(sum((k) => k.kin) / sum((k) => k.seen)), diferenca_de_distancia: neat(sum((k) => k.gap) / sum((k) => k.kin)) }));
