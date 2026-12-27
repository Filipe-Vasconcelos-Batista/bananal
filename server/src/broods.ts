/**
 * Alguma família troca crias prontas por crias por acabar? Uma linha de JSON por ilha. Uso: broods [semente] [anos] [braço] [mundo] [sorte]
 *   braço: «seu» (o corpo com que cada um nasce é o que manda o gene dele) ou «alheio» (o gene herda-se e muda igual, mas o corpo é o que manda o gene de outro bicho ao acaso).
 *     Há ainda «sem», a ilha sem a regra, só para afinar.
 *   mundo: «terra» (a ilha de um mundo novo) ou «mar» (o mesmo, com a vida a começar no mar), só para ver se a vida pega.
 *   sorte: quantos números da sorte da ilha se deitam fora antes de começar, para viver outra história na mesma terra. Só para afinar.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, MATURITY, YEAR } from './engine/config.ts';
import { STAGES } from './engine/childhood.ts';
import { G } from './engine/genome.ts';
import { partBorn, STAYS, UNDONE } from './engine/raising.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '9171', years = '40', arm = 'seu', where = 'terra', luck = '0'] = process.argv.slice(2), LAST = 10, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['seu', 'alheio', 'sem'].includes(arm) || !['terra', 'mar'].includes(where)) throw new Error(`não conheço: ${arm} ${where}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.salty = true; w.swallow(); w.gale(); w.level(); w.thrift(); if (where === 'mar') w.spring(); if (arm !== 'sem') w.foster(arm === 'alheio'); for (let i = 0; i < +luck; i++) w.rng.next();
  const from = years - Math.min(LAST, years / 2), day: Record<string, number[]> = {}, path: number[][] = [], news: string[] = [], out = (c: Creature) => w['bathing'](c) ? 1 : 0; let on = false, sprung = 0, fed = 0, kidTicks = 0;
  const done = (c: Creature) => c.stage >= STAGES && w.tick - c.born >= MATURITY / c.tempo;
  /** Dos que morreram nos anos que contam, em terra e no mar: todos, os que chegaram a adultos, as crias desses, a idade de todos e a dos adultos, em dias. */
  const dead = [0, 1].map(() => ({ todos: 0, adultos: 0, maes: 0, crias: 0, idade: 0, idadeAdulta: 0 }));
  type Inner = { die(c: Creature, why: string): void; spawn(...a: unknown[]): Creature }; const inner = w as unknown as Inner, { die, spawn } = inner;
  inner.die = function (c, why) { if (on) { const d = dead[out(c)]!, age = (w.tick - c.born) / DAY; d.todos++; d.idade += age; if (done(c)) { d.adultos++; d.idadeAdulta += age; d.crias += c.kids; if (c.kids) d.maes++; } } die.call(this, c, why); };
  inner.spawn = function (...a) { if (on && !a[3]) sprung++; return spawn.apply(this, a); };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (['por acabar', 'ficam'].includes(e.type)) news.push(`${e.type} ${(t / YEAR).toFixed(1)}`); w.events.length = 0;
    const all = w.creatures, gene = (k: number, some = all) => mean(some.map((c) => c.genome[k]!)); if (t % YEAR === 0) path.push([all.length, neat(gene(G.undone)), neat(gene(G.stay)), neat(gene(G.invest))]);
    if (t === from * YEAR) on = true; if (t % DAY || t <= from * YEAR) continue;
    const sea = all.filter((c) => out(c)), land = all.filter((c) => !out(c)); for (const c of all) if (w.suckles(c)) { kidTicks++; if (w.tick - c.got < 2 && c.got >= 0) fed++; }
    const now: Record<string, number> = { acabar: gene(G.undone), ficar: gene(G.stay), investe: gene(G.invest), tamanho: gene(G.size), habitantes: all.length, noMar: sea.length, porAcabar: all.filter((c) => c.genome[G.undone]! >= UNDONE).length / (all.length || 1), ficam: all.filter((c) => c.genome[G.stay]! >= STAYS).length / (all.length || 1), carneAoNascer: mean(all.map((c) => partBorn(c.genome[G.undone]!))), modos: waysOfLife(all) };
    if (sea.length > 4) { now.acabarMar = gene(G.undone, sea); now.ficarMar = gene(G.stay, sea); } if (land.length > 4) { now.acabarTerra = gene(G.undone, land); now.ficarTerra = gene(G.stay, land); }
    for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  // A espécie com nome que nasce mais por acabar, e a que mais fica com as crias, no último dia.
  const kinds = [...w.species.values()].filter((s) => s.recognised && s.count >= 12).map((s) => { const kin = w.creatures.filter((c) => c.species === s.id); return [neat(mean(kin.map((c) => c.genome[G.undone]!))), neat(mean(kin.map((c) => c.genome[G.stay]!))), neat(mean(kin.map((c) => c.genome[G.invest]!))), kin.length]; }).sort((a, b) => b[0]! - a[0]!);
  console.log(JSON.stringify({ seed, arm, where, sorte: +luck, anos: years, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, neat(mean(v))])), alimentadas: neat(fed / (kidTicks || 1)), doNada: sprung, mortes: dead, especies: kinds, noticias: news, caminho: path, ms: neat((performance.now() - t0) / (years * YEAR)) }));
}
function table(dir: string): void {
  type Dead = { todos: number; adultos: number; maes: number; crias: number; idade: number; idadeAdulta: number }; type Row = Record<string, number> & { arm: string; mortes: Dead[]; caminho: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))].sort((a, b) => a - b), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a);
  const pairs = seeds.flatMap((s) => { const a = of(s, 'seu'), b = of(s, 'alheio'); return a && b ? [[a, b] as const] : []; });
  for (const r of rows) { const flat = (k: keyof Dead) => r.mortes[0]![k] + r.mortes[1]![k]; Object.assign(r, { chegamAdultos: flat('adultos') / flat('todos'), criasPorAdulto: flat('crias') / flat('adultos'), criasPorMae: flat('crias') / flat('maes'), idadeAoMorrer: flat('idade') / flat('todos'), idadeAdulta: flat('idadeAdulta') / flat('adultos') }); [0, 1].forEach((k) => { const d = r.mortes[k]!, n = k ? 'Mar' : 'Terra'; if (d.adultos > 20) Object.assign(r, { [`chegamAdultos${n}`]: d.adultos / d.todos, [`criasPorAdulto${n}`]: d.crias / d.adultos, [`idadeAoMorrer${n}`]: d.idade / d.todos }); }); }
  const compare = (k: string) => { const ok = pairs.filter(([a, b]) => Number.isFinite(a[k]) && Number.isFinite(b[k])), d = ok.map(([a, b]) => a[k]! - b[k]!), m = mean(d), se = Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (d.length - 1) / d.length); return { a: mean(ok.map((p) => p[0][k]!)), b: mean(ok.map((p) => p[1][k]!)), d, m, se, z: m / se }; };
  for (const k of ['acabar', 'ficar', 'investe', 'tamanho', 'habitantes', 'noMar', 'porAcabar', 'ficam', 'carneAoNascer', 'modos', 'acabarTerra', 'acabarMar', 'ficarTerra', 'ficarMar', 'alimentadas', 'doNada', 'chegamAdultos', 'criasPorAdulto', 'criasPorMae', 'idadeAoMorrer', 'idadeAdulta', 'chegamAdultosTerra', 'chegamAdultosMar', 'criasPorAdultoTerra', 'criasPorAdultoMar', 'idadeAoMorrerTerra', 'idadeAoMorrerMar', 'ms']) {
    const c = compare(k); console.log(`${k}: seu ${c.a.toFixed(3)}, alheio ${c.b.toFixed(3)}, diferença ${c.m.toFixed(3)} (erro-padrão ${c.se.toFixed(3)}) [${c.d.map((v) => v.toFixed(3)).join(' ')}]`);
  }
  for (const [a, b] of pairs) console.log(`${a.seed}: seu ${a.acabar!.toFixed(3)} alheio ${b.acabar!.toFixed(3)}`);
  const c = compare('acabar'); console.log(`gene do corpo por acabar: ${c.z.toFixed(2)} erros-padrão, ${pairs.length} pares → ${pairs.length < PAIRS ? 'são poucos' : c.z > LIMIT ? 'sim' : c.z < -LIMIT ? 'ao contrário' : 'não sei'}`);
}
