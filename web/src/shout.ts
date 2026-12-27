/** O que a ficha diz da voz. As contas estão em server/src/engine/shout.ts. */
export interface Voice { /** com que força grita, de 0 a 1 */ voice: number; /** quanto se grita à volta, de 0 a 1, de que lado, e que parte são vozes da sua cor */ hears: number; side: number; kin: number }
export function voiced({ voice, hears, side, kin }: Voice): string {
  const his = voice === 0 ? 'Está calado.' : voice < 0.35 ? 'Está a chamar baixinho.' : voice < 0.7 ? 'Está a gritar.' : 'Está a gritar com toda a força.', way = Math.abs(side) < hears / 3 ? '' : side > 0 ? ' à sua direita' : ' à sua esquerda';
  return `${his} ${hears < 0.08 ? 'Não ouve gritar ninguém.' : `Ouve gritar${way}${kin > hears * 0.7 ? ', quase tudo vozes da sua cor' : kin < hears * 0.15 ? ', e nenhuma ou quase nenhuma é da sua cor' : ', de várias cores'}.`}`;
}
