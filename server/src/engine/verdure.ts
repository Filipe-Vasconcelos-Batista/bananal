import { F, type Flora } from './flora.ts';
import { DAY, SEA, TH, TW, YEAR } from './config.ts';
import { column, westOf, eastOf, fromColumn, toColumn } from './round.ts';

/**
 * A terra nua. No princípio não há em terra árvore, erva nem raiz: só rocha e areia. Um verde rasteiro pega nas margens molhadas, ao pé de água que já
 * tenha algas, e avança casa a casa, mais depressa onde há humidade. É pouca comida, mas é alguma, e chega antes de tudo o resto.
 *
 * Onde o verde vive muito tempo faz-se solo, e só no solo pegam a erva, as raízes e as árvores. As primeiras sementes traz-nas o mar, de longe em longe.
 */
/** A hipótese, a cada volta, de o verde pegar numa margem com algas ao lado, e de passar de uma casa para a do lado onde está tudo molhado. */
export const LANDS = 0.00006, WALKS = 0.02;
/** Anos em que só há vida no mar: até lá o verde não pega em margem nenhuma. */
export const SEAFIRST = 2;
/** Quanto tem de haver numa casa para passar às vizinhas, e com quanto começa. */
export const GROWN = 0.4, SPORE = 0.02;
/** Quanto cresce por volta, e a energia de uma casa inteira: menos de metade da das algas. */
export const PACE = 0.03, THIN = 6;
/** A distância à água, em casas, a que a humidade cai para um terço, e a que resta longe dela. */
export const REACH = 7, DRIEST = 0.12;
/** A parte do que falta ao solo que se faz por dia, com o verde cheio. Com o solo por fazer abaixo de `ROCKY` ainda é rocha, e a partir de `ROOTED` já pega uma árvore. */
export const MAKES = 0.006, ROCKY = 0.12, ROOTED = 0.3;
/** Sementes que o mar traz, por ilha e por dia, enquanto houver poucas árvores: a maior parte cai onde não pega. */
export const WASHED = 1.5 * DAY / YEAR;
/** A que distância do mar elas caem, em casas. */
export const STRAND = 3;

export interface Verdure { /** o verde e o solo de cada casa, de 0 a 1 */ film: Float32Array; soil: Float32Array; /** o dado é só desta regra */ rng: [number, number, number, number]; /** o que já foi notícia */ told: { green: boolean; tree: boolean; half: boolean }; /** Só onde as árvores descendem de uma primeira planta: se já foi notícia haver troncos e haver fruta. */ first?: { trunk: boolean; fruit: boolean } }
export type SavedVerdure = Omit<Verdure, 'film' | 'soil'> & { film: string; soil: string };

/**
 * A primeira planta. Sem esta regra, a primeira semente que o mar traz é já de uma bananeira com tronco e fruta. Com ela é de uma planta que não tem quase
 * nada: rasteira, sem fruto, de folha rala e raiz curta. Larga sementes leves, e só o vento as leva. O tronco, a copa, a raiz funda e a fruta têm de
 * aparecer depois, com os erros das cópias, e todas as árvores da ilha descendem dela. Se morrerem todas, o mar há de trazer outra.
 */
export const HERB = { pulp: 0, husk: 0, root: 0.2, tall: 0, crown: 0.15 } as const;
/** Altura a partir da qual se diz que tem tronco, e quantas têm de o ter (ou de dar fruta) para ser notícia. */
export const TRUNKED = 0.5, SEVERAL = 5;
/** Os genes da primeira planta. Os que não custam nada, a cor, o clima e a época, ficam como o acaso os deu. */
export const herb = (wild: Flora): Flora => wild.map((v, i) => i === F.pulp ? HERB.pulp : i === F.husk ? HERB.husk : i === F.root ? HERB.root : i === F.perfume ? 0 : v);

/** A humidade de cada casa de terra: conta a distância à água, doce ou salgada. */
export function dampness(elevation: Float32Array, sea: number, fresh: Uint8Array | undefined): Float32Array {
  const far = new Uint8Array(elevation.length).fill(255), line: number[] = [], out = new Float32Array(elevation.length); for (let i = 0; i < far.length; i++) if (elevation[i]! <= sea || fresh?.[i]) { far[i] = 0; line.push(i); }
  for (let n = 0; n < line.length; n++) {
    const i = line[n]!, d = far[i]! + 1; if (d > 60) break;
    for (const j of [westOf(i), eastOf(i), i - TW, i + TW]) if (j >= 0 && j < far.length && far[j]! > d) { far[j] = d; line.push(j); }
  }
  for (let i = 0; i < out.length; i++) if (far[i]) out[i] = DRIEST + (1 - DRIEST) * Math.exp(-(far[i]! - 1) / REACH);
  return out;
}
/** O que o solo deixa render à terra: nada enquanto é rocha. */
export const yielding = (soil: number): number => soil < ROCKY ? 0 : soil;
/** Se há mar a menos de `STRAND` casas. */
export function byTheSea(elevation: Float32Array, i: number, sea = SEA): boolean {
  const x = i % TW, y = Math.floor(i / TW); for (let b = Math.max(0, y - STRAND); b <= Math.min(TH - 1, y + STRAND); b++) for (let a = fromColumn(x - STRAND); a <= toColumn(x + STRAND, TW - 1); a++) if (elevation[b * TW + column(a)]! <= sea) return true; return false;
}
