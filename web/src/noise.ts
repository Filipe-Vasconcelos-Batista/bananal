/** O que a ficha diz do barulho: quanto um bicho ouve, de que lado, e até onde o ouvem a ele. As contas estão em server/src/engine/noise.ts. */
export interface Din { /** a parte do ouvido que está cheia, de 0 a 1 */ hears: number; /** o lado, de −1 (esquerda) a 1 (direita), e se vem da frente, tanto mais fortes quanto mais se ouve */ side: number; ahead: number; /** até que distância o ouve quem estiver parado */ far: number }
const HEARS = 0.1;
export function earful({ hears, side, ahead, far }: Din): string {
  const way = Math.hypot(side, ahead) < hears / 3 ? 'de vários lados' : Math.abs(side) > Math.abs(ahead) ? side > 0 ? 'da sua direita' : 'da sua esquerda' : ahead > 0 ? 'da frente' : 'de trás';
  const ears = hears < HEARS ? 'Não ouve ninguém.' : `Ouve ${hears < 0.35 ? 'algum barulho' : hears < 0.7 ? 'bastante barulho' : 'muito barulho'} ${way}, sem saber de quem é.`;
  return `${ears} ${far < 5 ? 'A ele não se ouve.' : `A ele, quem estiver parado ouve-o a ${Math.round(far)} passos.`}`;
}
