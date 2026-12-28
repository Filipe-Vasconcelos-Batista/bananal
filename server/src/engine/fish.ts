import { AREA, TILE, TW, TH, W, H, YEAR } from './config.ts';
import { SLIME, THIN } from './brine.ts';
import { SCHOOL, type Depths, type Shoal } from './depths.ts';
import type { Rng } from './rng.ts';

/**
 * Cardumes vivos. Sem esta regra um cardume é comida que volta a crescer sozinha, e no mar há almoços grátis. Com ela, o indivíduo é o cardume, como o
 * enxame nos insetos: come as algas da água onde está, gasta energia, parte-se em dois quando cresce e acaba quando passa fome. O que uma boca lhe
 * tira é peixe que comeu algas, e as algas que ele come são as mesmas que os bichos rapam.
 *
 * Os três genes começam a zero em todos, só mudam quando um cardume se divide, e todos custam:
 * - foge: quanto se afasta de quem lhe mordeu há pouco, para as rochas se vir alguma. Ter com que fugir gasta sempre um pouco, e fugir gasta mais.
 * - junto: quanto se aperta. No meio de muitos falha-se mais, e quem vai no meio também come menos.
 * - fundo: que parte anda em baixo, onde só chega quem mergulha. Lá não há algas, por isso só a parte de cima é que come.
 */
export const FISH = { flee: 0, tight: 1, deep: 2 } as const;
export type FishGenes = [flee: number, tight: number, deep: number];
export interface Living extends Shoal { genes: FishGenes; /** quem lhe mordeu por último: onde estava, e quando */ bx: number; by: number; bt: number }
/** O número do próximo cardume, e as notícias já dadas. */
export interface Fishery { next: number; told: string[]; /** Só num mundo que já tinha cardumes: os antigos, que crescem do nada, vão-se apagando até aqui. */ until?: number }

/** Quantos cabem. Muito antes disso costumam faltar as algas. */
export const MOST = 40 * AREA;
/** Energia com que se divide, com que começa um trazido pela corrente, e abaixo da qual acaba. */
export const SPLIT = 40, ARRIVES = 25, LEAST = 4;
/** O que gasta por instante cada unidade de energia, e o que lhe somam os genes no máximo. */
export const KEEP = 0.0007, FLEE_KEEP = 0.15, TIGHT_KEEP = 0.05;
/** Parte de si que consegue comer numa ronda, onde há muitas algas, e quanto disso fica no corpo. */
export const APPETITE = 0.1, TURNS = 0.5;
/** Em quantas casas come em cada ronda. */
export const MOUTHS = 6;
/** Quanto falha quem morde num cardume todo apertado, e quanto menos ele come. */
export const DAZZLE = 0.7, CROWDED = 0.35;
/** Quanto falha quem o procura no meio de algas cerradas. */
export const SHELTER = 0.7;
/** Poucos peixes espalhados dão muito trabalho: com este valor de peixe falha-se metade das vezes, e quanto menos restam mais se falha. É por isso que quase nunca se come o último. */
export const SCATTERED = 40;
/** A corrente traz ovos do mar largo, um cardume por dia, enquanto houver menos do que estes. */
export const STRAYS = 4;
/** A parte que nunca desce, com o gene no máximo. */
export const LEFT_UP = 0.1;
/** Quanto anda por ronda à procura de comida, quanto anda a fugir com o gene no máximo, durante quantos instantes foge, e o que gasta então por ronda. */
export const ROAM = 9, DASH = 26, SCARED = 120, SPRINT = 0.012;
/** Notícia: tantos cardumes, com este valor médio de um gene. */
export const SCHOOLS = 8, SHOWS = 0.3;

/**
 * Num mundo onde já se vivia de peixe grátis, tirá-lo de um dia para o outro matava em poucos dias quase todos os que viviam dele (ver docs/ideias.md). Por isso apaga-se
 * em linha reta, durante estes anos: os cardumes antigos ficam como eram, no mar fundo, mas cabe neles cada vez menos e crescem cada vez mais devagar. Ao lado deles
 * começam uns poucos vivos, no mar baixo, um por cada tantos antigos.
 */
export const WEAN = 20 * YEAR, SEEDED = 4;
export const leftOver = (f: Fishery, tick: number): number => f.until === undefined ? 0 : Math.max(0, Math.min(1, (f.until - tick) / WEAN));
const STEP = 0.08, unit = (v: number): number => Math.max(0, Math.min(1, v));
export const mutateFish = (g: FishGenes, rng: Rng): FishGenes => g.map((v) => rng.chance(0.5) ? unit(v + rng.gauss() * STEP) : v) as FishGenes;
export const isLiving = (s: Shoal): s is Living => (s as Living).genes !== undefined;
/** A parte da dentada que apanha alguma coisa: menos quando restam poucos, menos num cardume apertado, e menos no meio das algas (`cover`, de 0 a 1), que ele próprio vai comendo. */
export const hits = (s: Shoal, cover = 0): number => isLiving(s) ? (s.top + s.low) / (s.top + s.low + SCATTERED) * (1 - DAZZLE * s.genes[FISH.tight]) * (1 - SHELTER * cover) : 1;
/** Reparte a energia entre a superfície e o fundo, como manda o gene. */
export function settle(s: Living): void { const all = s.top + s.low; s.low = all * s.genes[FISH.deep] * (1 - LEFT_UP); s.top = all - s.low; }
export const newcomer = (id: number, x: number, y: number, a: number): Living => ({ id, x, y, a, top: ARRIVES, low: 0, genes: [0, 0, 0], bx: 0, by: 0, bt: -1e9 });

const at = (x: number, y: number): number => Math.min(TH - 1, Math.max(0, Math.floor(y / TILE))) * TW + Math.min(TW - 1, Math.max(0, Math.floor(x / TILE)));
const EDGE = 12;
export interface Sea { tick: number; beat: number; algae: Float32Array; /** onde as algas precisam de sais, devolve à água os do que comeu */ back?: ((i: number, energy: number) => void) | null; /** as rochas do fundo, uma marca por casa */ rock: Uint8Array; /** se nesta casa há água do mar */ wet: (i: number) => boolean; /** onde pode começar um cardume novo */ shore: readonly number[]; /** se já é altura de a corrente trazer um, quando há poucos */ due: boolean }

/** Uma ronda de um cardume. Diz se continua vivo. */
export function live(s: Living, sea: Sea, rng: Rng): boolean {
  const g = s.genes, reach = SCHOOL * (1 - 0.5 * g[FISH.tight]), want = APPETITE * s.top * (1 - CROWDED * g[FISH.tight]) / MOUTHS;
  let got = 0, best = 0, tx = 0, ty = 0, rx = 0, ry = 0, rock = false;
  for (let k = 0; k < MOUTHS; k++) {
    const a = rng.next() * 6.2832, d = reach * Math.sqrt(rng.next()), i = at(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d), v = sea.algae[i]!; if (v <= 0 || !sea.wet(i)) continue;
    const took = Math.min(v, want / THIN * v / (v + SLIME)); sea.algae[i] = v - took; got += took * THIN * TURNS; sea.back?.(i, took * THIN);
  }
  const all = s.top + s.low, spent = all * KEEP * sea.beat * (1 + FLEE_KEEP * g[FISH.flee] + TIGHT_KEEP * g[FISH.tight]), scared = g[FISH.flee] > 0 && sea.tick - s.bt < SCARED;
  s.top += got - spent - (scared ? all * SPRINT * g[FISH.flee] : 0); if (s.top + s.low < LEAST) return false; settle(s);
  // Olha para três lados e vai para onde houver mais algas. Com que comer, deixa-se levar.
  for (let k = 0; k < 3; k++) { const a = rng.next() * 6.2832, d = SCHOOL * rng.range(1, 3), x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d, i = at(x, y), v = sea.wet(i) ? sea.algae[i]! : 0; if (v > best) { best = v; tx = x; ty = y; } if (sea.rock[i] && !rock) { rock = true; rx = x; ry = y; } }
  let go = 3; if (scared && sea.rock[at(s.x, s.y)]) go = 0; else if (scared) { s.a = rock ? Math.atan2(ry - s.y, rx - s.x) : Math.atan2(s.y - s.by, s.x - s.bx) + rng.gauss() * 0.3; go = DASH * g[FISH.flee]; } else if (got < spent * 1.5) { go = ROAM; if (best > 0) s.a = Math.atan2(ty - s.y, tx - s.x); } else s.a += rng.gauss() * 0.3;
  for (let k = 0; k < 4; k++) {
    const x = Math.max(EDGE, Math.min(W - EDGE, s.x + Math.cos(s.a) * go)), y = Math.max(EDGE, Math.min(H - EDGE, s.y + Math.sin(s.a) * go));
    if (sea.wet(at(x, y))) { s.x = x; s.y = y; return true; } s.a += rng.range(1, 2.5);
  }
  // Ficou em seco, sem água à volta: a maré leva-o para o mar mais perto, se o houver.
  if (!sea.wet(at(s.x, s.y))) s.top *= 0.8; return true;
}
/** Uma ronda de todos. */
export function shoaling(d: Depths, f: Fishery, sea: Sea, rng: Rng): void {
  const young: Living[] = [], old = d.shoals.filter((s) => !isLiving(s)), list = d.shoals.filter(isLiving); let n = list.length;
  const alive = list.filter((s) => {
    if (!live(s, sea, rng)) { n--; return false; }
    if (s.top + s.low >= SPLIT && n < MOST) { n++; s.top /= 2; s.low /= 2; const k: Living = { ...s, id: f.next++, a: rng.next() * 6.2832, genes: mutateFish(s.genes, rng) }; settle(k); young.push(k); }
    return true;
  });
  d.shoals = [...old, ...alive, ...young];
  if (n < STRAYS && sea.due && sea.shore.length) { const i = rng.pick(sea.shore); d.shoals.push(newcomer(f.next++, (i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, rng.next() * 6.2832)); }
}
export const meanFish = (shoals: readonly Shoal[], k: number): number => { const l = shoals.filter(isLiving); return l.length ? l.reduce((a, s) => a + s.genes[k]!, 0) / l.length : 0; };
