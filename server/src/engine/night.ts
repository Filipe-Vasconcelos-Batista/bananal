import { DAY } from './config.ts';

/**
 * A noite. De noite toda a gente vê pior, e por igual: é só um dia mau. Aqui um gene, os olhos de noite, que começa a 0 em todos, troca vista de
 * dia por vista de noite. São bastonetes contra cones: o espaço no fundo do olho é o mesmo.
 *
 * A vista é uma reta na luz e uma reta no gene, à volta da luz média de um dia. Por isso todos os olhos veem o mesmo ao fim de 24 horas, e só
 * muda a hora. Não há prémio por ver de noite, a não ser o que lá houver e os outros não vejam.
 *
 * Quem brilha vê-se de mais longe no escuro, seja quem for que olha, e alumia um pouco à volta de si.
 */
/** A vista de sempre: a parte dela que fica no escuro total, e o que a luz lhe junta. */
export const DIM = 0.45, BY_LIGHT = 1 - DIM;
/** A luz média de um dia inteiro (ver `World.light`): a conta está nos testes. */
export const USUAL = 0.571;
/** Que parte da sua vista tem um olho com este gene, a esta luz. Com 1 a reta é a de sempre, virada ao contrário. */
export const eye = (gene: number, light: number): number => DIM + BY_LIGHT * light + gene * 2 * BY_LIGHT * (USUAL - light);
/** Quantas vezes mais longe se vê quem brilha tudo no escuro total, além de uma, e a parte do escuro que ele tira a si mesmo. */
export const SHINE = 1, LAMP = 0.25;
export const shine = (glow: number, light: number): number => 1 + SHINE * Math.max(0, glow) * (1 - light);
export const lamp = (glow: number, light: number): number => light + LAMP * Math.max(0, glow) * (1 - light);
/**
 * Parar já poupava o que custa andar, mas não chegava: medi três ilhas, e à meia-noite um bicho ainda come mais do dobro do que gasta a andar.
 * Por isso o corpo de quem está parado abranda, tanto mais quanto pior estiver a ver. Também é uma reta, e ao fim do dia vale o mesmo para todos os olhos.
 */
export const DROWSE = 1.1;
export const rest = (force: number, sight: number): number => DROWSE * (1 - Math.min(1, force)) * Math.max(0, 1 - sight);

/** Das seis da tarde às seis da manhã. */
export const isNight = (tick: number): boolean => { const p = tick % DAY; return p < DAY / 4 || p >= DAY * 3 / 4; };
/** O que comeu e o que andou, de noite e ao todo. */
export type Hours = [ateDark: number, ate: number, wentDark: number, went: number];
export interface Nights { /** energia que se comeu de noite e ao todo, neste ano e no último completo */ year: [dark: number, all: number]; last: [number, number] | null; /** há quantos dias se vê uma espécie da noite, e se já foi notícia */ days: number; told: boolean }
export const noNights = (): Nights => ({ year: [0, 0], last: null, days: 0, told: false });
export const copyNights = (n: Nights): Nights => ({ ...n, year: [...n.year], last: n.last && [...n.last] });
export const darkShare = (v: readonly [number, number] | null): number | null => v && v[1] > 0 ? v[0] / v[1] : null;

/** Notícia: uma espécie com pelo menos tantos bichos, a maior parte da noite, durante um ano. */
export const OWLS = 12, OWL_DAYS = 12;
/** Energia que é preciso ter comido para se dizer a que horas vive, e a parte que tem de ser de noite, tanto do que comeu como do que andou. */
export const FED = 60, MOSTLY = 0.55;
export const nocturnal = ([d, a, w, m]: Hours): boolean => a >= FED && d >= MOSTLY * a && w >= MOSTLY * m;
