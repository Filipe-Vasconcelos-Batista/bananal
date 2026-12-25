import { DAY } from './config.ts';
import type { Rng } from './rng.ts';

/**
 * A fruta que engana. As bananas têm duas cores: uma alimenta, a outra faz mal, e de tempos a tempos trocam. Nada no corpo diz
 * qual é qual, e a troca vem depressa demais para uma família o aprender. Quem tem o gene `aprende` guarda uma opinião sobre
 * cada cor, que muda com o que come, e sente a opinião que tem da fruta mais próxima. O que faz com isso é com o cérebro.
 * A opinião morre com o bicho: a cria herda o gene e nasce sem opinião nenhuma.
 */
export type Tint = 0 | 1;
export const TINTS = ['amarela', 'vermelha'] as const;
/** Com que idade média os bichos têm crias: 2 dias e pouco. Cada cor aguenta-se entre 3 e 7 dias, umas duas gerações. */
export const SPELL = { least: 3 * DAY, most: 7 * DAY } as const;
/** As árvores dão o dobro: a fruta boa é tanta como numa ilha sem a regra, e a má vem a mais. As sementes pegam metade das vezes. */
export const CROP = 2;
/** O que a fruta má tira, em vezes o que daria se fosse boa. */
export const HARM = 0.5;
/** Energia por instante de quem tem o gene no máximo. Um corpo médio gasta cerca de 0,04. */
export const LEARN_COST = 0.002;

/** `good` é a cor boa agora, `since` desde quando, e `next` o instante em que troca. O dado é só desta regra. */
export interface Taste { rng: [number, number, number, number]; good: Tint; since: number; next: number }
export type Likes = [number, number];
export const spell = (rng: Rng): number => SPELL.least + rng.int(SPELL.most - SPELL.least);
/** A opinião aproxima-se do que se provou, −1 ou 1, e tanto mais quanto maior o gene. */
export function learn(likes: Likes, tint: Tint, felt: number, gene: number): void { likes[tint] += gene * (felt - likes[tint]); }
