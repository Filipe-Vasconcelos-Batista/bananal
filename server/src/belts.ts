/**
 * Quando as faixas de calor se mexem, os bichos vão atrás? Uso: belts [semente] [anos] [equador | lado]
 *
 * As mesmas eras, o mesmo calor médio em terra e as mesmas regras nos dois casos. Em `equador` o calor depende da distância ao meio do mapa, e uma era
 * quente empurra as faixas para as pontas. Em `lado`, o controlo, o calor vai de oeste para leste como sempre: a ilha aquece e arrefece nas
 * mesmas alturas e outro tanto, mas o sítio que aquece não tem nada que ver com a distância ao equador. Se só por haver mais calor eles se
 * espalharem mais, isso acontece nos dois.
 *
 * Uma vez por estação mede-se a distância média de todos ao equador e onde está a faixa amena (calor zero) do caso com equador. A medida é o declive:
 * quanto muda a primeira por cada unidade que muda a segunda, já descontado o que mudou sempre a direito com o tempo.
 */
import { SEASON, YEAR } from './engine/config.ts';
import { bandAt, driftAt, ERAS, latitude, stretch } from './engine/eras.ts';
import { shifts, type Shift } from './engine/trail.ts';
import { CLIMATE, World } from './engine/world.ts';

const [seed, years, arm] = [Number(process.argv[2] ?? 1631), Number(process.argv[3] ?? 40), process.argv[4] ?? 'equador'], FROM = 5;
const w = new World(seed, true, 2); w.climate = { force: CLIMATE, years: 0, told: false, eras: ERAS }; w.weight = w.slips = w.breath = w.breathMutates = true; const equator = stretch(w.terrain.land); if (arm === 'equador') w.tropics(); w.warm();
const mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / (v.length || 1), round = (v: number, k = 1000) => Math.round(v * k) / k;
/** Declive de `y` com `x`, tirado a ambos o que muda a direito com o tempo. */
export function slope(y: readonly number[], x: readonly number[]): number {
  const t = y.map((_, i) => i), flat = (v: readonly number[]) => { const m = mean(v), c = mean(t), b = mean(v.map((q, i) => (q - m) * (i - c))) / mean(t.map((i) => (i - c) ** 2)); return v.map((q, i) => q - m - b * (i - c)); };
  const [a, b] = [flat(y), flat(x)]; return mean(a.map((q, i) => q * b[i]!)) / mean(b.map((q) => q * q));
}
const away: number[] = [], band: number[] = [], pop: number[] = [], moved: Shift[] = []; let news = 0, frio = 0, calor = 0, was = w.year; const began = performance.now();
// Quem foi a andar e quem morreu e nasceu: vê-se em cada auge, antes de o mundo recomeçar a contar. Só há contas destas onde há equador.
const look = w['lookBehind'].bind(w); w['lookBehind'] = (e: number) => { if (w.trail) moved.push(...shifts(w.trail, w.creatures, (x, y) => w.heat(x, y), w.drift, e)); look(e); };
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); if (w.year !== was) { frio += was.frio ?? 0; calor += was.calor ?? 0; was = w.year; } for (const e of w.events) if (e.type === 'atrás da faixa') news++; w.events.length = 0;
  if (t % SEASON === 0) { pop.push(w.creatures.length); away.push(mean(w.creatures.map((c) => latitude(c.y)))); band.push(bandAt(0, driftAt(ERAS, t), equator)); }
}
const cut = FROM * 4, y = away.slice(cut), x = band.slice(cut), late = [0, 1, 2, 4, 6, 8].map((k) => round(slope(y.slice(k), x.slice(0, x.length - k))));
console.log(JSON.stringify({ semente: seed, caso: arm, equator, declive: round(slope(y, x)), atrasos: late, bichos: Math.round(mean(pop.slice(cut))), frio, calor, noticias: news, mudancas: moved.length, foram: round(mean(moved.map((s) => (s.to - s.from) * Math.sign(s.bandTo - s.bandFrom)))), andado: round(mean(moved.map((s) => s.walked * Math.sign(s.bandTo - s.bandFrom)))), ms: round((performance.now() - began) / years / YEAR), longe: away.map((v) => round(v)), faixa: band.map((v) => round(v)) }));
