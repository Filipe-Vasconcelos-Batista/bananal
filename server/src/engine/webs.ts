/**
 * As teias. Só há onde há enxames (ver insects.ts). Um enxame pode herdar jeito para fiar, e perde na mesma medida o que ganhava nas flores, nos restos e no estrume. Quem fia fica no
 * seu sítio e apanha operárias dos outros enxames que passem perto. Não sai nada do ar: o que come foi tirado a outro, e uma parte perde-se.
 *
 * O ferrão serve de alguma coisa contra uma teia: quem pica bem solta-se mais vezes. Mais nada livra ninguém: uma aranha também cai na teia de
 * outra. No princípio não caía, e isso era um escudo. Em sete anos 95 em cada 100 enxames da Novena já fiavam o bastante para ficarem a salvo.
 *
 * Primeiro fazem-se todas as contas, com os enxames como estavam, e só depois se tira e se dá: ninguém come primeiro por estar primeiro na lista.
 *
 * Começa a zero em todos. Se aparecerem muitos, há menos quem vá às flores, e as árvores dão menos fruta. Ninguém disse às teias onde ficar.
 */
import { APPETITE, BUG, LEAST, type Swarm } from './insects.ts';
import { W } from './config.ts';
import { across, lon, GLOBE } from './round.ts';
/** Até onde chega uma teia. */
export const SPAN = 100;
/** O que aproveita do que apanha. */
export const KEEPS = 0.6;
/** A maior parte das operárias que um enxame pode perder para teias numa ronda, e quanto o ferrão no máximo o livra. */
export const SNARED = 0.01, FREES = 0.7;
/** É notícia quando há pelo menos estes enxames a viver sobretudo disto. */
export const TRADE = 0.5, GUILD = 5;
export interface Webs { told: boolean; /** quanto se apanhou desde o começo, em energia */ caught: number }
export const noWebs = (): Webs => ({ told: false, caught: 0 });
/** Tira às presas o que as teias apanharam, e devolve o que cada enxame ganhou com isso, pela ordem da lista. */
export function snare(v: Webs, all: readonly Swarm[]): Float64Array {
  const got = new Float64Array(all.length), cells = new Map<number, number[]>(), at = (x: number, y: number) => Math.floor(y / SPAN) * 4096 + Math.floor(x / SPAN), lost = new Float64Array(all.length);
  const spins = all.flatMap((s, i) => (s.web ?? 0) >= 0.02 && s.size >= LEAST ? [i] : []); if (!spins.length) return got;
  /** Quanto se pode tirar a cada um nesta ronda. */
  const spare = all.map((s, i) => { const n = s.size <= LEAST ? 0 : SNARED * (s.size - LEAST) * (1 - FREES * s.genes[BUG.sting]); if (n > 0) { const k = at(s.x, s.y), c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]); } return n; });
  const asks: [web: number, prey: number, n: number][] = [], asked = new Float64Array(all.length);
  for (const i of spins) {
    const s = all[i]!, near: number[] = []; let there = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (const j of cells.get(GLOBE ? at(lon(s.x + x * SPAN, 0, W), s.y) + y * 4096 : at(s.x, s.y) + y * 4096 + x) ?? []) if (j !== i && across(all[j]!.x - s.x) ** 2 + (all[j]!.y - s.y) ** 2 < SPAN * SPAN) { near.push(j); there += spare[j]!; }
    const want = there > 0 ? Math.min(APPETITE * s.web! * s.size / KEEPS, there * s.web!) : 0; if (want <= 0) continue; for (const j of near) { const n = want * spare[j]! / there; asks.push([i, j, n]); asked[j]! += n; }
  }
  // Se várias teias quiserem mais do que um enxame pode perder, repartem o que há.
  for (const [i, j, n] of asks) { const real = n * Math.min(1, spare[j]! / asked[j]!); lost[j]! += real; got[i]! += real * KEEPS; } all.forEach((s, i) => { if (lost[i]) { s.size -= lost[i]!; v.caught += lost[i]!; } }); return got;
}
