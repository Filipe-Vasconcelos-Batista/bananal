import type { Genome } from './genome.ts';
import { G } from './genome.ts';

/**
 * O ritmo. Há corpos que vivem depressa e corpos que vivem devagar: um rato e uma tartaruga do mesmo peso não gastam o mesmo nem duram o mesmo. O gene
 * `ritmo` começa a zero em todos, que é viver como sempre se viveu. Com ele, o corpo faz tudo mais devagar, e na mesma medida.
 *
 * Gasta menos parado. Anda e vira-se mais devagar, e cada passo custa o que custava. Come, digere, bebe, limpa, escava e morde mais devagar. Cansa-se e
 * descansa mais devagar. Sara mais devagar. Aquece-se menos por dentro. Demora mais até poder ter crias, e mais entre uma e outra, dá-lhes de comer mais
 * devagar, e envelhece mais tarde. Onde se nasce pequeno, cresce mais tarde porque come mais devagar.
 *
 * Contado pelo relógio dele, nada mudou: na vida inteira gasta o mesmo e cabem-lhe as mesmas crias. O que muda é o que tem relógio próprio. O inverno
 * passa-lhe mais depressa, e a fome também. Mas a fruta apodrece à mesma hora, os outros chegam-lhe primeiro, e quem o caça anda ao passo de sempre.
 *
 * O que não é o corpo a marcar custa-lhe o mesmo por instante que custava: pensar, aprender, brilhar, gritar, a água para quem nada mal, a doença, as
 * carraças, os hóspedes, o veneno e o sono. Também não vê, não pensa nem aprende mais devagar.
 */
/** A parte do ritmo que se perde com o gene no máximo: fica-se a metade. */
export const SLOWEST = 0.5;
/** A que ritmo vive este corpo: 1 é o de sempre. */
export const tempoOf = (g: Genome): number => 1 - SLOWEST * g[G.pace]!;
/** Se a boca deste corpo se mexe neste instante. É o que conta onde se come aos bocados inteiros: quem vive a metade só apanha um instante em cada dois. */
export const beats = (tempo: number, at: number): boolean => tempo >= 1 || Math.floor(at * tempo) !== Math.floor((at - 1) * tempo);
