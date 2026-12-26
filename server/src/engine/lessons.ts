import { packRelief, unpackRelief } from './geography.ts';

/**
 * Aprender com o que acontece. O cérebro com que se nasce não muda, mas por cima dele cada bicho junta ligações suas, dos sentidos para virar, para
 * andar e para abrir a boca. Guarda por uns instantes o que sentiu e o que fez. Se a seguir come, o que ligava uma coisa à outra fica mais forte; se se
 * magoa, fica mais fraco. O que conta não é a comida, é a comida a mais do que esperava. Ninguém lhe diz o que deve aprender.
 *
 * Quanto se aprende é o gene `aprende`, que começa a 0 e custa energia. O que se aprendeu morre com quem o aprendeu.
 */
/** As saídas em que se aprende: andar, virar e a boca. */
export const TAUGHT = 3;
/** O que sobra, por pensamento, da lembrança do que se fez: ao fim de uns 50 instantes resta um terço. */
export const FADING = 0.96;
/** Quanto a expectativa se aproxima do que aconteceu, por pensamento. */
export const HOPING = 0.01;
/** A força de uma lição, com o gene no máximo, e até onde uma ligação aprendida pode ir. */
export const FORCE = 6, MOST = 1.5;
/** Uma refeição de um oitavo da energia que cabe no corpo já conta como a melhor; perder um quinto da saúde, como a pior dor. */
export const FEAST = 8, ACHE = 5;
/** Abaixo disto não se aprende nada, e não se gasta memória com isso. */
export const DULL = 0.02;
/** Energia por instante de quem tem o gene no máximo, a mesma que custa aprender a cor da fruta. */
export const LESSON_COST = 0.002;

export interface Lore { /** o que se aprendeu */ w: Float32Array; /** o que se sentiu e fez há pouco */ e: Float32Array; hope: number; joy: number; health: number }
export type SavedLore = [w: string, e: string, hope: number, joy: number, health: number];
export const newLore = (senses: number, health: number): Lore => ({ w: new Float32Array(senses * TAUGHT), e: new Float32Array(senses * TAUGHT), hope: 0, joy: 0, health });
export const packLore = (l: Lore): SavedLore => [packRelief(l.w), packRelief(l.e), l.hope, l.joy, l.health];
export const unpackLore = (s: SavedLore): Lore => ({ w: unpackRelief(s[0]), e: unpackRelief(s[1]), hope: s[2], joy: s[3], health: s[4] });
const clip = (v: number, m: number): number => v > m ? m : v < -m ? -m : v;

/** Tira a lição do que aconteceu desde o último pensamento. `sign` é 1, ou −1 numa experiência em que o prémio vem trocado. */
export function learnFrom(l: Lore, health: number, gene: number, sign = 1): void {
  const felt = (Math.min(1, l.joy * FEAST) - Math.min(1, Math.max(0, l.health - health) * ACHE)) * sign, k = FORCE * gene * (felt - l.hope);
  l.hope += HOPING * (felt - l.hope); l.joy = 0; l.health = health;
  // Sem prémio nem dor não há lição. Tirá-las a toda a hora, da comida que não vem, chegava a ensinar o contrário.
  if (!felt) return;
  for (let i = 0; i < l.w.length; i++) l.w[i] = clip(l.w[i]! + k * l.e[i]!, MOST);
}
/** Junta ao que o cérebro decidiu o que se aprendeu, e lembra-se do que sentiu e do que fez. */
export function apply(l: Lore, inp: Float64Array, out: Float32Array): void {
  const n = l.w.length / TAUGHT;
  for (let k = 0, i = 0; k < TAUGHT; k++) {
    let s = out[k]!; for (let j = 0; j < n; j++) s += l.w[i + j]! * inp[j]!;
    s = out[k] = clip(s, 1); for (let j = 0; j < n; j++, i++) l.e[i] = l.e[i]! * FADING + (1 - FADING) * s * inp[j]!;
  }
}
/** Quanto pesa o que se aprendeu, de 0 a 1: a média do tamanho das ligações, em parte da maior possível. */
export const learned = (l: Lore | null): number => { if (!l) return 0; let s = 0; for (const v of l.w) s += Math.abs(v); return s / l.w.length / MOST; };
