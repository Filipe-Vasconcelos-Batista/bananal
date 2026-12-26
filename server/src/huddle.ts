/**
 * Com frio, os bichos juntam-se? Uma linha de JSON por ilha. Uso: huddle [semente] [anos] [braço]
 *   braço: «calor» (a regra) ou «sozinhos» (tudo igual, mas os vizinhos não aquecem ninguém). «sem» é a ilha sem a regra, só para afinar.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, W, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { isNight } from './engine/night.ts';
import { CLOSE } from './engine/warmth.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '1481', years = '25', arm = 'calor'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
/** De quantos em quantos instantes se conta quem está ao pé de quem. */
const LOOK = 50;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

/** Dos que estão no terço frio, quantos são e quantos vizinhos têm ao todo a menos de `CLOSE`. */
function crowd(all: Creature[]): [n: number, near: number] {
  const west = all.filter((c) => c.x < W / 3); let near = 0;
  for (const c of west) for (const o of all) if (o !== c && (o.x - c.x) ** 2 + (o.y - c.y) ** 2 <= CLOSE * CLOSE) near++;
  return [west.length, near];
}
function run(seed: number, years: number): void {
  if (!['calor', 'sozinhos', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true; if (arm !== 'sem') w.warm(arm === 'sozinhos');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, dead: Record<string, number> = {}, t0 = performance.now(); let on = false, births = 0;
  /** Bichos vistos, vizinhos deles e pares possíveis, nas noites de inverno e nos dias de verão. */
  const winter = [0, 0, 0], summer = [0, 0, 0], third = (c: Creature) => c.x < W / 3 ? 0 : c.x > W * 2 / 3 ? 2 : 1;
  const inner = w as unknown as { die(c: Creature, why: string): void }, die = inner.die; inner.die = function (c, why) { if (on) dead[why] = (dead[why] ?? 0) + 1; die.call(this, c, why); };
  const spawn = w.spawn; w.spawn = function (...a) { if (on && a[3]) births++; return spawn.apply(this, a); };
  // Dos que se veem nas noites de inverno do lado frio e nos dias de verão do lado quente, quantos já estão a perder saúde.
  const chilled = [0, 0], baked = [0, 0];
  // Ao calor, quem sai de noite: o que se anda no terço quente em cada instante, de noite e de dia.
  const walked = [[0, 0], [0, 0]];
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t === from * YEAR) on = true; if (!on || t === from * YEAR) continue;
    if (t % LOOK === 0) {
      const night = isNight(t), { season } = w;
      if (season === 3 && night || season === 1 && !night) { const [n, near] = crowd(w.creatures), s = season === 3 ? winter : summer; s[0]! += n; s[1]! += near; s[2]! += n * (n - 1); }
      if (season === 3 && night) for (const c of w.creatures) if (third(c) === 0) { chilled[1]!++; if (c.temp < -1) chilled[0]!++; }
      if (season === 1 && !night) for (const c of w.creatures) if (third(c) === 2) { baked[1]!++; if (c.temp > 1) baked[0]!++; }
      for (const c of w.creatures) if (third(c) === 2) { const k = walked[night ? 1 : 0]!; k[0]! += c.v; k[1]!++; }
    }
    if (t % DAY) continue; const at = [0, 1, 2].map((k) => w.creatures.filter((c) => third(c) === k)), of = (k: number, gene: number) => mean(at[k]!.map((c) => c.genome[gene]!));
    for (const [k, v] of Object.entries({ habitantes: w.creatures.length, frios: at[0]!.length, quentes: at[2]!.length, ...(at[0]!.length && { peloFrio: of(0, G.fur), tamanhoFrio: of(0, G.size) }), ...(at[2]!.length && { peloQuente: of(2, G.fur), tamanhoQuente: of(2, G.size) }) })) (day[k] ??= []).push(v);
  }
  const all = Object.values(dead).reduce((a, b) => a + b, 0) || 1, per = (s: number[]) => s[1]! / (s[0] || 1), pace = ([a, b]: number[]) => a! / (b || 1), crowded = (s: number[]) => s[1]! / (s[2] || 1);
  console.log(JSON.stringify({
    seed, arm, ms: (performance.now() - t0) / (years * YEAR), inverno: per(winter), verao: per(summer), junta: per(winter) / per(summer),
    /** a mesma razão, mas com os vizinhos contados por cada par possível: não muda só por haver mais ou menos bichos */ juntaPorPar: crowded(winter) / crowded(summer), vistosInverno: winter[0], vistosVerao: summer[0],
    ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), morreFrio: (dead.frio ?? 0) / all, morreCalor: (dead.calor ?? 0) / all, morreFome: (dead.fome ?? 0) / all, morreSede: (dead.sede ?? 0) / all, morreVelho: (dead.velhice ?? 0) / all, morreCaca: (dead['predação'] ?? 0) / all,
    comFrio: chilled[0]! / (chilled[1]! || 1), comCalor: baked[0]! / (baked[1]! || 1), nascem: births / (years - from), /** o que anda de noite no terço quente, em parte do que anda de noite e de dia */ noiteQuente: pace(walked[1]!) / (pace(walked[0]!) + pace(walked[1]!) || 1),
  }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => (v ?? NaN).toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'calor') && of(s, 'sozinhos')); if (seeds.length < 2) return;
  for (const k of ['junta', 'juntaPorPar', 'inverno', 'verao', 'habitantes', 'frios', 'quentes', 'peloFrio', 'peloQuente', 'tamanhoFrio', 'tamanhoQuente', 'morreFrio', 'morreCalor', 'morreFome', 'morreSede', 'morreVelho', 'morreCaca', 'comFrio', 'comCalor', 'nascem', 'noiteQuente', 'ms']) {
    const a = seeds.map((s) => of(s, 'calor')[k]!), b = seeds.map((s) => of(s, 'sozinhos')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: calor ${show(mean(a))}, sozinhos ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
