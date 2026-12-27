/**
 * Crescer. Sem esta regra, uma cria nasce com o corpo todo: o tamanho, as pernas, a boca e as asas que terá em adulta. Com ela, o corpo de cada um
 * é o que a carne que já fez deixa ter (ver flesh.ts), e essa carne vem só do que recebeu: o que a mãe lhe deu ao nascer, o que lhe deu depois,
 * se cuidar dele, e o que comeu. Está adulto quando tem o corpo inteiro, e só então pode ter crias.
 *
 * O raio cresce como a raiz cúbica da carne, que é o que um volume faz. Por isso uma cria que recebeu um sexto do que lhe falta para ser
 * adulta já nasce com pouco mais de metade do comprimento, e o que uma mãe dá a mais nota-se logo no tamanho. Nada aqui premeia quem dá muito, quem cuida
 * ou quem é pequeno: um corpo pequeno precisa de menos para estar feito, e é tudo.
 */
import { bodyOf, whole } from './flesh.ts';
/** Cresce-se aos degraus, para não refazer as contas do corpo a cada dentada: tantos até adulto, e ninguém é mais pequeno do que `LEAST`. */
export const STAGES = 20, LEAST = 7;
/** Em que degrau está quem recebeu `grown` em toda a vida. Só depende disso: ao carregar uma ilha dá o mesmo. */
export const stageOf = (size: number, grown: number): number => stageAt(bodyOf(size, grown) / whole(size));
/** O mesmo, para quem tem esta parte da carne de adulto. */
export const stageAt = (part: number): number => part >= 1 ? STAGES : Math.max(LEAST, Math.min(STAGES - 1, Math.floor(STAGES * Math.cbrt(part))));
/** O gene do tamanho que teria um adulto com o raio que este tem agora. Pode ficar abaixo de zero: uma cria é mais pequena do que qualquer adulto. */
export const sizeAt = (size: number, stage: number): number => stage >= STAGES ? size : ((4 + 10 * size) * stage / STAGES - 4) / 10;
/** Parte da velocidade que as pernas curtas deixam ter: cresce com a raiz do comprimento, como o passo dos animais. */
export const strides = (stage: number): number => Math.sqrt(stage / STAGES);
/** Parte da asa que já cresceu: cresce como o peso, e não como o raio, porque as penas vêm mais tarde do que o resto. Assim, quem nasce de pais que voam quase nunca voa logo. */
export const feathers = (stage: number): number => (stage / STAGES) ** 3;
