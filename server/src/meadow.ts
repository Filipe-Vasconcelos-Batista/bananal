/**
 * Um lugar novo na vida dá uma maneira nova de viver? Uma linha de JSON por ilha. Uso: meadow [semente] [anos] [braço] [ficheiro da mesma semente com erva]
 *   braço: «erva»; «fruta» (a mesma ilha com a terra nua, e com bananas a mais: as que chegam para os bichos tirarem delas a mesma energia que na
 *   ilha gémea tiraram da erva, estação a estação); ou «sem» (a ilha de sempre).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara «erva» com «fruta», semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { BANANA, DAY, SEASON, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { grazer } from './engine/grass.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';

const [what = '1091', years = '25', arm = 'erva', twin = ''] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

/** Um modo de vida é uma casa de uma grelha: dieta em três, nadador ou não, tamanho em três. São os mesmos de brake.ts. */
function modes(w: World): number {
  const n = new Array<number>(18).fill(0), way = (g: Genome) => (g[G.diet]! > 0.6 ? 2 : g[G.diet]! > 0.35 ? 1 : 0) * 6 + (g[G.aqua]! > 0.6 ? 3 : 0) + Math.min(2, Math.floor(g[G.size]! * 3));
  for (const c of w.creatures) n[way(c.genome)]!++; return n.filter((k) => k >= 12).length;
}
function run(seed: number, years: number): void {
  if (!['erva', 'fruta', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); if (arm !== 'sem') w.pasture(arm === 'fruta');
  const late = Math.min(15, years / 2) * YEAR, given = Array.from({ length: years * 4 }, () => 0), eaten = { erva: 0, tudo: 0 }, dead = { fome: 0, velhice: 0, predacao: 0 };
  const day: Record<string, number[]> = { modos: [], habitantes: [], especies: [], pastam: [], tamPastam: [], tamanho: [], cacadores: [], prado: [], arvores: [] }, path: { modos: number; pop: number; pastam: number; tam: number }[] = [];
  const at = () => Math.min(given.length - 1, Math.floor(w.tick / SEASON));
  w.munched = (_, gain) => { given[at()]! += gain; if (w.tick > late) { eaten.erva += gain; eaten.tudo += gain; } };
  // A mesma energia em fruta. As bananas a mais levam a cor 1, que onde a fruta não engana não quer dizer nada, para se saber o que é feito delas.
  const owed: number[] = arm === 'fruta' ? (JSON.parse(readFileSync(twin, 'utf8')) as { dado: number[] }).dado : [], dice = new Rng(seed ^ 0x3b1f77a9), extra = { largada: 0, comida: 0, devida: 0 }; let perTick = 0;
  w.ate = (i, _, kept) => { if (w.fk[i] === BANANA && w.ft[i]) extra.comida += kept; if (w.tick > late) eaten.tudo += kept; };
  const ration = () => {
    if (arm !== 'fruta') return; const today = (owed[at()] ?? 0) / (SEASON / DAY); extra.devida += today;
    // Quanto rende cada banana largada, até agora; as dos primeiros dias ainda estão por comer.
    const each = extra.largada > 200 ? Math.max(4, Math.min(35, extra.comida / extra.largada)) : 15; perTick = Math.max(0, Math.min(6, (today + (extra.devida - today - extra.comida) * 0.2) / each / DAY));
  };
  const rain = () => { let n = Math.floor(perTick) + (dice.chance(perTick % 1) ? 1 : 0); while (n-- > 0 && w.trees.length) { const t = dice.pick(w.trees), a = dice.next() * 6.2832, d = 10 + 45 * dice.next(); w.addFood(BANANA, t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, 0, w.tick, undefined, 1); extra.largada++; } };
  ration(); const t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); if (arm === 'fruta') rain();
    for (const e of w.events) if (e.type === 'ano' && t > late) for (const k of Object.keys(dead) as (keyof typeof dead)[]) dead[k] += +(e.data[k] ?? 0)!;
    w.events.length = 0; if (t % DAY) continue; ration();
    const c = w.creatures, on = c.filter((x) => grazer(x.menu)), size = (v: typeof c) => mean(v.map((x) => x.genome[G.size]!));
    if (t % YEAR === 0) path.push({ modos: modes(w), pop: c.length, pastam: on.length / c.length, tam: size(c) ?? 0 });
    if (t <= late) continue;
    day.modos!.push(modes(w)); day.habitantes!.push(c.length); day.especies!.push([...w.species.values()].filter((s) => s.recognised).length); day.tamanho!.push(size(c) ?? 0); day.arvores!.push(w.trees.length);
    day.pastam!.push(on.length / c.length); if (on.length) day.tamPastam!.push(size(on)!); day.cacadores!.push(c.filter((x) => x.genome[G.diet]! > 0.45).length / c.length);
    if (arm === 'erva') { const cap = w.lawnCaps(); let a = 0, b = 0; cap.forEach((v, i) => { a += w.grass!.lawn[i]!; b += v; }); day.prado!.push(a / b); }
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), porAno: { erva: eaten.erva / (years - late / YEAR), tudo: eaten.tudo / (years - late / YEAR) }, mortos: dead, extra, dado: given, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number | null> & { seed: number; arm: string; mortos: Record<string, number>; porAno: { erva: number; tudo: number }; extra: { comida: number; devida: number } };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number | null) => v === null ? '-' : v.toFixed(3);
  const compare = (name: string, one: string, two: string, get: (r: Row) => number | null) => {
    const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, one) && of(s, two)); if (seeds.length < 2) return;
    const a = seeds.map((s) => get(of(s, one)!)), b = seeds.map((s) => get(of(s, two)!)); if ([...a, ...b].some((v) => v === null)) { console.log(`${name}: ${one} ${a.map(show).join(' ')} | ${two} ${b.map(show).join(' ')}`); return; }
    const d = a.map((v, i) => v! - b[i]!), m = mean(d)!, se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${name}: ${one} ${show(mean(a as number[]))}, ${two} ${show(mean(b as number[]))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  };
  for (const [one, two] of [['erva', 'fruta'], ['erva', 'sem']] as const) {
    for (const k of ['modos', 'habitantes', 'especies', 'pastam', 'tamPastam', 'tamanho', 'cacadores', 'arvores', 'prado', 'ms']) compare(k, one, two, (r) => r[k] ?? null);
    compare('presas por ano', one, two, (r) => r.mortos.predacao! / 10); compare('energia por ano, da erva', one, two, (r) => r.porAno.erva); compare('energia por ano, ao todo', one, two, (r) => r.porAno.tudo); console.log('');
  }
  console.log('fruta a mais, comida / devida:', rows.filter((r) => r.arm === 'fruta').map((r) => `${r.seed}: ${(r.extra.comida / r.extra.devida).toFixed(3)}`).join(', '));
}
