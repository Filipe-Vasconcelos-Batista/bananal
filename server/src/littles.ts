/**
 * Um mundo já vivo aguenta que as crias passem a nascer pequenas? Uma linha de JSON por vida. Uso: littles <ficheiro> <anos> <braço>
 *   ficheiro: o que um mundo guardou (um instante dele), comprimido. MUNDO e TERRA têm de ser os desse mundo.
 *   braço: «pequenos» (ninguém nasce crescido) ou «criar» (os mesmos genes e sentidos, mas com o gene a zero nasce-se feito).
 * Não é uma experiência com critério: é uma vida de cada, para se ver se o mundo cai.
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { STAGES } from './engine/childhood.ts';
import { DAY, MATURITY, YEAR } from './engine/config.ts';
import { G, INPUTS } from './engine/genome.ts';
import { NEARBY } from './engine/raising.ts';
import { World, type Creature } from './engine/world.ts';

const [file = '', years = '5', arm = 'pequenos'] = process.argv.slice(2); if (arm !== 'pequenos' && arm !== 'criar') throw new Error(`braço desconhecido: ${arm}`);
const w = World.load(JSON.parse(gunzipSync(readFileSync(file)).toString())); w.parasites = true; w.care = w.careMutates = false;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, neat = (v: number | null) => v === null ? null : Math.round(v * 1e3) / 1e3, middle = (v: number[]) => v.length ? [...v].sort((a, b) => a - b)[v.length >> 1]! : null;
const start = w.creatures.length, first = w['nextId'], t0 = performance.now(); if (arm === 'pequenos') w.belittle(); else if (!w.raising) w.foster();
/** Os que nasceram de uma mãe desde o princípio e ainda não se sabe no que deram: quando nasceram. */
const young = new Map<number, number>(), days: number[] = []; let known = first, born = 0, orphans = 0, adults = 0, lost = 0, ripe = 0, unripe = 0;
const ages = new Map<number, number>(), path: number[][] = [];
/** De quem ainda é cria e tem quem o gerou vivo: a que distância está, e se anda para lá. */
const beside = { seen: 0, near: 0, close: 0, toward: 0, moving: 0 };
/** A parte do comprimento de adulto que tem cada um, em cinco montes: até 0,5; 0,65; 0,8; menos de 1; 1. */
const pile = () => { const n = [0, 0, 0, 0, 0]; for (const c of w.creatures) { const k = c.stage / STAGES; n[k <= 0.5 ? 0 : k <= 0.65 ? 1 : k <= 0.8 ? 2 : k < 1 ? 3 : 4]!++; } return n; };
for (let t = 1; t <= +years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (w['nextId'] > known) { for (let i = w.creatures.length - 1; i >= 0 && w.creatures[i]!.id >= known; i--) { const c = w.creatures[i]!; if (c.parent) { born++; young.set(c.id, w.tick); ages.set(c.id, w.tick); } else orphans++; } known = w['nextId']; }
  if (t % 10 === 0) {
    for (const [id, at] of young) { const c = w.byId.get(id); if (!c) { lost++; young.delete(id); } else if (c.stage === STAGES) { adults++; days.push((w.tick - at) / DAY); young.delete(id); } }
    for (const [id, at] of ages) { if (w.tick - at >= MATURITY) { ripe++; ages.delete(id); } else if (!w.byId.has(id)) { unripe++; ages.delete(id); } }
  }
  if (t % 200 === 0) for (const c of w.creatures) {
    const p = c.id >= first && w.suckles(c) ? w.byId.get(c.parent) : null; if (!p) continue; const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) + 1e-6; beside.seen++;
    if (d > NEARBY) continue; beside.near++; if (d < 60) beside.close++; if (c.v > 0.2) { beside.moving++; if ((dx * Math.cos(c.a) + dy * Math.sin(c.a)) / d > 0.7) beside.toward++; }
  }
  if (t % (YEAR / 4) === 0) path.push([w.creatures.length, ...pile()]);
}
/** O mesmo bicho, no mesmo sítio, com o corpo que tem e com o corpo feito: em que sentidos dá por isso, e quanto mudam em média. */
function notices(): Record<string, number> {
  const kids = w.creatures.filter((c) => c.made !== undefined).slice(0, 300), names = [...INPUTS, ...w['extra'].map((e) => e.name)], sum = new Float64Array(w['inp'].length);
  const feel = (c: Creature) => { const luck = [...w.rng.s] as typeof w.rng.s, inp = new Float64Array(w['inp'].length); w.sense(c, inp); w.rng.s = luck; return inp; };
  for (const c of kids) { const a = feel(c), made = c.made!, energy = c.energy; delete c.made; w['derive'](c); const b = feel(c); c.made = made; w['derive'](c); c.energy = energy; for (let i = 0; i < sum.length; i++) sum[i]! += Math.abs(a[i]! - b[i]!) / kids.length; }
  return Object.fromEntries([...sum].flatMap((v, i) => v > 1e-4 ? [[names[i]!, neat(v)!]] : []).sort((a, b) => +b[1]! - +a[1]!));
}
const undone = mean(w.creatures.map((c) => c.genome[G.undone]!)), stay = mean(w.creatures.map((c) => c.genome[G.stay]!));
console.log(JSON.stringify({ mundo: file.replace(/.*\/|\..*/g, ''), arm, anos: +years, principio: start, vivos: w.creatures.length, nasceram: born, sem_mae: orphans, adultos: adults, morreram_antes: lost, ainda_crias: young.size, dias_mediana: neat(middle(days)), dias_media: neat(mean(days)), chegam_a_meio_dia: neat(ripe / (ripe + unripe)), raio_novos: neat(mean(w.creatures.filter((c) => w.tick - c.born < DAY / 4 && c.parent).map((c) => c.r))), raio_outros: neat(mean(w.creatures.filter((c) => c.stage === STAGES).map((c) => c.r))), tamanhos: path, junto: beside, undone: neat(undone), stay: neat(stay), sentidos: arm === 'pequenos' ? notices() : null, ms: neat((performance.now() - t0) / (+years * YEAR)) }));
