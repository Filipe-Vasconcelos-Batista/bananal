/**
 * Parecer maior. Uma juba, penas ou um dorso que se eriça fazem um corpo parecer maior do que é, e na natureza muita disputa acaba aí, sem uma
 * dentada. Os outros só veem o tamanho que ele mostra, pelo mesmo sentido de sempre, e a força das dentadas continua a ser a do corpo verdadeiro.
 *
 * O gene `juba` diz quanto pode crescer à vista. Quando se eriça é o cérebro que escolhe, com a quinta saída, a que era o brilho: não há saída nem
 * sentido novos. Sem gene, eriçar-se não faz nada e não custa nada. Ninguém é obrigado a fugir de quem parece grande, e quem conviver com uma cor que
 * se eriça e não morde vai ficando descansado com ela, pela memória dos encontros, onde a há (ver encounters.ts).
 */
/** Quanto maior parece quem tem a juba toda e se eriça por completo. */
export const SWELL = 0.6;
/** O que a juba inteira junta ao gasto de estar vivo, e o que custa, por instante e por massa, tê-la toda eriçada. */
export const MANE_KEEP = 0.04, BRISTLE = 0.02;
/** Quanto cresce à vista, de 0 a `SWELL`. `shown` é a saída do cérebro: abaixo de zero não se mostra. */
export const swollen = (mane: number, shown: number): number => SWELL * mane * Math.max(0, shown);
export const appears = (r: number, mane: number, shown: number): number => r * (1 + swollen(mane, shown));

/** Instantes entre um bicho virar costas e ir ver-se se se afastou mesmo: um segundo a 1×. */
export const WAIT = 30;
/** Alguém que se desviou de um mais pequeno que lhe pareceu maior: os dois, quando, onde estavam, e quanto o outro crescia à vista. */
export interface Tried { by: number; from: number; at: number; x: number; y: number; ox: number; oy: number; swell: number }
/** Se a primeira vez que resultou já foi notícia, e a que se está a ver se é. */
export interface Display { told: boolean; tried: Tried | null }
export const copyDisplay = (d: Display): Display => ({ told: d.told, tried: d.tried && { ...d.tried } });
/** Se quem se desviou andou mesmo para longe de onde o outro estava, pelo menos `least`. */
export function fledBy(t: Tried, x: number, y: number, least: number): boolean {
  const dx = t.x - t.ox, dy = t.y - t.oy, d = Math.hypot(dx, dy) || 1; return ((x - t.x) * dx + (y - t.y) * dy) / d >= least;
}
