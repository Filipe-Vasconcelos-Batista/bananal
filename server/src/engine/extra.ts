import type { Creature, World } from './world.ts';

/**
 * Sentidos a mais. As 22 entradas de sempre estão todas ocupadas, e estas só existem nas ilhas com a regra que precisa delas. Cada genoma diz
 * no fim quais tem (ver genome.ts), e tudo o resto se faz sozinho: herdar, cruzar, mudar, contar para as espécies, escrever e ler.
 *
 * Para acrescentar um basta uma linha no fim da lista. `on` diz em que ilhas existe e `feel` o que se sente, à volta de −1 a 1; `o` é o bicho
 * mais próximo que se vê, ou null. Quem liga a regra em world.ts chama `wake` a seguir. A ordem faz parte do formato guardado: nunca se muda nem se tira nenhum.
 */
export interface Extra { name: string; on: (w: World) => boolean; feel: (w: World, c: Creature, o: Creature | null) => number }
export const EXTRA: readonly Extra[] = [
  { name: 'sede', on: (w) => w.rivers, feel: (_, c) => 1 - c.water },
  { name: 'água doce: perto', on: (w) => w.rivers, feel: (w) => w.scent[0] },
  { name: 'água doce: lado', on: (w) => w.rivers, feel: (w) => w.scent[1] },
  { name: 'água doce: frente', on: (w) => w.rivers, feel: (w) => w.scent[2] },
];
