import { DAY } from './config.ts';

/**
 * As marés. Duas vezes por dia o mar sobe e desce um pouco, e há uma faixa de costa que ora é praia, ora é fundo. Só conta para quem lá anda:
 * quem nada fica em seco, e quem anda molha-se. As árvores, os rios e o mapa continuam a contar pelo mar médio.
 */
export const TURN = DAY / 2;
/** Quanto a água sobe acima do nível médio, e desce abaixo dele. */
export const REACH = 0.018;
/**
 * De quantos em quantos dias a lua dá a volta. Traz duas marés vivas, uma na lua nova e outra na cheia, de cinco em cinco dias. A de verdade dá doze voltas num ano, mas aqui
 * o ano tem doze dias: a lua daria uma por dia, e não havia tempo para uma maré ser diferente da outra. Com dez, há dez marés entre duas vivas, e uma poça no alto da praia tem
 * dias para secar. E como cinco não cabe certo em doze, as marés vivas não calham sempre na mesma altura do ano: só ao fim de cinco anos volta tudo ao mesmo dia.
 */
export const MOON = 10 * DAY;
/** A força do sol sobre a água, sendo a da lua 1. É a de verdade. */
export const SUN = 0.46;
/** Quantas vezes a maré do meio vai a maré viva mais forte. */
export const SPRING = 1 + SUN;
/** Quantas vezes a maré do meio vale a de agora, com lua. */
export const pull = (tick: number): number => 1 + SUN * Math.cos(tick % MOON / MOON * 4 * Math.PI);
/** Quanto está a água acima do nível médio neste instante. */
export const swell = (tick: number, moon = false): number => { const s = REACH * Math.sin(tick % TURN / TURN * 2 * Math.PI); return moon ? s * pull(tick) : s; };
