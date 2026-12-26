/**
 * Bichos de cores diferentes vivem mais afastados quando se podem cheirar? Uma linha de JSON por ilha. Uso: apart [semente] [anos] [braço]
 *   braço: «cheiro» (a regra); «trocado» (a mesma ilha, com o mesmo cheiro na terra, mas cada um cheira outro sítio, tirado à sorte todos os dias);
 *   ou «sem» (a ilha de sempre).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { FAMILIES, familyOf } from './engine/insects.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Até onde alguém conta como vizinho. */
const NEAR = 100;
const [what = '1221', years = '25', arm = 'cheiro'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

/**
 * A parte dos vizinhos que são de outra cor, em média entre quem tem vizinhos, e o que essa média dava, em média, baralhando as cores pelos mesmos sítios.
 * Não é preciso baralhar: em qualquer sítio, a probabilidade de um vizinho ser de outra cor passa a ser a de dois bichos quaisquer o serem.
 */
function mixed(all: Creature[]): [seen: number, shuffled: number] | null {
  const f = all.map((c) => familyOf(c.genome[G.hue]!)), n = new Array<number>(FAMILIES).fill(0), N = all.length; for (const k of f) n[k]!++;
  let sum = 0, who = 0; for (let i = 0; i < N; i++) { let near = 0, others = 0; for (let j = 0; j < N; j++) if (i !== j && (all[i]!.x - all[j]!.x) ** 2 + (all[i]!.y - all[j]!.y) ** 2 <= NEAR ** 2) { near++; if (f[i] !== f[j]) others++; } if (near) { who++; sum += others / near; } }
  return who ? [sum / who, 1 - n.reduce((s, k) => s + k * (k - 1), 0) / (N * (N - 1))] : null;
}
function run(seed: number, years: number): void {
  if (!['cheiro', 'trocado', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); if (arm !== 'sem') w.mark(arm === 'trocado');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, path: Record<string, number>[] = [], news: number[] = [], t0 = performance.now(); let seen = 0, shuffled = 0, bites = 0, across = 0;
  w.bitten = (o, c) => { if (w.tick <= from * YEAR) return; bites++; if (familyOf(o.genome[G.hue]!) !== familyOf(c.genome[G.hue]!)) across++; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'sem terra') news.push(+(t / YEAR).toFixed(2)); w.events.length = 0; if (t % DAY) continue;
    const c = w.creatures, late = t > from * YEAR, m = late || t % YEAR === 0 ? mixed(c) : null; if (late && m) { seen += m[0]; shuffled += m[1]; }
    let own = 0, others = 0, land = 0; if (w.marks && late) for (const x of c) { w['sniff'](x, w.marks); if (w['soaked'](x.x, x.y)) continue; land++; own += w.whiff[0]; others += w.whiff[1]; }
    const now: Record<string, number> = { habitantes: c.length, modos: waysOfLife(c), especies: [...w.species.values()].filter((s) => s.recognised).length, cores: new Set(c.map((x) => familyOf(x.genome[G.hue]!))).size, ...(w.marks && { umaCor: w.singleScent()!, ...(late && { meus: own / (land || 1), outros: others / (land || 1) }) }) };
    if (t % YEAR === 0) path.push({ ...now, ...(m && { razao: m[0] / m[1], baralhado: m[1] }) }); if (late) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  const span = years - from; console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), razao: seen / shuffled, visto: seen / (span * YEAR / DAY), baralhado: shuffled / (span * YEAR / DAY), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), dentadas: bites / span, entreCores: across / span, noticias: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(3);
  for (const other of ['trocado', 'sem']) {
    const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'cheiro') && of(s, other)); if (seeds.length < 2) continue;
    for (const k of ['razao', 'visto', 'baralhado', 'habitantes', 'modos', 'especies', 'cores', 'umaCor', 'meus', 'outros', 'dentadas', 'entreCores', 'ms']) {
      const a = seeds.map((s) => of(s, 'cheiro')![k] ?? 0), b = seeds.map((s) => of(s, other)![k] ?? 0), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
      console.log(`${k}: cheiro ${show(mean(a))}, ${other} ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    }
    console.log('');
  }
}
