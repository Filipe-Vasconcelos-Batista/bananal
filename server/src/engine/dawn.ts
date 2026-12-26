/**
 * O mundo complica-se aos poucos. A comida só conta como energia, a barriga não tem fim e o corpo não sente a temperatura, até haver vida que chegue
 * para aguentar mais uma dificuldade. Cada uma chega de vez e vale para todos: ninguém é avisado, nem recebe nada que ajude a passar por ela.
 */
/** Pela ordem em que chegam. */
export const LATER = ['estomago', 'calor', 'qualidade'] as const;
export type Hardship = (typeof LATER)[number];
/** Quantos bichos tem de haver e quantos anos passam, pelo menos, entre uma e outra. */
export const CROWD = 200, APART = 5;
/** O que ainda há de vir, e em que ano chegou a última. */
export interface Dawn { next: Hardship[]; last: number }
