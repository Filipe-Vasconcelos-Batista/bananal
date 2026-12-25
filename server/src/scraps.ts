/**
 * De que vive cada um? Uso: scraps [semente, ou base de dados de uma ilha guardada] [anos antes] [anos a medir]
 *
 * Segue cada pedaço de carne desde quem morreu até quem o comeu. A energia de cada bicho vem de fruta, de algas, da carne de quem
 * ele próprio matou, da carne de quem outro matou, ou da de quem morreu de fome ou de velho.
 */
import { ALGA, MEAT, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { wayOf, World, WAYS, type Creature } from './engine/world.ts';
import { Store } from './store.ts';

const [from, before, years] = [process.argv[2] ?? '581', Number(process.argv[3] ?? 15), Number(process.argv[4] ?? 1)];
const w = from.endsWith('.db') ? World.load(new Store(from).restore()!) : new World(+from);
if (!from.endsWith('.db')) for (let t = 0; t < before * YEAR; t++) { w.step(); w.events.length = 0; }

const KINDS = ['fruta', 'algas', 'caça sua', 'caça de outros', 'mortos sozinhos'] as const;
interface Diet { way: 0 | 1 | 2; diet: number; got: number[] }
const eaten = new Map<number, Diet>(), meat = new Map<string, number>(), key = (x: number, y: number) => `${x},${y}`;
let eater: Creature | null = null, killer = -1;
const live = w['live'].bind(w), die = w['die'].bind(w), value = w['foodEnergy'].bind(w), add = w.addFood.bind(w);
w['live'] = (c) => { eater = c; live(c); eater = null; };
w['die'] = (c, cause) => { killer = cause === 'predação' ? c.attacker : 0; die(c, cause); killer = -1; };
w.addFood = (kind, x, y, ...rest) => { const n = w.nf; add(kind, x, y, ...rest); if (kind === MEAT && w.nf > n && killer >= 0) meat.set(key(w.fx[n]!, w.fy[n]!), killer); };
w['foodEnergy'] = (i) => {
  const v = value(i), c = eater; if (!c) return v;
  const kind = w.fk[i]!, diet = c.genome[G.diet]!, aqua = c.genome[G.aqua]!;
  // A mesma conta que o motor faz a quem come.
  const got = Math.min(c.emax - c.energy, v * (kind === MEAT ? 0.05 + 0.95 * diet ** 0.7 : (1 - 0.95 * diet * diet) * (kind === ALGA ? 0.3 + 0.7 * aqua : 1)));
  const k = kind === MEAT ? meat.get(key(w.fx[i]!, w.fy[i]!)) : undefined;
  let d = eaten.get(c.id); if (!d) eaten.set(c.id, d = { way: wayOf(c.genome), diet, got: [0, 0, 0, 0, 0] });
  if (kind !== MEAT || k !== undefined) d.got[kind === ALGA ? 1 : kind !== MEAT ? 0 : k === c.id ? 2 : k ? 3 : 4]! += got;
  return v;
};
for (let t = 0; t < years * YEAR; t++) { w.step(); w.events.length = 0; }

const total = (d: Diet) => d.got.reduce((a, b) => a + b, 0), r: Record<string, unknown> = { ilha: from.split('/').pop() };
WAYS.forEach((name, k) => {
  // Só quem já comeu o que se veja: quem morre à nascença não tem dieta.
  const all = [...eaten.values()].filter((d) => d.way === k && total(d) > 40), sum = all.reduce((s, d) => s + total(d), 0);
  r[name] = all.length < 20 ? all.length : { n: all.length, ...Object.fromEntries(KINDS.map((x, i) => [x, Math.round(all.reduce((s, d) => s + d.got[i]!, 0) / sum * 100)])), 'vivem de restos': Math.round(all.filter((d) => d.got[3]! + d.got[4]! > total(d) / 2).length / all.length * 100) };
});
console.log(JSON.stringify(r));
