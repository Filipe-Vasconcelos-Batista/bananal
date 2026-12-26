/**
 * Os grandes poupam quem os limpa? Uma linha de JSON por ilha. Uso: spared [semente] [anos] [braço]
 *   braço: «limpa» (a regra); «torna» (quem limpa come na mesma, mas as carraças continuam a pesar a quem foi limpo, que não ganha nada com isso);
 *   ou «sem» (a ilha de sempre).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 *
 * Vê-se cada instante em que um bicho está encostado a outro bem maior, de outra espécie, que aproveita carne: em que parte deles leva uma dentada do grande?
 * Faz-se a conta para quem o limpou nos últimos dois segundos, e para os outros. O que se poupa é o que falta à primeira para chegar à segunda, em partes dela.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { SMALLER } from './engine/cleaning.ts';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Instantes durante os quais ainda conta como tendo limpado, e os que uma ilha precisa de ter, de um lado e do outro, para entrar na conta. E o gosto por carne a partir do qual um corpo tira dela perto de metade. */
const LATELY = 60, LEAST = 500, MEAT = 0.3;
/** Limite de 95% dos dois lados, por número de pares. */
const LIMIT = [NaN, NaN, 12.71, 4.3, 3.18, 2.78];
const [what = '1281', years = '25', arm = 'limpa'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['limpa', 'torna', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); if (arm !== 'sem') w.infest(arm === 'torna');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, path: Record<string, number>[] = [], news: number[] = [], t0 = performance.now(), last = new Map<number, number>(), key = (host: Creature, c: Creature) => host.id * 2 ** 26 + c.id;
  /** De cada lado, os instantes encostados e os que tiveram dentada: 0 não limpou, 1 limpou. */
  const seen = [0, 0], bites = [0, 0], late = () => w.tick > from * YEAR; let energy = 0, small = 0, big = 0, cheats = 0, cleaned = 0;
  const counts = (big: Creature, o: Creature) => late() && big.genome[G.diet]! > MEAT && o.r <= SMALLER * big.r && o.species !== big.species, side = (big: Creature, o: Creature) => w.tick - (last.get(key(big, o)) ?? -LATELY - 1) <= LATELY ? 1 : 0;
  w.tidied = (c, host, gain) => { last.set(key(host, c), w.tick); if (!late()) return; energy += gain; small += gain * c.r; big += gain * host.r; cleaned++; };
  w.touched = (c, o) => { if (counts(c, o)) seen[side(c, o)]!++; };
  w.bitten = (o, c) => { if (counts(c, o)) bites[side(c, o)]!++; if (late() && side(o, c)) cheats++; };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'limpadores') news.push(+(t / YEAR).toFixed(2)); w.events.length = 0; if (t % DAY) continue;
    for (const [k, v] of last) if (w.tick - v > LATELY) last.delete(k);
    const c = w.creatures, now: Record<string, number> = { habitantes: c.length, cacadores: c.filter((x) => x.genome[G.diet]! > 0.45).length, especies: [...w.species.values()].filter((s) => s.recognised).length, modos: waysOfLife(c), raio: mean(c.map((x) => x.r)), carga: mean(c.map((x) => x.mites)), peso: mean(c.map((x) => w.itch(x))), limpadores: c.filter((x) => x.gleaned[1] >= 20 && x.gleaned[0] * 3 >= x.gleaned[1]).length };
    if (t % YEAR === 0) { const y = w.cleaning?.last; path.push({ ...now, ...(y && { daLimpeza: y[1] / (y[2] || 1), entreCores: y[0] / (y[1] || 1) }) }); } if (t > from * YEAR) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  const share = [0, 1].map((k) => bites[k]! / (seen[k] || 1)), lateYears = path.slice(from), avg = (k: string) => mean(lateYears.map((p) => p[k] ?? 0));
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), encostados: seen, dentadas: bites, naoLimpou: share[0], limpou: share[1], poupa: 1 - share[1]! / share[0]!, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])),
    daLimpeza: avg('daLimpeza'), entreCores: avg('entreCores'), energia: energy / (years - from), raioPequeno: small / (energy || 1), raioGrande: big / (energy || 1), batota: cheats / (cleaned || 1), noticias: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; encostados: [number, number]; dentadas: [number, number]; noticias: number[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(4);
  for (const r of rows) if (r.arm !== 'sem') console.log(r.seed, r.arm, 'instantes sem limpar e a limpar', r.encostados.join(' e '), 'com dentada', r.dentadas.join(' e '), 'notícias', r.noticias.join(' '));
  for (const other of ['torna', 'sem']) {
    const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'limpa'), of(s, other)] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => Math.min(...r.encostados) >= LEAST && r.dentadas[0] > 0)); if (pairs.length < 2) continue;
    for (const k of [...(other === 'torna' ? ['poupa', 'naoLimpou', 'limpou', 'daLimpeza', 'entreCores', 'energia', 'raioPequeno', 'raioGrande', 'batota', 'limpadores', 'carga', 'peso'] : []), 'habitantes', 'cacadores', 'especies', 'modos', 'raio', 'ms']) {
      const used = ['poupa', 'naoLimpou', 'limpou'].includes(k) ? full : pairs, a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
      console.log(`${k}: limpa ${show(mean(a))}, ${other} ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
      if (k === 'poupa') console.log(`  → ${used.length} pares: ${used.length < 3 || !(Math.abs(m / se) >= LIMIT[used.length]!) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
    }
    console.log('');
  }
}
