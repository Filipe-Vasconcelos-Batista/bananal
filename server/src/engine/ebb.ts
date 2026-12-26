import { DAY } from './config.ts';

/**
 * As marés. Duas vezes por dia o mar sobe e desce um pouco, e há uma faixa de costa que ora é praia, ora é fundo. Só conta para quem lá anda:
 * quem nada fica em seco, e quem anda molha-se. As árvores, os rios e o mapa continuam a contar pelo mar médio.
 */
export const TURN = DAY / 2;
/** Quanto a água sobe acima do nível médio, e desce abaixo dele. */
export const REACH = 0.018;
/** Quanto está a água acima do nível médio neste instante. */
export const swell = (tick: number): number => REACH * Math.sin(tick % TURN / TURN * 2 * Math.PI);
