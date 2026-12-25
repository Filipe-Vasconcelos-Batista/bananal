import type { Genome } from './genome.ts';

/**
 * A carapaça e os dentes: dois genes que só se medem um contra o outro. Começam a 0 em todos e só aparecem por mutação. A carapaça de
 * quem é mordido tira força à dentada, e os dentes de quem morde desfazem a carapaça. Nenhum prémio vem das regras: uma carapaça onde
 * ninguém morde é só peso, e dentes onde não há carapaças são só uma boca pior para fruta.
 */
/** Uma carapaça inteira deixa passar uma dentada em dez, a quem não tem dentes. */
const FULL = 10;
/** Parte da carapaça que os dentes no máximo desfazem. Nunca é toda, para que crescer sirva sempre de alguma coisa. */
const UNDONE = 0.8;
/** Parte da dentada que passa. Cada décimo de carapaça tira um quinto do que restava, seja o primeiro ou o último. Sem carapaça é 1, com ou sem dentes. */
export const pierce = (shell: number, teeth: number): number => shell ? FULL ** (-shell * (1 - UNDONE * teeth)) : 1;

/** O que cada um soma ao que o corpo gasta parado, no máximo. */
export const SHELL_KEEP = 0.4, TEETH_KEEP = 0.2;
/** Parte da velocidade que se perde com a carapaça inteira, em terra e na água. O esforço é o mesmo: anda-se menos com o mesmo gasto. */
export const HEAVY = 0.25;
/** Parte da fruta e das algas que se perde com os dentes no máximo: rasgam bem e mastigam mal. */
export const CHEW = 0.4;

/** Notícia: uma espécie com pelo menos tantos membros em que mais de metade tem o gene a meio ou acima. */
export const CLAD = 12, GROWN = 0.5;
/** Dias que tem de durar: um ano. Um dia sem ninguém desconta um. */
export const CLAD_DAYS = 12;
export interface Watch { days: number; told: boolean }
/** Há quantos dias se vê cada um deles, e se já foi notícia. */
export interface Arms { shell: Watch; teeth: Watch }
export const noArms = (): Arms => ({ shell: { days: 0, told: false }, teeth: { days: 0, told: false } });
/** Se este bicho conta para a notícia. */
export const has = (g: Genome, gene: number): boolean => g[gene]! >= GROWN;
