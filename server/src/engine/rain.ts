import { DAY, H } from './config.ts';
import { heatAt } from './eras.ts';

/**
 * A chuva: muita a norte, quase nenhuma a sul. Com menos chuva a árvore dá menos fruta, dá-a em aguaceiros (quase toda num dia em
 * cada três) e precisa mais de raízes fundas. A fruta de uma ilha com árvores espalhadas por igual é a mesma que sem a regra.
 *
 * Num mundo com equador chove muito na linha do meio e nas duas pontas, e quase nada nas duas faixas entre elas, como na Terra perto dos
 * trinta graus. As faixas secas não se mexem com as eras: os rios haviam de mudar de sítio com elas.
 */
export const RAIN = 0.6, ROOTS = 0.5;
/** De três em três dias chove onde é seco. */
const SPELL = 3;
/** 0 onde chove mais, 1 onde chove menos: a ponta norte e a ponta sul, ou, com equador, o meio e as pontas contra as faixas entre eles. */
export const drought = (y: number, equator?: number): number => equator ? 1 - Math.abs(heatAt(0, y, 0, equator)) : Math.max(0, Math.min(1, y / H));
/** Quantas vezes o ritmo de sempre dá uma árvore com esta raiz, neste sítio e neste dia. */
export function rainAt(force: number, y: number, tick: number, root: number, equator?: number): number {
  const d = drought(y, equator), today = Math.floor(tick / DAY) % SPELL === 0 ? SPELL : 0;
  return (1 + force * (1 - 2 * d)) * (1 - d + d * today) * (1 + ROOTS * d * (2 * root - 1));
}
