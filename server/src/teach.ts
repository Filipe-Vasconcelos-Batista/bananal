/**
 * Ensinar o caminho aos filhos serve para alguma coisa? Uso: teach [semente] [anos] [provas] [anos de cada prova]
 *
 * Os bichos sentem para que lado fica o sítio da sua última refeição (`meals.ts`), e na ilha onde evoluem cada cria nasce a saber o
 * da mãe. Depois largam-se duas equipas com os mesmos cérebros, tirados dos mesmos bichos: numa as mães ensinam, na outra não. Se uma
 * deixar mais descendentes é pelo ensino, porque nada mais as separa. No controlo a mãe ensina um sítio errado, à mesma distância da
 * cria e noutra direção; e noutro ainda nenhuma das duas ensina.
 */
import { duel } from './duel.ts';
import { YEAR } from './engine/config.ts';
import type { Genome } from './engine/genome.ts';
import { World, type Creature } from './engine/world.ts';
import { angle, remember, type Meal } from './meals.ts';

const [seed, years, tries, span] = [Number(process.argv[2] ?? 741), Number(process.argv[3] ?? 10), Number(process.argv[4] ?? 8), Number(process.argv[5] ?? 0.5)];
type Lesson = 'certo' | 'errado' | 'nada';
const lessonOf = (how: Lesson) => (c: Creature, m: Meal) => {
  if (how === 'nada') return null; if (how === 'certo') return { x: m.x, y: m.y };
  const d = Math.hypot(m.x - c.x, m.y - c.y), a = angle(c.id); return { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d };
};
const w = new World(seed), known = remember(w, false, lessonOf('certo'));
for (let t = 0; t < years * YEAR; t++) { w.step(); w.events.length = 0; }
const brains: Genome[] = w.creatures.map((c) => c.genome.slice()), result: Record<string, number | null> = {};
const taught: Record<string, number> = {}; let given = 0;
for (const how of ['certo', 'errado', 'nada'] as const) {
  const shares: number[] = []; given = 0;
  for (let r = 0; brains.length && r < tries; r++) {
    let kept: { taught: number } | null = null;
    const [a, b] = duel(brains, brains, seed, 5000 + r, span, undefined, (d) => {
      // As equipas largam-se à vez, e por isso a primeira geração sabe-se pelo número; as outras seguem a mãe.
      const first = d.nextId, team = new Map<number, number>(), lesson = lessonOf(how), side = (id: number, parent: number): number => { let s = team.get(id); if (s === undefined) { s = id < first + 120 ? (id - first) % 2 : team.get(parent) ?? 0; team.set(id, s); } return s; };
      const inner = remember(d, false, (c, m) => side(c.id, c.parent) === 1 ? lesson(c, m) : null), sense = d['sense'].bind(d);
      d['sense'] = (c, inp) => { side(c.id, c.parent); sense(c, inp); }; kept = inner;
    });
    given += kept!['taught']; if (a + b) shares.push(b / (a + b));
  }
  result[how] = shares.length ? shares.reduce((x, y) => x + y, 0) / shares.length : null; taught[how] = given;
}
console.log(JSON.stringify({ semente: seed, bichos: w.creatures.length, ensinadas_na_ilha: known.taught, quem_ensina: result, licoes: taught, provas: tries }));
