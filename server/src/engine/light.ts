import type { Flora } from './flora.ts';
import { F, MEAN } from './flora.ts';
import { CROWN } from './wings.ts';
import { W } from './config.ts';
import { across, GLOBE } from './round.ts';

/**
 * A luz. Cada árvore vive da que apanha, e reparte-a: paga o tronco, paga a copa, e o que sobra é fruta e sementes leves. Uma copa densa apanha
 * mais luz e gasta mais, sobretudo na seca. Uma árvore mais alta do que a vizinha tira-lhe parte da luz, tanta mais quanto mais perto está, mais
 * densa é a copa e maior é a diferença de altura. Ninguém é premiado por ser alto: um tronco só rende se houver alguém ao lado.
 *
 * O frio estraga a fruta que ainda não foi comida, na copa ou no chão, e menos a de casca grossa.
 *
 * São dois genes, a altura do tronco e a densidade da copa, de 0 a 1. Nascem todas a meio. A altura é a mesma das folhas que se comem (ver
 * leaves.ts), quando há as duas regras: aí é aqui que se paga, e não lá.
 */
/** Quanto escurece uma copa a ganhar densidade. A densidade a meio tapa 63% da luz, no máximo 86%. */
const MURK = 2;
/** Parte da luz que uma copa desta densidade não deixa passar. */
export const blocks = (crown: number): number => 1 - Math.exp(-MURK * crown);
/** O mesmo em vezes a de uma copa do meio: é também o que apanha para si e a sombra que faz no chão. */
export const catches = (crown: number): number => blocks(crown) / blocks(0.5);
/** Folhas que tem uma copa desta densidade, em vezes a do meio. */
export const foliage = (crown: number): number => 2 * crown;
/** Distância entre troncos a que uma árvore deixa de fazer sombra a outra: o sol anda baixo boa parte do dia, e a sombra vai além da copa. */
export const REACH = 4 * CROWN;
/** Diferença de altura em que uma vizinha passa de tapar metade do que podia para tapar três quartos, a dividir por 1,1. */
const SOFT = 0.2;
/** Parte da luz que uma vizinha tira a uma árvore: `rise` é quanto a vizinha é mais alta. Sem degraus: duas da mesma altura tapam-se a meias. */
export const shades = (away: number, crown: number, rise: number): number => Math.max(0, 1 - away / REACH) * blocks(crown) / (1 + Math.exp(-rise / SOFT));
/** O que custam o tronco e a copa mais altos e mais densos possíveis, em partes da luz que apanha uma copa do meio ao sol. */
export const TRUNK = 0.3, LEAFY = 0.5;
/** Quanto mais custa a copa durante uma seca. */
export const THIRSTY = 0.5;
export interface Spent { /** a luz que apanha, em vezes a de uma copa do meio ao sol */ caught: number; trunk: number; crown: number; /** o que sobra para fruta e sementes */ left: number }
/** As contas de uma árvore a que chega a parte `light` da luz. O que não chega para o tronco e para a copa não dá fruta nenhuma. */
export function spend(tall: number, crown: number, light: number, dry: boolean, /** quantas vezes mais custa manter o que tem: só nas que ainda crescem (ver sapling.ts) */ keep = 1): Spent {
  const caught = catches(crown) * light, trunk = TRUNK * tall * keep, leafy = LEAFY * crown * (dry ? 1 + THIRSTY : 1) * keep;
  return { caught, trunk, crown: leafy, left: Math.max(0, caught - trunk - leafy) };
}
/** Parte do que sobra à nascença que fica por árvore: a ilha enche-se logo no primeiro ano, umas tapam as outras, há sementes que vão no vento e fruta que gela. Com isto, nos primeiros dois anos há perto de 18% mais fruta por gelar do que sem a regra: acertou-se antes de as sementes leves passarem a ser menos. */
export const CROWDED = 0.65;
/** Parte do que sobra que vai para sementes leves: nada com a polpa a meio, um quarto a meio caminho, tudo sem polpa nenhuma. Essa não faz fruta e só depende do vento. */
export const adrift = (pulp: number): number => Math.max(0, 1 - 2 * pulp) ** 2;
/** Se quase nada do que lhe sobra é fruta: menos de um décimo. */
export const fruitless = (genes: Flora = MEAN): boolean => adrift(genes[F.pulp]!) > 0.9;
/** A parte das árvores quase sem fruta que é notícia. Os genes de uma ilha a nascer são ao acaso, e já dão perto de uma em cada dez. */
export const FEW = 0.2;

export interface Shaded { x: number; y: number; tall?: number; crown?: number }
/** Um número que sai do sítio da árvore, e que não muda enquanto ela viver. */
const lot = (t: Shaded): number => Math.imul(Math.round(t.x * 64) ^ Math.imul(Math.round(t.y * 64), 0x9e3779b1), 0x85ebca6b) >>> 0;
/**
 * Que parte da luz chega a cada árvore. Só para as experiências, com `astray` as mesmas sombras existem, mas cada uma cai numa árvore ao acaso,
 * sempre a mesma: as contas da ilha são iguais, e ser mais alta do que a vizinha não serve de nada.
 */
export function lightOn(trees: readonly Shaded[], astray = false): Float64Array {
  const lit = new Float64Array(trees.length).fill(1), order = trees.map((_, i) => i).sort((a, b) => trees[a]!.x - trees[b]!.x || a - b);
  for (let p = 0; p < order.length; p++) for (let q = p + 1; q < order.length; q++) {
    const i = order[p]!, j = order[q]!, a = trees[i]!, b = trees[j]!; if (b.x - a.x >= REACH) break;
    const away = Math.hypot(b.x - a.x, b.y - a.y); if (away >= REACH) continue; const rise = b.tall! - a.tall!;
    lit[i]! *= 1 - shades(away, b.crown!, rise); lit[j]! *= 1 - shades(away, a.crown!, -rise);
  }
  // Num mundo que dá a volta, as da borda leste e as da oeste também se tapam.
  if (GLOBE) for (let p = 0; p < order.length && trees[order[p]!]!.x < REACH; p++) for (let q = order.length - 1; q > p; q--) {
    const i = order[p]!, j = order[q]!, a = trees[i]!, b = trees[j]!; if (b.x - a.x <= W - REACH) break;
    const away = Math.hypot(across(b.x - a.x), b.y - a.y); if (away >= REACH) continue; const rise = b.tall! - a.tall!;
    lit[i]! *= 1 - shades(away, b.crown!, rise); lit[j]! *= 1 - shades(away, a.crown!, -rise);
  }
  if (!astray) return lit;
  const by = trees.map((t, i) => ({ i, at: lot(t) })).sort((a, b) => a.at - b.at || a.i - b.i), out = new Float64Array(lit.length);
  by.forEach(({ i }, k) => { out[i] = lit[by[(k + 1) % by.length]!.i]!; }); return out;
}

/** Temperatura de fora abaixo da qual gela (ver warmth.ts). Na metade fria da ilha no inverno, e quase só no sítio mais frio no verão. */
export const FREEZING = -1;
/** De quantos em quantos instantes se vê que fruta gelou, a parte que se estraga por instante e por unidade abaixo disso sem casca, e quanto a casca protege. */
export const NIP = 20, BITE = 0.01, RIND = 3;
/** A probabilidade de um fruto com esta casca se estragar num instante com esta temperatura. */
export const frosted = (outside: number, husk: number): number => BITE * Math.max(0, FREEZING - outside) * Math.exp(-RIND * husk);

export interface Thicket { /** o dado das alturas e das copas */ rng: [number, number, number, number]; /** o que sobrava em média a uma árvore quando a ilha nasceu: vale a fruta de sempre */ par: number; /** se já foi notícia haver muitas árvores quase sem fruta */ told: boolean }
export const copyThicket = (t: Thicket): Thicket => ({ ...t, rng: [...t.rng] });
