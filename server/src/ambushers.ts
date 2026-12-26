/**
 * Quem está escondido espera mais de boca aberta quando a dentada da toca faz mal? Uma linha de JSON por ilha. Uso: ambushers [semente] [anos] [braço]
 *   braço: «morde» (a regra) ou «inofensiva» (de dentro da toca pode morder-se na mesma e quem morde denuncia-se na mesma, mas não magoa ninguém).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 *
 * Até lá as dentadas da toca são inofensivas nos dois braços, e por isso a ilha é a mesma, bicho a bicho. Dez anos antes do fim passam a fazer mal num
 * deles e no outro não. Assim os dois começam com os mesmos bichos, e a diferença não vem de histórias que já iam separadas.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { surprises } from './engine/ambush.ts';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { wayOf, World, type Creature } from './engine/world.ts';

const [what = '1721', years = '15', arm = 'morde'] = process.argv.slice(2), ARMS = ['morde', 'inofensiva'], LATE = 10, EACH = 20;
/** As garras de todos, nos dois braços, sempre iguais: a mudar, quase desaparecem e as tocas com elas, e a pergunta não é essa. */
const BORN = 0.5;
/** Bichos escondidos ao mesmo tempo, em média, sem os quais um par não conta, e o limite em erros-padrão para cinco pares. */
const LEAST = 0.5, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

/** Tempo de bichos: ao todo, dentro de uma toca, e lá dentro de boca aberta. */
interface Time { all: number; hid: number; open: number }
function none(): Time { return { all: 0, hid: 0, open: 0 }; }
function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), late = Math.max(0, years - LATE) * YEAR, t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.acquaint(); w.level(); w.thrift(); w.burrow(); w.lurk(true); w.digMutates = false;
  const spawn = w.spawn.bind(w); w.spawn = (g, x, y, parent, ...rest) => { if (!parent) { g = g.slice(); g[G.dig] = BORN; } return spawn(g, x, y, parent, ...rest); };
  const everyone = none(), hunters = none(), strikes = { all: 0, first: 0, kills: 0 }, dead: Record<string, number> = {}, day: Record<string, number[]> = {}, path: number[][] = [], add = (k: string, v: number) => (day[k] ??= []).push(v);
  let news: number | null = null, split = '', year = none(), outside = 0, open = 0;
  const pounce = w['pounce'].bind(w), tally = w['tally'].bind(w);
  w['pounce'] = (c: Creature, o: Creature) => { if (w.tick > late) { strikes.all++; if (surprises(c, o, w.tick)) strikes.first++; } return pounce(c, o); };
  w['tally'] = (c: Creature, o: Creature, harm: number) => { if (w.tick > late && o.health <= 0) strikes.kills++; tally(c, o, harm); };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === late + 1) { w.ambushNumb = arm === 'inofensiva'; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); for (const e of w.events) { if (e.type === 'emboscada') news = +(t / YEAR).toFixed(2); if (e.type === 'ano' && t > late) for (const k of ['fome', 'velhice', 'predacao']) dead[k] = (dead[k] ?? 0) + +(e.data[k] ?? 0)!; } w.events.length = 0;
    if (t % EACH === 0) for (const c of w.creatures) {
      const wide = c.out[2]! > 0.3; if (t > late && !c.hid) { outside++; if (wide) open++; }
      for (const v of [year, ...(t > late ? wayOf(c.genome) === 0 ? [everyone, hunters] : [everyone] : [])]) { v.all++; if (c.hid) { v.hid++; if (wide) v.open++; } }
    }
    if (t % YEAR === 0) { path.push([w.creatures.length, w.burrows!.holes.length, +(year.hid / (YEAR / EACH)).toFixed(2), +(year.open / (year.hid || 1)).toFixed(3)]); year = none(); }
    if (t % DAY || t <= late) continue; add('habitantes', w.creatures.length); add('tocas', w.burrows!.holes.length); if (w.creatures.length) { add('garras', mean(w.creatures.map((c) => c.genome[G.dig]!))); add('tamanho', mean(w.creatures.map((c) => c.genome[G.size]!))); add('dieta', mean(w.creatures.map((c) => c.genome[G.diet]!))); }
  }
  const looks = (years * YEAR - late) / EACH;
  console.log(JSON.stringify({ seed, arm, espera: everyone.open / everyone.hid, abertaFora: open / outside, escondidos: everyone.hid / looks, tempoEscondido: everyone.hid / everyone.all, cacadores: hunters.all / looks, cacadoresEscondidos: hunters.hid / (hunters.all || 1), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), ataques: strikes.first, dentadas: strikes.all, mortesDaToca: strikes.kills, mortos: dead, noticia: news, partida: split, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; mortos: unknown; noticia: number | null; partida: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'escondidos', show(r.escondidos!), 'espera', show(r.espera!), 'notícia', r.noticia, 'mortos', JSON.stringify(r.mortos));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'morde'), of(s, 'inofensiva')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => r.escondidos! >= LEAST));
  for (const k of ['espera', 'abertaFora', 'escondidos', 'tempoEscondido', 'cacadores', 'cacadoresEscondidos', 'dieta', 'habitantes', 'tocas', 'garras', 'tamanho', 'ataques', 'dentadas', 'mortesDaToca', 'ms']) {
    const used = k === 'espera' ? full : pairs, a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: morde ${show(mean(a))}, inofensiva ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'espera') console.log(`  → ${used.length} pares: ${used.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
