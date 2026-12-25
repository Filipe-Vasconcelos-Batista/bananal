import { DAY, H } from './config.ts';

/**
 * A chuva: muita a norte, quase nenhuma a sul. Com menos chuva a árvore dá menos fruta, dá-a em aguaceiros (quase toda num dia em
 * cada três) e precisa mais de raízes fundas. A fruta de uma ilha com árvores espalhadas por igual é a mesma que sem a regra.
 */
export const RAIN = 0.6, ROOTS = 0.5;
/** De três em três dias chove no sul. */
const SPELL = 3;
/** 0 na ponta norte, 1 na ponta sul. */
export const drought = (y: number): number => Math.max(0, Math.min(1, y / H));
/** Quantas vezes o ritmo de sempre dá uma árvore com esta raiz, neste sítio e neste dia. */
export function rainAt(force: number, y: number, tick: number, root: number): number {
  const d = drought(y), today = Math.floor(tick / DAY) % SPELL === 0 ? SPELL : 0;
  return (1 + force * (1 - 2 * d)) * (1 - d + d * today) * (1 + ROOTS * d * (2 * root - 1));
}
