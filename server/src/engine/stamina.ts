/**
 * O fôlego. Cada bicho tem uma reserva entre 0 e 1 que se gasta ao correr e volta ao andar devagar ou parado. Quanto menos
 * resta, mais devagar corre. O gene `fôlego` escolhe entre arranque (0) e resistência (1): quem arranca depressa cansa-se em
 * três segundos e fica lento, quem resiste nunca é rápido mas quase não abranda. O meio anda à volta da velocidade que
 * todos tinham antes desta regra: um pouco acima com o fôlego cheio, um pouco abaixo sem ele.
 */
/** Força a partir da qual correr cansa. Abaixo dela, recupera-se, e tanto mais quanto mais devagar. */
export const WALK = 0.5;
/** Instantes que se demora parado a encher a reserva toda. Igual para todos. */
export const REST = 300;
/** Valor do gene com que todos nascem, e o que se dá aos genomas de antes desta regra. */
export const MIDDLE = 0.5;

export interface Gait { /** velocidade com o fôlego cheio e sem ele, em vezes a do corpo */ fast: number; slow: number; /** instantes a toda a força até ficar sem fôlego */ lasts: number }
/** O que o gene faz ao corpo: 1,40, 0,60 e 90 no arranque; 1,08, 0,91 e 329 no meio; 0,97, 0,95 e 1200 na resistência. */
export function gaitOf(gene: number): Gait {
  const k = 1 - gene;
  return { fast: 0.97 + 0.43 * k * k, slow: 0.95 - 0.35 * k * k * k, lasts: 90 * (40 / 3) ** gene };
}
/** Fôlego que resta depois de um instante a andar com esta força (0 a 1). `tempo` é o ritmo do corpo (ver pace.ts). */
export function breathe(wind: number, force: number, lasts: number, tempo = 1): number {
  const d = (force - WALK) / WALK;
  return Math.max(0, Math.min(1, wind - (d > 0 ? d / lasts : d / REST) * tempo));
}
/** Quantas vezes a velocidade do corpo se consegue correr com este fôlego. */
export const paceOf = (g: Gait, wind: number): number => g.slow + (g.fast - g.slow) * wind;
