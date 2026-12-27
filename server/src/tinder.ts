/**
 * A pressa compensa onde há fogo? Uma linha de JSON por ilha. Uso: tinder [semente] [anos] [braço] [mato]
 *   braço: «fogo» ou «sem» (a mesma ilha, com mato, cortiça e tudo o que o fogo traz, mas nada pega).
 *   mato: «comido» (o que se come ou se parte desaparece) ou «intacto» (come-se e pisa-se da mesma maneira, mas o mato fica). É igual nos dois braços.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * A pressa das primeiras árvores é ao acaso. Nos primeiros cinco anos nada pega e cada árvore vive com a pressa de outra à sorte, nos dois braços, por isso a ilha
 * é a mesma, bicho a bicho. Daí em diante cada uma vive com a sua, e num dos braços os raios passam a pegar.
 * A medida: a pressa média das árvores crescidas, todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { lightAt } from './engine/clearing.ts';
import { F } from './engine/flora.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { World, type Tree } from './engine/world.ts';

const [what = '1981', years = '30', arm = 'fogo', shrub = 'intacto'] = process.argv.slice(2), TWINS = 5, LAST = 10, LIMIT = 2.78, PAIRS = 5, ARMS = ['fogo', 'sem'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4, pressa = (t: Tree) => t.genes![F.haste]!;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm) || !['comido', 'intacto'].includes(shrub)) throw new Error(`não conheço: ${arm} ${shrub}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.pasture(); w.gale(); w.crowd(); w.clear(); w.raise(true); w.ignite(); spread(w, seed);
  w.droughts = 3; w.brush!.wood = w.brushCaps().map((v) => v * 0.6); w.brushIdle = shrub === 'intacto';
  // O fogo está nos dois braços, com o gene da cortiça e o que ele custa. Sem este passo não caem raios.
  const fire = w.fire!, burn = fire.step; fire.step = () => {};
  const big: number[] = [], every: number[] = [], cork: number[] = [], trees: number[] = [], grown: number[] = [], age: number[] = [], n: number[] = [], kinds: number[] = [], cover: number[] = [], path: (number | null)[][] = [];
  // De cada árvore, quando se viu pela primeira vez e até quando viveria se nada a matasse. As da partida não têm idade certa, mas ao fim de vinte anos já não há nenhuma.
  const seen = new Map<Tree, { since: number; due: number; young: boolean }>(w.trees.map((x) => [x, { since: 0, due: x.dies, young: !!x.full }]));
  const born: number[] = [], lit: number[] = [], came: number[] = [], burnt: number[] = [], old: number[] = []; let split = '', killed = 0, hit = 0, area = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { w.hasteAstray = false; if (arm === 'fogo') fire.step = burn; split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; }
    w.step(); w.events.length = 0; const late = t > (years - LAST) * YEAR;
    if (t % 100 === 0) {
      for (const x of w.trees) {
        const s = seen.get(x); if (!s) { seen.set(x, { since: t, due: x.dies, young: !!x.full }); if (late) { born.push(pressa(x)); lit.push(lightAt(w.trees.filter((o) => o !== x), x.x, x.y)); } }
        else if (s.young && !x.full) { s.young = false; if (late) came.push(pressa(x)); }
      }
      const now = new Set(w.trees); for (const [x, s] of seen) if (!now.has(x)) { seen.delete(x); if (late && !s.young) (x.dies !== s.due ? burnt : old).push(pressa(x)); }
    }
    if (late && t % DAY === 0) {
      const g = w.trees.filter((x) => !x.full); big.push(mean(g.map(pressa))); every.push(mean(w.trees.map(pressa))); cork.push(mean(w.trees.map((x) => x.genes![F.cork] ?? 0))); trees.push(w.trees.length); grown.push(g.length);
      age.push(mean(g.map((x) => (t - (seen.get(x)?.since ?? t)) / YEAR))); n.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); cover.push(w.brushCover()!);
    }
    if (t % YEAR) continue; const f = fire.last ?? [0, 0, 0, 0], g = w.trees.filter((x) => !x.full); if (late) { area += f[1]; hit += f[2]; killed += f[3]; }
    path.push([neat(mean(g.map(pressa))), g.length, w.trees.length, ...f, w.brushCover(), w.creatures.length]);
  }
  console.log(JSON.stringify({ seed, arm, mato: shrub, pressa: mean(big), nascidas: mean(born), cresceram: mean(came), todas: mean(every), queimadas: mean(burnt), outras: mean(old), idade: mean(age), apanhadas: hit / LAST, arderam: killed / LAST, casas: area / LAST, terra: w.terrain.land.length, arvores: mean(trees), grandes: mean(grown), pegaram: born.length / LAST, vingaram: came.length / LAST, luz: mean(lit), cortica: mean(cork), cobre: mean(cover), bichos: mean(n), especies: mean(kinds), anos: path, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/** As pressas de partida, ao acaso e de uma ponta à outra, como em haste.ts. */
function spread(w: World, seed: number): void {
  const rng = new Rng(seed ^ 0x2b7e1516); for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.haste ? Math.round(rng.next() * 1000) / 1000 : v);
  for (let i = 0; i < w.nf; i++) w.fg[i * w.ng + F.haste] = Math.round(rng.next() * 1000) / 1000;
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'pressa das grandes/grandes/árvores/fogos/casas/apanhadas/mortas/mato/bichos por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['pressa', 'nascidas', 'cresceram', 'todas', 'queimadas', 'outras', 'idade', 'apanhadas', 'arderam', 'casas', 'arvores', 'grandes', 'pegaram', 'vingaram', 'luz', 'cortica', 'cobre', 'bichos', 'especies', 'ms']) {
    const all = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = all.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: fogo ${mean(all.map((p) => p[0])).toFixed(3)}, sem ${mean(all.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${all.map((p) => `${p[0]?.toFixed(3)}/${p[1]?.toFixed(3)}`).join(' ')}`);
    if (k === 'pressa') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
