import { TW } from './config.ts';

/**
 * As rochas do fundo. Não se põem no mapa ao acaso: onde o fundo cai a pique há pedra com fendas, e onde é plano há areia. Um vulcão faz encostas íngremes, e por
 * isso deixa recifes. Quando a terra muda, elas mudam com ela.
 *
 * Numa fenda cabe um tanto de peixe, e o que não couber fica cá fora. Só lá chega quem for pequeno. Quem lá vive está a salvo, mas à sombra crescem
 * menos algas. Nenhum bicho sente as rochas, nem lhes dizemos que há lá peixe: vê o que estiver de fora.
 */
/** A parte do mar baixo que é rocha: a mais íngreme. */
export const ROCKY = 0.2;
/** O peixe que cabe nas fendas de um sítio, em energia. */
export const ROOM = 45;
/** Quem tem até este raio entra nas fendas todas, e a partir deste em nenhuma. */
export const SLIPS = 5, STUCK = 8;
/** Quanto crescem as algas à sombra das rochas. */
export const SHADE = 0.6;
/** A parte das fendas a que este corpo não chega. */
export const barred = (r: number): number => Math.max(0, Math.min(1, (r - SLIPS) / (STUCK - SLIPS)));
/** O que este corpo ainda pode apanhar de um cardume com `v`, conforme haja rocha ou não. */
export const outside = (v: number, rock: boolean, r: number): number => rock ? Math.max(0, v - ROOM * barred(r)) : v;

/** Uma marca por casa: as mais íngremes do mar baixo. */
export function rocksOf(e: Float32Array, shallow: readonly number[]): Uint8Array {
  const out = new Uint8Array(e.length); if (!shallow.length) return out;
  const steep = Float32Array.from(shallow, (i) => { let m = 0; for (const k of [1, -1, TW, -TW]) { const o = e[i + k]; if (o !== undefined) m = Math.max(m, Math.abs(o - e[i]!)); } return m; });
  const least = steep.slice().sort()[Math.min(shallow.length - 1, Math.floor(shallow.length * (1 - ROCKY)))]!; shallow.forEach((i, k) => { if (steep[k]! >= least && steep[k]! > 0) out[i] = 1; }); return out;
}
