import { stuffier } from './giants.ts';
import { ALGA, ALGA_LIFE, DAY, MEAT, MEAT_LIFE, SEA, TH, TILE, TW, W } from './config.ts';
import { G } from './genome.ts';
import { packRelief, unpackRelief } from './geography.ts';
import type { Creature, World } from './world.ts';
import { lon, GLOBE } from './round.ts';

/**
 * O ar que há na água. O mar respira pela superfície: ganha ar onde há vento e ondas, mais nos baixios abertos do que nos fundos e nas enseadas paradas. Água quente
 * guarda menos. De dia as algas dão-lhe algum. O que apodrece gasta-o, e apodrece mais depressa com o calor.
 *
 * Quase sempre há que chegue. Mas a cinza dos vulcões, que em terra aduba o chão, no mar aduba as algas miúdas que andam na água. Crescem enquanto houver adubo, e quando
 * ele se acaba, ou a cinza no céu lhes tira a luz, morrem quase todas ao mesmo tempo. Apodrecem, e a água fica sem ar. Uma erupção pequena estraga uma mancha de mar. Uma que
 * tape o céu espalha cinza por todo ele. Ninguém marca datas: é a conta entre o que entra e o que se gasta.
 *
 * Quem vive na água respira dela, na medida do gene `agua`, e o resto cá de cima. Um corpo grande precisa de mais ar do que um pequeno, e quem se apressa mais do que quem está
 * quieto. Quando não chega, perde saúde. Em terra e no ar a água não faz falta a ninguém.
 *
 * O gene `sangue` começa a 0 em todos. É sangue que agarra o ar mesmo quando há pouco: com ele chega menos, e fazê-lo gasta energia todos os dias, haja ou não falta de ar.
 * Quem está na água sente quanto lhe falta e de que lado há mais. Esses sentidos nascem sem ligação nenhuma, e não dizem o que fazer.
 */
/** Casas de lado de cada mancha de água, e quantas manchas há de cada lado do mapa. */
export const PLOT = 5, CW = Math.ceil(TW / PLOT), CH = Math.ceil(TH / PLOT);
/** De quantos em quantos instantes se faz a conta. A meio, para nunca calhar com a geologia da estação. */
export const EVERY = DAY / 8, HALFWAY = EVERY / 2;
/** O ar que cabe na água a meio do calor, e o que isso perde por cada unidade a mais. Na mais fria cabe o dobro da mais quente, como na de verdade. */
export const HOLDS = 0.75, LOSES = 0.25;
/** A parte do ar que falta que entra por volta com o vento todo em água baixa e aberta, a parte disso que entra sem vento nenhum, e quantas vezes menos entra no mar mais fundo. */
export const WAVES = 0.2, CALM = 0.25, DEEPER = 6;
/** O que passa por volta de uma mancha para cada uma das do lado: a corrente. */
export const DRIFTS = 0.04;
/** O adubo de uma casa coberta de cinza grossa. */
export const ASH = 1;
/** As algas miúdas que há sempre, quanto crescem por volta à luz do meio-dia, e o adubo com que só crescem metade. */
export const SPECK = 0.002, GROWS = 0.35, HUNGRY = 0.04;
/** A parte delas que morre por volta com adubo, e a que morre a mais sem ele. */
export const DIES = 0.01, STARVES = 0.06;
/** A parte do que apodrece que se desfaz por volta, a que assenta no fundo sem gastar ar, e o que volta a ser adubo. */
export const ROTS = 0.05, SINKS = 0.01, RETURNS = 0.5;
/** O ar que gasta o que apodrece, e o que as algas dão por volta ao meio-dia. */
export const TAKES = 16, GIVES = 0.12;
/** Quanto do que apodrece vem de uma unidade de energia de carne ou de algas soltas, e o que as algas presas ao fundo largam por volta. */
export const CORPSE = 0.00025, SHEDS = 0.0003;
/** O ar que gasta por volta um corpo do meio que só respire na água. */
export const DRAWS = 0.0005;
/** O ar de que precisa um corpo do meio a andar a meio do que pode. */
export const NEED = 0.2;
/** A saúde que perde por instante quem não tem ar nenhum e só respira na água. Com um terço em falta, quem está bem alimentado ainda aguenta. */
export const HURTS = 0.006;
/** A parte do ar de que precisa que o gene dispensa, no máximo, e o que gasta a mais o corpo parado. */
export const GRABS = 0.7, KEEP = 0.12;
/** Uma mancha com menos do que isto não tem ar. É notícia quando são tantas seguidas, em parte do mar todo, e acaba quando já quase não há. */
export const GONE = 0.1, WIDE = 1 / 8, OVER = 1 / 40;

export interface Choked { at: number; dead: number }
export interface SavedSeaAir { air: string; food: string; bloom: string; rot: string; now: Choked | null }
/** O ar que a água segura com este calor, de −1 a 1. */
export const holdsAt = (heat: number): number => HOLDS - LOSES * heat;
/** O ar de que um corpo precisa: conforme o tamanho e a força com que anda, de 0 a 1, o ritmo a que vive e o sangue que tem. */
export const needs = (size: number, force: number, tempo: number, blood: number): number => NEED * (size > 1 ? 1.5 * stuffier(size) : 0.5 + size) * (0.75 + 0.5 * force) * tempo * (1 - GRABS * blood);
export const plotAt = (x: number, y: number): number => Math.min(CH - 1, Math.max(0, Math.floor(y / TILE / PLOT))) * CW + Math.min(CW - 1, Math.floor(lon(x, 0, W - 1) / TILE / PLOT));
const plotOf = (i: number): number => Math.floor(i / TW / PLOT) * CW + Math.floor(i % TW / PLOT);

export class SeaAir {
  /** Por mancha: o ar, o adubo na água, as algas miúdas e o que está a apodrecer. */
  air: Float32Array; food: Float32Array; bloom: Float32Array; rot: Float32Array;
  /** Desde quando há um mar sem ar, e quantos matou, ou null. */
  now: Choked | null = null;
  /** Só para experiências, e não se guarda: falta o ar na mesma, mas não faz mal a ninguém. E o ar de outra ilha, volta a volta, em vez do que esta teria. */
  harmless = false; tape: (() => Float32Array) | null = null;
  /** A parte de mar de cada mancha, a fundura média dele, quanto está aberta, e as casas de mar. Vem do relevo: não se guarda. */
  sea = new Float32Array(CW * CH); private deep = new Float32Array(CW * CH); private open = new Float32Array(CW * CH); private tiles: number[] = []; private key = '';
  private next = new Float32Array(CW * CH);
  constructor() { const n = CW * CH; this.air = new Float32Array(n); this.food = new Float32Array(n); this.bloom = new Float32Array(n); this.rot = new Float32Array(n); }

  /** A água começa com o ar que lhe cabe. */
  fill(w: World): void { this.chart(w); for (let k = 0; k < this.air.length; k++) this.air[k] = holdsAt(this.warmth(w, k)); }
  save(): SavedSeaAir { return { air: packRelief(this.air), food: packRelief(this.food), bloom: packRelief(this.bloom), rot: packRelief(this.rot), now: this.now && { ...this.now } }; }
  static load(s: SavedSeaAir): SeaAir { const a = new SeaAir(); a.air = unpackRelief(s.air); a.food = unpackRelief(s.food); a.bloom = unpackRelief(s.bloom); a.rot = unpackRelief(s.rot); a.now = s.now && { ...s.now }; return a; }

  private warmth(w: World, k: number): number { return w.climate ? w.heat((k % CW + 0.5) * PLOT * TILE, Math.min(TH - 1, (Math.floor(k / CW) + 0.5) * PLOT) * TILE) : 0; }
  /** Onde há mar, e como é. Só se refaz quando a terra ou o mar mudam. */
  private chart(w: World): void {
    const key = `${w.landRev} ${w.sea}`; if (key === this.key) return; this.key = key;
    const { sea, deep, open } = this, e = w.terrain.elevation, all = new Float32Array(sea.length); this.tiles = []; sea.fill(0); deep.fill(0); open.fill(0);
    for (let i = 0; i < e.length; i++) { const k = plotOf(i); all[k]!++; if (e[i]! <= w.sea) { sea[k]!++; deep[k]! += w.sea - e[i]!; this.tiles.push(i); } }
    for (let k = 0; k < sea.length; k++) { if (sea[k]) deep[k]! /= sea[k]!; sea[k]! /= all[k]!; }
    // Fora do mapa é mar aberto.
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) n += x + a < 0 || y + b < 0 || x + a >= CW || y + b >= CH ? 1 : sea[(y + b) * CW + x + a]!; open[y * CW + x] = n / 9; }
  }
  /** Cai cinza grossa nesta parte de uma casa de mar. */
  ash(i: number, much: number): void { this.food[plotOf(i)]! += ASH * much / (PLOT * PLOT); }

  /** Madeira que apodrece nesta casa de mar. */
  decay(i: number, much: number): void { this.rot[plotOf(i)]! += much / (PLOT * PLOT); }

  step(w: World): void { if (w.tick % EVERY === HALFWAY) this.turn(w); }
  /** Uma volta: o que entra, o que se gasta, e o que a corrente leva para o lado. */
  private turn(w: World): void {
    this.chart(w); const { air, food, bloom, rot, sea, deep, open } = this, mats = w.brine!.algae, shed = SHEDS / (PLOT * PLOT), { light } = w, wind = w.wind.force ** 2, gives = this.next.fill(0);
    if (this.tape) { air.set(this.tape()); this.look(w); return; }
    for (const i of this.tiles) if (mats[i]) { const k = plotOf(i); rot[k]! += shed * mats[i]!; gives[k]! += mats[i]! / (PLOT * PLOT); }
    this.carrion(w); this.breathing(w);
    for (let k = 0; k < air.length; k++) {
      if (!sea[k]) { food[k] = bloom[k] = rot[k] = 0; air[k] = 1; continue; }
      const heat = this.warmth(w, k), fast = 2 ** heat, n = food[k]!, scarce = HUNGRY / (n + HUNGRY), b = bloom[k]! + SPECK;
      const grown = Math.min(n, GROWS * b * light * (1 - scarce)), dies = bloom[k]! * (DIES + STARVES * scarce);
      // Sem ar também apodrece, mas devagar.
      const gone = rot[k]! * ROTS * fast * (0.3 + 0.7 * air[k]! / (air[k]! + 0.1)), enters = WAVES * (CALM + (1 - CALM) * wind) * open[k]! / (1 + (DEEPER - 1) * Math.min(1, deep[k]! / SEA));
      food[k] = n - grown + gone * RETURNS; bloom[k] = bloom[k]! + grown - dies; rot[k] = Math.max(0, rot[k]! * (1 - SINKS) + dies - gone);
      air[k] = Math.min(1, (air[k]! + enters * holdsAt(heat) + GIVES * light * (gives[k]! + bloom[k]!)) / (1 + enters + TAKES * gone / (air[k]! + 0.05)));
    }
    this.air = this.stir(air); this.food = this.stir(food); this.bloom = this.stir(bloom); this.rot = this.stir(rot); this.look(w);
  }
  /** O que morreu na água e ainda lá está desfaz-se nela, até à hora em que desaparece. */
  private carrion(w: World): void {
    w.litter((x, y, kind, energy) => { if (kind === MEAT || kind === ALGA) this.rot[plotAt(x, y)]! += energy * CORPSE * EVERY / (kind === MEAT ? MEAT_LIFE : ALGA_LIFE); });
  }
  private breathing(w: World): void { for (const c of w.creatures) { if (!w.atSea(c)) continue; const k = plotAt(c.x, c.y); this.air[k] = Math.max(0, this.air[k]! - DRAWS * (c.r / 9) ** 1.5 * w.aquaOf(c) * c.tempo); } }
  /** A corrente: cada mancha troca um pouco com as do lado, tanto mais quanto mais mar houver entre as duas. */
  private stir(v: Float32Array): Float32Array {
    const { sea } = this, out = v.slice(); const swap = (i: number, j: number): void => { const most = Math.min(sea[i]!, sea[j]!); if (!most) return; const q = DRIFTS * most * (v[i]! - v[j]!); out[i]! -= q; out[j]! += q; };
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const k = y * CW + x; if (x + 1 < CW) swap(k, k + 1); else if (GLOBE) swap(k, k - x); if (y + 1 < CH) swap(k, k + CW); } return out;
  }
  /** Quantas manchas de mar há, quantas estão sem ar, e o maior grupo destas que se tocam. */
  airless(): { all: number; none: number; block: number[] } {
    const { air, sea } = this, seen = new Uint8Array(air.length); let all = 0, none = 0, block: number[] = [];
    for (let k = 0; k < air.length; k++) {
      if (!sea[k]) continue; all++; if (air[k]! >= GONE) continue; none++; if (seen[k]) continue; const pool = [k]; seen[k] = 1;
      for (const i of pool) { const x = i % CW; for (const j of [x ? i - 1 : GLOBE ? i + CW - 1 : -1, x + 1 < CW ? i + 1 : GLOBE ? i - x : -1, i - CW, i + CW]) if (j >= 0 && j < air.length && !seen[j] && sea[j]! && air[j]! < GONE) { seen[j] = 1; pool.push(j); } }
      if (pool.length > block.length) block = pool;
    }
    return { all, none, block };
  }
  private look(w: World): void {
    const { all, none, block } = this.airless(); if (!all) return;
    if (!this.now && block.length >= WIDE * all) {
      this.now = { at: w.tick, dead: 0 }; const x = block.reduce((a, k) => a + k % CW, 0) / block.length, y = block.reduce((a, k) => a + Math.floor(k / CW), 0) / block.length;
      w.report('mar sem ar', { parte: Math.round(block.length / all * 100) }, Math.min(TW - 1, Math.floor((x + 0.5) * PLOT)), Math.min(TH - 1, Math.floor((y + 0.5) * PLOT)));
    } else if (this.now && none <= OVER * all) { w.report('ar voltou', { ha: w.tick - this.now.at, mortos: this.now.dead }); this.now = null; }
  }
  at(c: Creature): number { return this.air[plotAt(c.x, c.y)]!; }
  /** Quanto falta a este corpo, de 0 a 1, se estiver na água a fazer esta força. */
  lack(c: Creature, force: number): number { return Math.max(0, 1 - this.at(c) / needs(c.size, force, c.tempo, c.genome[G.blood]!)); }
  /** Um instante dentro da água do mar (quem chama vê se lá está, com a conta de `atSea`). Diz se morreu. */
  choke(w: World, c: Creature, force: number): boolean {
    if (this.harmless) return false; const lack = this.lack(c, force); if (!lack || !w.bruise(c, lack * w.aquaOf(c) * HURTS, 'ar')) return false;
    if (this.now) this.now.dead++; return true;
  }
  /** O que sente quem está na água: quanto lhe falta, parado, e de que lado há mais ar. */
  short(w: World, c: Creature): number { return w.atSea(c) ? this.lack(c, 0) * w.aquaOf(c) : 0; }
  side(w: World, c: Creature): number {
    if (!w.atSea(c)) return 0; const far = PLOT * TILE, dx = -Math.sin(c.a) * far, dy = Math.cos(c.a) * far; return this.air[plotAt(c.x + dx, c.y + dy)]! - this.air[plotAt(c.x - dx, c.y - dy)]!;
  }
}
