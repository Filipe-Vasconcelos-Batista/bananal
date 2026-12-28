/**
 * Quem raspa a rocha raspa quem lá está. Um ouriço não escolhe entre as algas e os mexilhões novos, e um peixe-papagaio leva coral com o que rapa. Só há onde se pode ficar preso ao fundo
 * (ver anchor.ts). Uma boca que esteja a rapar algas em cima de alguém agarrado à rocha leva-lhe também um pouco do corpo.
 *
 * O que um ganha é o que o outro perde, e nada se cria: sai das reservas de quem está preso, e fere-o na mesma medida. Só alimenta a quem der alguma coisa pela carne, como sempre. A carapaça
 * protege, os dentes ajudam a furá-la, e nas fendas de um recife uma boca grande não chega a um corpo pequeno. Quem está preso pode soltar-se, se tiver força para isso.
 *
 * Não há gene novo nem ordem para caçar. Quem rapa fica com carne na boca sem ter mordido ninguém. Se daí vier um caçador, foi por aqui que começou.
 */
/** A energia que uma boca do tamanho médio arranca por instante a quem está debaixo dela. É metade do que tira das algas onde as há com fartura. */
export const RASPS = 0.07;
/** Quanto do corpo tem de estar debaixo da boca: a parte da soma dos raios a que têm de estar um do outro. */
export const OVER = 0.8;
export interface Rasp { told: boolean }
/** Quanto leva uma boca de raio `r`. */
export const rasps = (r: number, tempo: number, past: number): number => RASPS * r / 9 * tempo * past;
