import { heavier } from './giants.ts';

/**
 * O corpo faz-se do que se come. Sem esta regra, um corpo deixa sempre a mesma carne, tenha comido muito ou nada: uma cria que morre à fome
 * no primeiro dia vale mais morta do que a mãe gastou a fazê-la, e essa carne vem do nada. Com ela, cada bicho traz a conta do que recebeu
 * na vida, da mãe e da boca, e só uma parte disso virou corpo.
 *
 * Um quarto é muito mais do que na natureza, onde um animal de sangue quente guarda menos de um décimo do que come. Aqui basta para o que a
 * regra quer garantir: com metade do que ainda tinha de reserva, ninguém deixa mais do que recebeu.
 */
export const BUILDS = 0.25;
/** A carne de um corpo já feito, sem as reservas. */
export const whole = (size: number): number => size > 1 ? 94 * heavier(size) : 24 + 70 * size;
/** A carne de quem recebeu `grown` em toda a vida: cresce com o que comeu, até estar feito. */
export const bodyOf = (size: number, grown: number): number => Math.min(whole(size), BUILDS * grown);
