/**
 * Um rio que muda de sítio leva os bichos com ele? Uma linha de JSON por ilha. Uso: course [semente] [anos] [braço]
 *   braço: «viva» (a terra muda) ou «parada» (a mesma ilha, os mesmos rios e a mesma sede, com o relevo sempre igual).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara «viva» com «parada», semente a semente.
 *
 * Nos últimos dez anos, quatro vezes por dia, conta-se quem está à beira do leito que o rio tinha no dia em que a ilha nasceu: dentro dele ou na casa ao lado.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, SEASON, TH, TW, YEAR } from './engine/config.ts';
import { tileAt } from './engine/terrain.ts';
import { World } from './engine/world.ts';

const [what = '1061', years = '25', arm = 'viva'] = process.argv.slice(2), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

/** As casas a `r` ou menos de um rio. */
function beside(fresh: Uint8Array, r: number): Uint8Array {
  const out = new Uint8Array(fresh.length);
  fresh.forEach((f, i) => { if (f === 1) for (let y = Math.max(0, (i / TW | 0) - r); y <= Math.min(TH - 1, (i / TW | 0) + r); y++) for (let x = Math.max(0, i % TW - r); x <= Math.min(TW - 1, i % TW + r); x++) out[y * TW + x] = 1; });
  return out;
}
function run(seed: number, years: number): void {
  if (!['viva', 'parada'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); if (arm === 'viva') w.mould(); else w.irrigate();
  const first = w.waters!.fresh, old = beside(first, 1), wide = beside(first, 3); let today = old, seen: Uint8Array | null = first;
  const n = { all: 0, old: 0, wide: 0, today: 0, bank: 0 }, pops: number[] = [], kinds: number[] = [], path: number[] = [], news: string[] = [], dead = { fome: 0, sede: 0 };
  /** Que parte das casas de rio do ano 0 já não tem rio nenhum. */
  const moved = () => { let was = 0, gone = 0; first.forEach((f, i) => { if (f === 1) { was++; if (w.waters!.fresh[i] !== 1) gone++; } }); return gone / was; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step();
    for (const e of w.events) { if (e.type === 'ano') { dead.fome += +e.data.fome!; dead.sede += +(e.data.sede ?? 0)!; } if (['leito', 'lago cheio', 'lago novo', 'terra partida', 'terra junta'].includes(e.type)) news.push(`${e.type} ${e.data.onde} ${Math.floor(e.tick / YEAR)}`); }
    w.events.length = 0; if (t % (5 * YEAR) === 0) path.push(moved());
    if (t <= (years - 10) * YEAR || t % (DAY / 4)) continue;
    if (seen !== w.waters!.fresh) today = beside(seen = w.waters!.fresh, 1);
    for (const c of w.creatures) { const i = tileAt(c.x, c.y); n.all++; n.old += old[i]!; n.wide += wide[i]!; n.today += today[i]!; n.bank += w.now!.bank[i]!; }
    if (t % SEASON === 0 || t % DAY === 0) { pops.push(w.creatures.length); kinds.push([...w.species.values()].filter((s) => s.recognised).length); }
  }
  const land = w.terrain.land, zone = land.filter((i) => old[i]).length / land.length;
  console.log(JSON.stringify({ seed, arm, leito: n.old / n.all, largo: n.wide / n.all, hoje: n.today / n.all, margem: n.bank / n.all, area: zone, mudou: moved(), mudancas: path, pop: mean(pops), especies: mean(kinds), mortos: dead, noticias: news }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; mudancas: number[]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'viva') && of(s, 'parada')), show = (v: number) => v.toFixed(3);
  for (const k of ['leito', 'largo', 'hoje', 'margem', 'area', 'mudou', 'pop', 'especies']) {
    const a = seeds.map((s) => of(s, 'viva')![k]!), b = seeds.map((s) => of(s, 'parada')![k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: viva ${show(mean(a))} [${a.map(show).join(' ')}], parada ${show(mean(b))} [${b.map(show).join(' ')}], diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')}`);
  }
  for (const r of rows) if (r.arm === 'viva') console.log(r.seed, 'rio que mudou, de cinco em cinco anos:', r.mudancas.map(show).join(' '), '|', r.noticias.join('; '));
}
