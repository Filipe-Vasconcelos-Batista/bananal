/**
 * O peso: um corpo que cresce ganha força com a grossura, mas peso com o volume. Sem esta regra o maior bicho gasta parado só 1,7 vezes
 * mais do que o mais pequeno, e ainda é um pouco mais rápido. Com ela, quem passa do meio paga como na natureza, onde o gasto cresce com
 * o peso elevado a três quartos, e vai ficando mais lento. Até ao meio não muda nada: aqui uma banana é igual para todos, e se os
 * pequenos também pagassem à natureza viviam quase de graça.
 */
const POWER = 3 * 0.75, SLOW = 0.35;
/** O que o tamanho custa por instante, parado. */
export const burden = (size: number): number => size <= 0.5 ? 0.021 + 0.022 * size : 0.032 * ((4 + 10 * size) / 9) ** POWER;
/** Parte da velocidade que o tamanho deixa ter: a do meio é a maior, como nos animais. */
export const nimble = (size: number): number => size <= 0.5 ? 0.9 + 0.2 * size : 1 - SLOW * (2 * size - 1) ** 2;
