import { DAY, SEASON } from './config.ts';
import type { Parent } from './pollen.ts';

/**
 * As pinhas. Há pinheiros e banksias que não largam as sementes todas quando ficam prontas. Fecham algumas em pinhas coladas com resina, e ficam com elas na copa
 * anos seguidos. O calor de um incêndio derrete a resina, e as sementes caem depois, no chão que acabou de arder.
 *
 * As árvores ganham um gene, a `espera`, que começa a zero em todas: que parte da fruta e das sementes que iam dar fica fechada na copa. Não é fruta a mais. O que
 * se guarda não cai: não há quem o coma nem quem o leve, e não pega agora. Quem guarda tudo não dá mais nada a ninguém enquanto não houver fogo.
 *
 * Uma semente guardada envelhece, e ao fim de alguns anos morre. Se a árvore morrer de velha, à sombra ou de outra coisa que não o fogo, as pinhas vão com ela.
 *
 * Quando o fogo chega à árvore, morra ela ou não, as pinhas abrem todas. Meio dia depois, com o chão já frio, as sementes caem à volta do tronco, e o vento leva-as como leva as de
 * um fruto esquecido. Cada uma pega tantas vezes como pegaria se nunca tivesse sido guardada e ninguém a tivesse comido: não ganha força nenhuma por ter esperado, nem por cair em
 * cinza. O que encontra de diferente é o que o fogo deixou, e isso já estava nas outras regras: vizinhas a menos e luz a mais, e cinza onde o chão conta.
 *
 * Também pode ser um mau negócio. O fogo pode nunca vir, as irmãs caem todas no mesmo sítio e tapam-se umas às outras, e quem não guardou esteve a semear o tempo todo.
 */
/** Quantas estações dura viva uma semente fechada: são três anos. */
export const KEEPS = 12;
/** Quanto tempo passa desde que o fogo chega à árvore até as sementes caírem. */
export const COOLS = DAY / 2;
/** Durante quanto tempo se vê no mapa que uma árvore nasceu de uma pinha. */
export const FRESH = SEASON;
/** É notícia quando de um só fogo nascem pelo menos tantas árvores de pinhas. */
export const FLUSH = 5;

/** Sementes fechadas na mesma estação. As que têm pai, onde há pólen, vão uma a uma, com ele e com o instante em que se fizeram. */
export interface Cone { /** a estação, a contar do princípio */ s: number; n: number; at?: number; pa?: Parent }
/** O que uma árvore tinha guardado quando o fogo lhe chegou, à espera de que o chão arrefeça. */
export interface Fallen { ma: Parent; due: number; /** quando começou esse fogo */ since: number; cones: Cone[] }
/** Num ano: sementes que se fecharam, que morreram de velhas, que o fogo soltou, e árvores que delas nasceram. */
export type Waits = [kept: number, stale: number, freed: number, born: number];
/** O dado é só desta regra. */
export interface Cones { rng: [number, number, number, number]; fallen: Fallen[]; flush: { since: number; born: number } | null; told: boolean; year: Waits; last: Waits | null }
export const cones = (rng: Cones['rng']): Cones => ({ rng, fallen: [], flush: null, told: false, year: [0, 0, 0, 0], last: null });
export const copyCones = (k: Cones): Cones => ({ rng: [...k.rng], fallen: k.fallen.map((f) => ({ ...f, cones: f.cones.map((c) => ({ ...c })) })), flush: k.flush && { ...k.flush }, told: k.told, year: [...k.year], last: k.last && [...k.last] });

export const held = (all: readonly Cone[] | undefined): number => { let n = 0; for (const c of all ?? []) n += c.n; return n; };
export const seasonAt = (tick: number): number => Math.floor(tick / SEASON);
/** Fecha mais uma semente, feita em `at`. */
export function shut(all: Cone[], at: number, pa: Parent | null | undefined): void {
  const s = seasonAt(at), last = all[all.length - 1]; if (pa) all.push({ s, n: 1, at, pa }); else if (last && last.s === s && !last.pa) last.n++; else all.push({ s, n: 1 });
}
/** As que ainda estão vivas. */
export const alive = (all: readonly Cone[], tick: number): Cone[] => all.filter((c) => seasonAt(tick) - c.s < KEEPS);
