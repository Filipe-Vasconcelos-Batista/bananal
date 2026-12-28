/**
 * Vigiar. Só há onde se pode repartir (ver share.ts) e onde alguém deixa coisas no chão: fruta enterrada (ver larder.ts) ou ovos (ver nursery.ts). Quem tem o gene `vigiar` atira-se a quem
 * se chegar ao que ele lá deixou, como o esquilo na sua despensa e a gaivota no ninho. Até aqui, qualquer um levava a fruta ou o ovo mesmo ao lado do dono.
 *
 * Ninguém tem um território. O que há é um sítio com coisas de alguém, e esse alguém por perto. Se ele se afasta, o sítio volta a ser de todos.
 *
 * Quem pode chegar-se decide-o o gene `aosSeus`, o mesmo de repartir: a zero, ninguém, nem as próprias crias; com ele, só os parecidos, e quanto maior mais parecidos têm de ser.
 * Bate-se em quem lá está, e não em quem ia roubar: ninguém adivinha ao que o outro vem.
 *
 * Custa o mesmo que defender. Gasta energia em cada golpe, e quem é grande magoa quem se chega a ele. Começa a zero em todos, e pode descer abaixo disso, onde não faz nada (ver `lowest` em genome.ts).
 */
/** De quantos em quantos instantes se bate. */
export const ROUND = 5;
/** A distância, além do corpo, a que um estranho já está em cima do que é de outro. */
export const CLOSE = 30;
/** O que um golpe vale, em vezes o de defender: são menos, e cada um conta mais. */
export const HARDER = 2;
/** Notícia: passado este tempo, o outro tem de estar pelo menos a esta distância do que não levou. */
export const LATER = 60, GONE = 120;
/** Uma coisa que alguém deixou no chão. */
export interface Left { x: number; y: number; egg: boolean }
/** Alguém em quem se bateu, e a coisa que lá estava. */
export interface Scolded { by: number; to: number; at: number; x: number; y: number; egg: boolean; /** quantas coisas dessas tinha o dono */ had: number }
export interface Ward { told: boolean; /** golpes, e quantos mataram */ blows: number; felled: number; seen: Scolded | null }
export const noWard = (): Ward => ({ told: false, blows: 0, felled: 0, seen: null });
export const copyWard = (w: Ward): Ward => ({ ...w, seen: w.seen && { ...w.seen } });
