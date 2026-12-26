/**
 * O cheiro a folha roída leva a quem a roeu? Uma linha de JSON por ilha e por ar. Uso: callers-step [semente] [anos] [ilha] [ares «duração:ferida», separados por vírgulas]
 *   ilha: «simples» (folhas e vento) ou «cheia» (também erva, insetos, rios, cardumes, corpos com peso).
 * Mede-se de fora, numa ilha sem a regra: nenhum bicho sente este cheiro e nenhuma árvore paga por ele. Anos 5 em diante, a cada meio dia.
 * Dos caçadores (dieta acima de 0,45) com fome (menos de 0,6 da energia): quantos não veem presa, quantos desses cheiram a folha roída, e se um passo de 40
 * para onde cheira mais, ou contra o vento, os deixa mais perto de quem a roeu, onde ele está agora. O passo à sorte é a comparação.
 */
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { calm, carry, SCENT, spot, whiffAt, type Drift } from './engine/perfume.ts';
import { World, type Creature, type Tree } from './engine/world.ts';

const [seed = '1761', years = '9', isle = 'simples', airs = '100:0,100:200,200:0,200:200,50:0'] = process.argv.slice(2);
/** O mais fraco que se sente, em cheiro por casa de folha arrancada: quanto mais a árvore grita, mais abaixo se chega. */
const FROM = [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1], PACE = 40, HUNGRY = 0.6, START = 4;
const w = new World(+seed, true, 2); w.gale(); w.leaf(); if (isle === 'cheia') { w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.pasture(); w.level(); w.thrift(); } w.swallow();

interface Bite { tree: Tree; who: Creature; at: number; much: number }
interface Watch { d: Drift; heal: number; f: Float32Array; sore: Map<Tree, number>; past: Map<number, [Tree, number]>[]; winds: { angle: number; force: number }[]; n: number[]; up: number[]; wind: number[]; luck: number[]; sees: number[]; seesLuck: number[]; eat: number[] }
const zero = () => FROM.map(() => 0), list: Watch[] = airs.split(',').map((a) => { const [linger, heal] = a.split(':').map(Number) as [number, number], d = { ...SCENT, linger }; return { d, heal, f: calm(d), sore: new Map(), past: [], winds: [], n: zero(), up: zero(), wind: zero(), luck: zero(), sees: zero(), seesLuck: zero(), eat: zero() }; });
const last = new Map<Tree, Bite>(), torn = new Map<Tree, number>(); let bites = 0, eaten = 0, bouts = 0, crown = 0, crowns = 0;
const browse = w['browse'].bind(w); w['browse'] = (c: Creature, ...rest) => {
  const t = w['canopy']()[Math.floor(c.y / 20) * Math.round(2400 / 20) + Math.floor(c.x / 20)], was = t?.leaves ?? 0, ok = browse(c, ...rest); if (!ok || !t) return ok;
  const much = (was - t.leaves!) * 15, b = last.get(t); if (!b || b.who !== c || w.tick - b.at > 40) bouts++; bites++; eaten += much; torn.set(t, (torn.get(t) ?? 0) + much); last.set(t, { tree: t, who: c, at: w.tick, much }); return ok;
};
let hungry = 0, blind = 0, alone = 0, hunters = 0, all = 0; const asked = new Map<number, [blind: boolean, alone: boolean]>(); let looking = false;
const sense = w.sense.bind(w); w.sense = (c, inp) => { sense(c, inp); if (looking && c.genome[G.diet]! > 0.45 && c.energy < HUNGRY * c.emax) { const o = w['beside'] as Creature | null; asked.set(c.id, [!o || o.species === c.species || o.r > c.r * 1.3, !o]); } };
/** De que árvore vem a maior parte do cheiro que chega aqui: volta-se atrás no vento, pedaço a pedaço. */
function origin(a: Watch, x: number, y: number): Tree | null {
  const W = 2400 / a.d.cell, H = Math.ceil(1500 / a.d.cell), k = Math.exp(-a.d.gust / a.d.linger), sum = new Map<Tree, number>(); let at = new Map<number, number>([[spot(a.d, x, y), 1]]);
  for (let n = a.past.length - 1; n >= 0; n--) {
    for (const [p, v] of at) { const g = a.past[n]!.get(p); if (g) sum.set(g[0], (sum.get(g[0]) ?? 0) + v * g[1]); }
    const { angle, force } = a.winds[n]!, far = force * a.d.speed * a.d.gust / a.d.cell, dx = -Math.cos(angle) * far, dy = -Math.sin(angle) * far, i = Math.floor(dx), j = Math.floor(dy), s = dx - i, t = dy - j, next = new Map<number, number>();
    for (const [p, v] of at) { if (v < 1e-5) continue; const px = p % W + i, py = Math.floor(p / W) + j; for (const [ex, ey, q] of [[0, 0, (1 - s) * (1 - t)], [1, 0, s * (1 - t)], [0, 1, (1 - s) * t], [1, 1, s * t]] as const) { const X = px + ex, Y = py + ey; if (X >= 0 && Y >= 0 && X < W && Y < H && q) next.set(Y * W + X, (next.get(Y * W + X) ?? 0) + k * v * q); } }
    at = next; if (!at.size) break;
  }
  let best: Tree | null = null, top = 0; for (const [t, v] of sum) if (v > top) { top = v; best = t; } return best;
}
const t0 = performance.now();
for (let t = 1; t <= +years * YEAR; t++) {
  looking = t > START * YEAR && (t % (DAY / 2) === 0 || t % (DAY / 2) === 1); w.step(); w.events.length = 0;
  if (t % SCENT.gust === 0) {
    for (const a of list) {
      a.f = carry(a.f, w.wind, a.d); const gone = new Map<number, [Tree, number]>(), keep = a.heal ? Math.exp(-SCENT.gust / a.heal) : 0;
      for (const [q, v] of a.sore) if (v * keep < 1e-4) a.sore.delete(q); else a.sore.set(q, v * keep);
      for (const [q, v] of torn) a.sore.set(q, (a.sore.get(q) ?? 0) + v * (1 - keep));
      for (const [q, v] of a.sore) { const p = spot(a.d, q.x, q.y); a.f[p]! += v; const g = gone.get(p); if (!g || g[1] < v) gone.set(p, [q, v]); }
      a.past.push(gone); a.winds.push({ ...w.wind }); if (a.past.length > 4 * a.d.linger / a.d.gust) { a.past.shift(); a.winds.shift(); }
    }
    torn.clear();
  }
  if (t <= START * YEAR || t % (DAY / 2) !== 1) continue;
  all += w.creatures.length; hunters += w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length; for (const q of w.trees) { crown += q.leaves!; crowns++; }
  for (const [id, [none, nobody]] of asked) {
    const c = w.byId.get(id); if (!c) continue; hungry++; if (!none) continue; blind++; if (nobody) alone++;
    for (const a of list) {
      const at = (x: number, y: number) => whiffAt(a.f, a.d, x, y), here = at(c.x, c.y); if (here < FROM[0]!) continue;
      const src = origin(a, c.x, c.y), o = src && last.get(src)?.who; if (!src || !o || o === c) continue; const far = Math.hypot(o.x - c.x, o.y - c.y), alive = o.health > 0 && w.byId.has(o.id), near = (dx: number, dy: number) => Math.hypot(o.x - c.x - dx, o.y - c.y - dy) < far;
      let x = c.x, y = c.y, first: [number, number] = [0, 0]; const u = w.wind.angle + Math.PI, r = Math.PI * 2 * ((id * 0.618 + t * 0.381) % 1);
      for (let s = 0; s < 6; s++) { let top = at(x, y), bx = 0, by = 0; for (let k = 0; k < 8; k++) { const dx = Math.cos(k * Math.PI / 4) * PACE, dy = Math.sin(k * Math.PI / 4) * PACE, v = at(x + dx, y + dy); if (v > top) { top = v; bx = dx; by = dy; } } if (!s) first = [bx, by]; if (!bx && !by) break; x += bx; y += by; if (Math.hypot(o.x - x, o.y - y) < c.range * 0.8) break; }
      const good = !!(first[0] || first[1]) && near(...first), upwind = near(Math.cos(u) * PACE, Math.sin(u) * PACE), luck = near(Math.cos(r) * PACE, Math.sin(r) * PACE), sees = alive && Math.hypot(o.x - x, o.y - y) < c.range * 0.8;
      let seesLuck = false; for (let s = 1; s <= 6 && alive; s++) if (Math.hypot(o.x - c.x - Math.cos(r) * PACE * s, o.y - c.y - Math.sin(r) * PACE * s) < c.range * 0.8) seesLuck = true;
      FROM.forEach((f, k) => { if (here < f) return; a.n[k]!++; if (good) a.up[k]!++; if (upwind) a.wind[k]!++; if (luck) a.luck[k]!++; if (sees) a.sees[k]!++; if (seesLuck) a.seesLuck[k]!++; if (o.r < c.r * 1.3 && o.species !== c.species) a.eat[k]!++; });
    }
  }
  asked.clear();
}
const r = (v: number) => Math.round(v * 1000) / 1000, looks = (+years - START) * YEAR / (DAY / 2);
console.log(JSON.stringify({ seed: +seed, isle, segundos: Math.round((performance.now() - t0) / 1000), habitantes: Math.round(all / looks), cacadores: r(hunters / looks), copa: r(crown / crowns), dentadas: Math.round(bites / +years), refeicoes: Math.round(bouts / +years), porRefeicao: r(eaten / (bouts || 1)), instantes: r(bites / (bouts || 1)), comFome: hungry, semPresa: r(blind / hungry), semNinguem: r(alone / hungry) }));
for (const a of list) { const p = (v: number[]) => v.map((x, k) => r(x / (a.n[k] || 1))); console.log(JSON.stringify({ seed: +seed, isle, ar: `${a.d.linger}:${a.heal}`, desde: FROM, casos: a.n, cheiram: a.n.map((v) => r(v / (blind || 1))), sobe: p(a.up), vento: p(a.wind), sorte: p(a.luck), passaAVer: p(a.sees), veriaASorte: p(a.seesLuck), comivel: p(a.eat) })); }
