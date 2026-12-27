/**
 * Usam o ouvido? Uma linha de JSON por ilha. Uso: eavesdroppers [semente] [anos] [braço]
 *   braço: «certo» (a regra), «trocado» (o mesmo barulho, mas cada um ouve o que se ouve ao pé de outro, que é o mesmo durante algum tempo) ou
 *   «degrau» (a ilha sem a regra: só se conta quantas vezes o ouvido teria servido de alguma coisa).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 *
 * Nos primeiros cinco anos são todos surdos, e por isso a ilha é a mesma nos dois braços, bicho a bicho. Depois todos ganham o ouvido, sem ligação nenhuma.
 *
 * A medida é quanto os caçadores viram para o lado do barulho. Pega-se em cada um, com tudo o que está a sentir, e troca-se só o barulho: o mesmo tanto da
 * direita e da esquerda. Metade da diferença entre as duas viragens é quanto aquele cérebro vira para ele: positivo é para o barulho, negativo é para o outro lado.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, TILE, TW, YEAR } from './engine/config.ts';
import { G, NI, NO, randomGenome, think, type Genome } from './engine/genome.ts';
import { carries, fills, Noise, NOTICED } from './engine/noise.ts';
import { through } from './engine/brush.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { tileAt } from './engine/terrain.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '1791', years = '25', arm = 'certo'] = process.argv.slice(2), LATE = 10, TWINS = 5, ARMS = ['certo', 'trocado', 'degrau'], LIMIT = 2.78, PAIRS = 5;
/** Caça a partir deste gosto por carne, e nunca há menos caçadores do que isto: se faltarem, ao fim do dia chegam os que faltam, filhos dos que ainda vivem ou dos últimos que houve. Sem isto quase não há, porque morrem depressa de fome. Mede-se de tantos em tantos instantes, para calhar a várias horas do dia. */
const HUNTS = 0.6, LEAST = 20, EACH = 1000, /** caçadores, em média, sem os quais um par não conta */ ENOUGH = 10;
/** O barulho com que se prova cada cérebro: meio ouvido cheio, todo de um lado. */
const PROBE = 0.5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4, hunter = (c: Creature) => c.genome[G.diet]! > HUNTS;

/** Segura os caçadores, da mesma maneira nos dois braços e com um dado à parte. Não escolhe os melhores: tira à sorte de entre os vivos, ou dos últimos vivos. */
class Keeper {
  added = 0; private rng: Rng; private stock: Genome[] = []; private w: World;
  constructor(w: World) { this.w = w; this.rng = new Rng(w.seed ^ 0x2f6b1d07); }
  day(): void {
    const { w, rng } = this, now = w.creatures.filter(hunter), land = w['ground'](); if (now.length) this.stock = now.map((c) => c.genome);
    for (let n = now.length; n < LEAST; n++) {
      const g = w['child'](this.stock.length ? rng.pick(this.stock) : w.creatures.length ? rng.pick(w.creatures).genome : randomGenome(rng), null); if (!this.stock.length) g[G.diet] = 0.9;
      const t = rng.pick(land); w.spawn(g, (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 70); this.added++;
    }
  }
}
function island(seed: number): World { const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); w.overgrow(); w.darken(); return w; }

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = island(seed), keeper = new Keeper(w), late = Math.max(TWINS, years - LATE) * YEAR, t0 = performance.now(), rung = arm === 'degrau' ? new Rung(w) : null, day: Record<string, number[]> = {}, path: number[][] = [], add = (k: string, v: number) => { if (!Number.isNaN(v)) (day[k] ??= []).push(v); };
  const dead: Record<string, number> = { fome: 0, velhice: 0, predacao: 0 }; let split = '', all = 0, still = 0, pace = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === TWINS * YEAR + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`; if (!rung) w.hark(arm === 'trocado'); }
    w.step(); for (const e of w.events) if (e.type === 'ano') { const d = e.data; if (t > late) for (const k in dead) dead[k]! += +(d[k] ?? 0)!; if (t > TWINS * YEAR) path.push([w.creatures.length, w.creatures.filter(hunter).length, rung ? 0 : neat(mean(w.creatures.filter(hunter).map((c) => lean(w, c))))]); } w.events.length = 0;
    if (t > late && t % 20 === 0) for (const c of w.creatures) { all++; const p = c.v / c.vmax; pace += p; if (p < 0.05) still++; }
    if (t > late) rung?.watch(); if (t % DAY === 0) keeper.day(); if (t % EACH || t <= late || !w.creatures.length) continue;
    const list = w.creatures, hunters = list.filter(hunter), prey = list.filter((c) => !hunter(c)); add('bichos', list.length); add('cacadores', hunters.length); add('especies', [...w.species.values()].filter((s) => s.recognised).length); if (rung) continue;
    const l = new Map(list.map((c) => [c, lean(w, c)])), far = (v: Creature[]) => mean(v.map((c) => Math.abs(l.get(c)!))), way = (v: Creature[]) => mean(v.map((c) => l.get(c)!)); add('liga', far(list)); add('ligaCacadores', far(hunters)); add('ligaPresas', far(prey)); add('ladoCacadores', way(hunters)); add('ladoPresas', way(prey));
    w['index'](); add('ouvem', mean(list.map((c) => { w.noise!.listen(w, c); return w.noise!.heard[0] > NOTICED ? 1 : 0; })));
  }
  const deaths = dead.fome! + dead.velhice! + dead.predacao!;
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), caca: dead.predacao! / deaths, mortes: deaths, ...dead, parados: still / all, passo: pace / all, chegaram: keeper.added, partida: split, caminho: path, ...(rung && { degrau: rung.told() }), ms: (performance.now() - t0) / (years * YEAR) }));
}
/** Para que lado este cérebro vira por o barulho vir da direita e não da esquerda, com tudo o resto que está a sentir. Positivo é virar para ele. Não gasta a sorte da ilha. */
function lean(w: World, c: Creature): number {
  const at = NI + w['extra'].findIndex((e) => e.name === 'barulho: quanto'), inp = new Float64Array(w['inp'].length), a = new Float32Array(NO), b = new Float32Array(NO), rng = w.rng; w.rng = new Rng([...rng.s]); w['index'](); w.sense(c, inp); w.rng = rng;
  inp[at] = PROBE; inp[at + 2] = 0; inp[at + 1] = PROBE; think(c.mind, inp, a); inp[at + 1] = -PROBE; think(c.mind, inp, b); return (a[1]! - b[1]!) / 2;
}

/** Quantas vezes o ouvido teria servido, numa ilha onde todos são surdos. */
class Rung {
  private ear = new Noise(); private w: World; private seen = new Map<number, number>(); private near = new Map<number, number>(); private was = new Map<number, number>(); private last = new Map<number, number>();
  private n = { fome: 0, semVer: 0, ouvia: 0, certo: 0, dentadas: 0, atacadas: 0, naoVia: 0, teriaOuvido: 0 };
  constructor(w: World) { this.w = w; }
  private sees(c: Creature, o: Creature): boolean {
    const w = this.w, dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy); if (d > w.sees(c) || o.hid) return false; if (d > through(w.senses(c), w.brush!.wood[tileAt(o.x, o.y)]!)) return false; return d <= 20 || dx * Math.cos(c.a) + dy * Math.sin(c.a) >= c.cosFov * d;
  }
  watch(): void {
    const { w, ear, n } = this, EACH = 10, MEMORY = 60, list = w.creatures;
    // A primeira dentada de cada ataque: quem perdeu saúde e não a perdia há dois segundos. Só contam como ataques as de quem gosta de carne: há muitas de quem só anda de boca aberta.
    for (const c of list) { const had = this.was.get(c.id) ?? 1; if (c.health < had - 0.003 && c.attacker && w.byId.has(c.attacker)) { const key = c.id * 1e6 + c.attacker % 1e6; if (w.tick - (this.last.get(c.id) ?? -1e9) > MEMORY) n.dentadas++; if (w.tick - (this.last.get(c.id) ?? -1e9) > MEMORY && w.byId.get(c.attacker)!.genome[G.diet]! > 0.3) { n.atacadas++; if (w.tick - (this.seen.get(key) ?? -1e9) > MEMORY) { n.naoVia++; if (w.tick - (this.near.get(key) ?? -1e9) <= MEMORY) n.teriaOuvido++; } } this.last.set(c.id, w.tick); } this.was.set(c.id, c.health); }
    if (w.tick % EACH) return; if (w.tick % DAY === 0) { this.seen.clear(); this.near.clear(); this.was.clear(); }
    ear.gather(w); const biters = list.filter((c) => c.genome[G.diet]! > 0.3);
    for (const o of biters) { const l = ear.of(w, o); for (const c of list) { if (c === o) continue; const d = Math.hypot(o.x - c.x, o.y - c.y); if (d > 220) continue; const key = c.id * 1e6 + o.id % 1e6; if (this.sees(c, o)) this.seen.set(key, w.tick); if (fills(l * carries(d), ear.of(w, c)) > NOTICED) this.near.set(key, w.tick); } }
    for (const c of list) {
      if (!hunter(c) || c.energy > c.emax / 2) continue; n.fome++; if (list.some((o) => o !== c && this.sees(c, o))) continue; n.semVer++;
      let best: Creature | null = null, most = 0; for (const o of list) { if (o === c || o.species === c.species || hunter(o)) continue; const e = ear.of(w, o) * carries(Math.hypot(o.x - c.x, o.y - c.y)); if (e > most) { most = e; best = o; } }
      if (!best || fills(most, ear.of(w, c)) <= NOTICED) continue; n.ouvia++;
      // Se o lado que se ouve, com todos misturados, é o da presa que mais se ouve: a menos de 60 graus.
      ear.listen(w, c); const [, side, ahead] = ear.heard, dx = best.x - c.x, dy = best.y - c.y, cos = Math.cos(c.a), sin = Math.sin(c.a); if ((side * (dy * cos - dx * sin) + ahead * (dx * cos + dy * sin)) > 0.5 * Math.hypot(side, ahead) * Math.hypot(dx, dy)) n.certo++;
    }
  }
  told() { return this.n; }
}

function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; partida: string; caminho: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, '\n  bichos por ano', r.caminho.map((p) => p[0]).join(' '), '\n  caçadores por ano', r.caminho.map((p) => p[1]).join(' '), '\n  viragem dos caçadores para o barulho, por ano', r.caminho.map((p) => p[2]).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => ARMS.slice(0, 2).map((a) => rows.find((r) => r.seed === s && r.arm === a))).filter((p): p is [Row, Row] => !!p[0] && !!p[1] && p.every((r) => r!.cacadores! >= ENOUGH));
  for (const k of ['ladoCacadores', 'ladoPresas', 'ligaCacadores', 'ligaPresas', 'liga', 'ouvem', 'parados', 'passo', 'caca', 'predacao', 'fome', 'mortes', 'bichos', 'cacadores', 'especies', 'chegaram', 'ms']) {
    const a = pairs.map((p) => p[0][k]!), b = pairs.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'ladoCacadores') console.log(`  → ${d.length} pares: ${d.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
if (Number.isInteger(+what)) run(+what, +years); else table(what);
