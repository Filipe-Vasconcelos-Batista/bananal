import { BRISK, FIERCE } from './encounters.ts';
import { G } from './genome.ts';
import { filled } from './stomach.ts';
import { tileAt } from './terrain.ts';
import { familyOf } from './insects.ts';
import type { Creature, World } from './world.ts';
import { across } from './round.ts';

/**
 * Sentidos a mais. As 22 entradas de sempre estão todas ocupadas, e estas só existem nas ilhas com a regra que precisa delas. Cada genoma diz
 * no fim quais tem (ver genome.ts), e tudo o resto se faz sozinho: herdar, cruzar, mudar, contar para as espécies, escrever e ler.
 *
 * Para acrescentar um basta uma linha no fim da lista. `on` diz em que ilhas existe e `feel` o que se sente, à volta de −1 a 1; `o` é o bicho
 * mais próximo que se vê, ou null. Quem liga a regra em world.ts chama `wake` a seguir. A ordem faz parte do formato guardado: nunca se muda nem se tira nenhum.
 * Cabem 53 (`MOST`, em genome.ts). Os primeiros 31 escrevem-se como sempre se escreveram.
 */
export interface Extra { name: string; on: (w: World) => boolean; feel: (w: World, c: Creature, o: Creature | null) => number; /** se fala do vizinho */ other?: true }
/** De que lado há mais erva, a dois passos daqui. O seno e o cosseno só se fazem uma vez: isto corre para todos, a toda a hora. */
const REACH = [Math.cos(0.8) * 45, Math.sin(0.8) * 45] as const;
const greener = (lawn: Float32Array, c: Creature): number => {
  const cos = Math.cos(c.a), sin = Math.sin(c.a), [u, v] = REACH;
  return lawn[tileAt(c.x + cos * u - sin * v, c.y + sin * u + cos * v)]! - lawn[tileAt(c.x + cos * u + sin * v, c.y + sin * u - cos * v)]!;
};
const hue = (o: Creature): number => familyOf(o.genome[G.hue]!);
export const EXTRA: readonly Extra[] = [
  { name: 'sede', on: (w) => w.rivers, feel: (_, c) => 1 - c.water },
  { name: 'água doce: perto', on: (w) => w.rivers, feel: (w) => w.scent[0] },
  { name: 'água doce: lado', on: (w) => w.rivers, feel: (w) => w.scent[1] },
  { name: 'água doce: frente', on: (w) => w.rivers, feel: (w) => w.scent[2] },
  // Só o que o outro anda, e não o que se anda para ele: 1 vem direito a mim, −1 vai-se embora.
  { name: 'bicho: vem ou vai', on: (w) => !!w.encounters, other: true, feel: (_, c, o) => o ? Math.max(-1, Math.min(1, o.v * (across(c.x - o.x) * Math.cos(o.a) + (c.y - o.y) * Math.sin(o.a)) / (Math.hypot(across(c.x - o.x), c.y - o.y) + 1e-6) / BRISK)) : 0 },
  { name: 'bicho: anda a morder', on: (w) => !!w.encounters, other: true, feel: (w, _, o) => o ? Math.max(0, 1 - (w.tick - o.struck) / FIERCE) : 0 },
  { name: 'bicho: opinião', on: (w) => !!w.encounters, other: true, feel: (w, c, o) => o ? w.regard ? w.regard(c, hue(o)) : c.memory.views[hue(o)]! : 0 },
  { name: 'bicho: cor nova', on: (w) => !!w.encounters, other: true, feel: (_, c, o) => o ? 1 - c.memory.known[hue(o)]! : 0 },
  { name: 'erva: aqui', on: (w) => !!w.grass, feel: (w, c) => w.grass!.lawn[tileAt(c.x, c.y)]! },
  // De que lado há mais, à frente: positivo é o lado para onde vira a saída `virar` quando é positiva.
  { name: 'erva: lado', on: (w) => !!w.grass, feel: (w, c) => greener(w.grass!.lawn, c) },
  // Alguém da minha cor está a morder outro bicho, que não eu.
  { name: 'caçada: perto', on: (w) => !!w.company, feel: (w) => w.call[0] },
  { name: 'caçada: lado', on: (w) => !!w.company, feel: (w) => w.call[1] },
  // O cardume com comida a que se chega, mais próximo, para qualquer lado: no mar sente-se à volta, e não só à frente.
  { name: 'cardume: perto', on: (w) => !!w.depths, feel: (w) => w.glint[0] },
  { name: 'cardume: lado', on: (w) => !!w.depths, feel: (w) => w.glint[1] },
  // A toca mais próxima, para qualquer lado, caiba-se lá ou não: conhece-se o sítio, e não só o que se tem à frente.
  { name: 'toca: perto', on: (w) => !!w.burrows, feel: (w) => w.mouth[0] },
  { name: 'toca: lado', on: (w) => !!w.burrows, feel: (w) => w.mouth[1] },
  // Quanto cheira aqui, ao chão: aos da minha cor, contando comigo, e a todas as outras juntas.
  { name: 'cheiro: meus', on: (w) => !!w.marks, feel: (w) => w.whiff[0] },
  { name: 'cheiro: outros', on: (w) => !!w.marks, feel: (w) => w.whiff[1] },
  // A comichão das que tenho, e as que se veem no vizinho.
  { name: 'carraças: minhas', on: (w) => !!w.cleaning, feel: (w, c) => w.itch(c) },
  { name: 'bicho: carraças', on: (w) => !!w.cleaning, other: true, feel: (_, _c, o) => o ? o.mites : 0 },
  // O que o vento traz de longe, e o lado de onde ele sopra, tanto mais forte quanto mais cheira.
  { name: 'no vento: fruta', on: (w) => !!w.air, feel: (w) => w.waftage[0] },
  { name: 'no vento: fruta, lado', on: (w) => !!w.air, feel: (w) => w.waftage[1] },
  { name: 'no vento: carne', on: (w) => !!w.air, feel: (w) => w.waftage[2] },
  { name: 'no vento: carne, lado', on: (w) => !!w.air, feel: (w) => w.waftage[3] },
  { name: 'no vento: caçadores', on: (w) => !!w.air?.hunt, feel: (w) => w.waftage[4] },
  { name: 'no vento: caçadores, lado', on: (w) => !!w.air?.hunt, feel: (w) => w.waftage[5] },
  // O mais próximo dos frutos que enterrou, por muito longe que esteja: lembra-se, não o vê.
  { name: 'despensa: perto', on: (w) => !!w.larder, feel: (w) => w.cache[0] },
  { name: 'despensa: lado', on: (w) => !!w.larder, feel: (w) => w.cache[1] },
  // Quão cheia tem a barriga. Sem isto ninguém podia aprender a parar.
  { name: 'barriga: cheia', on: (w) => w.stomach, feel: (_, c) => filled(c.belly) / c.holds },
  // A temperatura do próprio corpo: negativa com frio, positiva com calor. A meio de cada lado é onde começa a fazer mal.
  { name: 'o meu calor', on: (w) => w.warmth, feel: (_, c) => Math.max(-1, Math.min(1, c.temp / 2)) },
  // Se o cheiro da comida que lhe serve está a subir ou a descer desde os últimos pensamentos. Não diz para que lado é.
  { name: 'cheiro da comida: sobe ou desce', on: (w) => w.perfume, feel: (w) => w.whiffed[1] },
  // Quanto barulho dos outros há, e de onde vem. Não diz de quem é. Com muito barulho próprio ouve-se pouco.
  { name: 'barulho: quanto', on: (w) => !!w.noise, feel: (w) => w.noise!.heard[0] },
  { name: 'barulho: lado', on: (w) => !!w.noise, feel: (w) => w.noise!.heard[1] },
  { name: 'barulho: frente', on: (w) => !!w.noise, feel: (w) => w.noise!.heard[2] },
  // Quanto se grita à volta, de que lado, e que parte são vozes da minha cor. Não diz porquê.
  { name: 'grito: quanto', on: (w) => !!w.shout, feel: (w) => w.shout!.heard[0] },
  { name: 'grito: lado', on: (w) => !!w.shout, feel: (w) => w.shout!.heard[1] },
  { name: 'grito: da minha cor', on: (w) => !!w.shout, feel: (w) => w.shout!.heard[2] },
  // O calor de um fogo por perto, e de onde vem. Não diz que queima.
  { name: 'fogo: quanto', on: (w) => !!w.fire, feel: (w) => w.fire!.felt[0] },
  { name: 'fogo: lado', on: (w) => !!w.fire, feel: (w) => w.fire!.felt[1] },
  { name: 'fogo: frente', on: (w) => !!w.fire, feel: (w) => w.fire!.felt[2] },
  // O que aprendeu da cor da fruta mais próxima, de −1 (fez-lhe mal) a 1. Nenhum outro sentido fala da cor da fruta.
  { name: 'fruta: opinião', on: (w) => !!w.poison, feel: (w) => w.poison!.opinion },
  // Quem me gerou, enquanto sou cria, e quem me está a morder uma cria, tanto mais forte quanto maior for o gene de ficar. Não dizem o que fazer.
  { name: 'bicho: quem me gerou, perto', on: (w) => !!w.raising, feel: (w) => w.raising!.parent[0] },
  { name: 'bicho: quem me gerou, lado', on: (w) => !!w.raising, feel: (w) => w.raising!.parent[1] },
  { name: 'bicho: quem me gerou, frente', on: (w) => !!w.raising, feel: (w) => w.raising!.parent[2] },
  { name: 'bicho: morde-me a cria, perto', on: (w) => !!w.raising, feel: (w) => w.raising!.threat[0] },
  { name: 'bicho: morde-me a cria, lado', on: (w) => !!w.raising, feel: (w) => w.raising!.threat[1] },
  { name: 'bicho: morde-me a cria, frente', on: (w) => !!w.raising, feel: (w) => w.raising!.threat[2] },
  // Quanto ar lhe falta, a quem está no mar, e de que lado há mais: positivo é o lado para onde vira a saída `virar` quando é positiva.
  { name: 'ar na água: falta', on: (w) => !!w.seaAir, feel: (w, c) => w.seaAir!.short(w, c) },
  { name: 'ar na água: lado', on: (w) => !!w.seaAir, feel: (w, c) => w.seaAir!.side(w, c) },
  // O mais próximo dos que se lembra, por ter havido comida entre os dois. Não diz se deu ou se levou, nem o que fazer.
  { name: 'bicho: conhecido, perto', on: (w) => !!w.faces, feel: (w) => w.faces!.felt[0] },
  { name: 'bicho: conhecido, lado', on: (w) => !!w.faces, feel: (w) => w.faces!.felt[1] },
  { name: 'bicho: conhecido, frente', on: (w) => !!w.faces, feel: (w) => w.faces!.felt[2] },
];
