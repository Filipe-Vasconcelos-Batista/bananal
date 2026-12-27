/** Os corpos maiores do que os de sempre. A regra está em server/src/engine/giants.ts. */
/** O raio que veio num só byte: décimas até 20, e daí para cima unidades inteiras. */
export const radiusOf = (byte: number): number => byte <= 200 ? byte / 10 : byte - 180;
/** O raio de adulto que estes genes dão: a mesma conta do motor. */
export const adultRadius = (size: number, giant = 0): number => giant > 0 ? Math.min(75, (4 + 10 * size) * 8 ** giant) : 4 + 10 * size;
export interface Huge { /** quantas vezes o comprimento que teria em adulto sem o gene */ times: number; /** o peso de adulto, em vezes o do maior corpo que há sem o gene */ weight: number }
const pt = (v: number): string => v < 10 ? v.toFixed(1).replace('.', ',').replace(',0', '') : String(Math.round(v));
export function looms(h: Huge): string {
  if (h.times < 1.05) return '';
  const base = `Em adulto fica com ${pt(h.times)} vezes o comprimento que teria sem o gene dos gigantes.`; if (h.weight < 1.1) return base;
  return `${base} Pesa ${pt(h.weight)} vezes o maior corpo que há sem ele: come mais, demora mais a crescer, custa-lhe a andar em terra e perde mal o calor.`;
}
