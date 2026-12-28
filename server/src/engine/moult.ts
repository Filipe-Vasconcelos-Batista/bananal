import { DAY } from './config.ts';

/**
 * Mudar de vida a meio. Uma rã nasce girino, com cauda e guelras, e acaba em terra. Aqui o gene de nadar valia o mesmo do ovo à velhice, e por isso uma linhagem do mar só
 * podia ganhar a terra perdendo o mar também em pequena. Nos mundos que nasceram do mar, ao fim de duzentos anos, ninguém o tinha feito: os que andavam pela praia tinham
 * todos o corpo inteiro de peixe, e o interior das ilhas estava cheio de erva e fruta que ninguém ia buscar.
 *
 * O gene `muda` vai de −1 a 1. Acima de zero, quem cresce vai perdendo o jeito de nadar e ganhando o de andar. Abaixo de zero é ao contrário: nasce para terra e acaba no
 * mar, como as tartarugas nunca chegaram a fazer. Em zero fica-se como se nasceu. Refazer o corpo custa energia, para qualquer dos lados, e entretanto não se é bom em nada.
 *
 * Não se diz a ninguém para onde ir: um corpo de terra no meio do mar só se afoga em trabalho.
 */
/** Com que idade começa a mudar e com que idade acaba, em instantes de quem vive ao ritmo de sempre: das quatro às doze horas. */
export const STARTS = DAY / 6, ENDS = DAY / 2;
/** A parte da energia de um corpo cheio que custa mudar de uma ponta à outra. */
export const REBUILD = 0.25;
/** De quantos em quantos instantes se paga e se vê quem acabou. */
export const TURNS = 10;
/** Acima disto diz-se que alguém vive no mar (é a conta de sempre). */
export const SEAGOING = 0.6;

/** Que parte da mudança está feita com esta idade, de 0 a 1. */
export const turned = (age: number, tempo: number): number => Math.max(0, Math.min(1, (age * tempo - STARTS) / (ENDS - STARTS)));
/** Quanto nada agora quem nasceu com `aqua`. */
export const swimsNow = (aqua: number, gene: number, part: number): number => gene ? Math.max(0, Math.min(1, aqua - gene * part)) : aqua;

export interface Moult { /** quantos acabaram em terra, e quantos no mar, tendo começado do outro lado */ ashore: number; seaward: number; told: [boolean, boolean] }
export const noMoult = (): Moult => ({ ashore: 0, seaward: 0, told: [false, false] });
export const copyMoult = (m: Moult): Moult => ({ ...m, told: [...m.told] });
