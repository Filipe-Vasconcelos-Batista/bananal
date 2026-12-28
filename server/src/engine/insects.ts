import { AREA, DAY, YEAR } from './config.ts';
import type { Rng } from './rng.ts';

/**
 * Os enxames. Milhares de insetos com cérebro custavam demais, por isso o indivíduo é o enxame: um ponto no mapa com operárias, mel e
 * quatro genes, sem cérebro nenhum. Evolui quando se divide. Tudo se conta em energia, a mesma dos bichos: o que entra num enxame sai
 * de uma flor, de um fruto podre ou de carne, e o que um bicho lá come é exatamente o que o enxame perde.
 *
 * - dieta: 0 vive do néctar das bananeiras, 1 vive dos restos. A meio faz mal as duas coisas.
 * - ferrão: cada dentada num enxame custa uma picada, que tira o mesmo a qualquer corpo. As operárias que picam gastam mais.
 * - cor: não faz nada. Os bichos só distinguem seis famílias de cores.
 * - mel: que parte do que sobra guarda, em vez de crescer. Serve para o inverno, e é o que há de melhor para quem o roubar.
 */
export const BUG = { diet: 0, sting: 1, colour: 2, hoard: 3 } as const;
export type BugGenes = [diet: number, sting: number, colour: number, hoard: number];
export const FAMILIES = 6;
/** Família da cor, de 0 a 5: o vermelho está ao meio da primeira. */
export const familyOf = (colour: number): number => Math.floor(colour * FAMILIES + 0.5) % FAMILIES;

export interface Swarm { id: number; x: number; y: number; /** operárias e mel, em energia */ size: number; honey: number; genes: BugGenes; /** Jeito para o estrume, só onde há escaravelhos (ver beetles.ts). */ roll?: number; /** Jeito para fiar, só onde há teias (ver webs.ts). */ web?: number; born: number; /** Quem picou por último, e quando. Só para mostrar: não se guarda. */ hit?: { id: number; tick: number } }
/** O dado é só desta regra. `quiet` diz, por zona da ilha, há quantos verões seguidos ninguém lá poliniza. */
export interface Insects { rng: [number, number, number, number]; next: number; swarms: Swarm[]; quiet: number[]; /** último ano em que uma zona sem polinizadores foi notícia */ hushed: number; /** se já se contou dos mentirosos */ liars: boolean }

/** Quantos enxames cabem, quantos há quando a ilha nasce, e abaixo de quantos o vento os traz mais depressa. */
export const MAX_SWARMS = 240 * AREA, FOUNDERS = 80 * AREA, FEW = 12 * AREA;
/** Por ronda: o vento traz um enxame qualquer cerca de duas vezes por ano, e muitas mais se houver poucos. */
export const BLOWN = 0.003 * AREA, RESCUE = 0.05;
/** De quantos em quantos instantes os enxames comem, crescem e se dividem, todos ao mesmo tempo. */
export const ROUND = 20;
/** Operárias com que se divide, com que chega um enxame trazido pelo vento, e abaixo das quais acaba. */
export const SPLIT = 60, ARRIVES = 20, LEAST = 3;
/** Uma dentada não chega ao ninho: estas operárias ficam sempre, e o enxame pode recompor-se. */
export const NEST = 15;
/** O mel que cabe num enxame que só pense nisso. */
export const JAR = 80;
/** Até onde vão à procura de flores, e de restos. */
export const NECTAR_REACH = 130, SCRAP_REACH = 110;
/** Quanto gasta cada unidade de operárias por instante, e o que lhe somam, no máximo, o ferrão e o mel que se guarda. */
export const KEEP = 0.0007, STING_KEEP = 0.2, HOARD_KEEP = 0.2;
/** Quem não encontra nem um quarto do que gasta, como quem vive das flores no inverno, fica em casa e gasta só esta parte. */
export const ASLEEP = 0.25;
/** Néctar que uma árvore pode dar por ronda, no auge, e enxame com que dá metade dele. */
export const NECTAR = 1.4, HALF = 40;
/** Parte das próprias operárias que um enxame só de restos consegue comer numa ronda. */
export const APPETITE = 0.06;
/** Uma banana conta como resto quando já passou do ponto (1 no ponto, 2 podre). */
export const STALE = 1.5;
/** Fruta que dá uma árvore sem ninguém por perto, e com tudo polinizado, em vezes a de sempre. A média de uma ilha fica perto de 1. */
export const ALONE = 0.7, SERVED = 1.2;
export const pollen = (served: number | undefined): number => served === undefined ? 1 : ALONE + (SERVED - ALONE) * served;

/** Jeito para as flores e para os restos: quem fica a meio só tem um quarto de cada. */
export const nectarSkill = (g: BugGenes): number => (1 - g[BUG.diet]) ** 2, scrapSkill = (g: BugGenes): number => g[BUG.diet] ** 2;
/** O jeito de um enxame para as flores e para os restos, já sem o que dá ao estrume e à teia. */
export const nectarOf = (s: Swarm): number => nectarSkill(s.genes) * (1 - (s.roll ?? 0)) * (1 - (s.web ?? 0)), scrapOf = (s: Swarm): number => scrapSkill(s.genes) * (1 - (s.roll ?? 0)) * (1 - (s.web ?? 0));
/** O que gasta numa ronda em que ganhou `got`. */
export const spends = (s: Swarm, got: number, cold: number): number => { const all = swarmUpkeep(s) * ROUND * cold; return got < all / 4 ? all * ASLEEP : all; };
/** No inverno das flores não vale a pena mudar de sítio à procura delas. */
export const homely = (g: BugGenes, open: number): boolean => open < 0.1 && g[BUG.diet] < 0.5;
/** Se há o que morder: mel, ou operárias fora do ninho. */
export const edible = (s: Swarm): boolean => s.honey > 0.01 || s.size > NEST;
export const swarmUpkeep = (s: Swarm): number => s.size * KEEP * (1 + STING_KEEP * s.genes[BUG.sting] + HOARD_KEEP * s.genes[BUG.hoard]);
/** Flores abertas, de 0 a pouco mais de 1: quase nada no inverno, e poucas numa seca. */
export const bloom = (growth: number): number => Math.max(0, Math.min(1.5, (growth - 0.6) / 0.75));

/** O que tira uma dentada: o mel alimenta muito, e as operárias um pouco mais do que um corpo pequeno gasta a mordê-las, e menos do que gasta um grande. */
export const CRUMB = 0.09, GULP = 1;
/** O que custa uma picada do ferrão no máximo, a qualquer corpo. */
export const STING = 0.3;
/** Um enxame vê-se a metade da distância de um fruto. Sem isto tapava a fruta que cai à volta dele. */
export const FAINT = 4;
/** Raio de um enxame, para quem lhe quer morder. */
export const SPREAD = 8;

/** A opinião de um bicho sobre cada família de cores, de −1 a 1. */
export type Hunch = number[];
/** Quanto conta cada dentada, e o ganho que já convence por inteiro. */
export const LESSON = 0.06, FULL_GAIN = 0.25;
/** Parte que se esquece por dia. */
export const FADE = 0.2;
export const felt = (net: number): number => Math.max(-1, Math.min(1, net / FULL_GAIN));
export function heed(h: Hunch, family: number, net: number): void { h[family]! += LESSON * (felt(net) - h[family]!); }
/** Uma vez por ronda. */
const KEPT = (1 - FADE) ** (ROUND / DAY);
export function fade(h: Hunch): void { for (let i = 0; i < FAMILIES; i++) h[i]! *= KEPT; }

const STEP = 0.08, HUE_STEP = 0.03;
const unit = (v: number): number => Math.max(0, Math.min(1, v));
/** O ferrão começa baixo, e o resto quase ao acaso. */
export const wildBug = (rng: Rng): BugGenes => [rng.next(), rng.range(0, 0.3), rng.next(), rng.range(0, 0.8)];
export const mutateBug = (g: BugGenes, rng: Rng): BugGenes => g.map((v, i) => {
  if (!rng.chance(0.5)) return v;
  const n = v + rng.gauss() * (i === BUG.colour ? HUE_STEP : STEP); return i === BUG.colour ? n - Math.floor(n) : unit(n);
}) as BugGenes;

/** Notícias. Zonas de 800 por 750, e quantas árvores tem de ter uma para contar. */
export const ZONE_W = 800, ZONE_H = 750, ZONE_TREES = 8;
/** Abaixo desta parte de flores servidas uma zona está calada. É notícia ao segundo verão, e no máximo uma vez em cada dez anos. */
export const HUSH = 0.1, HUSH_SUMMERS = 2, HUSH_EVERY = 10;
/** Uma cor avisa quando tem pelo menos tantos enxames e a maior parte pica a sério. Mentirosos são os da mesma cor que quase não picam. */
export const WARNS = { swarms: 8, share: 0.6, sting: 0.5, harmless: 0.1, liars: 3 } as const;
/** Por família: quantos enxames há, quantos picam a sério e quantos mentem. */
export function warnings(swarms: readonly Swarm[]): { n: number; armed: number; harmless: number; warns: boolean }[] {
  const f = Array.from({ length: FAMILIES }, () => ({ n: 0, armed: 0, harmless: 0, warns: false }));
  for (const s of swarms) { const k = f[familyOf(s.genes[BUG.colour])]!, v = s.genes[BUG.sting]; k.n++; if (v >= WARNS.sting) k.armed++; else if (v < WARNS.harmless) k.harmless++; }
  for (const k of f) k.warns = k.n >= WARNS.swarms && k.armed >= k.n * WARNS.share;
  return f;
}
export const yearOf = (tick: number): number => Math.floor(tick / YEAR);
