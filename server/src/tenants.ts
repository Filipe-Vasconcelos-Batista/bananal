/**
 * O parasita aprende a mexer na presa? Uma linha de JSON por ilha. Uso: tenants [semente] [anos] [braço]
 *   braço: «muda» (a regra: quanto mais a larva mexe, mais fundo entram as dentadas no hospedeiro), «finge» (o gene existe, muda e custa o mesmo, e não faz
 *   nada ao corpo), «degrau» e «degrau-finge» (cada ovo traz um gene à sorte, sem herança: conta-se que larvas chegam à barriga de alguém) ou «sem» (sem a regra, para o custo).
 *
 * A medida é quanto mexem as larvas no instante em que entram num bicho. Não serve a média das que estão vivas: uma que mexe muito mata depressa o bicho onde
 * está, e por isso conta menos vezes, mesmo que deixe mais filhas.
 *
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 *
 * Nos primeiros anos não há parasita nenhum, e os dois braços são a mesma ilha, bicho a bicho. Depois chegam os mesmos ovos às mesmas casas, com o gene a zero.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { MEAT, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '1901', years = '25', arm = 'muda'] = process.argv.slice(2), LATE = 10, BEFORE = 5, ARMS = ['muda', 'finge', 'degrau', 'degrau-finge', 'sem'], LIMIT = 2.78, PAIRS = 5;
/** De quantos em quantos instantes se conta o resto, e quantas larvas têm de entrar nos últimos dez anos, em cada braço, para um par contar. */
const EACH = 1000, ENOUGH = 300;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;

function island(seed: number): World {
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.acquaint(); return w;
}
function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = island(seed), step = arm.startsWith('degrau'), late = Math.max(BEFORE, step ? BEFORE : years - LATE) * YEAR, day: Record<string, number[]> = {}, path: number[][] = [], add = (k: string, v: number) => { if (!Number.isNaN(v)) (day[k] ??= []).push(v); };
  /** Cada bicho que morreu com uma larva: quanto ela mexia, se morreu às dentadas, e quantos a comeram. */
  const ends = new Map<string, [meddles: number, hunted: boolean, eaten: number]>(), sum = { rounds: [0, 0, 0], dead: { fome: 0, predacao: 0, velhice: 0 } as Record<string, number> }; let split = '', on = false, extinct = 0, alive = false;
  if (step) {
    const die = w['die'].bind(w); w['die'] = (c, cause) => { const m = w.lodgers?.larvae.get(c.id); if (m !== undefined) ends.set(`${w.tick} ${1 + m}`, [m, cause === 'predação', 0]); die(c, cause); };
    const eat = w.eat.bind(w); w.eat = (c, i, lands, slice) => { const e = w['fk'][i] === MEAT && w.fw[i] ? ends.get(`${w['fb'][i]} ${w.fw[i]}`) : undefined, had = w.lodgers?.year[2] ?? 0, got = eat(c, i, lands, slice); if (e && w.lodgers!.year[2] > had) e[2]++; return got; };
  }
  /** Larvas que entraram, e a soma do que mexiam: neste ano, e nos anos que contam. */
  let now = [0, 0], all = [0, 0];
  const t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === BEFORE * YEAR + 1 && arm !== 'sem') {
      split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; w.lodge(arm.endsWith('finge')); const l = w.lodgers!, put = l.larvae.set.bind(l.larvae); l.larvae.set = (id, m) => { now[0]!++; now[1]! += m; if (on) { all[0]!++; all[1]! += m; } return put(id, m); };
      if (step) { l.lay = (tile, _m, tick) => { l.eggs.set(tile, [l.rng.next(), tick + 3600]); }; for (const [k, e] of l.eggs) l.eggs.set(k, [l.rng.next(), e[1]]); }
    }
    on = t > late; w.step(); const l = w.lodgers;
    if (l && alive && l.gone) extinct++; alive = !!l && !l.gone;
    for (const e of w.events) if (e.type === 'ano') { const d = e.data; if (on) { for (const k in sum.dead) sum.dead[k]! += +(d[k] ?? 0)!; l?.last?.forEach((v, i) => { sum.rounds[i]! += v; }); } path.push([w.creatures.length, w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, +d.fome!, +d.predacao!, ...(l?.last ?? []), l?.larvae.size ?? 0, l?.worms.size ?? 0, neat(now[1]! / now[0]!)]); now = [0, 0]; } w.events.length = 0;
    if (t % EACH || !on || !w.creatures.length) continue;
    add('bichos', w.creatures.length); add('cacadores', w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length); add('especies', [...w.species.values()].filter((s) => s.recognised).length); if (!l) continue;
    add('larvas', l.larvae.size / w.creatures.length); add('adultos', l.worms.size / w.creatures.length); add('vivas', l.larvae.size ? l.mean() : NaN);
  }
  const deaths = Object.values(sum.dead).reduce((a, b) => a + b, 0), out = Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), third = (n: number) => { const v = [...ends.values()].filter((e) => Math.min(2, Math.floor(e[0] * 3)) === n); return { n: v.length, cacados: neat(mean(v.map((e) => +e[1]))), comidos: neat(mean(v.map((e) => +(e[2] > 0)))), adultos: neat(mean(v.map((e) => e[2]))) }; };
  console.log(JSON.stringify({ seed, arm, ...out, mexe: all[1]! / all[0]!, entradas: all[0], cacados: sum.dead.predacao! / deaths, mortes: deaths, entraram: sum.rounds[0], morreram: sum.rounds[1], cresceram: sum.rounds[2], extinto: extinct, ...(step && { tercos: [0, 1, 2].map(third) }), partida: split, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}

function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; partida: string; caminho: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row).filter((r) => r.arm === 'muda' || r.arm === 'finge'), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, '\n  bichos por ano', r.caminho.map((p) => p[0]).join(' '), '\n  larvas por ano', r.caminho.map((p) => p.at(-3)).join(' '), '\n  mexe por ano', r.caminho.map((p) => p.at(-1)).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ['muda', 'finge'].map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1] && p.every((r) => r!.entradas! >= ENOUGH));
  for (const k of ['mexe', 'vivas', 'larvas', 'adultos', 'entraram', 'morreram', 'cresceram', 'cacados', 'mortes', 'bichos', 'cacadores', 'especies', 'entradas', 'extinto', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: muda ${show(mean(a))}, finge ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'mexe') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
if (Number.isInteger(+what)) run(+what, +years); else table(what);
