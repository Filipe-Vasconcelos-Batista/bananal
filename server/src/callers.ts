/**
 * As árvores roídas passam a chamar quem caça? Uma linha de JSON por ilha. Uso: callers [semente] [anos] [braço]
 *   braço: «certo» (a regra) ou «trocado» (o mesmo gene, o mesmo custo e o mesmo cheiro, mas sai de outra árvore à sorte, uma por dia).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 * Nos dois braços as árvores começam com meio gene: a zero, quase não haveria cheiro que seguir em tão poucos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { PRICE } from './engine/outcry.ts';
import { PROTEIN } from './engine/quality.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/**
 * A pergunta conta com quem já matou alguém, pelo que fez, e não pela dieta: há ilhas em que ninguém vive sobretudo de carne, e mesmo assim caça-se.
 * Meio gene ao princípio, de quantos em quantos instantes se olha, quanto de lado tem de vir o vento, e quanto depois se vê para onde andou. */
const BORN = 0.5, LOOK = 97, SIDEWAYS = 0.3, LATER = 40;
/** Casos sem os quais um par não conta, e o limite em erros-padrão para cinco pares. */
const LEAST = 1000, LIMIT = 2.78, PAIRS = 5, ARMS = ['certo', 'trocado'] as const;
const [what = '1766', years = '25', arm = 'certo'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm as typeof ARMS[number])) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.gale(); w.leaf(); w.swallow(); w.cryOut(arm === 'trocado');
  for (const t of w.trees) t.genes = [...t.genes!.slice(0, F.outcry), BORN]; for (let i = 0; i < w.nf; i++) w.fg[i * w.ng + F.outcry] = BORN;
  const from = (years > 15 ? 15 : Math.floor(years / 2)) * YEAR, day: Record<string, number[]> = {}, note = (k: string, v: number) => { (day[k] ??= []).push(v); }, path: number[][] = [], t0 = performance.now(); let news: number | null = null, dead = 0, hunted = 0, torn = 0, meat = 0, looks = 0;
  /** casos, os que viram para lá, os que andaram para lá e os que ainda estavam vivos para se ver */
  const killers = [0, 0, 0, 0], hunters = [0, 0, 0, 0], others = [0, 0, 0, 0], wait: { c: Creature; x: number; y: number; up: number; of: number[][] }[] = [];
  const hunts = (c: Creature) => c.genome[G.diet]! > 0.45, browse = w['browse'].bind(w); let on = false;
  w['browse'] = (c: Creature, ...rest) => { const t = w['canopy']()[Math.floor(c.y / 20) * 120 + Math.floor(c.x / 20)], was = t?.leaves ?? 0, ok = browse(c, ...rest); if (on && ok && t) torn += (was - t.leaves!) * 15; return ok; };
  w.dined = (c, gain, fare) => { if (on && fare === PROTEIN && hunts(c)) meat += gain; };
  for (let t = 1; t <= years * YEAR; t++) {
    on = t > from; w.step(); for (const e of w.events) { if (e.type === 'socorro') news = +(t / YEAR).toFixed(2); if (on && e.type === 'ano') { for (const k of ['fome', 'velhice', 'predacao']) dead += +(e.data[k] ?? 0)!; hunted += +(e.data.predacao ?? 0)!; } } w.events.length = 0;
    if (t % YEAR === 0) path.push([w.creatures.length, w.creatures.filter(hunts).length, w.trees.length, Math.round(mean(w.trees.map((x) => x.genes![F.outcry]!)) * 1000)]);
    if (!on) continue;
    if (t % LOOK === LATER) for (const s of wait.splice(0)) if (w.byId.has(s.c.id)) for (const n of s.of) { n[3]!++; if ((s.c.x - s.x) * Math.cos(s.up) + (s.c.y - s.y) * Math.sin(s.up) > 0) n[2]!++; }
    if (t % LOOK === 0) {
      // O que cada um sente agora, sem mexer em nada: o cheiro e o lado de onde sopra, os mesmos que o cérebro recebe.
      const up = w.wind.angle + Math.PI; looks++; for (const c of w.creatures) {
        const side = Math.sin(up - c.a), turn = c.out[1]!, of = [...(c.kills ? [killers] : []), hunts(c) ? hunters : others]; if (Math.abs(side) < SIDEWAYS || !turn) continue; w['scentOnWind'](c, w.air!); if (!w.waftage[0]) continue;
        for (const n of of) { n[0]!++; if (turn > 0 === side > 0) n[1]!++; } wait.push({ c, x: c.x, y: c.y, up, of });
      }
    }
    if (t % DAY) continue; const all = w.creatures, gene = w.trees.map((x) => x.genes![F.outcry]!), m = mean(gene), full = (loud: boolean) => mean(w.trees.filter((_, i) => gene[i]! > m === loud).map((x) => x.leaves!));
    for (const [k, v] of Object.entries({ gene: m, copa: mean(w.trees.map((x) => x.leaves!)), copaQuemGrita: full(true) - full(false), habitantes: all.length, cacadores: all.filter(hunts).length, especies: [...w.species.values()].filter((s) => s.recognised).length, modos: waysOfLife(all), arvores: w.trees.length })) if (Number.isFinite(v)) note(k, v);
  }
  const span = years - from / YEAR, avg = Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])) as Record<string, number>, rate = (n: number[], k: number, of: number) => n[of] ? n[k]! / n[of]! : null;
  console.log(JSON.stringify({ seed, arm, vira: rate(killers, 1, 0), casos: killers[0], anda: rate(killers, 2, 3), viraCarne: rate(hunters, 1, 0), casosCarne: hunters[0], viraOutros: rate(others, 1, 0), casosOutros: others[0], cheiram: looks ? killers[0]! / looks : 0, ...avg, roidas: torn / span / avg.arvores!, precoPorArvore: torn / span / avg.arvores! * PRICE * avg.gene!, carne: avg.cacadores ? meat / (span * YEAR / DAY) / avg.cacadores : null, cacados: dead ? hunted / dead : null, noticia: news, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number | null> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number | null) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'casos', r.casos, 'notícia', r.noticia, 'habitantes/caçadores/árvores/gene', JSON.stringify(r.caminho));
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'certo'), of(s, 'trocado')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => r.casos! >= LEAST));
  for (const k of ['vira', 'anda', 'viraCarne', 'viraOutros', 'cheiram', 'gene', 'copa', 'copaQuemGrita', 'roidas', 'precoPorArvore', 'carne', 'cacados', 'cacadores', 'habitantes', 'especies', 'modos', 'arvores', 'ms']) {
    const used = (k === 'vira' || k === 'anda' ? full : pairs).filter((p) => p.every((r) => r[k] !== null)), a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'vira') console.log(`  → ${used.length} pares: ${used.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
