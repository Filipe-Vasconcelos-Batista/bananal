/**
 * Agir à vez favorece quem está primeiro na lista? Uma linha de JSON por ilha. Uso: elders [semente] [anos] [braço]
 *   braço: «vez» (vivem um a seguir ao outro, do mais velho para o mais novo) ou «juntos» (decidem todos ao mesmo tempo).
 * No braço «vez», de dois em dois dias, tira-se uma cópia da ilha e vive-se nela o mesmo dia ao mesmo tempo. São os mesmos bichos nos mesmos sítios: o que
 * os da frente da lista comem a mais do que os de trás, à vez, menos o que comem a mais na cópia, é o que a vez lhes dá.
 * Com uma pasta em vez da semente, junta o que lá estiver e responde. Contar não mexe na ilha nem na sorte dela.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { arrival } from './engine/atonce.ts';
import { BANANA, DAY, YEAR } from './engine/config.ts';
import { F, opens } from './engine/flora.ts';
import { World, type Creature } from './engine/world.ts';

/** De quantos em quantos dias se tira uma cópia, os bichos sem os quais um dia não conta, os dias sem os quais uma ilha não conta, e o limite em erros-padrão para cinco pares. */
const EVERY = 2, FEW = 40, DAYS = 40, LIMIT = 2.78, PAIRS = 5, /** daqui para cima está quase cheio */ SATED = 0.9;
/** O erro-padrão da média. */
const spread = (d: number[]) => { const m = mean(d); return Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length); };
const [what = '1861', years = '25', arm = 'vez'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

/** Quanto cada um comeu, em energia. */
function plates(w: World): Map<number, number> { const ate = new Map<number, number>(); w.dined = (c, gain) => { ate.set(c.id, (ate.get(c.id) ?? 0) + gain); }; return ate; }
/** Quanto comeu em média a primeira metade desta lista, a dividir pela segunda. Em logaritmo: 0 é o mesmo, 0,01 é mais 1%. */
function lead(ids: readonly number[], ate: Map<number, number>): number { const half = ids.length >> 1, of = (l: readonly number[]) => mean(l.map((id) => ate.get(id) ?? 0)); return Math.log(of(ids.slice(0, half)) / of(ids.slice(ids.length - half))); }

function run(seed: number, years: number): void {
  if (arm !== 'vez' && arm !== 'juntos') throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.weight = w.slips = true; if (arm === 'juntos') w.unison();
  let deciding = 0, clock = 0; if (w.atOnce) { const a = w.atOnce, decide = a.decide.bind(a); a.decide = (x, n) => { const t = performance.now(); decide(x, n); deciding += performance.now() - t; }; }
  // Cada coisa comida num instante, e por quem. O resto vê-se quando ele acaba. Só perdeu a sério quem a alcançava, tinha fome, a abria à primeira,
  // não apanhou mais nada nesse instante e ficou sem outra ao alcance: com um monte de fruta à frente ninguém perde nada.
  const within = (c: Creature, x: number, y: number, high: number) => (c.x - x) ** 2 + (c.y - y) ** 2 <= (c.r + 5) ** 2 && c.reach >= high;
  /** Onde estava no princípio do instante. Quem nasceu do nada já dentro dele não andou antes disso. */
  const start = (c: Creature): [x: number, y: number, full: number] => from.get(c.id) ?? [c.x, c.y, c.energy / c.emax];
  const left = (c: Creature) => { for (let i = 0; i < w.nf; i++) if (w.fk[i] && within(c, w.fx[i]!, w.fy[i]!, 0)) return true; return false; };
  const eat = w.eat.bind(w); let bites: { i: number; x: number; y: number; kind: number; high: number; husk: number; who: Creature[] }[] = [];
  w.eat = (c, i, lands, slice) => { const had = bites.find((b) => b.i === i); if (had) had.who.push(c); else bites.push({ i, x: w.fx[i]!, y: w.fy[i]!, kind: w.fk[i]!, high: w.wings && w.hangs(i) ? w.fv[i]! : 0, husk: w.fk[i] === BANANA ? w.fg[i * w.ng + F.husk]! : -1, who: [c] }); return eat(c, i, lands, slice); };
  const met = { comidas: 0, disputas: 0, deFruta: 0, aDois: 0, atras: 0, rapido: 0, primeiro: 0, empates: 0, fartos: 0 }, from = new Map<number, [x: number, y: number, full: number]>(), day: Record<string, number[]> = {}, leads: [vez: number, juntos: number][] = [];
  let ate: Map<number, number> | null = null, ids: number[] = [], twin: World | null = null, plate: Map<number, number> | null = null;
  for (let t = 1; t <= years * YEAR; t++) {
    if (arm === 'vez' && t % (EVERY * DAY) === 1) { ids = w.creatures.map((c) => c.id); ate = plates(w); twin = World.load(JSON.parse(JSON.stringify(w.save()))); twin.unison(); plate = plates(twin); for (let k = 0; k < DAY; k++) { twin.step(); twin.events.length = 0; } }
    from.clear(); for (const c of w.creatures) from.set(c.id, [c.x, c.y, c.energy / c.emax]); bites = [];
    const at = performance.now(); w.step(); clock += performance.now() - at; w.events.length = 0;
    const fed = new Set(bites.flatMap((b) => b.who));
    for (const b of bites) {
      met.comidas++; const all = [...b.who]; for (const c of w.creatures) if (!fed.has(c) && from.has(c.id) && within(c, b.x, b.y, b.high) && w['hungry'](c) && (b.husk < 0 || opens(b.husk, c.size) >= 1) && !left(c)) all.push(c);
      if (all.length < 2) continue; met.disputas++; if (b.kind === BANANA) met.deFruta++; if (all.length > 2) continue; met.aDois++; if (all.every((c) => start(c)[2] > SATED)) met.fartos++; if (b.who.length === 2) { met.empates++; met.atras += 0.5; met.rapido += 0.5; met.primeiro += 0.5; continue; }
      const [won, lost] = [b.who[0]!, all.find((c) => c !== b.who[0])!], gone = (c: Creature) => { const [x, y] = start(c); return Math.hypot(c.x - x, c.y - y); }, due = (c: Creature) => { const [x, y] = start(c); return arrival(Math.hypot(b.x - x, b.y - y) - c.r - 5, gone(c)); }, half = (a: number, b: number) => a > b ? 1 : a === b ? 0.5 : 0;
      met.atras += half(won.id, lost.id); met.rapido += half(gone(won), gone(lost)); met.primeiro += half(due(lost), due(won));
    }
    if (arm === 'vez' && ate && t % (EVERY * DAY) === DAY) { if (ids.length >= FEW) { const pair = [lead(ids, ate), lead(ids, plate!)] as [number, number]; if (pair.every(Number.isFinite)) leads.push(pair); } w.dined = ate = twin = plate = null; }
    if (t % DAY === 0) for (const [k, v] of Object.entries({ bichos: w.creatures.length, especies: [...w.species.values()].filter((s) => s.recognised).length })) (day[k] ??= []).push(v);
  }
  const two = met.aDois || NaN;
  console.log(JSON.stringify({ seed, arm, anos: years, dias: leads.length, vantagem: mean(leads.map(([a, b]) => a - b)), erro: spread(leads.map(([a, b]) => a - b)), aVez: mean(leads.map((l) => l[0])), naCopia: mean(leads.map((l) => l[1])), disputasPorAno: met.disputas / years, emCem: met.disputas / met.comidas * 100, atras: met.atras / two, rapido: met.rapido / two, primeiro: met.primeiro / two, empates: met.empates / two, fartos: met.fartos / two, ...met && { contas: met }, bichos: mean(day.bichos!), especies: mean(day.especies!), ms: clock / (years * YEAR), decidir: w.atOnce ? deciding / clock : null }));
}
function table(dir: string): void {
  type Row = Record<string, number | null> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number | null) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(JSON.stringify(r));
  const test = (name: string, d: number[]) => { const m = mean(d), se = spread(d); console.log(`${name}: ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')}`); return m / se; };
  const good = rows.filter((r) => r.arm === 'vez' && r.dias! >= DAYS), k = test('vantagem de quem está à frente', good.map((r) => r.vantagem!)); console.log(`  → ${good.length} ilhas: ${good.length < PAIRS || !(Math.abs(k) > LIMIT) ? 'não sei' : k > 0 ? 'sim' : 'ao contrário'}`);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'vez'), of(s, 'juntos')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]);
  for (const key of ['atras', 'rapido', 'primeiro', 'empates', 'fartos', 'disputasPorAno', 'emCem', 'bichos', 'especies', 'ms']) { console.log(`${key}: à vez ${show(mean(pairs.map((p) => p[0][key]!)))}, juntos ${show(mean(pairs.map((p) => p[1][key]!)))}`); test('  à vez menos juntos', pairs.map((p) => p[0][key]! - p[1][key]!)); }
  console.log(`decidir: ${show(mean(pairs.map((p) => p[1].decidir!)))} do instante`);
}
