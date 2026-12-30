import { across, acrossTiles } from './engine/round.ts';
import { FITS } from './engine/burrows.ts';
import { radiusByte } from './engine/giants.ts';
import { voice } from './engine/shout.ts';
import { bared } from './engine/ambush.ts';
import { BANANA, DAY, H, SIZE, TILE, TW, W, YEAR } from './engine/config.ts';
import { STAGES } from './engine/childhood.ts';
import { KIT } from './engine/attacks.ts';
import { F } from './engine/flora.ts';
import { FRESH, held } from './engine/cones.ts';
import { code, shapeOf } from './engine/shape.ts';
import { SHOWN } from './engine/outcry.ts';
import { LEAST as HOLDS } from './engine/dams.ts';
import { NEARBY } from './engine/raising.ts';
import { FULLEST } from './engine/thirst.ts';
import { G } from './engine/genome.ts';
import { BUG, FAMILIES, familyOf, LEAST, type Swarm } from './engine/insects.ts';
import { platesOf } from './engine/plates.ts';
import { SPRING } from './engine/rivers.ts';
import { seasonOf } from './engine/geography.ts';
import { shareOf } from './engine/grass.ts';
import { darkShare } from './engine/night.ts';
import { LOW, TOP } from './engine/depths.ts';
import { felt } from './engine/marks.ts';
import { ROUGH } from './engine/moon.ts';
import { COOLS } from './engine/volcano.ts';
import { World, type Creature } from './engine/world.ts';
import { shares } from './engine/springs.ts';

/** Os rios e os lagos, quatro números por casa: qual é, para onde segue a água, as casas de terra que para ali escorrem, e o que há agora: 0 leito seco, 1 rio, 2 lago. Lido em web/src/water.ts. */
export function courses(w: World): number[] {
  const b = w.waters, now = w.now, out: number[] = []; if (!b || !now) return out;
  for (let i = 0; i < b.flow.length; i++) if (now.fresh[i] || b.down[i]! >= 0 && b.flow[i]! * FULLEST >= SPRING) out.push(i, b.down[i]!, Math.round(b.flow[i]!), now.fresh[i]!);
  return out;
}

/** Os leitos que a água largou, três números por casa: qual é, para onde corria (−1 num lago), e há quantas estações. Lido em web/src/water.ts. */
export const oldBeds = (w: World): number[] => w.geo ? w.geo.beds.map((v, k) => k % 3 === 2 ? seasonOf(w.tick) - v : v) : [];

const b64 = (b: Uint8Array): string => Buffer.from(b).toString('base64');
/** A terra tal como a página a desenha: um byte de altura e um de fertilidade por casa. De um lago manda-se a altura da água, para a página não pôr ondas do mar no fundo dele. Lembra-se de quando mudou cada casa, para mandar só o que falta a cada um. */
export class Ground {
  elevation = new Uint8Array(0); fertility = new Uint8Array(0); rev = 0;
  private at = new Uint32Array(0);
  constructor(w: World) { this.look(w); }
  look(w: World): this {
    const { terrain: t, waters, now } = w, e = Uint8Array.from(t.elevation, (v, i) => (now?.fresh[i] === 2 ? waters!.level[i]! + 0.01 : v) * 255), f = w.verdure ? clad(w, this.fertility) : Uint8Array.from(t.fertility, (v) => v * 255);
    if (!this.at.length) this.at = new Uint32Array(e.length); else { this.rev++; for (let i = 0; i < e.length; i++) if (e[i] !== this.elevation[i] || f[i] !== this.fertility[i]) this.at[i] = this.rev; }
    this.elevation = e; this.fertility = f; return this;
  }
  /** O que mudou depois desta volta, três números por casa: qual é, altura e fertilidade. */
  since(rev: number): number[] { const out: number[] = []; this.at.forEach((v, i) => { if (v > rev) out.push(i, this.elevation[i]!, this.fertility[i]!); }); return out; }
  pack(): { elevation: string; fertility: string } { return { elevation: b64(this.elevation), fertility: b64(this.fertility) }; }
}
/** Onde a terra começou nua, o byte da fertilidade leva duas coisas: nos cinco bits de cima o que a terra renderia com o solo todo, e nos três de baixo quanto do chão está coberto, de 0 a 7. Só muda quando a diferença é clara. Lido em web/src/springs.ts. */
export function clad(w: World, old: Uint8Array): Uint8Array<ArrayBuffer> {
  const { film, soil } = w.verdure!, rich = w.bounty; return Uint8Array.from(rich, (v, i) => { const now = Math.min(1, film[i]! * 0.55 + soil[i]! * 0.9) * 7, was = old.length ? old[i]! & 7 : -9; return Math.round(v * 31) << 3 | (Math.abs(now - was) < 0.8 ? was : Math.round(now)); });
}

/** As fontes: o meio de cada uma. Os nomes vão à parte. Lido em web/src/springs.ts. */
export const encodeSprings = (w: World): { x: number; y: number; name: string }[] => (w.springs?.wells ?? []).map((s) => ({ x: (s.at % TW + 0.5) * TILE, y: (Math.floor(s.at / TW) + 0.5) * TILE, name: s.name }));
/** De que fonte descende cada bicho, dois números por bicho: qual é, e a fonte, a contar de 1, ou 0 se veio de fora. Nos fotogramas já não há lugar. */
export const encodeLines = (w: World): number[] => w.springs ? w.creatures.flatMap((c: Creature) => [c.id, c.well]) : [];
/** A forma do corpo de cada bicho, dois números por bicho: qual é, e a forma arredondada. Só vai de vez em quando: nunca muda, mas há sempre quem acabe de nascer. Lido em web/src/outline.ts. */
export const encodeShapes = (w: World): number[] => w.shape ? w.creatures.flatMap((c) => [c.id, code(shapeOf(c.genome))]) : [];
/** Para o painel Números: a parte de cada linha, do mar com algas e da terra com verde, em centésimos. */
export function lineStats(w: World): Record<string, number | null> {
  const out: Record<string, number | null> = {}, part = (v: Float32Array, on: readonly number[]) => { let n = 0; for (const i of on) if (v[i]! > 0) n++; return on.length ? Math.round(n / on.length * 100) : 0; };
  if (w.springs) { shares(w.springs, w.creatures).forEach((v, k) => { out[`linha${k + 1}`] = w.creatures.length ? v : null; }); out.algas = part(w.brine!.algae, w.terrain.shallow); } if (w.verdure) out.verde = part(w.verdure.film, w.terrain.land); return out;
}
/** A erva tal como a página a desenha: de cada casa, a altura e o que lhe falta para estar cheia, de 0 a 7. Só muda quando a diferença é clara, para não piscar, e lembra-se de quando mudou, como `Ground`. No mar baixo são algas, onde a vida começa lá: somam 64, e só têm altura. O verde rasteiro de uma terra que começou nua soma 128, onde a erva ainda não o tapa. Lido em web/src/grass.ts. */
export class Lawn {
  rev = 0; private v = new Uint8Array(0); private at = new Uint32Array(0);
  constructor(w: World) { this.look(w); }
  look(w: World): this {
    if (!w.grass && !w.brine) return this; const sea = w.brine && w.shoalNow(), algae = w.brine?.algae, cap = w.grass ? w.lawnCaps() : new Float32Array(w.terrain.elevation.length), lawn = w.grass?.lawn ?? cap, film = w.verdure?.film, first = !this.v.length; if (first) { this.v = new Uint8Array(cap.length); this.at = new Uint32Array(cap.length); }
    this.rev++; const step = (old: number, now: number) => !first && Math.abs(now - old) < 0.7 ? old : Math.round(now);
    for (let i = 0; i < cap.length; i++) { const old = this.v[i]!, v = sea?.[i] || algae?.[i] && w.pooled(i) ? 64 | step(old >> 3 & 7, algae![i]! * 7) << 3 : film?.[i] && !(lawn[i]! > 0.1) ? 128 | step(old >> 3 & 7, film[i]! * 7) << 3 : cap[i] ? step(old >> 3 & 7, lawn[i]! * 7) << 3 | step(old & 7, Math.max(0, 1 - lawn[i]! / cap[i]!) * 7) : 0; if (v !== old) { this.v[i] = v; this.at[i] = this.rev; } }
    return this;
  }
  /** O que mudou depois desta volta, dois números por casa: qual é, e a altura e a falta juntas. */
  since(rev: number): number[] { const out: number[] = []; this.at.forEach((v, i) => { if (v > rev) out.push(i, this.v[i]!); }); return out; }
  /** Tudo, uma letra por casa. */
  pack(): string { return Buffer.from(this.v.map((v) => v + 48)).toString('latin1'); }
}
/** O mato tal como a página o desenha, de 0 a 7 por casa. Lembra-se de quando mudou, como `Lawn`. Lido em web/src/brush.ts. */
export class Woods {
  rev = 0; private v = new Uint8Array(0); private at = new Uint32Array(0);
  constructor(w: World) { this.look(w); }
  look(w: World): this {
    if (!w.brush) return this; const { wood } = w.brush, first = !this.v.length; if (first) { this.v = new Uint8Array(wood.length); this.at = new Uint32Array(wood.length); } this.rev++;
    for (let i = 0; i < wood.length; i++) { const old = this.v[i]!, now = wood[i]! * 7, v = wood[i]! < 0.03 ? 0 : !first && Math.abs(now - old) < 0.7 ? old : Math.max(1, Math.round(now)); if (v !== old) { this.v[i] = v; this.at[i] = this.rev; } }
    return this;
  }
  since(rev: number): number[] { const out: number[] = []; this.at.forEach((v, i) => { if (v > rev) out.push(i, this.v[i]!); }); return out; }
  pack(): string { return Buffer.from(this.v.map((v) => v + 48)).toString('latin1'); }
}
/** Quanto é rija a erva de cada casa, de 0 a 3, com zero onde não a há. Muda devagar, e lembra-se de quando mudou, como `Lawn`. Lido em web/src/lawn.ts. */
export class Tufts {
  rev = 0; private v = new Uint8Array(0); private at = new Uint32Array(0);
  constructor(w: World) { this.look(w); }
  look(w: World): this {
    if (!w.tussock || !w.grass) return this; const { tough } = w.tussock, { lawn } = w.grass, first = !this.v.length; if (first) { this.v = new Uint8Array(tough.length); this.at = new Uint32Array(tough.length); } this.rev++;
    for (let i = 0; i < tough.length; i++) { const old = this.v[i]!, now = tough[i]! * 4, v = lawn[i]! < 0.03 ? 0 : !first && Math.abs(now - old) < 0.7 ? old : Math.min(3, Math.round(now)); if (v !== old) { this.v[i] = v; this.at[i] = this.rev; } }
    return this;
  }
  since(rev: number): number[] { const out: number[] = []; this.at.forEach((v, i) => { if (v > rev) out.push(i, this.v[i]!); }); return out; }
  pack(): string { return Buffer.from(this.v.map((v) => v + 48)).toString('latin1'); }
}
/** Quem está a pastar, erva ou algas. */
export const grazing = (w: World): number[] => w.grass || w.brine ? w.creatures.filter((c) => c.out[0]! < 0.5 && (c.grazed >= 0 && w.tick - c.grazed < 3 && c.menu[0] > 1 || c.scraped >= 0 && w.tick - c.scraped < 3)).map((c) => c.id) : [];
/** Para o painel Números: em cada cem partes do que se comeu no último ano completo, as que vieram da erva, e quanto do prado está de pé. */
export function grassStats(w: World): { pasto: number | null; erva: number | null } {
  if (!w.grass) return { pasto: null, erva: null }; const share = shareOf(w.grass.last), cap = w.lawnCaps(); let a = 0, b = 0; cap.forEach((v, i) => { a += w.grass!.lawn[i]!; b += v; });
  return { pasto: share === null ? null : Math.round(share * 100), erva: b ? Math.min(100, Math.round(a / b * 100)) : null };
}
/** Para o painel Números: em cada cem partes do que se comeu no último ano completo, as que foram comidas de noite, e a média do gene. */
export function nightStats(w: World): { noite: number | null; olhos: number | null } {
  const share = darkShare(w.nights?.last ?? null), n = w.creatures.length;
  return { noite: share === null ? null : Math.round(share * 100), olhos: w.nights && n ? Math.round(w.creatures.reduce((s, c) => s + c.genome[G.night]!, 0) / n * 100) : null };
}
/** As folhas de cada árvore, uma letra por árvore, de 0 a 9, e quem as está a comer. Lido em web/src/net.ts. */
export const encodeLeaves = (w: World): { v: string; quem: number[]; /** as árvores que largaram cheiro há pouco, pela ordem delas */ cheiram?: number[] } => ({ ...(w.outcry && { cheiram: w.trees.flatMap((t, i) => t.cried !== undefined && w.tick - t.cried <= SHOWN && t.genes![F.outcry]! >= 0.02 ? [i] : []) }), v: w.trees.map((t) => Math.round((t.leaves ?? 1) * 9)).join(''), quem: w.creatures.filter((c) => c.browsed >= 0 && w.tick - c.browsed < 3 && c.out[0]! < 0.5 && c.fodder[0] > 1).map((c) => c.id) });
/** Onde há pinhas, uma letra por árvore: de `0` a `9` quantas tem fechadas na copa (cada degrau são dez sementes), ou `r` se nasceu há pouco de uma que o fogo abriu. Lido em web/src/cones.ts. */
export const encodeCones = (w: World): string | null => w.cones ? w.trees.map((t) => t.risen !== undefined && w.tick - t.risen < FRESH ? 'r' : String(Math.min(9, Math.ceil(held(t.cones) / 10)))).join('') : null;
/** Onde há árvores de inverno, uma letra por árvore: `0` com a copa toda, de `1` a `9` quanto já caiu do que ela larga, e de `a` a `i` o mesmo, mas já a rebentar. */
export const encodeWinter = (w: World): string | null => w.winter ? w.trees.map((t) => { const n = Math.ceil((t.bare ?? 0) * 9 - 1e-9); return !n ? '0' : t.cold ? String(n) : 'abcdefghi'[n - 1]!; }).join('') : null;
/** Onde o fungo passa de árvore em árvore, uma letra por árvore: `1` se está doente. */
export const encodeSick = (w: World): string | null => w.blight ? w.trees.map((t) => t.sick ? '1' : '0').join('') : null;
/** O tamanho de cada árvore, em centésimos do que há de ter, onde elas crescem. */
export const encodeSizes = (w: World): number[] | null => w.saplings ? w.trees.map((t) => t.full ? Math.min(99, Math.round(t.size! * 100)) : 100) : null;
/** Números por árvore em `encodeLight`. */
export const LIGHT = 6;
/** As contas de cada árvore, em centésimos: a densidade da copa, a parte da luz que lhe chega, e, da que apanha, as partes do tronco, da copa, da fruta e das sementes leves. Lido em web/src/light.ts. */
export function encodeLight(w: World): number[] | null {
  return w.thicket ? w.trees.flatMap((t, i) => { const b = w.ledger(i)!, all = Math.max(b.caught, b.trunk + b.crown) || 1; return [t.whole ?? t.crown!, b.light, b.trunk / all, b.crown / all, (b.left - b.seeds) / all, b.seeds / all].map((v) => Math.round(v * 100)); }) : null;
}
/** Para o painel Números: a altura e a densidade médias das árvores, em centésimos, e a parte da luz apanhada na ilha que acaba em fruta. */
export function lightStats(w: World): { tronco: number | null; densa: number | null; emFruta: number | null } {
  const n = w.trees.length; if (!w.thicket || !n) return { tronco: null, densa: null, emFruta: null }; let caught = 0, fruit = 0; for (let i = 0; i < n; i++) { const b = w.ledger(i)!; caught += b.caught; if (!w.trees[i]!.full) fruit += b.left - b.seeds; }
  const mean = (of: 'tall' | 'crown') => Math.round(w.trees.reduce((s, t) => s + (of === 'crown' ? t.whole ?? t.crown! : t.tall!), 0) / n * 100); return { tronco: mean('tall'), densa: mean('crown'), emFruta: caught ? Math.round(fruit / caught * 100) : null };
}
/** Para o painel Números: a altura média das árvores e o pescoço médio dos bichos, em centésimos. */
export function leafStats(w: World): { altura: number | null; pescoco: number | null } {
  const mean = (v: number[]) => w.leaves && v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) : null; return { altura: mean(w.trees.map((t) => t.tall ?? 0)), pescoco: mean(w.creatures.map((c) => c.genome[G.neck]!)) };
}
/** A ilha no dia em que nasceu, para o mapa antigo. */
export function birthMap(w: World): { elevation: string; fertility: string; rios: number[] } { const b = new World(w.seed, false); b.rain = w.rain; b.irrigate(); if (w.verdure) { b.spring(); b.well(); b.strip(); b.events.length = 0; } return { ...new Ground(b).pack(), rios: courses(b) }; }

/** Um dia do filme: tick, número de bichos e 4 bytes por bicho (x, y, cor, tamanho). Lido em web/src/film.ts. */
export function encodeFilm(w: World): Buffer {
  const b = Buffer.allocUnsafe(8 + w.creatures.length * 4);
  b.writeUInt32LE(w.tick >>> 0, 0); b.writeUInt32LE(w.creatures.length, 4);
  w.creatures.forEach((c, i) => {
    const o = 8 + i * 4;
    b[o] = Math.min(255, c.x / W * 256); b[o + 1] = Math.min(255, c.y / H * 256); b[o + 2] = c.genome[G.hue]! * 255; b[o + 3] = Math.min(1, c.size) * 127 + (w.aquaOf(c) > 0.5 ? 128 : 0);
  });
  return b;
}

/** Casas por unidade nas posições. Num mundo maior são menos, para caberem nos mesmos dois bytes. */
export const GRAIN = 20 / SIZE;

/** Bytes que cada bicho ocupa num fotograma. */
export const BODY = 42;
/** Onde começam, dentro deles, os genes dos ataques, e onde estão os dos olhos de noite, do mergulho, do pescoço, o de escavar, as carraças, as patas, e que parte do comprimento de adulto já tem e o gene de guardar. */
export const KIT_AT = 27, NIGHT_AT = KIT_AT + KIT.length, DIVE_AT = NIGHT_AT + 1, NECK_AT = DIVE_AT + 1, DIG_AT = NECK_AT + 1, MITES_AT = DIG_AT + 1, GUT_AT = 19, LEGS_AT = MITES_AT + 1, STAGE_AT = LEGS_AT + 1, HOARD_AT = STAGE_AT + 1, /** o cansaço, e no bit de cima se está a dormir */ SLEEP_AT = HOARD_AT + 1, /** o gene da juba; quanto está eriçada diz-se onde sempre se disse o brilho */ MANE_AT = SLEEP_AT + 1;
/** Fotograma binário: cabeçalho de 12 bytes, `BODY` bytes por bicho e 6 por alimento. Os dois bits de baixo do tipo dizem o que é, e 0 é uma banana vermelha, das ilhas em que a fruta engana. Com flora, os seis de cima dizem o tamanho de cada banana (1 a 63). Com asas, a maturação de uma fruta presa na copa vai de 201 a 255 e diz a altura. O mesmo formato é lido em web/src/net.ts. */
export function encodeFrame(w: World): Buffer {
  const n = w.creatures.length, b = Buffer.allocUnsafe(12 + n * BODY + w.nf * 6), byte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  b.writeUInt32LE(1, 0); b.writeUInt32LE(w.tick >>> 0, 4); b.writeUInt16LE(n, 8); b.writeUInt16LE(w.nf, 10);
  let o = 12;
  for (const c of w.creatures) {
    const g = c.genome, a = c.a / (2 * Math.PI);
    b.writeUInt32LE(c.id, o); b.writeUInt16LE(Math.round(c.x * GRAIN), o + 4); b.writeUInt16LE(Math.round(c.y * GRAIN), o + 6);
    b[o + 8] = byte((a - Math.floor(a)) * 255); b[o + 9] = byte(radiusByte(c.r)); b[o + 10] = byte(g[G.hue]! * 255); b[o + 11] = byte(g[G.pattern]! * 255);
    b[o + 12] = byte(g[G.diet]! * 255); b[o + 13] = byte(w.aquaOf(c) * 255); b[o + 14] = byte(c.energy / c.emax * 255);
    b[o + 15] = (c.out[2]! > 0.3 ? 1 : 0) | (c.health < 0.95 ? 2 : 0) | (c.name ? 4 : 0) | (c.plague ? 8 : 0) | (byte(Math.max(0, c.out[4]!) * 15) << 4);
    // Uma espécie nunca chega a ter um número de quatro bytes: o de cima leva o gene da barriga.
    b.writeUInt32LE(c.species, o + 16); if (w.stomach) b[o + GUT_AT] = byte(g[G.gut]! * 255); b[o + 20] = byte(g[G.care]! * 255); b[o + 21] = byte(g[G.breath]! * 255); b[o + 22] = byte(c.wind * 255); b[o + 23] = byte(g[G.learn]! * 255);
    b[o + 24] = w.wings ? byte(g[G.wings]! * 127) | (w.aloft(c) ? 128 : 0) : 0;
    b[o + 25] = w.armour ? byte(g[G.shell]! * 255) : 0; b[o + 26] = w.armour ? byte(g[G.teeth]! * 255) : 0;
    KIT.forEach((k, i) => { b[o + KIT_AT + i] = w.attacks ? byte(g[k]! * 255) : 0; });
    b[o + NIGHT_AT] = w.nights ? byte(g[G.night]! * 255) : 0;
    b[o + DIVE_AT] = w.depths ? byte(g[G.dive]! * 127) | (c.under ? 128 : 0) : 0;
    b[o + NECK_AT] = w.leaves ? byte(g[G.neck]! * 255) : 0;
    b[o + DIG_AT] = w.burrows ? byte(g[G.dig]! * 127) | (c.den || c.hid ? 128 : 0) : 0;
    b[o + MITES_AT] = w.cleaning ? byte(c.mites * 127) | (c.picking >= 0 && w.tick - c.picking < 10 ? 128 : 0) : 0;
    b[o + LEGS_AT] = w.brine ? byte(g[G.legs]! * 255) : 0; b[o + STAGE_AT] = byte(c.stage / STAGES * 255);
    b[o + SLEEP_AT] = w.sleep ? byte(c.tired * 127) | (c.asleep ? 128 : 0) : 0;
    // Onde se grita, a juba leva os quatro bits de cima e a voz os de baixo.
    b[o + MANE_AT] = w.shout ? (w.display ? byte(g[G.mane]! * 15) << 4 : 0) | (c.asleep ? 0 : byte(voice(c.out[4]!) * 15)) : w.display ? byte(g[G.mane]! * 255) : 0;
    b[o + HOARD_AT] = w.larder ? byte(g[G.hoard]! * 255) : 0;
    o += BODY;
  }
  for (let i = 0; i < w.nf; i++) {
    b.writeUInt16LE(Math.round(w.fx[i]! * GRAIN), o); b.writeUInt16LE(Math.round(w.fy[i]! * GRAIN), o + 2);
    b[o + 4] = (w.taste && w.fk[i] === BANANA && w.ft[i] ? 0 : w.fk[i]!) | (w.flora && w.fk[i] === BANANA ? 1 + Math.round(w.fg[i * w.ng + F.pulp]! * 62) << 2 : w.fe[i] ? 4 : 0); b[o + 5] = w.hangs(i) ? 201 + Math.round(w.fv[i]! * 54) : byte(w.ripeness(i) * 100); o += 6;
  }
  return b;
}

/** Números por enxame em `encodeSwarms`. */
export const SWARM = 11;
/** Os enxames que se veem, tudo seguido: número, x, y, operárias, mel, cor (0 a 255), ferrão e dieta (0 a 100), o bicho que acabou de picar, ou 0, e o jeito para o estrume e para fiar (0 a 100). Lido em web/src/swarms.ts. */
export function encodeSwarms(w: World): number[] {
  const out: number[] = [], n = Math.round; if (!w.insects) return out;
  for (const s of w.insects.swarms) if (s.size >= LEAST) out.push(s.id, n(s.x), n(s.y), n(s.size), n(s.honey), n(s.genes[BUG.colour] * 255), n(s.genes[BUG.sting] * 100), n(s.genes[BUG.diet] * 100), s.hit && w.tick - s.hit.tick < 40 && s.genes[BUG.sting] > 0.05 ? s.hit.id : 0, n((s.roll ?? 0) * 100), n((s.web ?? 0) * 100));
  return out;
}
/** Números por cardume em `encodeShoals`. */
export const SHOAL = 5;
/** Os cardumes: número, x, y, e quanto há à superfície e em baixo, em centésimos. Lido em web/src/shoals.ts. */
export const encodeShoals = (w: World): number[] => (w.depths?.shoals ?? []).flatMap((s) => [s.id, Math.round(s.x), Math.round(s.y), Math.round(s.top / TOP * 100), Math.round(s.low / LOW * 100)]);
/** Quem apanhou alguma coisa no mar a voar há menos de um terço de segundo, para se ver no mapa. Vai com os cardumes. */
export const encodeFishing = (w: World): number[] => w.seabirds ? w.creatures.filter((c) => c.swooped >= 0 && w.tick - c.swooped < 10).map((c) => c.id) : [];
/** As represas, cinco números por cada uma: a casa, para onde segue a água, as casas de terra que para ali escorrem, os paus que tem, em centésimos, e as casas do charco. Lido em web/src/dams.ts. */
export const encodeDams = (w: World): number[] => { const d = w.dams, b = w.waters, out: number[] = []; if (d && b) d.heap.forEach((v, i) => { if (v >= HOLDS) out.push(i, b.down[i]!, Math.round(b.flow[i]!), Math.round(Math.min(1, v) * 100), d.pools.get(i)?.length ?? 0); }); return out; };
/** Números por toca em `encodeHoles`. */
export const HOLE = 5;
/** As tocas: número, x, y, quantos lá estão, e a largura, em centésimos da do costume. Lido em web/src/burrows.ts. */
export const encodeHoles = (w: World): number[] => (w.burrows?.holes ?? []).flatMap((h) => [h.id, h.x, h.y, h.n, Math.round((h.fit ?? FITS) / FITS * 100)]);
/** Quem atacou há pouco de dentro de uma toca, e por isso está à vista. Vai com as tocas. */
export const encodeLunges = (w: World): number[] => w.ambush ? w.creatures.filter((c) => bared(c, w.tick)).map((c) => c.id) : [];
/** Números por fruto enterrado em `encodeMounds`. */
export const MOUND = 3;
/** Os frutos enterrados: x, y, e quem os enterrou. Lido em web/src/larder.ts. */
export const encodeMounds = (w: World): number[] => (w.larder?.all ?? []).flatMap((b) => [Math.round(b.x), Math.round(b.y), b.by]);
/** Números por bicho em `encodeHeat`. */
export const HEAT = 3;
/** A temperatura de cada corpo, com 0 em −2, 50 no ameno e 100 em 2, e o gene do pelo, em centésimos: o bicho, a temperatura e o pelo. Lido em web/src/warmth.ts. */
export const encodeHeat = (w: World): number[] => w.warmth ? w.creatures.flatMap((c) => [c.id, Math.round(Math.max(0, Math.min(1, (c.temp + 2) / 4)) * 100), Math.round(c.genome[G.fur]! * 100)]) : [];
/** Números por bicho em `encodeLodged`. */
export const LODGED = 3;
/** Quem tem hóspedes: o bicho, quanto mexe a larva, em centésimos, ou −1 se não a tem, e quantos adultos leva. Lido em web/src/lodgers.ts. */
export const encodeLodged = (w: World): number[] => { const l = w.lodgers; return l ? w.creatures.flatMap((c) => { const m = l.larvae.get(c.id), n = l.worms.get(c.id)?.length ?? 0; return m === undefined && !n ? [] : [c.id, m === undefined ? -1 : Math.round(m * 100), n]; }) : []; };
/** O cheiro: seis letras por pedaço de terra, uma por cor, de `0` (nada) a 63 passos acima, ou seis espaços onde só há água. Lido em web/src/marks.ts. */
export function encodeMarks(w: World): string {
  if (!w.marks) return ''; const dry = w.dryLand(), { scent } = w.marks; let out = ''; for (let k = 0; k < scent.length; k++) out += dry[Math.floor(k / FAMILIES)] ? String.fromCharCode(48 + Math.round(felt(scent[k]!) * 63)) : ' '; return out;
}
/** O vulcão: a boca, o maior raio e o de agora, se está a deitar lava, há quantas estações se calou (−1 se nunca acordou), o nome da ilha, ou nada se ainda não a há, e as casas a arder, duas a duas: qual é, e o calor, de 1 a 9. Lido em web/src/volcano.ts. */
export function encodeVolcano(w: World): { x: number; y: number; most: number; reach: number; on: boolean; quiet: number; name: string; hot: number[] } | null {
  const v = w.volcano; if (!v) return null;
  return { x: (v.x + 0.5) * TILE, y: (v.y + 0.5) * TILE, most: v.most * TILE, reach: Math.round(Math.max(0, v.reach) * TILE), on: v.left > 0, quiet: v.quiet < 0 ? -1 : seasonOf(w.tick) - seasonOf(v.quiet), name: v.told.land ? v.name : '', hot: [...v.hot].flatMap(([i, until]) => [i, Math.max(1, Math.ceil((until - w.tick) / COOLS * 9))]) };
}
/** Os vulcões que nascem e morrem, cada um na forma de `encodeVolcano` com mais: o raio da cratera, há quantos anos morreu, ou −1, e a linha onde está; e as cinzas que taparam o sol. Lido em web/src/craters.ts. */
export function encodeCraters(w: World): { all: { id: number; label: string; x: number; y: number; most: number; reach: number; pit: number; on: boolean; quiet: number; name: string; dead: number; dry: boolean; hot: number[] }[]; skies: [at: number, much: number][]; gas?: [number, number][] } | null {
  const c = w.craters; if (!c) return null; const hot = c.all.map(() => [] as number[]), awake = c.all.flatMap((v, k) => v.left || v.quiet >= 0 && w.tick - v.quiet < DAY ? [k] : []);
  // Cada casa a arder é do vulcão acordado mais próximo.
  if (awake.length) for (const [i, until] of c.hot) { const far = (k: number) => Math.hypot(acrossTiles(i % TW - c.all[k]!.x), Math.floor(i / TW) - c.all[k]!.y), k = awake.reduce((a, b) => far(b) < far(a) ? b : a); hot[k]!.push(i, Math.max(1, Math.ceil((until - w.tick) / COOLS * 9))); }
  return { all: c.all.map((v, k) => ({ id: v.id, label: v.name, x: (v.x + 0.5) * TILE, y: (v.y + 0.5) * TILE, most: Math.max(1, v.reach) * TILE, reach: Math.round(Math.max(0, v.reach) * TILE), pit: Math.round(v.pit * TILE), on: v.left > 0, quiet: v.quiet < 0 ? -1 : seasonOf(w.tick) - seasonOf(v.quiet), name: v.sea && v.dry ? v.name : '', dead: v.dead < 0 ? -1 : Math.floor((w.tick - v.dead) / YEAR), dry: v.dry, hot: hot[k]! })), skies: c.skies.map((s) => [s.at, Math.round(s.much * 1000) / 1000]), ...(w.gas && { gas: w.gas.path }) };
}
/** As bordas das placas, para quem quiser ver o que está por baixo: de que maneira se mexem (0 chocam, 1 afastam-se, 2 roçam) e as casas de cada uma. Lido em web/src/quakes.ts. */
export function encodeSeams(w: World): { way: number; tiles: number[] }[] | null { return w.plates ? platesOf(w.seed).seams.map((s) => ({ way: ['choca', 'afasta', 'roça'].indexOf(s.way), tiles: s.tiles })) : null; }
/** O último terramoto: quando foi, a força, em quantas casas de terra entrou a onda, e onde cedeu, três a três: x, y e quanto soltou, em centésimos. Lido em web/src/quakes.ts. */
export function encodeTremor(w: World): { at: number; force: number; wave: number; spots: number[] } | null {
  const q = w.quakes, t = q?.last; if (!q || !t) return null;
  return { at: t.at, force: Math.round(t.force * 100) / 100, wave: t.wave, spots: t.broke.flatMap(([k, v]) => { const { tiles } = q.patches[k]!, i = tiles[tiles.length >> 1]!; return [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, Math.round(v * 100)]; }) };
}
/** Com menos ar do que isto a água vê-se turva. */
const THIN = 0.3;
/** Onde falta o ar no mar, dois a dois: a mancha e quanto falta, de 1 a 9. Só as manchas que são quase todas de mar. Lido em web/src/seaair.ts. */
export function encodeSeaAir(w: World): number[] { const a = w.seaAir, out: number[] = []; if (a) a.air.forEach((v, k) => { if (a.sea[k]! >= 0.8 && v < THIN) out.push(k, Math.max(1, Math.round((1 - v / THIN) * 9))); }); return out; }
/** As poças que a maré deixou à mostra, duas a duas: a casa e quanta água tem, de 1 a 9. Lido em web/src/ebb.ts. */
export function encodePools(w: World): number[] { const m = w.moon, out: number[] = []; if (m) for (const i of m.cells) if (m.deep[i]! > 0 && !w.covered(i)) out.push(i, Math.min(9, Math.ceil(m.deep[i]! / ROUGH * 9))); return out; }
/** Números por olhar em `encodeGlances`. */
export const GLANCE = 3;
/** Quem se desvia de outro ou se vira para ele, os mais fortes primeiro: o bicho, o outro, e porquê. 1 desvia-se de uma cor que já o mordeu, 2 desvia-se, 3 vira-se para uma cor que mal conhece, 4 vira-se. Onde se escolhe o par, à frente destes: 5 teve uma cria com o outro, 6 recusou-o. Lido em web/src/glances.ts. */
export function encodeGlances(w: World): number[] {
  // Os mais recentes primeiro, e só durante um segundo e meio a 1×: o que passou já não se vê.
  const pairs = w.courtship ? w.creatures.filter((c) => c.court && w.tick - c.court.tick < 45).sort((a, b) => b.court!.tick - a.court!.tick || a.id - b.id).flatMap((c) => [c.id, c.court!.id, c.court!.ok ? 5 : 6]) : [];
  return !w.encounters ? pairs : pairs.concat(w.swayed().sort((a, b) => Math.abs(b.toward) - Math.abs(a.toward) || a.c.id - b.c.id).flatMap(({ c, o, toward }) => { const f = familyOf(o.genome[G.hue]!); return [c.id, o.id, toward < 0 ? c.memory.views[f]! < -0.1 ? 1 : 2 : c.memory.known[f]! < 0.5 ? 3 : 4]; }));
}
/** Números por caçada em `encodeHunts`. */
export const HUNT = 7;
/** As caçadas de vários que se veem agora: a presa, onde está ou onde caiu, o seu raio, quantos a mordem, e os dois que se juntaram por último. Lido em web/src/hunts.ts. */
export function encodeHunts(w: World): number[] {
  return [...w.hunts.values()].flatMap((h) => [h.id, Math.round(h.x), Math.round(h.y), Math.round(h.r * 10) / 10, h.who.length, ...h.who.slice(-2)]);
}
/** Quem ainda é cria e tem por perto quem a gerou, dois a dois: a cria e quem a gerou. Só para a câmara da TV: se anda atrás dele ou não, vê-se do que os dois fazem. Lido em web/src/brood.ts. */
export function encodeBrood(w: World): number[] {
  if (!w.raising) return []; const out: number[] = [];
  for (const c of w.creatures) { const p = c.parent && w.suckles(c) ? w.byId.get(c.parent) : undefined; if (p && Math.hypot(across(p.x - c.x), p.y - c.y) < NEARBY) out.push(c.id, p.id); } return out;
}
/** Números por luta em `encodeFights`. */
export const FIGHT = 3;
/** Quem está agora a morder quem, para a câmara da TV: quem morde, quem é mordido, e 1 se o mordido também morde de volta. Só conta a dentada de há menos de um segundo, com os dois ainda encostados. Lido em web/src/fights.ts. */
export function encodeFights(w: World): number[] {
  if (!w.encounters) return []; const fresh = (t: number) => t > 0 && w.tick - t < 30, out: number[] = [];
  for (const o of w.creatures) {
    if (!o.attacker) continue; const c = w.byId.get(o.attacker);
    if (c && fresh(c.struck) && Math.hypot(across(c.x - o.x), c.y - o.y) < c.r + o.r + 25) out.push(c.id, o.id, c.attacker === o.id && fresh(o.struck) ? 1 : 0);
  } return out;
}
/** As medidas dos enxames para o painel Números. */
export function swarmStats(w: World): { flores: number | null; restos: number | null; ferrao: number | null; mel: number | null; estrume: number | null; teias: number | null } {
  const v = w.insects?.swarms, mean = (gene: number) => v?.length ? Math.round(v.reduce((a, s) => a + s.genes[gene]!, 0) / v.length * 100) : null, restos = v ? v.filter((s) => s.genes[BUG.diet] >= 0.5).length : null;
  const craft = (of: (s: Swarm) => number | undefined) => v?.length ? Math.round(v.reduce((a, s) => a + (of(s) ?? 0), 0) / v.length * 100) : null;
  return { flores: v ? v.length - restos! : null, restos, ferrao: mean(BUG.sting), mel: mean(BUG.hoard), estrume: w.beetles ? craft((s) => s.roll) : null, teias: w.webs ? craft((s) => s.web) : null };
}
