/** Como se veem as duas cores da fruta, nas ilhas em que ela engana, e como se diz o que um bicho aprendeu delas. */
export const TINTS = ['amarela', 'vermelha'] as const;
/** Verde, no ponto e passada, de cada cor. A verde de uma e de outra também se distinguem. */
export const FRUIT = [['#d3e84f', '#ffd21c', '#8a5a22'], ['#f59ac0', '#e0186c', '#6e1238']] as const;
/** Cor dos cachos nas árvores. */
export const BUNCH = ['#ffd23f', '#e0186c'] as const;
/** A opinião vai de −1 a 1. Perto de zero ainda não há nenhuma. */
export function opinion(v: number): string { const a = Math.abs(v); return a < 0.1 ? 'ainda não tem opinião' : `${a < 0.5 ? 'desconfia que faz' : 'aprendeu que faz'} ${v > 0 ? 'bem' : 'mal'}`; }
export const learned = (likes: readonly number[]): string => TINTS.map((t, i) => `${i ? 'da' : 'Da'} fruta ${t}, ${opinion(likes[i]!)}`).join('; ') + '.';
