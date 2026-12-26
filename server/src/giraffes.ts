/**
 * As árvores crescem porque as comem?
 *
 * giraffes evolui [semente] [anos] [braço]
 *   braço: «folhas» (a regra toda), «graca» (as folhas alimentam o mesmo, mas uma árvore sem elas dá a mesma fruta) ou «sem» (a mesma ilha, com o ADN das
 *   árvores e sem a regra). Uma linha de JSON por ilha.
 * giraffes junta [pasta]
 *   Lê uma pasta com um ficheiro por ilha e por braço e responde. A unidade é a ilha, e nada se arredonda antes do fim.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { grazer, type Menu } from './engine/grass.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

interface Isle { seed: number; arm: string; ms: number; noticia: number | null; /** médias dos anos que contam */ dia: Record<string, number>; caminho: { altura: number; pescoco: number; tamanho: number; copa: number; folhas: number; bichos: number }[] }
const ARMS = ['folhas', 'graca'] as const;
/** Primeiro ano que conta, e erros-padrão que uma diferença de cinco pares tem de passar. */
const FROM = 16, SURE = 2.78;
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / Math.max(1, v.length);

function evolve(seed: number, years: number, arm: string): void {
  if (![...ARMS, 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, true), late = Math.min(FROM - 1, years / 2) * YEAR, t0 = performance.now(), day: Record<string, number[]> = {}, note = (k: string, v: number) => { (day[k] ??= []).push(v); }, caminho: Isle['caminho'] = [], menu: Menu = [0, 0]; let noticia: number | null = null;
  if (arm !== 'sem') w.leaf(); w.leavesFree = arm === 'graca';
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'folhagem') noticia = t / YEAR; w.events.length = 0; if (t % DAY) continue;
    const c = w.creatures, gene = (k: number) => mean(c.map((x) => x.genome[k]!)), tall = mean(w.trees.map((x) => x.tall ?? 0)), full = mean(w.trees.map((x) => x.leaves ?? 1));
    if (t % YEAR === 0) { const l = w.leaves?.last; caminho.push({ altura: tall, pescoco: gene(G.neck), tamanho: gene(G.size), copa: full, folhas: l ? l[0] / l[1] : 0, bichos: c.length }); if (l && t > late) { menu[0] += l[0]; menu[1] += l[1]; } }
    if (t <= late) continue;
    note('altura', tall); note('pescoco', gene(G.neck)); note('modos', waysOfLife(c)); note('habitantes', c.length); note('especies', [...w.species.values()].filter((s) => s.recognised).length); note('copa', full); note('tamanho', gene(G.size)); note('arvores', w.trees.length); note('vivemDelas', c.filter((x) => grazer(x.fodder)).length / Math.max(1, c.length)); note('cacadores', c.filter((x) => x.genome[G.diet]! > 0.45).length);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / years / YEAR, noticia, dia: { ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), folhas: menu[1] ? menu[0] / menu[1] : 0 }, caminho } satisfies Isle));
}

const f = (v: number, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−');
function report(dir: string): void {
  const all = readdirSync(dir).filter((x) => x.endsWith('.json')).sort().map((x) => JSON.parse(readFileSync(`${dir}/${x}`, 'utf8')) as Isle), seeds = [...new Set(all.map((e) => e.seed))].sort(), of = (s: number, a: string) => all.find((e) => e.seed === s && e.arm === a);
  const say = (one: string, two: string, k: string, d = 3, verdict = false) => {
    const both = seeds.filter((s) => of(s, one) && of(s, two)); if (both.length < 2) return; const get = (a: string) => both.map((s) => k === 'ms' ? of(s, a)!.ms : of(s, a)!.dia[k]!), on = get(one), off = get(two);
    const x = on.map((a, i) => a - off[i]!), m = mean(x), se = Math.sqrt(sum(x.map((v) => (v - m) ** 2)) / (x.length - 1) / x.length), z = m / se;
    console.log(`${k}: ${f(mean(on), d)} e ${f(mean(off), d)}, diferença ${f(m, d)} (ep ${f(se, d)}), ${f(z)} ep${verdict ? ` → ${z > SURE ? 'SIM' : z < -SURE ? 'AO CONTRÁRIO' : 'não sei'}` : ''}   [${on.map((a) => f(a, d)).join(' ')}] [${off.map((a) => f(a, d)).join(' ')}]`);
  };
  for (const two of ['graca', 'sem']) {
    if (!all.some((e) => e.arm === two)) continue; console.log(`\n«folhas» e «${two}», sementes ${seeds.join(' ')}, ${all[0]!.caminho.length} anos`);
    if (two === 'graca') say('folhas', two, 'altura', 4, true); for (const [k, d] of [['pescoco', 3], ['modos', 2], ['habitantes', 0], ['especies', 2], ['folhas', 3], ['vivemDelas', 3], ['copa', 3], ['tamanho', 3], ['arvores', 0], ['cacadores', 0], ['ms', 3]] as const) say('folhas', two, k, d);
  }
  for (const e of all) { const p = (k: keyof Isle['caminho'][number]) => e.caminho.map((a) => Math.round(a[k] * (k === 'bichos' ? 1 : 100))).join(' '); console.log(`\n${e.seed} ${e.arm}${e.noticia ? `, notícia no ano ${f(e.noticia, 1)}` : ''}\n  altura: ${p('altura')}\n  pescoço: ${p('pescoco')}\n  tamanho: ${p('tamanho')}\n  copa: ${p('copa')}\n  % das folhas: ${p('folhas')}\n  bichos: ${p('bichos')}`); }
}

const [what, a, b, c] = process.argv.slice(2);
if (what === 'evolui') evolve(Number(a ?? 1171), Number(b ?? 25), c ?? 'folhas');
else if (what === 'junta') report(a ?? '.');
else throw new Error('giraffes evolui | giraffes junta');
