/**
 * Com sabores, árvores e bichos dividem-se em grupos que combinam? Uma linha de JSON por ilha. Uso: savours [semente] [anos] [braço]
 *   braço: «sabores» (a regra), «trocados» (cada fruta vale como se tivesse o sabor de outra árvore à sorte) ou «sem» (a ilha sem a regra, só para a afinação).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 *
 * A combinação: em cada dia, a média do cosseno do ângulo entre o sabor de cada fruta comida e o paladar de quem a comeu, menos a que daria trocar as frutas
 * entre quem comeu nesse dia. É zero se não combinam, e também se todos forem iguais: só sobe se houver diferenças dos dois lados e elas se corresponderem.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { gap, match } from './engine/flavours.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [what = '1751', years = '25', arm = 'sabores'] = process.argv.slice(2), LATE = 10, ARMS = ['sabores', 'trocados', 'sem'], LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
/** Quantos grupos há no círculo, partido em vinte bocados: um grupo tem pelo menos um décimo de todos, e separa-se dos outros por dois bocados seguidos quase vazios. */
export function groupsOf(v: readonly number[]): number {
  const N = 20, bins = new Array<number>(N).fill(0); for (const x of v) bins[Math.floor(x * N) % N]!++; const full = bins.map((n) => n >= v.length * 0.02);
  const cut = full.findIndex((x, i) => !x && !full[(i + 1) % N]); if (cut < 0) return v.length ? 1 : 0;
  let n = 0, here = 0, empty = 0; for (let k = 0; k < N; k++) { const i = (cut + 2 + k) % N; here += bins[i]!; empty = full[i] ? 0 : empty + 1; if (empty === 2 || k === N - 1) { if (here >= v.length * 0.1) n++; here = 0; } } return n;
}
if (process.argv[1]?.endsWith('savours.ts')) { if (Number.isInteger(+what)) run(+what, +years); else table(what); }

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), late = Math.max(0, years - LATE) * YEAR, t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.alone = true; if (arm !== 'sem') w.savour(arm === 'trocados');
  // Do dia: frutas, e as somas do cosseno da diferença, do cosseno e do seno do sabor, e do cosseno e do seno do paladar.
  let d = [0, 0, 0, 0, 0, 0], got = 0, plain = 0, meals = 0, sum = 0, yMeals = 0, ySum = 0, worth = 0, chance = 0, news: number | null = null; const yearly: number[] = [], day: Record<string, number[]> = {}, add = (k: string, v: number) => (day[k] ??= []).push(v), seen = new Map<number, [number, number]>(), groups: string[] = [];
  const today: [number, number][] = [];
  w.relished = (c, f, _v, g, p) => { const a = f * 2 * Math.PI, q = c.genome[G.palate]!, b = q * 2 * Math.PI; d[0]!++; d[1]! += Math.cos(a - b); d[2]! += Math.cos(a); d[3]! += Math.sin(a); d[4]! += Math.cos(b); d[5]! += Math.sin(b); got += g; plain += p; if (w.tick > late) today.push([f, q]); };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'sabores') news = +(t / YEAR).toFixed(2); w.events.length = 0; if (t % DAY) continue;
    const [n, cc, fc, fs, pc, ps] = d as [number, number, number, number, number, number], extra = n ? cc - (fc * pc + fs * ps) / n : 0; d = [0, 0, 0, 0, 0, 0]; yMeals += n; ySum += extra; if (t > late) { meals += n; sum += extra; }
    // O que se aproveitou de cada fruta, e o que se aproveitaria com as frutas do dia trocadas entre quem comeu: chega dar uma volta por meio da lista.
    today.forEach(([f], i) => { const [g, q] = today[i]!; worth += match(gap(g, q)); chance += match(gap(f, today[(i + (today.length >> 1)) % today.length]![1])); }); today.length = 0;
    if (t % YEAR === 0) { yearly.push(neat(ySum / yMeals)); yMeals = ySum = 0; if (arm !== 'sem') groups.push(`${groupsOf(w.trees.map((x) => x.genes![F.flavour]!))}/${groupsOf(w.creatures.map((c) => c.genome[G.palate]!))}`); }
    let named = 0; for (const s of w.species.values()) if (s.recognised) { named++; const x = seen.get(s.id); if (x) x[1] = t; else seen.set(s.id, [t, t]); }
    if (t <= late) continue; add('bichos', w.creatures.length); add('arvores', w.trees.length); add('especies', named); if (arm === 'sem') continue;
    add('gruposArvores', groupsOf(w.trees.map((x) => x.genes![F.flavour]!))); add('gruposBichos', groupsOf(w.creatures.map((c) => c.genome[G.palate]!)));
  }
  console.log(JSON.stringify({ seed, arm, combina: sum / meals, frutas: meals, conta: got / plain, aproveita: worth / meals, acaso: chance / meals, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), nomeadas: seen.size, duram5: [...seen.values()].filter(([a, b]) => b - a >= 5 * YEAR).length, semeadas: w.sown, noticia: news, yearly, grupos: groups, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; noticia: number | null; yearly: number[]; grupos: string[]; semeadas: unknown };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'frutas', r.frutas, 'notícia', r.noticia, 'semeadas', JSON.stringify(r.semeadas), '\n  combina por ano', r.yearly.join(' '), '\n  grupos árvores/bichos', r.grupos.join(' '));
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ARMS.slice(0, 2).map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1]);
  for (const k of ['combina', 'conta', 'aproveita', 'acaso', 'gruposArvores', 'gruposBichos', 'especies', 'nomeadas', 'duram5', 'bichos', 'arvores', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: sabores ${show(mean(a))}, trocados ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'combina') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
