/**
 * Lembrar um lugar serve para alguma coisa? Uso: place [semente] [anos] [certo | falso] [normal | pomares] [provas] [anos de cada prova]
 *
 * Os bichos passam a sentir para que lado fica o sítio da sua última refeição: de lado e de frente, mais forte quanto mais longe
 * estão, até 80. Os dois sentidos entram no lugar do brilho dos outros e do acaso, para o cérebro ficar do mesmo tamanho. Quem ainda
 * não comeu não sente nada, e as crias não herdam o sítio. Quem volta e passa lá um bocado sem comer esquece-o: a árvore pode ter
 * morrido, ou outro comeu a fruta. No controlo (`falso`) a direção vem rodada, sempre pelo mesmo ângulo,
 * sorteado para cada bicho: há sinal, e não quer dizer nada.
 */
import { duel } from './duel.ts';
import { YEAR } from './engine/config.ts';
import { G, NG, NH, NI, type Genome } from './engine/genome.ts';
import { World, type Creature } from './engine/world.ts';
import { groves } from './groves.ts';

const [seed, years, mode, land, tries, span] = [Number(process.argv[2] ?? 701), Number(process.argv[3] ?? 12), process.argv[4] ?? 'certo', process.argv[5] ?? 'normal', Number(process.argv[6] ?? 6), Number(process.argv[7] ?? 0.5)];
const SIDE = 16, AHEAD = 21, FULL = 80, HERE = 40, PATIENCE = 60;
/** `away`: já se afastou de lá. `waits`: há quantos instantes voltou sem encontrar nada. */
interface Meal { x: number; y: number; away: boolean; waits: number }
/** Quantas vezes alguém esqueceu um sítio que já não dava nada. */
const forgot = { n: 0 };
const angle = (id: number): number => { let n = Math.imul(id ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) / 4294967296 * Math.PI * 2; };

/** Põe a regra numa ilha e devolve onde cada um comeu pela última vez. */
function rules(w: World): WeakMap<Creature, Meal> {
  if (land === 'pomares') groves(w);
  const meals = new WeakMap<Creature, Meal>(), sense = w['sense'].bind(w), live = w['live'].bind(w);
  w['live'] = (c) => { const n = c.eaten; live(c); 
    if (c.eaten > n) { meals.set(c, { x: c.x, y: c.y, away: false, waits: 0 }); return; }
    const m = meals.get(c); if (!m) return;
    const near = (m.x - c.x) ** 2 + (m.y - c.y) ** 2 < HERE * HERE;
    if (!near) m.away = true; else if (m.away && ++m.waits > PATIENCE) { meals.delete(c); forgot.n++; }
  };
  w['sense'] = (c, inp) => {
    sense(c, inp); const m = meals.get(c); inp[SIDE] = inp[AHEAD] = 0; if (!m) return;
    const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); if (d < 1) return;
    const a = Math.atan2(dy, dx) - c.a + (mode === 'falso' ? angle(c.id) : 0), s = Math.min(1, d / FULL); inp[SIDE] = Math.sin(a) * s; inp[AHEAD] = Math.cos(a) * s;
  };
  return meals;
}

const w = new World(seed), meals = rules(w), pops: number[] = [], last = (years - 2) * YEAR; let along = 0, all = 0, far = 0, seen = 0;
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (t > 3 * YEAR && t % 600 === 0) pops.push(w.creatures.length);
  if (t <= last || t % 60) continue;
  // Quanto do que andam é de volta ao sítio onde comeram, o verdadeiro nos dois braços. Só conta quem se afastou dele.
  for (const c of w.creatures) {
    const m = meals.get(c); if (!m) continue; const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); seen++; far += d;
    if (d < FULL) continue; along += c.v * (Math.cos(c.a) * dx + Math.sin(c.a) * dy) / d; all += c.v;
  }
}
const esquecidos = forgot.n, mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, whole: Genome[] = w.creatures.map((c) => c.genome.slice());
const cut = whole.map((g) => { const o = g.slice(); for (let h = 0; h < NH; h++) o[NG + h * NI + SIDE] = o[NG + h * NI + AHEAD] = 0; return o; }), shares: number[] = [];
for (let r = 0; whole.length && r < tries; r++) { const [a, b] = duel(whole, cut, seed, 5000 + r, span, undefined, (d) => { rules(d); }); if (a + b) shares.push(b / (a + b)); }
console.log(JSON.stringify({ semente: seed, modo: mode, ilha: land, bichos: mean(pops), fim: w.creatures.length, nadadores: w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length, volta: along / all, longe: far / seen, esqueceram: esquecidos, sem_sentidos: shares.length ? mean(shares) : null, provas: shares.length }));
