/**
 * A evolução abre o cérebro sozinha, onde se pode aprender com quem nos gerou? Uma linha de JSON por ilha. Uso: openers [semente] [anos] [braço]
 *   braço: «pais» (as crias aprendem com quem as gerou) ou «sem» (não aprendem com ninguém). Corre-se com MUNDO=2 e TERRA=continente.
 * Com uma pasta em vez da semente, junta as ilhas que lá estiverem e compara os braços, semente a semente.
 *
 * A ilha vive cinco anos sem regra nenhuma destas, igual nos dois braços. Depois chegam os genes que abrem o cérebro, a zero em todos, e ficam soltos. As crias nascem pequenas.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, SIZE, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { handed, passed } from './engine/parents.ts';
import { OPENED, OPENS, SENSES } from './engine/tuning.ts';
import { World } from './engine/world.ts';

const [what = '2191', years = '60', arm = 'pais'] = process.argv.slice(2), BASE = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (arm !== 'pais' && arm !== 'sem') throw new Error(`não conheço: ${arm}`); if (SIZE !== 2) throw new Error('corre-se com MUNDO=2');
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level();
  for (let t = 0; t < BASE * YEAR; t++) { w.step(); w.events.length = 0; }
  const start = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; w.attune(); w.belittle(); if (arm === 'pais') w.apprentice();
  const path: number[] = [], last: number[][] = OPENS.map(() => []), shut: number[] = [], wide: number[] = [], pop: number[] = [], came: number[] = [], habit: number[] = []; let news: number | null = null;
  for (let t = BASE * YEAR + 1; t <= years * YEAR; t++) {
    w.step(); if (news === null && w.events.some((e) => e.type === 'hábito')) news = neat(t / YEAR); w.events.length = 0; if (t % DAY || !w.creatures.length) continue;
    const c = w.creatures, genes = OPENS.map((k) => mean(c.map((x) => x.genome[k]!))); if (t % YEAR === 0) path.push(neat(mean(genes))); if (t <= (years - LAST) * YEAR) continue;
    genes.forEach((v, i) => last[i]!.push(v)); shut.push(mean(c.map((x) => x.genome[G.shut]!))); wide.push(mean(c.map((x) => +OPENS.some((k) => x.genome[k]! >= OPENED)))); pop.push(c.length);
    const grown = c.filter((x) => !w.suckles(x)); if (grown.length) { came.push(mean(grown.map((x) => handed(x.tuned, x.genome).all))); habit.push(mean(grown.map((x) => +!!passed(x.tuned, x.genome)))); }
  }
  const genes = last.map(mean);
  console.log(JSON.stringify({ seed, anos: years, arm, /** média dos seis genes de abrir, dos vivos, uma vez por dia nos últimos dez anos */ abertos: mean(genes), genes: genes.map(neat), fecho: neat(mean(shut)), /** parte dos bichos com algum sentido aberto */ algum: neat(mean(wide)), caminho: path, veio: neat(mean(came)), tres: neat(mean(habit)), noticia: news, bichos: neat(mean(pop)), partida: start, ms: neat((performance.now() - t0) / (years * YEAR)) }));
}
function table(dir: string): void {
  interface Row { seed: number; anos: number; arm: 'pais' | 'sem'; abertos: number; genes: number[]; fecho: number; algum: number; veio: number; tres: number; noticia: number | null; bichos: number; partida: string }
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed))].sort();
  if (new Set(rows.map((r) => r.anos)).size > 1) throw new Error('esta pasta mistura anos'); for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = seeds.flatMap((s) => { const a = rows.find((r) => r.seed === s && r.arm === 'pais'), b = rows.find((r) => r.seed === s && r.arm === 'sem'); return a && b ? [[a, b] as const] : []; });
  for (const p of pairs) { console.log(`${p[0].seed}: com pais ${p[0].abertos.toFixed(4)}, sem ${p[1].abertos.toFixed(4)}, diferença ${(p[0].abertos - p[1].abertos).toFixed(4)}`); for (const r of p) console.log(`   ${r.arm}: ${SENSES.map((s, i) => `${s} ${r.genes[i]!.toFixed(3)}`).join(', ')}, fecho ${r.fecho} | com algum aberto ${r.algum} | veio de outro ${r.veio}, hábito por três ${r.tres}, notícia no ano ${r.noticia} | bichos ${r.bichos}`); }
  const d = pairs.map(([a, b]) => a.abertos - b.abertos), m = mean(d), se = Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
  console.log(`diferença ${m.toFixed(4)} (erro-padrão ${se.toFixed(4)}, ${z.toFixed(2)}) → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
}
