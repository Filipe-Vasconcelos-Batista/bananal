import { DAY, YEAR } from './config.ts';
import { LARGE } from './giants.ts';

/**
 * O calor do corpo. Cá fora está mais frio nos sítios frios (o oeste, ou as pontas de um mundo com equador), no inverno e de noite, e mais quente nos quentes, no verão e ao meio-dia. Cada bicho tem a sua
 * temperatura, que vai atrás da de fora: depressa num corpo pequeno, devagar num grande ou com pelo. O corpo também aquece por dentro, um pouco
 * sempre e mais a correr, e quem perde o calor devagar guarda mais desse. Por isso ser grande ou ter pelo protege do frio e pesa no calor, tudo
 * na mesma conta e em linha reta, sem um prémio para um lado nem um castigo para o outro.
 *
 * Entre −1 e 1 está-se bem. Fora disso perde-se saúde, tanto mais quanto mais longe, e não se sara. Os abrigos mudam o que está lá fora: uma toca
 * e a água ficam mais perto do ameno, a copa de uma árvore tira parte do calor do dia, e os vizinhos chegados aquecem-se um pouco uns aos outros, só no frio.
 */
/** Quanto pesam o sítio, a época e a hora: do sítio mais frio ao mais quente, do inverno ao verão, da meia-noite ao meio-dia, para cada lado do ameno. */
export const PLACE = 1, SEASONAL = 0.6, DAILY = 0.7;
/** Instantes que um corpo médio sem pelo demora a fazer dois terços do caminho até à temperatura de fora. */
export const LAG = 300;
/** O calor que o corpo faz parado e o que lhe junta correr com toda a força, na medida de um corpo médio sem pelo. */
export const IDLE = 1, RUN = 0.5;
/** O que o gene `pelo`, no máximo, soma ao que o corpo guarda, e ao que gasta parado. */
export const FUR = 1, FUR_KEEP = 0.08;
/** Que parte do frio ou do calor de fora uma toca e a água tiram. */
export const DEN = 0.8, WATER = 0.5;
/** Que parte do calor de fora tira uma copa cheia de folhas ao meio-dia. No frio e de noite não faz nada. */
export const SHADE = 0.5;
/** A que distância um vizinho ainda aquece, de meio a meio, e quanto aquece cada um. Nunca passam do ameno. */
export const CLOSE = 36, HUG = 0.12;
/** Saúde que se perde por instante, por cada unidade fora do que o corpo aguenta. */
export const CHILL = 1 / 400;

/** O que a época e a hora juntam à temperatura, em toda a ilha. */
export const hourly = (tick: number): number => SEASONAL * Math.sin((tick / YEAR - 0.125) * 2 * Math.PI) - DAILY * Math.cos(tick % DAY / DAY * 2 * Math.PI);
/** Quão alto está o sol: 1 ao meio-dia, 0 das seis da tarde às seis da manhã. */
export const sun = (tick: number): number => Math.max(0, -Math.cos(tick % DAY / DAY * 2 * Math.PI));
/** O calor que fica debaixo de uma copa com esta parte das folhas. */
export const shaded = (outside: number, leaves: number, height: number): number => outside > 0 ? outside * (1 - SHADE * leaves * height) : outside;
/** Quanto um corpo guarda o calor: 1 num corpo médio sem pelo. */
export const holds = (r: number, fur: number): number => r / 9 * (1 + FUR * fur);
/** Quanto do calor que faz lhe fica: o mesmo, até ao maior corpo de sempre. Daí para cima o calor cresce como o que se gasta e sai pela pele (ver giants.ts), e só a demora a aquecer continua a crescer como o comprimento. */
export const retains = (r: number, fur: number): number => r > LARGE ? holds(LARGE, fur) * (r / LARGE) ** 0.25 : holds(r, fur);
/** Com tantos vizinhos chegados: só no frio, e nunca mais do que falta para o ameno. */
export const huddled = (outside: number, n: number): number => outside < 0 ? Math.min(0, outside + HUG * n) : outside;
/** Para onde vai a temperatura de um corpo que guarda isto, se ficar assim. Quem vive mais devagar (`tempo`, ver pace.ts) também faz menos calor. */
export const settles = (outside: number, hold: number, force: number, tempo = 1): number => outside + IDLE * (hold * tempo - 1) + RUN * hold * tempo * force * force;
/** A temperatura um instante depois. */
export const warmed = (temp: number, outside: number, hold: number, force: number, tempo = 1, /** o calor que lhe fica, ver `retains` */ kept = hold): number => temp + (settles(outside, kept, force, tempo) - temp) / (LAG * hold);
/** Quanto está fora do que aguenta: negativo com frio, positivo com calor, 0 se está bem. */
export const strain = (temp: number): number => temp < -1 ? temp + 1 : temp > 1 ? temp - 1 : 0;
