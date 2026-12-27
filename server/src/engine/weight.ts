import { hungrier, over } from './giants.ts';

/**
 * O peso: um corpo que cresce ganha força com a grossura, mas peso com o volume. Sem esta regra o maior bicho gasta parado só 1,7 vezes
 * mais do que o mais pequeno, e ainda é um pouco mais rápido. Com ela, quem passa do meio paga como na natureza, onde o gasto cresce com
 * o peso elevado a três quartos, e vai ficando mais lento. Até ao meio não muda nada: aqui uma banana é igual para todos, e se os
 * pequenos também pagassem à natureza viviam quase de graça.
 */
const POWER = 3 * 0.75, SLOW = 0.35;
/** O que o tamanho custaria se um corpo grande não pagasse nada a mais. Para lá do maior corpo de sempre (ver giants.ts) todos pagam como na natureza. */
export const plain = (size: number): number => size > 1 ? 0.043 * hungrier(size) : 0.021 + 0.022 * size;
/** O que o tamanho custa por instante, parado. */
export const burden = (size: number): number => size <= 0.5 ? 0.021 + 0.022 * size : 0.032 * ((4 + 10 * size) / 9) ** POWER;
/** Parte da velocidade que o tamanho deixa ter: a do meio é a maior, como nos animais. Para lá do maior corpo de sempre cai como a força das pernas em vezes do peso. */
export const nimble = (size: number): number => size <= 0.5 ? 0.9 + 0.2 * size : size > 1 ? (1 - SLOW) / over(size) : 1 - SLOW * (2 * size - 1) ** 2;

/**
 * A água segura o peso. Na natureza os maiores animais vivem nela, e uma baleia que dá à costa morre do seu próprio peso. Com esta regra, quem está
 * na água, em cima ou em baixo, só paga a mais por ser grande a parte que o gene de nadar não lhe tira. O que qualquer corpo paga por crescer fica:
 * na água um grande nunca gasta menos do que um do meio, nem anda mais depressa. Em terra paga tudo.
 */
export const floating = (size: number, swim: number): number => size <= 0.5 ? burden(size) : burden(size) - (burden(size) - plain(size)) * swim;
export const gliding = (size: number, swim: number): number => size <= 0.5 ? nimble(size) : nimble(size) + (1 - nimble(size)) * swim;
/** Notícia: a primeira espécie com nome que é deste tamanho em média, com pelo menos tantos bichos, a maior parte na água, vista durante estes dias. */
export const WHALE = 0.7, SCHOOLED = 12, WHALE_DAYS = 12;
/** Há quantos dias se vê uma espécie assim, e se já foi notícia. */
export interface Buoy { days: number; told: boolean }
