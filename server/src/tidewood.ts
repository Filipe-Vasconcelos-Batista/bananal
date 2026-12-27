/**
 * Com árvores no mar, há mais bichos em terra? Uma linha de JSON por mundo. Uso: tidewood [ficheiro] [anos] [braço] [quantos dos últimos anos contam] [sorte, só para afinar]
 *   ficheiro: o que um mundo guardou (um instante dele), comprimido ou não. MUNDO e TERRA têm de ser os desse mundo.
 *   braço: «mangal» (a regra) ou «cortado» (o gene muda, vê-se e paga-se, a fruta bóia na mesma, mas nenhuma semente pega no mar).
 * Em terra está quem se encontra acima da linha do mar, sem voar: na maré baixa, quem ficou em seco no mar baixo não conta.
 * Com uma pasta em vez do ficheiro, junta os .json que lá estiverem e compara os braços, mundo a mundo.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [what = '', years = '20', arm = 'mangal', last = '10', luck = '0'] = process.argv.slice(2), ARMS = ['mangal', 'cortado'], LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (statSync(what).isDirectory()) table(what); else run(what, +years);

function run(file: string, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const raw = readFileSync(file), w = World.load(JSON.parse((raw[0] === 0x1f ? gunzipSync(raw) : raw).toString())), t0 = performance.now(), from = w.tick; w.parasites = true; for (let i = 0; i < +luck; i++) w.rng.next(); w.silt(arm === 'cortado'); w.events.length = 0;
  const dry: number[] = [], trees: number[] = [], wet: number[] = [], n: number[] = [], legs: number[] = [], swim: number[] = [], eaten: number[] = [], path: number[][] = []; let grove: number | null = null;
  const sunk = () => w.trees.filter((t) => w['soaked'](t.x, t.y)).length, ashore = () => w.creatures.filter((c) => !w['soaked'](c.x, c.y) && !w['aloft'](c)).length / (w.creatures.length || 1), of = (k: number) => mean(w.creatures.map((c) => c.genome[k]!));
  const start = [neat(ashore()), w.creatures.length, w.trees.length];
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'mangal') grove = neat(t / YEAR); w.events.length = 0;
    if (t % DAY === 0 && t > (years - +last) * YEAR) { dry.push(ashore()); trees.push(w.trees.length); wet.push(sunk()); n.push(w.creatures.length); legs.push(of(G.legs)); swim.push(of(G.aqua)); }
    if (t % YEAR) continue; const m = w.mangroves!.last ?? [0, 0, 0]; if (t > (years - +last) * YEAR) eaten.push(m[2]); path.push([neat(ashore()), w.creatures.length, w.trees.length, sunk(), neat(mean(w.trees.map((x) => x.genes![F.mud]!))), ...m]);
  }
  console.log(JSON.stringify({ mundo: basename(file).split('.')[0], arm, terra: mean(dry), bichos: mean(n), arvores: mean(trees), noMar: mean(wet), patas: mean(legs), nadar: mean(swim), comidaNaAgua: mean(eaten), mangal: grove, partida: [from, ...start], anos: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { mundo: string; arm: string; mangal: number | null; partida: number[]; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), worlds = [...new Set(rows.map((r) => r.mundo))];
  for (const r of rows) console.log(r.mundo, r.arm, `árvores no mar ${r.mangal === null ? 'nunca foram notícia' : `são notícia ao fim de ${r.mangal} anos`} | em terra/bichos/árvores/no mar/gene/pegaram/caíram/comidas:`, r.anos.map((a) => a.join('/')).join(' '));
  for (const k of ['terra', 'bichos', 'arvores', 'noMar', 'patas', 'nadar', 'comidaNaAgua', 'ms']) {
    const pairs = worlds.map((s) => ARMS.map((a) => rows.find((r) => r.mundo === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1]); if (!pairs.length) continue;
    if (pairs.some(([a, b]) => a.partida.join() !== b.partida.join())) throw new Error('os dois braços não partiram do mesmo instante');
    const d = pairs.map(([a, b]) => a[k]! - b[k]!), m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: mangal ${mean(pairs.map((p) => p[0][k]!)).toFixed(3)}, cortado ${mean(pairs.map((p) => p[1][k]!)).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por mundo ${pairs.map((p) => `${p[0].mundo} ${p[0][k]!.toFixed(3)}/${p[1][k]!.toFixed(3)}`).join(', ')}`);
    if (k === 'terra') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
