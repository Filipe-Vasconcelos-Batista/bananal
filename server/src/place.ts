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
import { World } from './engine/world.ts';
import { groves } from './groves.ts';
import { AHEAD, FULL, remember, SIDE } from './meals.ts';

const [seed, years, mode, land, tries, span] = [Number(process.argv[2] ?? 701), Number(process.argv[3] ?? 12), process.argv[4] ?? 'certo', process.argv[5] ?? 'normal', Number(process.argv[6] ?? 6), Number(process.argv[7] ?? 0.5)];
/** Põe a regra numa ilha. */
const rules = (w: World) => { if (land === 'pomares') groves(w); return remember(w, mode === 'falso'); };

const w = new World(seed), kept = rules(w), meals = kept.at, pops: number[] = [], last = (years - 2) * YEAR; let along = 0, all = 0, far = 0, seen = 0;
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
const esquecidos = kept.forgot, mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, whole: Genome[] = w.creatures.map((c) => c.genome.slice());
const cut = whole.map((g) => { const o = g.slice(); for (let h = 0; h < NH; h++) o[NG + h * NI + SIDE] = o[NG + h * NI + AHEAD] = 0; return o; }), shares: number[] = [];
for (let r = 0; whole.length && r < tries; r++) { const [a, b] = duel(whole, cut, seed, 5000 + r, span, undefined, (d) => { rules(d); }); if (a + b) shares.push(b / (a + b)); }
console.log(JSON.stringify({ semente: seed, modo: mode, ilha: land, bichos: mean(pops), fim: w.creatures.length, nadadores: w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length, volta: along / all, longe: far / seen, esqueceram: esquecidos, sem_sentidos: shares.length ? mean(shares) : null, provas: shares.length }));
