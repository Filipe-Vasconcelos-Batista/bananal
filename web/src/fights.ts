/** As lutas de agora, para a câmara: quem morde quem. Só existe para se ver, e não muda nada no mundo. */
/** Números por luta, na ordem em que o servidor os manda (`encodeFights` em server/src/frame.ts). */
export const FIGHT = 3;
export interface Fight { by: number; to: number; /** o mordido também morde de volta */ both: boolean }
export function readFights(v: readonly number[]): Fight[] {
  const out: Fight[] = []; for (let i = 0; i + FIGHT <= v.length; i += FIGHT) out.push({ by: v[i]!, to: v[i + 1]!, both: v[i + 2] === 1 }); return out;
}
