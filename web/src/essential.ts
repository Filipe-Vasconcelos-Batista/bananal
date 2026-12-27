/**
 * O que se mostra quando se abre a crónica. Num mundo cheio nasce e acaba uma espécie quase todos os dias, e três em cada quatro notícias são isso ou alguém levado por uma tempestade.
 * São verdade e ficam guardadas, mas tapam o resto. Uma espécie que chegou a ser muita gente e acabou continua a contar, porque essa notícia já vem com mais peso.
 */
const EVERYDAY = new Set(['espécie', 'travessia']);
export const matters = (e: { type: string; weight: number }): boolean => e.weight > 2 || e.weight > 1 && !EVERYDAY.has(e.type);
