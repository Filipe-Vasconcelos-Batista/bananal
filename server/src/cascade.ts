/**
 * Há mais árvores onde há caçadores? Uma linha de JSON por ilha. Uso: cascade [semente] [anos] [braço]
 *   braço: «dentes» (caça-se como sempre) ou «brandas» (morde-se na mesma e custa o mesmo, a presa acorda e sabe quem foi, mas a dentada não tira saúde a ninguém).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Nos primeiros cinco anos caça-se nos dois braços, por isso a ilha é a mesma, bicho a bicho.
 * Sozinhas, muitas ilhas ficam quase sem caça durante anos, e aí não havia nada para comparar. Por isso, daí em diante, chegam caçadores no princípio de cada
 * estação: tantos, com os mesmos genes, nos mesmos sítios e nos mesmos dias, nos dois braços. São cópias de quem mais matou nesses cinco anos.
 * A medida: quantas árvores feitas há, em média, todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { BANANA, DAY, SEASON, TILE, W, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '2021', years = '30', arm = 'dentes'] = process.argv.slice(2), TWINS = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5, ARMS = ['dentes', 'brandas'];
/** Os melhores caçadores dos primeiros anos que se guardam, quantas cópias de cada um chegam por estação, e a dieta que faz um caçador. */
const BEST = 10, COPIES = 2, HUNTS = 0.6, TW = W / TILE;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.gale(); w.leaf(); w.crowd(); w.clear(); w.raise();
  const day: Record<string, number[]> = {}, year: Record<string, number[]> = {}, path: number[][] = [], add = (to: Record<string, number[]>, k: string, v: number) => (to[k] ??= []).push(v), wound = w.wound.bind(w); let split = '', most = 0, sown = { ...w.sown }, nursery = [0, 0, 0];
  const grown = () => w.trees.filter((t) => !t.full), of = (k: number) => mean(w.creatures.map((c) => c.genome[k]!)), share = (f: (diet: number) => boolean) => w.creatures.filter((c) => f(c.genome[G.diet]!)).length;
  const killers = new Map<number, { genome: Genome; kills: number }>(), sent = new Rng(seed ^ 0x3c6ef372); let stock: { genome: Genome; species: number }[] = [], came = 0;
  w.wound = (c, o, ...rest) => { const alive = o.health > 0; wound(c, o, ...rest); if (alive && o.health <= 0) { const k = killers.get(c.id); if (k) k.kills++; else killers.set(c.id, { genome: c.genome, kills: 1 }); } };
  /** Chegam ao calhas em terra, ou ao mar baixo se forem de nadar. */
  const land = () => { for (const s of stock) for (let i = 0; i < COPIES; i++) {
    const at = sent.pick(s.genome[G.aqua]! > 0.6 && w.terrain.shallow.length ? w.terrain.shallow : w.terrain.land), c = w.spawn(s.genome.slice(), (at % TW + 0.5) * TILE, (Math.floor(at / TW) + 0.5) * TILE, null, 90, { species: s.species }); s.species = c.species; came++;
  } };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) {
      split = `${w.creatures.length} ${w.trees.length} ${w.nextId} ${w.rng.s.join(' ')}`;
      // O zero no fim é o que já servia para as dentadas dadas de dentro da toca: passa-se tudo o que vem com uma dentada, menos o mal que ela faz.
      if (arm === 'brandas') w.wound = (c, o, grip, even, inside, first) => wound(c, o, grip, even, inside, first, 0); else w.wound = wound;
      stock = [...killers.values()].sort((a, b) => b.kills - a.kills).slice(0, BEST).map((k) => ({ genome: k.genome, species: 0 }));
    }
    if (t > TWINS * YEAR && t % SEASON === 1) land();
    w.step(); const late = t > (years - LAST) * YEAR, y = w.events.find((e) => e.type === 'ano')?.data; w.events.length = 0; most = Math.max(most, w.trees.length);
    if (y) {
      // As contas do ano fecham-se quando o ano dá a volta, e é o mesmo instante para tudo o que aqui está.
      const s = { ...w.sown }, dead = +y.fome! + +y.predacao! + +y.velhice! + +(y.frio ?? 0) + +(y.calor ?? 0); nursery = w.saplings!.last ?? nursery;
      if (late) for (const [k, v] of Object.entries({ cacados: +y.predacao!, famintos: +y.fome!, velhos: +y.velhice!, mortos: dead, nasceram: +y.nasceram!, doNada: +y.espontaneos!, erva: +y.erva!, folhasComidas: +y.folhas!, daBarriga: s.eaten - sown.eaten, doVento: s.blown + s.forgotten - sown.blown - sown.forgotten, pegaram: nursery[0]!, cresceram: nursery[1]!, novasMortas: nursery[2]! })) add(year, k, v);
      sown = s; path.push([grown().length, w.trees.length, w.creatures.length, +y.predacao!, +y.fome!, share((d) => d > HUNTS), +y.espontaneos!, neat(mean(w.trees.map((x) => x.leaves!)))]);
    }
    if (!late || t % DAY) continue;
    const g = grown(); let fruit = 0; for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) fruit++;
    for (const [k, v] of Object.entries({ feitas: g.length, arvores: w.trees.length, novas: w.trees.length - g.length, folhas: mean(g.map((x) => x.leaves!)), altura: mean(g.map((x) => x.tall!)), copa: mean(g.map((x) => x.crown!)), fruta: fruit, bichos: w.creatures.length, plantas: share((d) => d <= 0.35), carne: share((d) => d > HUNTS), tamanho: of(G.size), especies: [...w.species.values()].filter((x) => x.recognised).length, modos: waysOfLife(w.creatures) })) add(day, k, v);
  }
  const means = (l: Record<string, number[]>) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, neat(mean(v))])), sum = means(year);
  console.log(JSON.stringify({ seed, arm, ...means(day), ...sum, caca: neat(sum.cacados! / sum.mortos!), fome: neat(sum.famintos! / sum.mortos!), maximo: most, guardados: stock.length, dieta: neat(mean(stock.map((s) => s.genome[G.diet]!))), chegaram: came, anos: path, partida: split, ms: neat((performance.now() - t0) / (years * YEAR)) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'árvores feitas/árvores/bichos/caçados/à fome/carnívoros/do nada/folhas por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of Object.keys(rows[0] ?? {}).filter((k) => typeof rows[0]![k] === 'number' && k !== 'seed')) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => typeof p[0] === 'number' && typeof p[1] === 'number'), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: dentes ${mean(pairs.map((p) => p[0])).toFixed(3)}, brandas ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'feitas') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
