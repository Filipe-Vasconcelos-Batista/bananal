import { AREA, TILE, TW, TH, W, H } from './config.ts';
import { SLIME } from './brine.ts';
import { SCHOOL, type Depths, type Shoal } from './depths.ts';
import type { Rng } from './rng.ts';
import { across, lon, column, GLOBE } from './round.ts';

/**
 * Cardumes vivos. Sem esta regra um cardume é comida que volta a crescer sozinha, e no mar há almoços grátis. Com ela, o indivíduo é o cardume, como o
 * enxame nos insetos: come o plâncton da água onde está, gasta energia, parte-se em dois quando cresce e acaba quando passa fome. O que uma boca lhe
 * tira é peixe que comeu plâncton. As algas agarradas ao fundo ficam para os bichos que as rapam.
 *
 * O plâncton é o que o sol faz crescer no mar largo, onde não há fundo a que uma alga se agarre. É pequeno de mais para qualquer bicho o comer, e é por ele que quase toda a luz do mar chega a uma boca.
 * Cresce com o sol de cada estação, menos quando a cinza tapa o céu, e com os sais, onde eles contam.
 *
 * Os três genes começam a zero em todos, só mudam quando um cardume se divide, e todos custam:
 * - foge: quanto se afasta de quem lhe mordeu há pouco, para as rochas se vir alguma. Ter com que fugir gasta sempre um pouco, e fugir gasta mais.
 * - junto: quanto se aperta. No meio de muitos falha-se mais, e quem vai no meio também come menos.
 * - fundo: que parte anda em baixo, onde só chega quem mergulha. Lá quase não chega luz, por isso só a parte de cima é que come.
 */
export const FISH = { flee: 0, tight: 1, deep: 2 } as const;
export type FishGenes = [flee: number, tight: number, deep: number];
export interface Living extends Shoal { genes: FishGenes; /** quem lhe mordeu por último: onde estava, e quando */ bx: number; by: number; bt: number }
/** O número do próximo cardume, e as notícias já dadas. */
export interface Fishery { next: number; told: string[] }

/** Quantos cabem. Muito antes disso costuma faltar o plâncton. */
export const MOST = 30 * AREA;
/** Energia com que se divide, com que começa um trazido pela corrente, e abaixo da qual acaba. */
export const SPLIT = 120, ARRIVES = 40, LEAST = 4;
/** O que gasta por instante cada unidade de energia, e o que lhe somam os genes no máximo. */
export const KEEP = 0.0003, FLEE_KEEP = 0.15, TIGHT_KEEP = 0.05;
/** Parte de si que consegue comer numa ronda, onde há muito plâncton, e quanto disso fica no corpo. */
export const APPETITE = 0.1, TURNS = 0.5;
/** A energia do plâncton de uma casa cheia: metade da das algas que cobrem um fundo baixo, espalhada por muito mais mar. E quanto há onde a regra chega. */
export const SOUP = 6, AT_FIRST = 0.5;
/** Quantas vezes mais depressa do que uma alga presa ao fundo se renova o plâncton: é pequeno, e divide-se em dias. */
export const QUICK = 2;
/** Em quantas casas come em cada ronda. */
export const MOUTHS = 6;
/** Quanto falha quem morde num cardume todo apertado, e quanto menos ele come. */
export const DAZZLE = 0.7, CROWDED = 0.35;
/** Quanto falha quem o procura no meio de algas cerradas. */
export const SHELTER = 0.7;
/** Poucos peixes espalhados dão muito trabalho: com este valor de peixe falha-se metade das vezes, e quanto menos restam mais se falha. É por isso que quase nunca se come o último. */
export const SCATTERED = 60;
/** A corrente traz ovos do mar largo, um cardume por dia, enquanto houver menos do que estes. */
export const STRAYS = 4;
/** A parte que nunca desce, com o gene no máximo. */
export const LEFT_UP = 0.1;
/** Quanto anda por ronda à procura de comida, quanto anda a fugir com o gene no máximo, durante quantos instantes foge, e o que gasta então por ronda. */
export const ROAM = 9, DASH = 26, SCARED = 120, SPRINT = 0.012;
/** Notícia: tantos cardumes, com este valor médio de um gene. */
export const SCHOOLS = 8, SHOWS = 0.3;

const STEP = 0.08, unit = (v: number): number => Math.max(0, Math.min(1, v));
export const mutateFish = (g: FishGenes, rng: Rng): FishGenes => g.map((v) => rng.chance(0.5) ? unit(v + rng.gauss() * STEP) : v) as FishGenes;
export const isLiving = (s: Shoal): s is Living => (s as Living).genes !== undefined;
/** A parte da dentada que apanha alguma coisa: menos quando restam poucos, menos num cardume apertado, e menos no meio das algas (`cover`, de 0 a 1), que ele próprio vai comendo. */
export const hits = (s: Shoal, cover = 0): number => isLiving(s) ? (s.top + s.low) / (s.top + s.low + SCATTERED) * (1 - DAZZLE * s.genes[FISH.tight]) * (1 - SHELTER * cover) : 1;
/** Reparte a energia entre a superfície e o fundo, como manda o gene. */
export function settle(s: Living): void { const all = s.top + s.low; s.low = all * s.genes[FISH.deep] * (1 - LEFT_UP); s.top = all - s.low; }
export const newcomer = (id: number, x: number, y: number, a: number): Living => ({ id, x, y, a, top: ARRIVES, low: 0, genes: [0, 0, 0], bx: 0, by: 0, bt: -1e9 });

const at = (x: number, y: number): number => Math.min(TH - 1, Math.max(0, Math.floor(y / TILE))) * TW + (GLOBE ? column(Math.floor(x / TILE)) : Math.min(TW - 1, Math.max(0, Math.floor(x / TILE))));
const EDGE = 12;
export interface Sea { tick: number; beat: number; soup: Float32Array; /** onde as algas precisam de sais, devolve à água os do que comeu */ back?: ((i: number, energy: number) => void) | null; /** as rochas do fundo, uma marca por casa */ rock: Uint8Array; /** se nesta casa há água do mar */ wet: (i: number) => boolean; /** onde pode começar um cardume novo */ shore: readonly number[]; /** se já é altura de a corrente trazer um, quando há poucos */ due: boolean }

/** Uma ronda de um cardume. Diz se continua vivo. */
export function live(s: Living, sea: Sea, rng: Rng): boolean {
  const g = s.genes, reach = SCHOOL * (1 - 0.5 * g[FISH.tight]), want = APPETITE * s.top * (1 - CROWDED * g[FISH.tight]) / MOUTHS;
  let got = 0, best = 0, tx = 0, ty = 0, rx = 0, ry = 0, rock = false;
  for (let k = 0; k < MOUTHS; k++) {
    const a = rng.next() * 6.2832, d = reach * Math.sqrt(rng.next()), i = at(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d); if (!sea.wet(i)) continue;
    const p = sea.soup[i]!, eaten = Math.min(p * SOUP, want * p / (p + SLIME)); if (eaten <= 0) continue; sea.soup[i] = Math.max(0, p - eaten / SOUP); got += eaten * TURNS; sea.back?.(i, eaten);
  }
  const all = s.top + s.low, spent = all * KEEP * sea.beat * (1 + FLEE_KEEP * g[FISH.flee] + TIGHT_KEEP * g[FISH.tight]), scared = g[FISH.flee] > 0 && sea.tick - s.bt < SCARED;
  s.top += got - spent - (scared ? all * SPRINT * g[FISH.flee] : 0); if (s.top + s.low < LEAST) return false; settle(s);
  // Olha para três lados e vai para onde houver mais que comer. Com que comer, deixa-se levar.
  for (let k = 0; k < 3; k++) { const a = rng.next() * 6.2832, d = SCHOOL * rng.range(1, 3), x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d, i = at(x, y), v = sea.wet(i) ? sea.soup[i]! : 0; if (v > best) { best = v; tx = x; ty = y; } if (sea.rock[i] && !rock) { rock = true; rx = x; ry = y; } }
  let go = 3; if (scared && sea.rock[at(s.x, s.y)]) go = 0; else if (scared) { s.a = rock ? Math.atan2(ry - s.y, rx - s.x) : Math.atan2(s.y - s.by, across(s.x - s.bx)) + rng.gauss() * 0.3; go = DASH * g[FISH.flee]; } else if (got < spent * 1.5) { go = ROAM; if (best > 0) s.a = Math.atan2(ty - s.y, tx - s.x); } else s.a += rng.gauss() * 0.3;
  for (let k = 0; k < 4; k++) {
    const x = lon(s.x + Math.cos(s.a) * go, EDGE, W - EDGE), y = Math.max(EDGE, Math.min(H - EDGE, s.y + Math.sin(s.a) * go));
    if (sea.wet(at(x, y))) { s.x = x; s.y = y; return true; } s.a += rng.range(1, 2.5);
  }
  // Ficou em seco, sem água à volta: a maré leva-o para o mar mais perto, se o houver.
  if (!sea.wet(at(s.x, s.y))) s.top *= 0.8; return true;
}
/** Uma ronda de todos. */
export function shoaling(d: Depths, f: Fishery, sea: Sea, rng: Rng): void {
  const young: Living[] = [], full: Living[] = [], list = d.shoals.filter(isLiving); let n = list.length;
  const alive = list.filter((s) => {
    if (!live(s, sea, rng)) { n--; return false; }
    if (s.top + s.low >= SPLIT) full.push(s);
    return true;
  });
  for (const s of full) {
    // Não cabendo mais, o cardume mais fraco junta-se ao que ia dividir-se. Assim continuam a mudar com as gerações, mesmo com o mar cheio.
    if (n >= MOST) { const weak = alive.reduce<Living | null>((w, o) => o !== s && o.top + o.low < (w ? w.top + w.low : SPLIT / 2) ? o : w, null); if (!weak) continue; alive.splice(alive.indexOf(weak), 1); s.top += weak.top + weak.low; n--; }
    n++; s.top /= 2; s.low /= 2; const k: Living = { ...s, id: f.next++, a: rng.next() * 6.2832, genes: mutateFish(s.genes, rng) }; settle(k); young.push(k);
  }
  d.shoals = [...alive, ...young];
  if (n < STRAYS && sea.due && sea.shore.length) { const i = rng.pick(sea.shore); d.shoals.push(newcomer(f.next++, (i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, rng.next() * 6.2832)); }
}
export const meanFish = (shoals: readonly Shoal[], k: number): number => { const l = shoals.filter(isLiving); return l.length ? l.reduce((a, s) => a + s.genes[k]!, 0) / l.length : 0; };
