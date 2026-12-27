/**
 * Quem já sabe viver em terra, fica? Leva-se gente de um mundo para uma cópia de outro. Uma linha de JSON por vida.
 *   Uso: emigrants [cópia do mundo] [genes dos que vêm] [braço] [sorte] [anos]
 *   Os genes tiram-se antes, com a terra e o tamanho do outro mundo: emigrants colher [cópia do outro mundo] > genes.json
 *   braço: «vindos» (sessenta das espécies que mais vivem em terra no outro mundo) ou «daqui» (sessenta tirados à sorte dos que já cá vivem).
 * Com uma pasta em vez da cópia, junta o que lá estiver e compara os braços, sorte a sorte.
 *
 * Uns e outros são postos ao pé das mesmas árvores, com a mesma energia. Depois ninguém lhes mexe. A medida é quantos descendentes deles estão em terra, em média, todos os
 * dias do último ano. O mundo de partida é sempre o mesmo, só muda a sorte: a resposta é sobre este mundo e esta altura dele.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DAY, YEAR } from './engine/config.ts';
import { fit, G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World, type Snapshot } from './engine/world.ts';

const [what = '', from = '', arm = 'vindos', luck = '1', years = '4'] = process.argv.slice(2), SENT = 60, NAMED = 12, ASHORE = 0.85, LIMIT = 2.78, PAIRS = 5, ARMS = ['vindos', 'daqui'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
const open = (file: string): World => { const b = readFileSync(file); return World.load(JSON.parse(String(b[0] === 0x1f ? gunzipSync(b) : b)) as Snapshot); };
if (what === 'colher') console.log(JSON.stringify(landlubbers(open(from)).map((g) => [...g]))); else if (statSync(what).isDirectory()) table(what); else run();

/** Os das espécies com nome em que mais de 85 em cada 100 estão em terra, espalhados por todas. */
function landlubbers(w: World): Genome[] {
  const kinds = [...w.species.values()].map((s) => w.creatures.filter((c) => c.species === s.id)).filter((l) => l.length >= NAMED && l.filter((c) => !w['bathing'](c)).length / l.length > ASHORE).sort((a, b) => b.length - a.length), all = kinds.flat();
  if (!all.length) throw new Error('não há quem viva em terra'); return Array.from({ length: SENT }, (_, i) => all[Math.floor(i * all.length / SENT)]!.genome);
}
function run(): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = open(what), r = new Rng(+luck * 7919 + 5), t0 = performance.now(), ours = new Set<number>(), kin = w.creatures.map((c) => c.genome), sent = arm === 'vindos' ? (JSON.parse(readFileSync(from, 'utf8')) as number[][]).map((g) => new Float32Array(g) as Genome) : []; w.rng = new Rng(+luck);
  const spots = w.trees.filter((t) => (t.size ?? 1) >= 1), places = Array.from({ length: SENT }, () => { const t = r.pick(spots); return [t.x + r.range(-30, 30), t.y + r.range(-30, 30)] as const; });
  const spawn = w.spawn.bind(w); w.spawn = (...a: Parameters<typeof spawn>) => { const c = spawn(...a); if (a[3] && ours.has(a[3].id)) ours.add(c.id); return c; };
  for (const [i, [x, y]] of places.entries()) { const g = arm === 'vindos' ? fit(w['adapt'](sent[i]!.slice())!, w.extras, r) : r.pick(kin).slice(), c = w.spawn(g, x, y, null, 100); ours.add(c.id); c.energy = c.emax * 0.7; }
  const dead: Record<string, number> = {}, die = w['die'].bind(w); w['die'] = (...a: Parameters<typeof die>) => { if (ours.has(a[0].id)) dead[a[1]] = (dead[a[1]] ?? 0) + 1; die(...a); };
  const path: number[][] = [], last: Record<string, number[]> = { terra: [], vivos: [], todosTerra: [], todos: [], nadar: [], patas: [] };
  for (let t = 1; t <= +years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t % DAY) continue; const c = w.creatures.filter((x) => ours.has(x.id)), dry = c.filter((x) => !w['bathing'](x)).length;
    if (t % (3 * DAY) === 0) path.push([dry, c.length, w.creatures.length]); if (t <= (+years - 1) * YEAR) continue;
    last.terra!.push(dry); last.vivos!.push(c.length); last.todos!.push(w.creatures.length); last.todosTerra!.push(w.creatures.filter((x) => !w['bathing'](x)).length); if (c.length) { last.nadar!.push(mean(c.map((x) => x.genome[G.aqua]!))); last.patas!.push(mean(c.map((x) => x.genome[G.legs]!))); }
  }
  console.log(JSON.stringify({ luck: +luck, arm, ...Object.fromEntries(Object.entries(last).map(([k, v]) => [k, mean(v)])), mortes: dead, caminho: path, ms: neat((performance.now() - t0) / (+years * YEAR)) }));
}
function table(dir: string): void {
  type Row = Record<string, number | null> & { arm: string; mortes: Record<string, number>; caminho: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), lucks = [...new Set(rows.map((r) => r.luck!))];
  for (const r of rows) console.log(r.luck, r.arm, '| deles em terra/deles/todos, de estação em estação', r.caminho.map((a) => a.join('/')).join(' '), '|', JSON.stringify(r.mortes));
  for (const k of ['terra', 'vivos', 'todosTerra', 'todos', 'nadar', 'patas']) {
    const pairs = lucks.map((s) => ARMS.map((a) => rows.find((r) => r.luck === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: vindos ${mean(pairs.map((p) => p[0])).toFixed(3)}, daqui ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por sorte ${pairs.map((p) => p.map((v) => v.toFixed(3)).join('/')).join(' ')}`);
    if (k === 'terra') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
