import { MAX_TREES } from './config.ts';
import { REACH, shades, type Shaded } from './light.ts';
import { across } from './round.ts';

/**
 * As clareiras. Nas ilhas de sempre há um número máximo de árvores, posto por mim para o computador aguentar. Quando a floresta lá chega, uma semente só
 * pega se tiver morrido uma árvore, e tanto faz que tenha sido ao lado ou na outra ponta do mundo. Nos mundos grandes estava-se quase sempre assim.
 *
 * Aqui o limite está no sítio. Uma semente a nascer é rasteira, e todas as vizinhas lhe tapam a luz: as mais perto, as mais altas e as de copa mais densa,
 * mais. Pega tantas vezes quanta a luz que lhe chega. Debaixo de uma floresta fechada quase nunca, e onde caiu uma árvore abre-se uma clareira. Ninguém diz às
 * árvores quantas podem ser.
 */
/** Só para o computador: quantas vezes o máximo de sempre. Se a floresta aqui chegar, a regra falhou. */
export const FAR = 4, BRIM = MAX_TREES * FAR;
/** Quanto conta a luz: com metade dela, pega uma em cada tantas vezes quanto 2 elevado a isto. */
export const KEEN = 2;
/** A parte da luz que chega ao chão neste sítio. Onde as árvores não têm altura nem copa, contam como as do meio. */
export function lightAt(trees: readonly Shaded[], x: number, y: number): number {
  let lit = 1;
  for (const t of trees) { const dx = across(t.x - x); if (dx >= REACH || dx <= -REACH) continue; const away = Math.hypot(dx, t.y - y); if (away < REACH) lit *= 1 - shades(away, t.crown ?? 0.5, t.tall ?? 0.5); }
  return lit;
}
/** Com que probabilidade pega uma semente a que chega esta luz. */
export const takes = (light: number): number => light ** KEEN;
