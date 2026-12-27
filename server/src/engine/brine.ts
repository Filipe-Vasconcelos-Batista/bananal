import { mouthOf } from './giants.ts';
import { SEA, TW } from './config.ts';
import { G, type Genome } from './genome.ts';
import { FIRST } from './origin.ts';

/**
 * A vida começa no mar. A terra nasce vazia: há um só antepassado, no mar baixo, e os primeiros bichos são todos cópias dele com pequenos erros, cérebro
 * incluído. Se morrerem todos sem pegar, vem outro antepassado, e outro, até um dos cérebros servir. Sair da água tem de ser inventado.
 *
 * O gene `patas` começa a 0 em todos e só aparece por mutação. Sem patas, em terra anda-se de rastos e cansa. Cada ponta delas ajuda logo, em linha
 * reta, sem degraus nem vales, e atrapalha um pouco na água. Ninguém ganha nada por sair do mar, a não ser o que lá houver para comer.
 */
/** Quantas cópias do antepassado nascem, e a probabilidade de nascer uma em cada instante. */
export const COPIES = 60, HATCH = 0.08;
/** Sem patas, a parte do passo que resta em terra, e o que o corpo gasta lá a mais. */
export const CRAWL = 0.2, TOIL = 0.6;
/** O que se perde de velocidade na água com o gene no máximo. */
export const DRAG = 0.25;
export const treads = (legs: number, water: boolean): number => water ? 1 - DRAG * legs : CRAWL + (1 - CRAWL) * legs;

/**
 * As algas do mar baixo: uma quantidade por casa, de 0 a 1, que cresce sozinha, como a erva em terra. Rapa-as quem lá nada devagar de boca fechada. O que
 * se tira cresce com a largura da boca, e não com o peso do corpo: ao contrário da erva, rendem mais, para o que o corpo gasta, a um pequeno do que a um grande.
 */
/** Algas que um corpo do meio (raio 9) rapa por instante numa casa cheia, energia de uma casa inteira, e com quanto já só rapa metade. */
export const SCRAPE = 0.012, THIN = 12, SLIME = 0.2;
/** Quanto crescem por volta. */
export const FILM = 0.035;
export const scrape = (r: number, v: number, slow: number): number => Math.min(v, SCRAPE * mouthOf(r) / 9 * slow * v / (v + SLIME));
/** A energia que vale. Tal como as algas soltas, rende mais a quem nada bem e menos a quem gosta de carne. */
export const yields = (swim: number, diet: number): number => THIN * (0.3 + 0.7 * swim) * (1 - 0.95 * diet * diet);

/** Energia que veio da fruta e das folhas, e a que veio de tudo. */
export type Basket = [trees: number, all: number];
/** Se vive sobretudo do que as árvores dão. O mínimo é o mesmo da erva. */
export const orchard = (b: Basket): boolean => b[1] >= 20 && b[0] * 2 > b[1];
/** Notícias: uma espécie com pelo menos tantos bichos, a maior parte em terra (ou de volta à água), vista durante estes dias. */
export const BAND = 12, ASHORE_DAYS = 12;
/** Só se diz que uma espécie voltou ao mar se quem viveu em terra tinha pelo menos estas patas, em média, e já só lhe restar esta parte delas. */
export const LEGGED = 0.3, SHRUNK = 0.5;

export interface Brine {
  /** O antepassado de agora, a espécie das suas cópias, quantas ainda faltam nascer, e quantos já houve. */
  eve: Genome | null; kin: number; left: number; tries: number;
  algae: Float32Array;
  /** Só nas ilhas em que o antepassado nasce sem cérebro. */
  bare?: true;
  /** Notícias já dadas, e há quantos dias se vê uma espécie de terra que vive das árvores. */
  told: { land: boolean; fruit: boolean; back: boolean }; days: number;
}
export type SavedBrine = Omit<Brine, 'eve' | 'algae'> & { eve: string | null; algae: string };

/** O corpo dos primeiros, a nadar na perfeição. */
export const SWIMMER: readonly number[] = FIRST.map((v, i) => i === G.aqua ? 1 : v);
/** Mar baixo encostado a terra. As casas de `shallow` mais altas já estão em seco, e não contam. */
export const coastOf = (shallow: readonly number[], elevation: Float32Array, sea = SEA): number[] => shallow.filter((i) => elevation[i]! <= sea && [1, -1, TW, -TW].some((k) => (elevation[i + k] ?? 0) > sea));
