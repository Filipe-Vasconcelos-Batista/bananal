/**
 * Aprender com quem nos gerou ajuda a chegar a adulto, mais do que aprender com outro adulto? Uma linha de JSON por ilha. Uso: heirs [semente] [anos] [braço]
 *   braço: «outro» é a experiência. Cada cria, à sorte, aprende com quem a gerou ou com outro adulto da mesma espécie, e o resto é igual para as duas.
 *     Só para descrever: «genes» (a outra metade aprende com o cérebro com que o pai ou a mãe nasceu, sem o que viveu), «nada» (a outra metade não aprende) e «nomes» (as duas aprendem com quem as gerou).
 * Com uma pasta em vez da semente, junta as ilhas que lá estiverem e responde à pergunta.
 *
 * A ilha vive cinco anos sem a regra. Depois todos ficam com as ligações abertas a 0,5, as crias nascem pequenas, e em cada nascimento atira-se uma moeda.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fate } from './engine/atonce.ts';
import { DAY, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { handed, passed } from './engine/parents.ts';
import { changed, OPENS } from './engine/tuning.ts';
import { World, type Creature } from './engine/world.ts';

const [what = '2161', years = '30', arm = 'outro'] = process.argv.slice(2), BASE = 5, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['outro', 'genes', 'nada', 'nomes'].includes(arm)) throw new Error(`não conheço: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level();
  for (let t = 0; t < BASE * YEAR; t++) { w.step(); w.events.length = 0; }
  /** 0: aprende com quem a gerou; 1: com o outro. A moeda sai do bicho: não gasta a sorte da ilha. */
  const side = (id: number): 0 | 1 => fate(seed, id, 0, 0x51de) < 0.5 ? 0 : 1, wear = (g: Genome): Genome => { const v = g.slice(); for (const k of OPENS) v[k] = 0.5; v[G.shut] = 0.5; return v; };
  const start = w.creatures.length, first = w.nextId, others = new Map<number, number>(), given = [0, 0], far = [0, 0]; let alone = 0;
  /** O adulto da mesma espécie que está mais perto de estar à distância a que está quem a gerou. Fica o mesmo enquanto viver e andar por ali. */
  const other = (c: Creature, p: Creature): Creature | null => {
    const d = Math.hypot(p.x - c.x, p.y - c.y), off = (o: Creature) => Math.abs(Math.hypot(o.x - c.x, o.y - c.y) - d), was = w.byId.get(others.get(c.id) ?? 0); if (was && was.health > 0 && was.species === c.species && off(was) < 120) return was;
    let best: Creature | null = null, least = Infinity; for (const o of w.creatures) if (o !== p && o !== c && o.species === c.species && o.health > 0 && !w.suckles(o)) { const v = off(o); if (v < least) { least = v; best = o; } }
    if (best) others.set(c.id, best.id); return best;
  };
  w.attune(); w.belittle(); w.apprentice((c, p) => {
    // Sem outro adulto da espécie não aprende nenhuma das duas metades: a dose é a mesma.
    const s = side(c.id), o = other(c, p); if (!o) { alone++; return null; } given[s]++; far[s] += Math.abs(Math.hypot(o.x - c.x, o.y - c.y) - Math.hypot(p.x - c.x, p.y - c.y));
    return !s || arm === 'nomes' ? p : arm === 'outro' ? o : arm === 'genes' ? { mind: p.genome, genome: p.genome, tuned: null } : null;
  });
  const spawn = w.spawn.bind(w); w.spawn = (g, ...rest) => spawn(wear(g), ...rest); for (const c of w.creatures) { c.genome = wear(c.genome); w['derive'](c); }
  const lot = () => ({ nasceram: 0, adultos: 0, veio: [] as number[], vivido: [] as number[], mudou: [] as number[], vida: [] as number[], tres: 0 }), sides = [lot(), lot()], young = new Set<number>(), grown = new Map<number, number>(), pop: number[] = []; let known = first, news: number | null = null;
  for (let t = 1; t <= (years - BASE) * YEAR; t++) {
    w.step(); if (w.events.some((e) => e.type === 'hábito')) news = neat(t / YEAR); w.events.length = 0;
    if (w.nextId > known) { for (let i = w.creatures.length - 1; i >= 0 && w.creatures[i]!.id >= known; i--) if (w.creatures[i]!.parent) young.add(w.creatures[i]!.id); known = w.nextId; }
    if (t % 10 === 0) {
      for (const id of young) {
        const c = w.byId.get(id), l = sides[side(id)]!; if (c && w.suckles(c)) continue; young.delete(id); others.delete(id); l.nasceram++; if (!c) continue;
        l.adultos++; const h = handed(c.tuned, c.genome); l.veio.push(h.all); l.vivido.push(h.lived); l.mudou.push(changed(c.tuned, c.genome)); if (passed(c.tuned, c.genome)) l.tres++; grown.set(id, w.tick);
      }
      for (const [id, at] of grown) if (!w.byId.has(id)) { sides[side(id)]!.vida.push((w.tick - at) / DAY); grown.delete(id); }
    }
    if (t % DAY === 0) pop.push(w.creatures.length);
  }
  const rate = sides.map((l) => l.adultos / l.nasceram);
  console.log(JSON.stringify({ seed, anos: years, arm, /** quantas das crias chegaram a adultas: com quem as gerou, com o outro */ chegam: rate, diferenca: rate[0]! - rate[1]!, nasceram: sides.map((l) => l.nasceram), /** o que veio de outro quando acabaram de crescer, em parte da força das ligações, e só o que alguém aprendeu a viver */ veio: sides.map((l) => neat(mean(l.veio))), vivido: sides.map((l) => neat(mean(l.vivido))), mudou: sides.map((l) => neat(mean(l.mudou))), /** dias que ainda viveram depois de adultas */ vida: sides.map((l) => neat(mean(l.vida))), /** parte dos novos adultos com um hábito que passou por três, e em que ano da regra isso foi notícia */ tres: sides.map((l) => neat(l.tres / l.adultos)), noticia: news, licoes: given, desvio: far.map((v, i) => neat(v / given[i]!)), sem_outro: neat(alone / (alone + given[0]! + given[1]!)), partida: start, bichos: neat(mean(pop)), ms: neat((performance.now() - t0) / (years * YEAR)) }));
}
function table(dir: string): void {
  interface Row { seed: number; anos: number; arm: string; chegam: [number, number]; diferenca: number; nasceram: number[]; veio: number[]; vivido: number[]; vida: number[]; bichos: number }
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row).sort((a, b) => a.seed - b.seed);
  if (rows.some((r) => r.arm !== 'outro') || new Set(rows.map((r) => r.seed)).size !== rows.length || new Set(rows.map((r) => r.anos)).size > 1) throw new Error('esta pasta mistura braços, anos ou sementes repetidas');
  for (const r of rows) console.log(`${r.seed}: com quem as gerou ${r.chegam[0].toFixed(4)}, com outro ${r.chegam[1].toFixed(4)}, diferença ${r.diferenca.toFixed(4)} | nasceram ${r.nasceram.join(' e ')} | veio de outro ${r.veio.join(' e ')}, do que se viveu ${r.vivido.join(' e ')} | dias de adulto ${r.vida.join(' e ')} | bichos ${r.bichos}`);
  const d = rows.map((r) => r.diferenca), m = mean(d), se = Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
  console.log(`diferença ${m.toFixed(4)} (erro-padrão ${se.toFixed(4)}, ${z.toFixed(2)}) → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
}
