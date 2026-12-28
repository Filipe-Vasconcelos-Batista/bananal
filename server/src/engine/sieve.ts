import { TILE } from './config.ts';
import { SOUP } from './fish.ts';
import { mouthOf } from './giants.ts';

/**
 * Coar a água. O plâncton (ver fish.ts) é pequeno de mais para uma boca o apanhar, e por isso só os cardumes viviam dele. O gene `coar` é uma boca com
 * lâminas ou barbas, que deixa sair a água e fica com o que lá vinha, como a das baleias, a dos tubarões-frade e a dos mexilhões. Começa a zero em todos.
 *
 * O que se apanha é o que havia na água por onde a boca passou: a largura dela vezes o caminho andado. Quem está parado só apanha o que a corrente lhe traz.
 * Uma boca de coar trava quem nada, tanto mais quanto mais depressa for, e rapa pior o fundo. É também plâncton que os cardumes deixam de ter.
 */
/** A parte do plâncton da água coada que fica na boca, com o gene no máximo. */
export const CATCH = 0.5;
/** Quanto a corrente faz passar pela boca de quem está parado, em unidades de caminho por instante. */
export const CURRENT = 0.15;
/** Quanto custa a mais nadar, e quanto menos se rapa do fundo, com o gene no máximo. */
export const DRAGS = 0.8, BLUNT = 0.6;
/** Notícia: uma espécie com tantos bichos e este valor médio do gene. */
export const SIFTERS = 10, SIFTS = 0.3;

export interface Sieve { told: boolean }
/** A parte do plâncton de uma casa, de 0 a `p`, que uma boca destas apanha num instante. */
export const strainOut = (r: number, moved: number, gene: number, p: number): number => Math.min(p, CATCH * gene * p * 2 * mouthOf(r) * (moved + CURRENT) / (TILE * TILE));
/** A energia que havia nessa parte. */
export const worth = (part: number): number => part * SOUP;
