import { barred } from './rocks.ts';
import { GLOBE } from './round.ts';

/**
 * Os recifes. Quem vive preso ao fundo (ver anchor.ts) faz concha enquanto lá está, e a concha fica depois de ele morrer. Onde vivem muitos, ano após ano, as
 * conchas juntam-se e fazem pedra. É assim que se fazem os recifes de coral e os bancos de ostras.
 *
 * Essa pedra é igual à outra (ver rocks.ts): tem fendas onde o peixe se esconde, e à sombra dela crescem menos algas. Numa fenda também cabe um bicho pequeno, e
 * uma boca grande não lhe chega. E a pedra agarra melhor do que a areia, por isso quem lá se prende solta-se com menos facilidade.
 *
 * O preço é de quem a faz: a concha custa energia, e o abrigo serve a toda a gente, até a quem não ajudou. O mar desfaz a pedra devagar. Um recife só dura se
 * continuar a haver quem lá viva.
 *
 * Onde o recife sobe, a pedra cresce por baixo de quem lá vive, até quase à tona. Se o mar descer, ou as ondas partirem a pedra e a empilharem, fica terra: a única que não veio nem da rocha
 * que empurra nem do fogo. O fundo puxa para onde estava, e as ondas gastam as pontas. Se um vulcão se afundar com um recife à volta, o recife pode ficar.
 */
/** A concha que um corpo de raio 10 faz num ano preso, onde 1 já é pedra; o mais que cabe numa casa; e a parte que o mar desfaz por ano. */
export const SHELL = 2.5, MOST = 3, WORN = 0.04;
/** De quanto em quanto tempo se conta o que cada um fez. */
export const LAYS = 60;
/** O que a concha custa, em parte do gasto parado, e quanto melhor a pedra agarra. */
export const LIME = 0.1, GRIP = 1.5;
/** Notícia: um recife com tantas casas de pedra de concha perto umas das outras. */
export const BIG = 6, NEAR = 3;
/** Onde o recife sobe (regra `atois`): quanto cresce por estação uma casa cheia de concha, a que distância da tona para, e quanto as ondas lhe põem por cima com pedra partida. */
export const RISES = 0.0015, LIP = 0.003, RUBBLE = 0.012;
/** Quão cheia de concha tem de estar uma casa, e quantas das oito à volta têm de ser pedra, para as ondas lá juntarem um ilhéu. */
export const FULL = 2, RINGED = 5;
/** Quanto tem o recife de ter subido numa casa para a terra que ali houver ser obra dele. */
export const OWN = 0.004;
/** Notícia: uma lagoa com este tamanho pelo menos, e que parte da margem tem de ser obra dos bichos para lhe chamar deles. */
export const LAGOON = 6, MADE = 0.5;
/**
 * A maior lagoa que o recife fechou: água do mar de onde já não se sai a direito para o mar aberto sem passar por terra ou por pedra quase à tona. Se a margem for sobretudo terra
 * que já lá estava é uma baía, e não conta. `lip` diz se uma casa fecha a água, e `made` se foi o recife que a pôs assim.
 */
export function lagoonOf(e: Float32Array, sea: number, tw: number, lip: (i: number) => boolean, made: (i: number) => boolean): { at: number; size: number; rim: number } | null {
  const n = e.length, th = n / tw, seen = new Uint8Array(n), shut = (i: number) => e[i]! > sea || lip(i); let best: { at: number; size: number; rim: number } | null = null;
  for (let s = 0; s < n; s++) {
    if (seen[s] || shut(s)) continue; const pool = [s], rim = new Set<number>(); seen[s] = 1; let open = false;
    for (let k = 0; k < pool.length; k++) { const i = pool[k]!, x = i % tw, y = Math.floor(i / tw); if (!GLOBE && (!x || x === tw - 1) || !y || y === th - 1) open = true; for (const j of [x ? i - 1 : GLOBE ? i + tw - 1 : -1, x < tw - 1 ? i + 1 : GLOBE ? i - tw + 1 : -1, y ? i - tw : -1, y < th - 1 ? i + tw : -1]) { if (j < 0) continue; if (shut(j)) rim.add(j); else if (!seen[j]) { seen[j] = 1; pool.push(j); } } }
    if (open || pool.length < LAGOON || best && pool.length <= best.size) continue; let ours = 0; for (const i of rim) if (made(i)) ours++; if (ours < rim.size * MADE) continue;
    best = { at: pool[Math.floor(pool.length / 2)]!, size: pool.length, rim: ours / rim.size };
  }
  return best;
}
export interface Growth { /** se já se deu por uma lagoa */ ring?: true;  /** quanto já subiu cada casa */ up: Map<number, number>; top: boolean; land: boolean }
export interface SavedReef { told: boolean; shells: [tile: number, lime: number][]; growth?: { up: [tile: number, much: number][]; top: boolean; land: boolean; ring?: true } }

export class Reef {
  told = false; /** muda quando aparece ou desaparece pedra */ rev = 0; readonly shells = new Map<number, number>(); /** Só onde o recife sobe. */ growth: Growth | null = null;
  /** Um corpo de raio `r` esteve aqui preso `part` de um ano. */
  lay(i: number, r: number, part: number): void { const was = this.shells.get(i) ?? 0, now = Math.min(MOST, was + SHELL * part * (r / 10) ** 2); this.shells.set(i, now); if (was < 1 && now >= 1) this.rev++; }
  /** O mar leva um pouco, durante `part` de um ano. */
  wear(part: number): void { const keep = (1 - WORN) ** part; for (const [i, was] of this.shells) { const now = was * keep; if (now < 0.01) this.shells.delete(i); else this.shells.set(i, now); if (was >= 1 && now < 1) this.rev++; } }
  /** As casas que já são pedra. */
  stone(): number[] { const out: number[] = []; for (const [i, v] of this.shells) if (v >= 1) out.push(i); return out.sort((a, b) => a - b); }
  /** O sítio com mais pedra de concha à volta, e quanta. */
  best(tw: number): [tile: number, n: number] { const all = this.stone(); let top: [number, number] = [-1, 0]; for (const i of all) { let n = 0; for (const k of all) if (Math.abs(k % tw - i % tw) <= NEAR && Math.abs(Math.floor(k / tw) - Math.floor(i / tw)) <= NEAR) n++; if (n > top[1]) top = [i, n]; } return top; }
  /** Uma estação a subir: o fundo cresce por baixo de quem lá vive. Debaixo de água para quase à tona, porque um coral não vive em seco. Só onde há muita pedra junta é que as ondas a partem e a deixam por cima. */
  rise(e: Float32Array, sea: number, tw: number): void {
    const g = this.growth; if (!g) return; const todo: [number, number][] = [];
    for (const [i, v] of this.shells) {
      if (v < 1 || e[i]! > sea) continue; let n = 0; if (v >= FULL) for (const d of [-tw - 1, -tw, -tw + 1, -1, 1, tw - 1, tw, tw + 1]) if ((this.shells.get(i + d) ?? 0) >= 1) n++;
      const much = Math.min(RISES * v / MOST, (n >= RINGED ? sea + RUBBLE : sea - LIP) - e[i]!); if (much > 0) todo.push([i, much]);
    }
    for (const [i, much] of todo) { e[i] = e[i]! + much; g.up.set(i, (g.up.get(i) ?? 0) + much); }
  }
  /** As casas que o recife levou quase até à tona, e as que já são terra por causa dele. */
  heights(e: Float32Array, sea: number): [top: number[], land: number[]] { const top: number[] = [], land: number[] = []; for (const [i, much] of this.growth?.up ?? []) if (much >= OWN) { if (e[i]! > sea) land.push(i); else if (e[i]! > sea - 2 * LIP) top.push(i); } return [top, land]; }
  save(): SavedReef { return { told: this.told, shells: [...this.shells].map(([i, v]) => [i, v]), ...(this.growth && { growth: { ...this.growth, up: [...this.growth.up].map(([i, v]) => [i, v]) } }) }; }
  static load(s: SavedReef): Reef { const r = new Reef(); r.told = s.told; for (const [i, v] of s.shells) r.shells.set(i, v); if (s.growth) r.growth = { up: new Map(s.growth.up), top: s.growth.top, land: s.growth.land, ...(s.growth.ring && { ring: true as const }) }; return r; }
}
/** A parte de um corpo de raio `small`, metido na pedra, a que uma boca de raio `big` chega. */
export const reaches = (small: number, big: number): number => 1 - barred(big) * (1 - barred(small));
