/**
 * Caçam juntos mais do que calhava?
 *
 * together evolui [semente] [anos] [braço]
 *   braço: «certo» (a regra toda), «torto» (quem vê um companheiro a morder sente à mesma se está perto, mas o lado é ao acaso; a regra da carne fica)
 *   ou «sem» (a ilha de sempre, em que cada um está por si). Uma linha de JSON por ilha.
 * together junta [pasta]
 *   Lê uma pasta com um ficheiro por ilha e por braço e responde. A unidade é a ilha, e nada se arredonda antes do fim.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { lately, noteBite, type Bites } from './engine/company.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** De um ano: mortes por dentada de um só e de vários, a soma do tamanho da presa ao pé de quem a mordeu em cada caso, e médias dia a dia. */
interface Year { so: number; juntos: number; presaSo: number; presaJuntos: number; bichos: number; cacadores: number; modos: number; especies: number }
interface Isle { seed: number; arm: string; ms: number; noticias: number[]; anos: Year[] }
const ARMS = ['certo', 'torto', 'sem'] as const;

function evolve(seed: number, years: number, arm: string): void {
  if (!ARMS.includes(arm as never)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed), anos: Year[] = [], noticias: number[] = [], blank = (): Year => ({ so: 0, juntos: 0, presaSo: 0, presaJuntos: 0, bichos: 0, cacadores: 0, modos: 0, especies: 0 }); let y = blank();
  const count = (c: Creature, who: number[]) => {
    const all = who.map((id) => w.byId.get(id)).filter((o) => !!o); if (!all.length) return;
    const ratio = c.r / (all.reduce((s, o) => s + o.r, 0) / all.length); if (who.length > 1) { y.juntos++; y.presaJuntos += ratio; } else { y.so++; y.presaSo += ratio; }
  };
  if (arm === 'sem') spy(w, count); else { w.band(); w.felled = count; }
  if (arm === 'torto') w.misled = astray(seed);
  const t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'caçada') noticias.push(t / YEAR); w.events.length = 0;
    if (t % DAY) continue;
    const k = DAY / YEAR; y.bichos += w.creatures.length * k; y.cacadores += w.creatures.filter((c) => wayOf(c.genome) === 0).length * k; y.modos += waysOfLife(w.creatures) * k; y.especies += [...w.species.values()].filter((s) => s.recognised).length * k;
    if (t % YEAR === 0) { anos.push(y); y = blank(); }
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / years / YEAR, noticias, anos } satisfies Isle));
}
/**
 * O companheiro parece estar noutro sítio, tirado à sorte dentro do que se vê. Fica lá enquanto for o mesmo companheiro e esse sítio estiver à vista, para
 * que o sentido se mexa com o bicho tal como o verdadeiro. Tem um dado seu.
 */
function astray(seed: number): (c: Creature, mate: Creature) => number {
  const rng = new Rng(seed ^ 0x2f9be6cc), last = new Map<number, { mate: number; at: number }>();
  return (c, mate) => {
    let s = last.get(c.id); if (!s || s.mate !== mate.id || Math.cos(s.at - c.a) < c.cosFov) last.set(c.id, s = { mate: mate.id, at: c.a + rng.range(-1, 1) * Math.acos(c.cosFov) });
    if (last.size > 5000) last.clear();
    return Math.sin(s.at - c.a);
  };
}
/** Na ilha de sempre ninguém toma nota de quem morde: vê-se de fora, sem mexer em nada. `attacker` escreve-se a cada dentada. */
function spy(w: World, count: (c: Creature, who: number[]) => void): void {
  const live = w['live'].bind(w), die = w['die'].bind(w), bites = new Map<number, Bites>(), watched = new WeakSet<Creature>();
  w['live'] = (c) => {
    if (!watched.has(c)) { watched.add(c); let by = c.attacker; Object.defineProperty(c, 'attacker', { enumerable: true, get: () => by, set: (id: number) => { by = id; let b = bites.get(c.id); if (!b) bites.set(c.id, b = []); noteBite(b, id, w.tick); } }); }
    live(c);
  };
  w['die'] = (c, cause) => { if (cause === 'predação') count(c, lately(bites.get(c.id) ?? [], w.tick)); bites.delete(c.id); die(c, cause); };
}

/** Primeiro ano que conta, mortes por dentada que uma ilha precisa de ter nesses anos, e o limite de 95% por número de pares. */
const FROM = 16, LEAST = 100, LIMIT = [NaN, NaN, 12.71, 4.3, 3.18, 2.78];
const f = (v: number, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−'), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;
function report(dir: string, from: number): void {
  const all = readdirSync(dir).filter((x) => x.endsWith('.json')).map((x) => JSON.parse(readFileSync(`${dir}/${x}`, 'utf8')) as Isle), of = (s: number, a: string) => all.find((e) => e.seed === s && e.arm === a), seeds = [...new Set(all.map((e) => e.seed))].sort().filter((s) => of(s, 'certo') && of(s, 'torto'));
  const late = (e: Isle) => e.anos.slice(from - 1), kills = (e: Isle) => sum(late(e).map((a) => a.so + a.juntos)), full = seeds.filter((s) => ['certo', 'torto'].every((a) => kills(of(s, a)!) >= LEAST));
  const say = (name: string, v: (e: Isle) => number, d = 2, verdict = false) => {
    const used = verdict ? full : seeds, [on, off] = ['certo', 'torto'].map((a) => used.map((s) => v(of(s, a)!))) as [number[], number[]], x = on.map((a, i) => a - off[i]!), m = mean(x), se = Math.sqrt(sum(x.map((g) => (g - m) ** 2)) / (x.length - 1) / x.length), z = m / se;
    console.log(`${name}: ${f(mean(on), d)} e ${f(mean(off), d)}, diferença ${f(m, d)} (ep ${f(se, d)}), ${f(z)} ep${verdict ? `, ${used.length} pares → ${used.length < 3 || !(Math.abs(z) > LIMIT[used.length]!) ? 'não sei' : z > 0 ? 'SIM' : 'AO CONTRÁRIO'}` : ''}   [${on.map((a) => f(a, d)).join(' ')}] [${off.map((a) => f(a, d)).join(' ')}]`);
  };
  const avg = (k: 'bichos' | 'cacadores' | 'modos' | 'especies') => (e: Isle) => mean(late(e).map((a) => a[k])), part = (e: Isle) => sum(late(e).map((a) => a.juntos)) / kills(e) * 100;
  console.log(`Sementes ${seeds.join(' ')}; anos ${from} a ${all[0]!.anos.length}; certo e torto. Fora por falta de caça: ${seeds.filter((s) => !full.includes(s)).join(' ') || 'nenhuma'}\n`);
  say('% DAS MORTES POR DENTADA COM DOIS OU MAIS', part, 2, true);
  console.log('\nSó descrição');
  say('mortes por dentada, por ano', (e) => kills(e) / late(e).length, 0); say('presa / quem mordeu, em companhia', (e) => sum(late(e).map((a) => a.presaJuntos)) / sum(late(e).map((a) => a.juntos))); say('presa / quem mordeu, sozinho', (e) => sum(late(e).map((a) => a.presaSo)) / sum(late(e).map((a) => a.so)));
  say('caçadores', avg('cacadores'), 0); say('habitantes', avg('bichos'), 0); say('modos de vida', avg('modos')); say('espécies com nome', avg('especies')); say('ms por instante', (e) => e.ms, 3);
  for (const e of all.sort((a, b) => a.seed - b.seed || a.arm.localeCompare(b.arm))) console.log(`${e.seed} ${e.arm}: ${f(part(e), 1)}% de ${kills(e)}; bichos ${f(avg('bichos')(e), 0)}, caçadores ${f(avg('cacadores')(e), 0)}, modos ${f(avg('modos')(e))}, ms ${f(e.ms, 3)}, notícia ${e.noticias.map((t) => f(t, 1)).join(' ') || '–'}; por ano ${e.anos.map((a) => `${a.juntos}/${a.so + a.juntos}`).join(' ')}`);
}

const [what, a, b, c] = process.argv.slice(2);
if (what === 'evolui') evolve(Number(a ?? 1111), Number(b ?? 25), c ?? 'certo');
else if (what === 'junta') report(a ?? '.', Number(b ?? FROM));
else throw new Error('together evolui | together junta');
