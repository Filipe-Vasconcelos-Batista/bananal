import { GREENS, PROTEIN, SUGAR, type Fare } from './quality.ts';

/**
 * A barriga. Sem esta regra come-se num instante e sem limite. Com ela, o que se come vai para a barriga e só depois se faz energia, aos poucos. A
 * carne enche pouco e alimenta muito; a fruta enche mais e passa depressa; as folhas, a erva, as raízes e as algas enchem muito, passam devagar, e
 * uma parte delas sai como entrou. É por isso que uma vaca passa o dia a comer e um leão come uma vez e dorme.
 *
 * Quem está cheio não come mais, e a comida fica onde está para os outros: de uma peça grande come-se só o que cabe. Com as reservas de energia
 * cheias, a digestão espera. O que está por digerir quando o bicho morre perde-se, e não conta para o corpo que ele deixa.
 */
export interface Digestion { /** parte da energia que se aproveita, sem o gene */ keeps: number; /** lugar que ocupa cada unidade de energia da comida */ bulk: number; /** instantes que demora uma barriga cheia só disto */ time: number }
export const TABLE: Readonly<Record<Fare, Digestion>> = {
  [SUGAR]: { keeps: 1, bulk: 1, time: 200 },
  [GREENS]: { keeps: 0.8, bulk: 1.5, time: 400 },
  [PROTEIN]: { keeps: 1, bulk: 0.35, time: 600 },
};
/** Nas experiências, o controlo: toda a comida tem os mesmos três números, que são a média do que se comeu nos anos 13 a 16 de três ilhas com a regra. */
export const COMMON: Digestion = { keeps: 0.97, bulk: 1.02, time: 260 };
export const digestion = (fare: Fare, even: boolean): Digestion => even ? COMMON : TABLE[fare];

/** O que cabe na barriga, por unidade das reservas de energia de um corpo sem o gene, e quantas vezes mais cabe com o gene no máximo. */
const HOLDS = 0.5, MORE = 1;
/** O que o gene no máximo soma ao gasto do corpo parado, e a parte da velocidade que tira. */
export const GUT_KEEP = 0.2, GUT_SLOW = 0.2;
export const holdsOf = (emax: number, gene: number): number => HOLDS * emax * (1 + MORE * gene);
/** Parte da energia que se aproveita: com o gene no máximo, toda. */
export const keeps = (d: Digestion, gene: number): number => d.keeps + (1 - d.keeps) * gene;
/** Uma peça a que sobra menos energia do que isto acabou. */
export const SCRAPS = 1;

/** O que tem na barriga, pela ordem de `Fare`: o lugar que ocupa e a energia que há de dar. */
export interface Belly { room: [number, number, number]; food: [number, number, number] }
export const emptyBelly = (): Belly => ({ room: [0, 0, 0], food: [0, 0, 0] });
export const copyBelly = (b: Belly): Belly => ({ room: [...b.room], food: [...b.food] });
export const filled = (b: Belly): number => b.room[0] + b.room[1] + b.room[2];
/** Um instante a digerir, com `space` por encher nas reservas de energia. Escreve em `out` a energia que veio de cada comida, e diz o total. `tempo` é o ritmo do corpo (ver pace.ts). */
export function digestInto(b: Belly, holds: number, space: number, even: boolean, out: [number, number, number], tempo = 1): number {
  out[0] = out[1] = out[2] = 0; const full = filled(b); if (full <= 0 || space <= 0) return 0;
  // Cada comida passa em proporção do lugar que ocupa. Quando já sobra pouco, acaba-se de vez.
  let all = 0; const part = (k: Fare) => Math.min(1, holds / full / digestion(k, even).time * tempo);
  for (const k of [SUGAR, GREENS, PROTEIN] as const) all += out[k] = b.food[k] * part(k);
  const slow = all > space ? space / all : 1;
  for (const k of [SUGAR, GREENS, PROTEIN] as const) { const p = part(k) * slow; out[k] *= slow; if (p >= 1) b.room[k] = b.food[k] = 0; else { b.room[k] *= 1 - p; b.food[k] *= 1 - p; } }
  return all * slow;
}
