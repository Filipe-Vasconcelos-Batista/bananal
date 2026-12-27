/**
 * Viver mais compensa o que custa? Uma linha de JSON por ilha. Uso: elders [semente] [anos] [braço]
 *   braço: «seu» (a vida e o gasto de cada um são os que manda o gene dele) ou «alheio» (o gene herda-se e muda igual, mas a vida e o gasto são os do gene de outro bicho vivo ao acaso).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, MATURITY, YEAR } from './engine/config.ts';
import { STAGES } from './engine/childhood.ts';
import { G } from './engine/genome.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '9211', years = '40', arm = 'seu'] = process.argv.slice(2), LAST = 10, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

interface Dead { todos: number; fome: number; velhice: number; dentes: number; adultos: number; adultosVelhice: number; idadeAdulta: number; crias: number; usou: number }
function run(seed: number, years: number): void {
  if (!['seu', 'alheio'].includes(arm)) throw new Error(`não conheço: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.salty = true; w.swallow(); w.gale(); w.level(); w.thrift(); w.belittle(); w.outlast(arm === 'alheio');
  const from = years - Math.min(LAST, years / 2), day: Record<string, number[]> = {}, path: number[][] = [], news: number[] = []; let on = false, sprung = 0;
  const done = (c: Creature) => c.stage >= STAGES && w.tick - c.born >= MATURITY / c.tempo;
  /** Dos que morreram nos anos que contam: de quê, os que eram adultos, a idade desses em dias, as crias que deixaram, e que parte da vida que lhes cabia usaram. */
  const dead: Dead = { todos: 0, fome: 0, velhice: 0, dentes: 0, adultos: 0, adultosVelhice: 0, idadeAdulta: 0, crias: 0, usou: 0 };
  type Inner = { die(c: Creature, why: string): void; spawn(...a: unknown[]): Creature }; const inner = w as unknown as Inner, { die, spawn } = inner;
  inner.die = function (c, why) { if (on) { const age = w.tick - c.born; dead.todos++; if (why === 'fome') dead.fome++; if (why === 'velhice') dead.velhice++; if (why === 'predação') dead.dentes++; if (done(c)) { dead.adultos++; if (why === 'velhice') dead.adultosVelhice++; dead.idadeAdulta += age / DAY; dead.crias += c.kids; dead.usou += Math.min(1, age / c.life); } } die.call(this, c, why); };
  inner.spawn = function (...a) { if (on && !a[3]) sprung++; return spawn.apply(this, a); };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'duram') news.push(neat(t / YEAR)); w.events.length = 0;
    const all = w.creatures, gene = (k: number) => mean(all.map((c) => c.genome[k]!)); if (t % YEAR === 0) path.push([all.length, neat(gene(G.last)), neat(gene(G.size))]);
    if (t === from * YEAR) on = true; if (t % DAY || t <= from * YEAR) continue;
    const now: Record<string, number> = { durar: gene(G.last), vida: mean(all.map((c) => c.life / YEAR)), comMuito: all.filter((c) => c.genome[G.last]! >= 0.3).length / (all.length || 1), tamanho: gene(G.size), investe: gene(G.invest), habitantes: all.length };
    for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, anos: years, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, neat(mean(v))])), doNada: sprung, mortes: dead, noticias: news, caminho: path, ms: neat((performance.now() - t0) / (years * YEAR)) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; mortes: Dead };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))].sort((a, b) => a - b), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a);
  for (const r of rows) { const d = r.mortes; Object.assign(r, { morremDeFome: d.fome / d.todos, morremDeVelhos: d.velhice / d.todos, adultosDeVelhos: d.adultosVelhice / d.adultos, chegamAdultos: d.adultos / d.todos, idadeAdulta: d.idadeAdulta / d.adultos, criasPorAdulto: d.crias / d.adultos, usaramDaVida: d.usou / d.adultos }); }
  const pairs = seeds.flatMap((s) => { const a = of(s, 'seu'), b = of(s, 'alheio'); return a && b ? [[a, b] as const] : []; });
  const compare = (k: string) => { const d = pairs.map(([a, b]) => a[k]! - b[k]!), m = mean(d), se = Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (d.length - 1) / d.length); return { a: mean(pairs.map((p) => p[0][k]!)), b: mean(pairs.map((p) => p[1][k]!)), d, m, se, z: m / se }; };
  for (const k of ['durar', 'vida', 'comMuito', 'tamanho', 'investe', 'habitantes', 'morremDeFome', 'morremDeVelhos', 'adultosDeVelhos', 'chegamAdultos', 'idadeAdulta', 'criasPorAdulto', 'usaramDaVida', 'doNada', 'ms']) {
    const c = compare(k); console.log(`${k}: seu ${c.a.toFixed(3)}, alheio ${c.b.toFixed(3)}, diferença ${c.m.toFixed(3)} (erro-padrão ${c.se.toFixed(3)}) [${c.d.map((v) => v.toFixed(3)).join(' ')}]`);
  }
  for (const [a, b] of pairs) console.log(`${a.seed}: seu ${a.durar!.toFixed(3)} alheio ${b.durar!.toFixed(3)}`);
  const c = compare('durar'); console.log(`gene durar: ${c.z.toFixed(2)} erros-padrão, ${pairs.length} pares → ${pairs.length < PAIRS ? 'são poucos' : c.z > LIMIT ? 'sim' : c.z < -LIMIT ? 'ao contrário' : 'não sei'}`);
}
