/**
 * Ver dar. Só há onde se pode repartir (ver share.ts). Quem tem o gene `fama` repara em quem dá e em quem leva, quando isso se passa perto dele e está acordado, e lembra-se dos
 * últimos que viu. Na sua vez de dar, dá menos a quem viu só levar, mesmo que nunca tenha tido nada com ele. A quem não conhece de vista dá como dava.
 *
 * Ninguém conta nada a ninguém: a fama de um bicho não está escrita em lado nenhum. Está na cabeça de quem o viu, e cada um viu outra coisa.
 *
 * Isto engana-se, e fica assim. Uma cria e um doente só levam, e quem os vir fica a pensar mal deles. E reparar nos outros gasta energia todos os dias, haja ou não que ver.
 */
import { FACES, note, trusts, type Debt } from './repay.ts';
/** A que distância se repara no que os outros fazem. */
export const NEARBY = 90;
/** O que reparar nos outros gasta, com o gene no máximo, em parte do gasto parado. */
export const HEEDS = 0.03;
/** É notícia a primeira vez que alguém dá menos do que esta parte do que daria, só pelo que viu. */
export const SNUB = 0.5;
export { FACES };
export interface Fame { told: boolean }
/** Aponta o que viu: `who` deu `gave` a outros e recebeu `got` deles. */
export function witness(all: Debt[], who: number, gave: number, got: number): Debt { return note(all, who, gave, got); }
/** A parte do que daria que dá a este, conforme o que o viu fazer aos outros. É a mesma conta de `trusts`, mas do lado de lá: aqui pesa o que ele levou, menos o que deu. */
export function esteem(gene: number, seen: readonly Debt[] | undefined, who: number, most: number): number { const d = seen?.find((x) => x[0] === who); return trusts(gene, d && [who, d[2], d[1]], most); }
