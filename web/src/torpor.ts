/** O que a ficha diz de quem pode dormir fundo. A regra está em server/src/engine/torpor.ts. */
export interface Dozing { asleep: boolean; torpor?: number; pulse?: number }
export const dozes = (s: Dozing): string => (s.pulse ?? 1) < 1 ? `Dorme fundo: o corpo trabalha a ${Math.round(s.pulse! * 100)}% do costume.` : (s.torpor ?? 0) < 0.05 ? '' : 'Se adormecer com fome, o corpo abranda e pode dormir dias.';
