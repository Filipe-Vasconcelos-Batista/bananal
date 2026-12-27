/**
 * Ficar com ligações por fechar compensa a quem as tem? Uma linha de JSON por ilha. Uso: tuners [semente] [anos] [braço] [abertos] [gene]
 *   braço: «afinam» (metade dos bichos afina as ligações abertas, a outra metade tem-nas abertas, paga o mesmo e não muda nenhuma) ou «presos» (ninguém muda nenhuma).
 *     Há ainda «preço», só para descrever: metade paga ligações abertas que nunca mudam, e a outra metade tem-nas fechadas e não paga nada.
 *   abertos: «um» (a cada família calha à sorte um grupo de sentidos) ou «todos».
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * A ilha vive cinco anos sem a regra, iguais nos dois braços. Depois fazem-se cópias dela, de meio ano cada, até acabar o tempo. Em cada cópia metade dos bichos, à
 * sorte, é de um lado e metade do outro, e a cria é do lado da mãe. As cópias vão aos pares, com os lados trocados. Os genes da regra ficam parados: só conta quem deixa crias.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { changed, OPENS, SENSES } from './engine/tuning.ts';
import { World } from './engine/world.ts';

const [what = '2111', years = '25', arm = 'afinam', wide = 'um', gene = '0.5'] = process.argv.slice(2), BASE = 5, EACH = 0.5, LIMIT = 2.78, PAIRS = 5, ARMS = ['afinam', 'presos'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (![...ARMS, 'preço'].includes(arm) || !['um', 'todos'].includes(wide)) throw new Error(`não conheço: ${arm} ${wide}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level();
  for (let t = 0; t < BASE * YEAR; t++) { w.step(); w.events.length = 0; }
  const base = JSON.stringify(w.save()), start = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`, n = Math.floor((years - BASE) / EACH), shares: number[] = [], paths: number[][] = [], born = [0, 0], bySense = OPENS.map(() => [0, 0]), moved: number[][] = [[], []], pop: number[] = [], life = [0, 1].map(() => ({ instantes: 0, comido: 0, refeicoes: 0, crias: 0 }));
  for (let k = 0; k < n; k++) {
    const d = World.load(JSON.parse(base)), lot = new Rng(seed * 1000 + (k >> 1)), side = new Map<number, number>(), open = new Map<number, number>();
    for (let i = 0; i <= k; i++) d.rng.next(); d.spontaneous = false; d.attune((id) => arm !== 'afinam' || side.get(id) !== 1);
    const wear = (g: Genome, sense: number, s: number): Genome => { const v = g.slice(); OPENS.forEach((at, i) => { v[at] = (wide === 'todos' || i === sense) && (arm !== 'preço' || s) ? +gene : 0; }); v[G.shut] = 0.5; return v; };
    // Baralham-se os vivos e cortam-se ao meio: os dois lados partem com os mesmos, um a mais ou a menos.
    const all = d.creatures.map((c) => c); for (let i = all.length - 1; i > 0; i--) { const j = lot.int(i + 1), x = all[i]!; all[i] = all[j]!; all[j] = x; }
    all.forEach((c, i) => { side.set(c.id, (i + k) % 2); open.set(c.id, (i >> 1) % OPENS.length); c.genome = wear(c.genome, open.get(c.id)!, (i + k) % 2); d['derive'](c); });
    const spawn = d.spawn.bind(d); d.spawn = (g, x, y, parent, ...rest) => { const s = parent ? side.get(parent.id)! : 0, o = parent ? open.get(parent.id)! : 0, id = d.nextId; side.set(id, s); open.set(id, o); born[s]!++; life[s]!.crias++; return spawn(wear(g, o, s), x, y, parent, ...rest); };
    d.dined = (c, gain) => { const l = life[side.get(c.id)!]!; l.comido += gain; l.refeicoes++; };
    const path: number[] = [], late: number[] = [], told = new Set<number>();
    for (let t = 1; t <= EACH * YEAR; t++) {
      d.step(); d.events.length = 0; if (t % 20 === 0) for (const c of d.creatures) life[side.get(c.id)!]!.instantes += 20; if (t % (DAY / 4)) continue;
      const share = mean(d.creatures.map((c) => side.get(c.id)!)); if (t > EACH * YEAR - DAY) late.push(share); if (t % DAY === 0) path.push(neat(share));
      for (const c of d.creatures) if (c.tuned?.shut && !told.has(c.id)) { told.add(c.id); moved[side.get(c.id)!]!.push(changed(c.tuned, c.genome)); }
    }
    shares.push(mean(late)); paths.push(path); pop.push(d.creatures.length); for (const c of d.creatures) bySense[open.get(c.id)!]![side.get(c.id)!]!++;
  }
  console.log(JSON.stringify({ seed, arm, wide, gene: +gene, parte: mean(shares), partes: shares.map(neat), caminho: paths, nascidos: born, porSentido: bySense, mudou: mean(moved[1]!), fecharam: moved[1]!.length, /** por dia de vida de um bicho, de cada lado: energia comida, dentadas em comida e crias */ porDia: life.map((l) => [l.comido, l.refeicoes, l.crias].map((v) => neat(v / l.instantes * DAY))), bichos: mean(pop), partida: start, ms: (performance.now() - t0) / ((BASE + n * EACH) * YEAR) }));
}
function table(dir: string): void {
  type Row = { seed: number; arm: string; parte: number; partes: number[]; porSentido: number[][]; partida: string; mudou: number; bichos: number; ms: number };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed))].sort(), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a);
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = seeds.flatMap((s) => { const a = of(s, 'afinam'), b = of(s, 'presos'); return a && b ? [[a, b] as const] : []; }), d = pairs.map(([a, b]) => a.parte - b.parte), m = mean(d), se = Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
  for (const [a, b] of pairs) console.log(`${a.seed}: afinam ${a.parte.toFixed(3)} [${a.partes.join(' ')}] presos ${b.parte.toFixed(3)} [${b.partes.join(' ')}] diferença ${(a.parte - b.parte).toFixed(3)} | mudou ${a.mudou?.toFixed(3)} | bichos ${a.bichos.toFixed(0)} ${b.bichos.toFixed(0)} | ms ${a.ms.toFixed(2)} ${b.ms.toFixed(2)}`);
  SENSES.forEach((s, i) => console.log(s, ...ARMS.map((a) => { const l = pairs.map((p) => p[ARMS.indexOf(a)]!.porSentido[i]!); const one = l.reduce((t, x) => t + x[1]!, 0), all = l.reduce((t, x) => t + x[0]! + x[1]!, 0); return `${a} ${(one / all).toFixed(3)} de ${all}`; })));
  console.log(`parte: afinam ${mean(pairs.map((p) => p[0].parte)).toFixed(3)}, presos ${mean(pairs.map((p) => p[1].parte)).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
}
