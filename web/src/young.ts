/** Quanto tem de cria, de 0 (adulto, ou onde não se cresce) a 1 (metade do comprimento, ou menos). Até estar feito nota-se sempre que é cria. */
export const youth = (stage: number | undefined): number => stage === undefined || stage >= 0.995 ? 0 : Math.min(1, 0.35 + 1.3 * (1 - stage));
