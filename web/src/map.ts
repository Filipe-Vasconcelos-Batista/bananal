import { drawShout } from './shout-draw.ts';
import { hoards, tough } from './feast.ts';
import { drawStilts, wades } from './mangrove.ts';
import { shrunk, timber, young } from './sapling.ts';
import { bald, drawDrop, drawFrond, drawLitter, falls, partOf, PARTS, seasons, STAGES, stageOf, type Stage } from './winter.ts';
import { ailing, drawWilt } from './blight.ts';
import { bides, drawCones, drawShoots, readCones } from './cones.ts';
import { corky, drawAsh, drawFire } from './fire.ts';
import { creeping, herbText, paintHerb, patch } from './herb.ts';
import { drawPools, Shore } from './ebb';
import { drawCrest } from './guise';
import { attackColor } from './attacks';
import { drawShine, drawTicks } from './cleaning';
import { drawLodged } from './lodgers';
import { drawMound } from './larder';
import { drawDam, drawPondShine } from './dams';
import { drawStale } from './seaair';
import { drawBurst, drawHole, drawPeek, drawRidge, peepers } from './burrows';
import { YEAR } from './river';
import { bunches, crownSize, drawClime, drawEpoch, fruitSize, fullness, leafColors } from './grove';
import { bodyColor, drawCritter, drawFood, drawEgg, drawHanging, drawPant, drawShadow, heatColor, scaleColor } from './draw';
import { Effects } from './effects';
import { drawZ, drawGleam } from './eyes';
import { Glances } from './glances';
import { drawMunch, Meadow } from './grass';
import { lawn } from './lawn';
import { Shrubs } from './shrubs';
import { budget, frondsOf, laden, MIDDLING, readLight, spread, thickness, type Sunlit } from './light';
import { drawFlavour, tasting } from './flavours';
import { ahead } from './shape';
import { cries, drawCry } from './outcry';
import { brews, drawPoison } from './poison';
import { drawPerfume, scent } from './perfume';
import { abloom, drawPollen, family, REACH as POLLEN_REACH } from './pollen';
import { drawSap, oozes, within } from './guards';
import { drawBrowse, drawTall, fronds, grownTo, STEPS, tree } from './leaves';
import { Hunts } from './hunts';
import { Night } from './night';
import { bytes, land as soil, stale, type Relief } from './land';
import { Realms } from './marks';
import { live, state, type Critter, type Frame, type Hello } from './net';
import { CORAL, drawRocks, drawTrunks } from './rocks';
import { Bubbles, drawCatch, drawShoal } from './shoals';
import { spentOnMap } from './stamina';
import { drawSting, drawSwarm, Hives } from './swarms';
import { BUNCH } from './taste';
import { Rivers } from './water';
import { Eruption, extent, rock } from './volcano';
import { drawAshSky, drawVent, worn } from './craters';
import { drawRings, Edges, Shock } from './quakes';
import { drawWake, Spouts, whale } from './whales';
import { coverOf, drawSpring, lineColor, richOf, stone } from './springs';
import { chillAt, warmAt, Coast, driftAt, finish, heatAt, SEA, seaAt, thinner, veilAt, type Painting } from './tide';
import { column, gap, globe, near, once, turnsOf, wrap, type Each } from './round';

const SEA_BANDS = ['#0f5f8f', '#1576a6', '#2b93bd', '#5cb8cf'], LAND_BANDS = [
  ['#f3dc9a', '#a9cf6b', '#86bb58', '#66a64c', '#4f9148'],
  ['#f6d98a', '#c9d062', '#a3c04f', '#79aa45', '#569243'],
  ['#ecd09a', '#d9b85c', '#bfa84f', '#94994a', '#6c8646'],
  ['#efe6d0', '#dbe3d2', '#bdd1c0', '#9abaa6', '#7aa18c'],
];
/** As mesmas cinco manchas de terra, geladas e ressequidas, para as ilhas com um lado frio e outro quente. */
const FROST = ['#e6eef0', '#f7fbfc', '#e4eff3', '#cfe1e8', '#b4d0da'], DUST = ['#f5d08a', '#efc474', '#dfab5b', '#cb9548', '#b07f3e'], ICE = '#cfe8f0';
/** De 24 de dezembro aos Reis, a ilha enfeita-se. */
const FESTIVE = (() => { const d = new Date(), m = d.getMonth(), n = d.getDate(); return (m === 11 && n >= 24) || (m === 0 && n <= 6); })();
/** Unidades do mundo por ponto do chão pintado. */
const S = 1.5;

export class IslandMap {
  zoom = 1; x = 0; y = 0;
  followId = 0;
  highlight = 0;
  /** Colorir por uma característica em vez da cor natural. */
  tint: 'natural' | 'diet' | 'aqua' | 'energy' | 'ill' | 'care' | 'breath' | 'wings' | 'learn' | 'shell' | 'teeth' | 'dive' | 'dig' | 'attack' | 'night' | 'neck' | 'mites' | 'legs' | 'hoard' | 'gut' | 'warm' | 'fur' | 'mane' | 'line' = 'natural';
  /** Imagem do filme a mostrar em vez do presente. */
  film: Frame | null = null;
  /** Mostra só a terra, como era no dia em que a ilha nasceu. */
  old = false;
  /** Mostra de que cor é cada pedaço de terra, pelo cheiro que lá ficou. */
  realms = false;
  /** Mostra as bordas das placas. */
  seams = false;
  private edges = new Edges(); private shock = new Shock(matchMedia('(prefers-reduced-motion: reduce)').matches);
  vision: { range: number; fov: number } | null = null;
  /** Quem conduz a câmara no documentário, chamado antes de cada imagem. */
  pilot: ((now: number, at: (c: Critter) => { x: number; y: number }) => void) | null = null;
  private g: CanvasRenderingContext2D;
  private lands: (HTMLCanvasElement | undefined)[] = [];
  /** Onde a terra muda: até que volta está pintada cada estação, o que se está a pintar, e a terra de quando a ilha nasceu. */
  private revs: number[] = []; private patch: Painting<void> | null = null; private births: (HTMLCanvasElement | undefined)[] = [];
  private coast = new Coast<HTMLCanvasElement>(); private chilled = false;
  private shown: HTMLCanvasElement | null = null;
  season = 0;
  /** Bananeira de sempre, e a de frutos vermelhos. */
  private palms: HTMLCanvasElement[];
  private crowns: (HTMLCanvasElement | undefined)[] = [];
  private raf = 0;
  private fitted = false;
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private canvas: HTMLCanvasElement;
  private fx: Effects;
  private night: Night;
  private hives = new Hives();
  private glances = new Glances();
  private hunts = new Hunts();
  private schools = new Hives(); private bubbles = new Bubbles(); private spouts = new Spouts(); private heights = new Uint8Array(0); private relief = '';
  private rivers = new Rivers(); private fire: Eruption; private vents = new Map<number, Eruption>();
  private meadow = new Meadow(); private kingdoms = new Realms();
  private hello: Hello;

  /** Pontos do ecrã por ponto da página, no máximo: uma televisão desenha devagar e vê-se de longe. */
  private sharp: number;
  constructor(canvas: HTMLCanvasElement, hello: Hello, sharp = 2) {
    this.sharp = sharp; this.canvas = canvas; this.hello = hello;
    this.g = canvas.getContext('2d')!;
    this.palms = [0, 1].map((t) => this.paintPalm(undefined, t));
    this.fx = new Effects(hello, this.still);
    this.night = new Night(hello, this.still, FESTIVE); this.fire = new Eruption(this.still);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }
  destroy(): void { cancelAnimationFrame(this.raf); }
  get minZoom(): number { if (globe.w) return Math.min(this.canvas.clientWidth / this.hello.w, this.canvas.clientHeight / this.hello.h * 0.95); return Math.min(this.canvas.clientWidth / this.hello.w, this.canvas.clientHeight / this.hello.h) * 0.95; }
  resize(): void {
    const d = Math.min(this.sharp, devicePixelRatio || 1);
    this.canvas.width = Math.round(this.canvas.clientWidth * d); this.canvas.height = Math.round(this.canvas.clientHeight * d);
    if (!this.fitted && this.canvas.clientWidth) this.fit();
    this.bound();
  }
  fit(): void { this.fitted = true; this.zoom = Math.max(this.minZoom, Math.min(1.1, this.canvas.clientHeight / this.hello.h)); this.x = this.hello.w / 2; this.y = this.hello.h / 2; }
  private bound(): void {
    this.zoom = Math.max(this.minZoom, Math.min(6, this.zoom));
    this.x = globe.w ? wrap(this.x) : Math.max(0, Math.min(this.hello.w, this.x)); this.y = Math.max(0, Math.min(this.hello.h, this.y));
  }
  toWorld(px: number, py: number): { x: number; y: number } { return { x: this.x + (px - this.canvas.clientWidth / 2) / this.zoom, y: this.y + (py - this.canvas.clientHeight / 2) / this.zoom }; }
  /** O mesmo, sempre dentro do mapa: é o que se diz ao servidor. */
  spot(px: number, py: number): { x: number; y: number } { const p = this.toWorld(px, py); return { x: wrap(p.x), y: p.y }; }
  pan(dx: number, dy: number): void { this.x -= dx / this.zoom; this.y -= dy / this.zoom; this.bound(); }
  zoomAt(px: number, py: number, f: number): void { const a = this.toWorld(px, py); this.zoom *= f; this.bound(); const b = this.toWorld(px, py); this.x += a.x - b.x; this.y += a.y - b.y; this.bound(); }
  goTo(id: number): boolean { const c = live.cur?.critters.get(id); if (!c) return false; this.x = c.x; this.y = c.y; this.zoom = Math.max(this.zoom, 1.8); return true; }
  pick(px: number, py: number): Critter | null {
    const p = this.toWorld(px, py); let best: Critter | null = null, bd = Math.max(16 / this.zoom, 14);
    for (const c of live.cur?.critters.values() ?? []) { const o = Math.hypot(gap(c.x - p.x), c.y - p.y) - c.r, /* dentro de vários, o que estiver mais ao centro do seu: assim um gigante não tapa quem anda por cima dele */ d = o < 0 ? o / c.r : o; if (d < bd) { bd = d; best = c; } }
    return best;
  }

  /** Desenha a ilha inteira, neste instante e à luz do dia, num retângulo de outra tela. */
  paintWhole(g: CanvasRenderingContext2D, x: number, y: number, width: number): void {
    const { w, h } = this.hello, s = width / w, old = this.old; this.old = false;
    g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    g.drawImage(this.ground(), 0, 0, w, h); this.tides(g); this.grass(g, 1, { x: 0, y: 0 }, { x: w, y: h }); this.water(g, null); this.old = old; const f = live.volcano, all = { now: 0, zoom: 1, dark: 0, seen: () => true }; if (f?.hot.length) this.fire.ground(g, f, all, this.hello);
    for (const c of live.cur?.critters.values() ?? []) { g.save(); g.translate(c.x, c.y); g.rotate(c.a); drawCritter(g, { ...c, size: 0, shown: c.glow }, c.r * 1.5, c.id, c.biting, false, undefined, c.aloft ? 1 : 0); g.restore(); }
    for (let i = 0; i < live.trees.length; i += 2) {
      const x = live.trees[i]!, y = live.trees[i + 1]!, d = this.dna(i); if (d && this.herb(g, i, d, x, y)) continue; const t = this.stand(i), s = (d ? crownSize(d[2]!) : 54) * t.by * t.wide, b = 28 * fullness(d, live.cur?.tick) * t.by * t.fruit;
      const bare = this.wintry(i, d); this.foot(g, d, t.tall, x, y, s, bare);
      g.drawImage(d ? this.crown(d[3]!, t.left, t.thick, bare.stage, bare.part) : this.palms[this.red(i)]!, x - s / 2, y - s / 2, s, s);
      if (t.size < 1 || bare.bald) continue; // ainda não tem fruta de que falar, ou está sem folhas
      if (d) g.drawImage(bunches(d[0]!, d[1]!, BUNCH[this.red(i)]), x - b / 2, y - b / 2, b, b); drawEpoch(g, d, x, y, s);
    }
    g.restore();
  }
  private shore = new Shore(); private shrubs = new Shrubs();
  /** A faixa entre marés. No filme anda depressa demais para se ver. */
  private tides(g: CanvasRenderingContext2D): void {
    const { ebb, moon, elevation, tw, th, tile, sea } = this.hello; if (!ebb || this.film || this.old || !live.cur) return;
    if (this.relief !== elevation) this.heights = bytes(this.relief = elevation); this.shore.draw(g, this.heights, tw, th, tile, state.status?.sea ?? sea ?? SEA, live.cur.tick, soil.rev, moon);
  }
  /** A erva e as algas de agora: no filme e no mapa antigo não se sabe como estava. */
  private grass(g: CanvasRenderingContext2D, zoom: number, a: { x: number; y: number }, b: { x: number; y: number }): void {
    if ((this.hello.grass || this.hello.brine) && !this.film && !this.old) this.meadow.draw(g, this.hello.tw, this.hello.th, this.season, state.status?.weather === 'seca', zoom, a, b);
    if (this.hello.brush && !this.film && !this.old) this.shrubs.draw(g, this.hello.tw, this.hello.th, zoom, a, b);
  }
  /** Rios e lagos por cima do chão. No filme mostram-se os de agora, a não ser que o mar tenha outra altura. */
  private water(g: CanvasRenderingContext2D, now: number | null, each: Each = once): void {
    const { tw, tile, tide, born } = this.hello; if (this.old && born) { this.rivers.draw(g, born.rios, tw, tile, LAND_BANDS[this.season]![0]!, null, this.zoom, each); return; }
    if (live.beds.length) this.rivers.beds(g, live.beds, tw, tile, each); if (live.rivers && !(this.film && tide)) this.rivers.draw(g, live.rivers, tw, tile, LAND_BANDS[this.season]![0]!, this.still ? null : now, this.zoom, each);
  }
  /** O chão desta estação. Com o mar a mexer-se, pinta-se a costa nova aos bocados. */
  private ground(): HTMLCanvasElement {
    const { sea: first, tide, eras, geography, born } = this.hello, season = this.season;
    if (this.old && born) return this.births[season] ??= finish(this.paintLand(season, SEA, 0, born));
    const now = this.film?.tick ?? live.cur?.tick ?? 0, chill = this.hello.climate ? chillAt(live.craters?.skies, now) - warmAt(live.craters?.gas, now) : 0;
    if (!chill) this.chilled = false;
    // Um frio de cinza só dura umas estações: a pintura com ele parte da que lá estava.
    else if (!tide && !eras && !this.chilled) { this.chilled = true; this.coast = new Coast<HTMLCanvasElement>().seed(this.mended(season)); }
    if ((geography || this.hello.naked) && !tide && !eras && !chill) return this.mended(season);
    if ((first === null || !tide) && !eras && !chill) return this.lands[season] ??= finish(this.paintLand(season));
    const drift = driftAt(eras, now) - chill, sea = first === null || !tide ? SEA : this.film ? seaAt(tide, this.film.tick) : state.status?.sea ?? first;
    return this.coast.at(`${season} ${sea} ${drift} ${soil.rev}`, () => this.paintLand(season, sea, drift), !!this.film);
  }
  /** O chão de uma ilha em que a terra muda: pintam-se outra vez, aos bocados e no mesmo sítio, só as casas que mudaram. */
  private mended(season: number): HTMLCanvasElement {
    const cv = this.lands[season]; if (!cv) { this.revs[season] = soil.rev; return this.lands[season] = finish(this.paintLand(season)); }
    if (!this.patch && this.revs[season] !== soil.rev) this.patch = this.mend(cv, season, this.revs[season]!);
    if (this.patch) for (const until = performance.now() + 5; performance.now() < until;) if (this.patch.next().done) { this.patch = null; break; }
    return cv;
  }
  private *mend(cv: HTMLCanvasElement, season: number, since: number): Painting<void> {
    const { tw, th, tile } = this.hello, now = soil.rev, g = cv.getContext('2d')!, paint = this.painter(season, SEA, 0, this.hello), px = (k: number, max: number) => Math.max(0, Math.min(max, Math.ceil((k + 0.5) * tile / S)));
    for (const [row, from, to] of stale(since, tw, th)) {
      const x0 = px(from, cv.width), x1 = px(to, cv.width), y0 = px(row, cv.height), y1 = px(row + 1, cv.height); if (x1 <= x0 || y1 <= y0) continue;
      const img = g.createImageData(x1 - x0, y1 - y0); for (let y = y0, o = 0; y < y1; y++) for (let x = x0; x < x1; x++, o += 4) paint(x, y, img.data, o);
      g.putImageData(img, x0, y0); yield;
    }
    this.fx.surf = yield* this.fx.traceSurf(0); this.revs[season] = now;
  }
  private *paintLand(season: number, sea0 = SEA, drift = 0, from: Relief = this.hello): Painting<HTMLCanvasElement> {
    const { w, h } = this.hello, past = from !== this.hello;
    const surf = !past && (this.hello.tide || this.hello.geography || this.hello.naked || !this.fx.surf.length) ? yield* this.fx.traceSurf(sea0 - SEA) : this.fx.surf;
    const cv = document.createElement('canvas'); cv.width = w / S; cv.height = h / S;
    const g = cv.getContext('2d')!, img = g.createImageData(cv.width, cv.height), paint = this.painter(season, sea0, drift, from); yield;
    for (let y = 0, o = 0; y < cv.height; y++, yield) for (let x = 0; x < cv.width; x++, o += 4) paint(x, y, img.data, o);
    // Passar tudo de uma vez para a tela demora: vai às tiras.
    for (let y = 0; y < cv.height; y += 100, yield) g.putImageData(img, 0, 0, 0, y, cv.width, 100);
    if (!past) this.fx.surf = surf;
    return cv;
  }
  private atSea(x: number, y: number): boolean {
    const { elevation, tw, th, tile } = this.hello; if (this.relief !== elevation) this.heights = bytes(this.relief = elevation);
    return this.heights[Math.min(th - 1, Math.floor(y / tile)) * tw + Math.min(tw - 1, Math.floor(x / tile))]! / 255 <= (state.status?.sea ?? this.hello.sea ?? SEA);
  }
  /** O rasto dos gigantes que nadam no mar, por baixo de todos os bichos. Só de quem se mexeu desde o último fotograma. */
  private wakes(g: CanvasRenderingContext2D, cur: Frame, prev: Frame | null, at: (c: Critter) => { x: number; y: number; a: number }, seen: (x: number, y: number) => boolean): void {
    for (const c of cur.critters.values()) {
      const was = whale(c) && !c.under && !(this.highlight && c.species !== this.highlight) && prev?.critters.get(c.id); if (!was || Math.hypot(gap(c.x - was.x), c.y - was.y) < 0.4 || !this.atSea(c.x, c.y)) continue;
      const p = at(c); if (!seen(p.x, p.y)) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.a); drawWake(g, c.r, this.zoom); g.restore();
    }
    g.globalAlpha = 1;
  }
  /** De que cor é cada ponto do chão. */
  private painter(season: number, sea0: number, drift: number, from: Relief): (x: number, y: number, data: Uint8ClampedArray, o: number) => void {
    const { tw, th, w, h, tile, equator } = this.hello, raw = bytes(from.fertility), naked = !!this.hello.naked, e = bytes(from.elevation), f = naked ? raw.map(richOf) : raw, cover = naked ? raw.map(coverOf) : raw, up = sea0 - SEA;
    const rgb = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const sea = SEA_BANDS.map(rgb), land = LAND_BANDS[season]!.map(rgb), frost = FROST.map(rgb), dust = DUST.map(rgb), ice = rgb(ICE), fire = from === this.hello ? live.volcano : null, wide = fire ? extent(fire, tile) : 0;
    // Terra que não dá mesmo nada só a há onde caiu lava há pouco, ou cinza muito grossa.
    const bare = from === this.hello && this.hello.craters && !naked ? raw.map((q, i) => !q && e[i]! > 0.37 * 255 ? 255 : 0) : null;
    const sample = globe.w ? (a: Uint8Array, x: number, y: number) => {
      const fx = x / tile - 0.5, fy = Math.max(0, Math.min(th - 1.001, y / tile - 0.5)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * tw + column(i, tw), r = j * tw + column(i + 1, tw);
      return ((a[k]! * (1 - u) + a[r]! * u) * (1 - v) + (a[k + tw]! * (1 - u) + a[r + tw]! * u) * v) / 255;
    } : (a: Uint8Array, x: number, y: number) => {
      const fx = Math.max(0, Math.min(tw - 1.001, x / tile - 0.5)), fy = Math.max(0, Math.min(th - 1.001, y / tile - 0.5)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * tw + i;
      return ((a[k]! * (1 - u) + a[k + 1]! * u) * (1 - v) + (a[k + tw]! * (1 - u) + a[k + tw + 1]! * u) * v) / 255;
    };
    // Num mundo que dá a volta, as margens onduladas do clima têm de caber nele um número certo de vezes.
    const wave = globe.w && equator ? Math.max(1, Math.round(w / 130 / (2 * Math.PI))) * 2 * Math.PI / w : 1 / 130;
    return (x, y, data, o) => {
      const v = sample(e, x * S, y * S) - up;
      // Manchas lisas, como numa impressão a poucas tintas
      const heat = heatAt(x * S, y * S, w, h, 0, equator), lush = this.hello.rain ? 1.5 - 1.15 * (equator ? 1 - Math.abs(heat) : y * S / h) : 1, band = v < 0.385 ? 0 : 1 + Math.min(3, Math.floor(sample(f, x * S, y * S) * 4.6 * lush)), wet = v <= 0.36;
      let c: readonly number[] = wet ? sea[v < 0.12 ? 0 : v < 0.22 ? 1 : v < 0.32 ? 2 : 3]! : land[band]!;
      const green = !wet && naked ? sample(cover, x * S, y * S) : 1;
      if (!wet && fire && Math.hypot(gap(x * S - fire.x), y * S - fire.y) < wide) c = rock(c, v, Math.min(green, sample(f, x * S, y * S)), !band, season === 3); else if (!wet && bare && sample(bare, x * S, y * S) > 0.5) c = rock(c, v, 0, false, season === 3); else if (!wet && naked) c = stone(c, v, green, season === 3);
      if (this.hello.climate) {
        // Do sítio mais frio ao mais quente em degraus, com as margens a seguir o relevo.
        const k = heat + drift - (this.hello.peaks && !wet ? thinner(v) : 0) + (v - 0.45) * 0.5 + Math.sin(globe.w ? (equator ? x : y) * S * wave : (equator ? x : y) * S / 130) * 0.05, t = Math.min(4, Math.floor(Math.abs(k) * 5.5)) / 4 * (wet ? v < 0.12 ? 0 : v < 0.22 ? 0.2 : v < 0.32 ? 0.45 : 0.75 : 0.92);
        const to = wet ? k < 0 ? ice : c : (k < 0 ? frost : dust)[band]!; c = c.map((a, i) => a + (to[i]! - a) * t);
      }
      data[o] = c[0]!; data[o + 1] = c[1]!; data[o + 2] = c[2]!; data[o + 3] = 255;
    };
  }
  /** Os genes da árvore que está em `live.trees[i]`, entre 0 e 1, ou nada se a ilha não tem flora. */
  private dna(i: number): number[] | null { const a = live.treeGenes, n = a ? a.length / live.trees.length : 0; return a && a.slice(i * n, (i + 2) * n).map((v) => v / 100); }
  /** As árvores feitas e em flor a que este enxame chega, x e y seguidos, do lado da costura em que está `from`. */
  private inBloom(s: { x: number; y: number }, tick: number, from: number): number[] {
    const out: number[] = []; for (let i = 0; i < live.trees.length; i += 2) { const x = live.trees[i]!, y = live.trees[i + 1]!; if (gap(x - s.x) ** 2 + (y - s.y) ** 2 < POLLEN_REACH ** 2 && (live.treeSizes?.[i / 2] ?? 100) >= 100 && abloom(this.dna(i)?.[5] ?? 0, tick / YEAR)) out.push(near(x, from), y); } return out;
  }
  /** 1 se a árvore que está em `live.trees[i]` dá fruta vermelha. */
  private red(i: number): 0 | 1 { return live.treeTints?.[i / 2] ? 1 : 0; }
  /** Copa com a cor do gene, sem os cachos, que se desenham à parte. Oito cores chegam para ver famílias. */
  private herbs: (HTMLCanvasElement | undefined)[] = [];
  /** Uma planta rasteira, se esta o é, já desenhada. */
  private herb(g: CanvasRenderingContext2D, i: number, dna: number[], x: number, y: number): boolean {
    const t = this.stand(i); if (!creeping(t.tall, this.hello.pioneer)) return false; const k = Math.floor(dna[3]! * 8) % 8, s = patch(t.tall, t.wide);
    g.drawImage(this.herbs[t.left * 8 + k] ??= paintHerb(leafColors(k / 8), t.left), x - s / 2, y - s / 2, s, s); if (t.sun && t.size === 1 && t.sun.fruit > 0.05) g.drawImage(bunches(dna[0]!, dna[1]!, BUNCH[this.red(i)]), x - s / 5, y - s / 5, s / 2.5, s / 2.5); return true;
  }
  private crown(hue: number, left = STEPS, thick = MIDDLING, stage: Stage = 'cheia', part = 0): HTMLCanvasElement {
    // Quem larga as folhas todas fica igual às outras, tenha a cor que tiver; e das que caem não se diz quais estavam comidas.
    const plain = stage === 'cheia' || !part, k = !plain && part === PARTS ? 0 : Math.floor(hue * 8) % 8, eaten = plain ? left : STEPS, j = ((plain ? 0 : STAGES.indexOf(stage) * (PARTS + 1) + part) * 25 + thick * (STEPS + 1) + eaten) * 8 + k;
    return this.crowns[j] ??= this.paintPalm(leafColors(k / 8), 0, eaten, frondsOf(thick), plain ? 'cheia' : stage, part);
  }
  /** Em que altura do inverno vai a árvore que está em `live.trees[i]`, e que parte da copa ela larga. */
  private wintry(i: number, dna: number[] | null): { stage: Stage; part: number; bald: boolean } { const stage = stageOf(live.treeWinter[i / 2]), part = partOf(dna?.[16] ?? 0); return { stage, part, bald: bald(stage, part) }; }
  /** O que fica por baixo da copa: a sombra, que encolhe quando não há folhas, e a mancha do clima, que se encolhe para se verem as cores do outono e os ramos. */
  private foot(g: CanvasRenderingContext2D, dna: number[] | null, tall: number | null, x: number, y: number, s: number, w: { stage: Stage; part: number; bald: boolean }): void { if (tall !== null) drawTall(g, x, y, tall, w.bald ? s * 0.5 : s); drawClime(g, dna, x, y, w.stage !== 'cheia' && w.part > 2 ? s * 0.28 : s); }
  /** Onde as árvores têm altura: qual é a da que está em `live.trees[i]`, o tamanho do desenho, quantas folhas lhe restam, e onde disputam a luz a copa e os cachos. */
  private stand(i: number): { tall: number | null; by: number; left: number; wide: number; thick: number; fruit: number; /** o tamanho de agora, de 0 a 1: 1 numa árvore feita */ size: number; sun: Sunlit | null } {
    const size = (live.treeSizes?.[i / 2] ?? 100) / 100, t = live.treeTall?.[i / 2], sun = readLight(live.treeLight, i / 2), more = { wide: sun ? spread(sun.crown) : 1, thick: sun ? thickness(sun.crown) : MIDDLING, size, fruit: size < 1 ? 0 : sun ? laden(sun.fruit) : 1, sun };
    return t === undefined ? { tall: null, by: 1, left: STEPS, ...more } : { tall: t / 100, by: grownTo(t / 100) * shrunk(size), left: fronds(+(live.treeLeaves[i / 2] ?? 9) / 9), ...more };
  }
  /** O que se diz da árvore que está neste ponto do ecrã, onde elas têm altura, perfume, sabor, cheiro a folha roída ou veneno. */
  describe(px: number, py: number): string | null {
    const p = this.toWorld(px, py); for (let i = 0; i < live.trees.length; i += 2) {
      const t = this.stand(i), dna = this.hello.perfume || this.hello.flavours || this.hello.outcry || this.hello.fire || this.hello.poison || this.hello.feast || this.hello.unripe || this.hello.saplings || this.hello.mangroves || this.hello.guards || this.hello.winter || this.hello.cones || this.hello.pollen ? this.dna(i) : null; if (t.tall === null && !dna && !this.hello.blight || Math.hypot(gap(live.trees[i]! - p.x), live.trees[i + 1]! - p.y) >= Math.max(12, 27 * t.by)) continue; const leaves = +(live.treeLeaves[i / 2] ?? 9) / 9;
      const cold = this.wintry(i, dna), naked = cold.stage === 'nua' && (dna?.[16] ?? 0) >= 0.9;
      const shape = t.tall === null ? '' : naked ? 'Está sem folhas: não apanha luz, não dá fruta e não faz sombra a ninguém.' : t.size < 1 ? young(t.size, t.sun?.light ?? 1, t.sun?.fruit ?? 0) + (this.hello.leaves && leaves <= 0.9 ? ' Andam a comer-lhe as folhas, e assim cresce mais devagar.' : '') : creeping(t.tall, this.hello.pioneer) ? herbText(t.tall, t.sun?.light ?? 1, leaves, t.sun?.fruit ?? 0) : t.sun ? `${budget(t.tall, t.sun)}${this.hello.leaves && leaves <= 0.9 ? ' Andam a comer-lhe as folhas, e assim dá ainda menos fruta.' : ''}` : tree(t.tall, leaves);
      return [ailing(live.treeSick[i / 2]), shape, this.hello.gloom && !naked && t.size === 1 && t.sun && t.sun.fruit + t.sun.seeds < 0.005 ? 'Vive das reservas, e se a luz não voltar morre.' : '', dna && this.hello.perfume ? scent(dna[6] ?? 0, dna[0]!) : '', !dna || !this.hello.flavours ? '' : tasting(dna[7]!), dna && this.hello.outcry ? cries(dna[8]!) : '', dna && this.hello.fire ? corky(dna[9] ?? 0) : '', dna && this.hello.poison ? brews(dna[10]!) : '', dna && this.hello.feast ? hoards(dna[11] ?? 0) : '', dna && this.hello.unripe ? tough(dna[12] ?? 0) : '', dna && this.hello.saplings ? timber(dna[13] ?? 0.5) : '', dna && this.hello.mangroves ? wades(dna[14] ?? 0, this.atSea(live.trees[i]!, live.trees[i + 1]!)) : '', dna && this.hello.guards ? oozes(dna[15] ?? 0, within(live.swarms, live.trees[i]!, live.trees[i + 1]!)) : '', dna && this.hello.winter ? seasons(dna[16] ?? 0, cold.stage) : '', dna && this.hello.cones ? bides(dna[17] ?? 0, readCones(live.treeCones[i / 2])) : '', dna && this.hello.pollen ? family(live.treeKin?.[i / 2], live.trees, live.trees[i]!, live.trees[i + 1]!) : ''].filter(Boolean).join(' ');
    }
    return null;
  }
  /** `left` diz quantos pares de folhas ainda tem: das outras fica só a nervura, castanha. */
  private paintPalm(leaves?: [string, string, string], tint = 0, left = STEPS, n = 8, stage: Stage = 'cheia', part = 0): HTMLCanvasElement {
    const cv = document.createElement('canvas'); cv.width = cv.height = 192;
    const g = cv.getContext('2d')!; g.translate(96, 96);
    g.fillStyle = `rgba(16,33,63,${bald(stage, part) ? 0.06 : 0.06 + 0.16 * left / STEPS})`; g.beginPath(); g.ellipse(9, 12, 62, 58, 0, 0, 7); g.fill(); drawLitter(g, stage, part);
    for (let i = 0; i < n; i++) {
      g.save(); g.rotate(i / n * Math.PI * 2 + (i % 2) * 0.16);
      const L = i % 2 ? 66 : 80; if (stage !== 'cheia' && falls(i, n, part)) { drawFrond(g, stage, i, L); g.restore(); continue; } if (i * 3 % n >= left / STEPS * n) { g.strokeStyle = '#6b5a35'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, 0); g.lineTo(L * 0.8, 0); g.stroke(); g.restore(); continue; }
      g.fillStyle = leaves ? leaves[i % 2]! : i % 2 ? '#2c8a4b' : '#1f7340'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -21, L, 0); g.quadraticCurveTo(L * 0.5, 21, 0, 0); g.fill();
      g.strokeStyle = leaves?.[2] ?? '#8fd07a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(8, 0); g.lineTo(L * 0.88, 0); g.stroke(); g.restore();
    }
    if (!leaves) for (let i = 0; i < 5; i++) { g.fillStyle = BUNCH[tint]!; g.beginPath(); g.ellipse(Math.cos(i * 1.26) * 9, Math.sin(i * 1.26) * 9, 8, 4, i * 1.26, 0, 7); g.fill(); }
    if (FESTIVE) for (let i = 0; i < 8; i++) {
      const t = i / 8 * Math.PI * 2 + (i % 2) * 0.16, L = i % 2 ? 50 : 62;
      g.fillStyle = ['#ff5a4f', '#fff3b0', '#6fd0ff', '#ffb52e'][i % 4]!; g.beginPath(); g.arc(Math.cos(t) * L, Math.sin(t) * L, 6.5, 0, 7); g.fill();
    }
    return cv;
  }

  /** O nome de cada ilha, só ao longe: de perto já se sabe onde se está, e taparia os bichos. */
  private names(g: CanvasRenderingContext2D, z: number, d: number): void {
    const across = this.zoom * this.hello.w / Math.sqrt(this.hello.isles!.length), a = Math.max(0, Math.min(1, (1100 - across) / 400)); if (!a) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = `400 ${Math.max(14, Math.min(22, across / 20)) * d}px 'Bowlby One', sans-serif`; g.lineWidth = 5 * d; g.strokeStyle = '#10213f'; g.fillStyle = '#fffdf5';
    for (const p of this.hello.isles!) { const x = (p.x - this.x) * z + this.canvas.width / 2, y = (p.y - this.y) * z + this.canvas.height / 2; g.strokeText(p.name, x, y); g.fillText(p.name, x, y); }
    g.restore();
  }

  /** O nome de cada fonte, por baixo dela. */
  private wells(g: CanvasRenderingContext2D, all: readonly { x: number; y: number; name: string }[], z: number, d: number): void {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `600 ${13 * d}px 'Bricolage Grotesque Variable', sans-serif`; g.lineWidth = 4 * d; g.strokeStyle = '#10213f'; g.fillStyle = '#fff3d6';
    for (const p of all) { const x = (p.x - this.x) * z + this.canvas.width / 2, y = (p.y - this.y) * z + this.canvas.height / 2 + (18 + 14 * Math.max(0.42, this.zoom)) * d; g.strokeText(p.name, x, y); g.fillText(p.name, x, y); } g.restore();
  }

  /** O nome da ilha que o vulcão fez, por baixo dela. */
  private islet(g: CanvasRenderingContext2D, f: { x: number; y: number; reach: number; name: string }, z: number, d: number): void {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `400 ${13 * d}px 'Bowlby One', sans-serif`; g.lineWidth = 4 * d; g.strokeStyle = '#10213f'; g.fillStyle = '#fffdf5';
    const x = (f.x - this.x) * z + this.canvas.width / 2, y = (f.y + f.reach * 1.2 + 14 - this.y) * z + this.canvas.height / 2 + 10 * d; g.strokeText(f.name, x, y); g.fillText(f.name, x, y); g.restore();
  }

  private frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const { g, canvas, hello } = this, d = canvas.width / Math.max(1, canvas.clientWidth), cur = this.film ?? live.cur, prev = this.film ? null : live.prev;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = this.film ? SEA_BANDS[0]! : this.fx.sea(SEA_BANDS[0]!); g.fillRect(0, 0, canvas.width, canvas.height);
    if (!cur) return;
    const pause = prev ? Math.max(40, Math.min(300, cur.at - prev.at)) : 80, k = this.still ? 1 : Math.min(1, (now - cur.at) / pause);
    const at = (c: Critter) => {
      const p = prev?.critters.get(c.id); if (!p) return { x: c.x, y: c.y, a: c.a };
      const da = ((c.a - p.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      return { x: wrap(p.x + gap(c.x - p.x) * k), y: p.y + (c.y - p.y) * k, a: p.a + da * k };
    };
    this.pilot?.(now, at);
    const target = this.followId && !this.film && !this.pilot ? cur.critters.get(this.followId) : undefined;
    if (target) { const p = at(target); this.x += gap(p.x - this.x) * 0.12; this.y += (p.y - this.y) * 0.12; }
    this.x = wrap(this.x);
    const z = this.zoom * d;
    const quake = this.film || this.old ? null : live.tremor, shaken = this.shock.look(quake, cur.tick, state.status?.speed ?? 1, now), inView = shaken >= 0 && quake!.spots.some((x, i) => i % 3 === 0 && Math.abs(gap(x - this.x)) * z < canvas.width && Math.abs(quake!.spots[i + 1]! - this.y) * z < canvas.height), off = shaken < 0 ? { x: 0, y: 0 } : this.shock.shift(quake!, shaken, inView);
    const left = canvas.width / 2 - this.x * z + off.x * d, top = canvas.height / 2 - this.y * z + off.y * d; g.setTransform(z, 0, 0, z, left, top);
    g.imageSmoothingEnabled = true;
    const land = this.ground();
    // Enquanto a costa nova não está pronta, fica tudo como estava, e só se veste para a seca ou o frio uma vez.
    if (this.old || !this.coast.busy && !this.patch || !this.shown || this.film) this.shown = this.film || this.old ? land : this.fx.land(land, this.season, soil.rev);
    const a = this.toWorld(-60, -60), b = this.toWorld(canvas.clientWidth + 60, canvas.clientHeight + 60), seen0 = (v: { x: number; y: number; reach: number }) => v.x > a.x - v.reach && v.x < b.x + v.reach && v.y > a.y - v.reach && v.y < b.y + v.reach;
    // Num mundo que dá a volta, cada camada desenha-se uma vez por cada vez que ele aparece no ecrã, antes de se passar à seguinte: assim nada fica cortado na costura.
    // Dentro de `each` tudo se passa como se só houvesse essa; fora dele, `seen` diz se se vê em alguma.
    const turns = turnsOf(a.x, b.x), X = this.x, from = a.x, to = b.x; let single = !globe.w;
    const each: Each = !globe.w ? once : (draw) => {
      single = true; for (const s of turns) { this.x = X - s; a.x = from - s; b.x = to - s; g.setTransform(z, 0, 0, z, left + s * z, top); draw(); }
      single = false; this.x = X; a.x = from; b.x = to; g.setTransform(z, 0, 0, z, left, top);
    };
    // Por baixo de cada costura vai uma tira da mesma terra, para não se ver o fundo entre as duas pontas.
    if (globe.w) for (const s of turns) g.drawImage(this.shown, this.shown.width - 1, 0, 1, this.shown.height, s - 2 / z, 0, 4 / z, hello.h);
    const shown = this.shown; each(() => g.drawImage(shown, 0, 0, hello.w, hello.h)); each(() => this.tides(g)); if (live.pools.length && !this.film && !this.old) each(() => drawPools(g, live.pools, hello.tw, hello.tile, (x, y) => seen0({ x, y, reach: 20 }))); each(() => this.grass(g, this.zoom, a, b));
    if (this.realms && live.marks && !this.film && !this.old) { const marks = live.marks; each(() => this.kingdoms.draw(g, marks, hello, state.status?.sea ?? hello.sea ?? SEA, soil.rev, this.zoom, now, this.still)); }
    const vents = !this.film && !this.old && hello.craters ? live.craters?.all ?? [] : []; each(() => { for (const v of vents) if (worn(v) > 0.08 && seen0(v)) drawVent(g, v); });
    this.water(g, now, each);
    if (hello.fire && !this.film && !this.old) each(() => drawAsh(g, hello.tw, hello.tile));
    if (this.seams && hello.seams && !this.film && !this.old) { const seams = hello.seams; each(() => this.edges.draw(g, seams, hello.tw, hello.tile, this.zoom)); }
    if (this.old) { if (hello.isles?.length) each(() => this.names(g, z, d)); return; }
    const seen = (x: number, y: number) => (single ? x > a.x && x < b.x : turns.some((s) => x + s > a.x && x + s < b.x)) && y > a.y && y < b.y;
    if (live.stale.length && !this.film) each(() => drawStale(g, live.stale, hello.tw, hello.tile, (x, y) => x > a.x - 100 && x < b.x + 100 && y > a.y - 100 && y < b.y + 100));

    if (hello.cones && !this.film) each(() => { for (let i = 0; i < live.trees.length; i += 2) if (readCones(live.treeCones[i / 2]).fresh && seen(live.trees[i]!, live.trees[i + 1]!)) drawShoots(g, live.trees[i]!, live.trees[i + 1]!, this.still ? 0 : now / 1000, this.zoom); });
    if (hello.dams && !this.film) each(() => { if (this.zoom > 0.6) drawPondShine(g, live.ponds, hello.tw, hello.tile, this.still ? null : now / 1000, seen); for (const d of live.dams) if (seen((d.at % hello.tw + 0.5) * hello.tile, (Math.floor(d.at / hello.tw) + 0.5) * hello.tile)) drawDam(g, d, hello.tw, hello.tile, this.zoom); });
    if (!this.film) this.night.under(g, now, cur.tick, each);
    if (!this.film) this.fx.ground(g, { now, cur, prev, x: this.x, y: this.y, zoom: this.zoom, dpr: d, seen, at, each });

    const fire = live.volcano, sight = { now, zoom: this.zoom, dark: this.night.dark, seen }, burns = !this.film && this.fire.look(fire, now); if (burns) each(() => this.fire.ground(g, fire!, sight, hello));
    // Cada vulcão acordado acende-se e apaga-se por si.
    const hot = vents.flatMap((v) => { if (!v.on && !v.hot.length && !this.vents.has(v.id)) return []; let x = this.vents.get(v.id); if (!x) this.vents.set(v.id, x = new Eruption(this.still)); const burns: boolean = x.look(v, now); if (burns) return [[v, x] as const]; if (!v.on) this.vents.delete(v.id); return []; }); each(() => { for (const [v, x] of hot) x.ground(g, v, sight, hello); });

    // As fontes veem-se de longe: ao afastar, não encolhem abaixo de um certo tamanho.
    if (hello.springs?.length) each(() => hello.springs!.forEach((p, k) => { if (!seen(p.x, p.y)) return; const big = Math.max(1, 0.42 / this.zoom); g.save(); g.translate(p.x, p.y); g.scale(big, big); drawSpring(g, k, this.still ? 0 : now / 1000); g.restore(); }));
    if (hello.fish && live.rocks.length && !this.film) each(() => drawRocks(g, live.rocks, hello.tw, hello.tile, this.zoom, seen));
    if (hello.trunks && live.trunks.length && !this.film) each(() => drawTrunks(g, live.trunks, hello.tw, hello.tile, this.zoom, seen));
    if (hello.reef && live.reef.length && !this.film) each(() => drawRocks(g, live.reef, hello.tw, hello.tile, this.zoom, seen, CORAL));
    if (hello.deep && !this.film) {
      const t = this.still ? 0 : now / 1000, homes = live.shoals.map((s) => [s, this.schools.place(live.shoals, s)] as const); each(() => { for (const [s, p] of homes) { if (!seen(p.x, p.y)) continue; g.save(); g.translate(p.x, p.y); drawShoal(g, s, t, this.zoom); g.restore(); } });
    }
    if (hello.larder && !this.film && this.zoom > 1.4) each(() => { for (const m of live.mounds) if (seen(m.x, m.y)) { g.save(); g.translate(m.x, m.y); drawMound(g, m, m.by === this.followId); g.restore(); } });
    if (hello.burrows && !this.film) each(() => { for (const h of live.holes) { if (!seen(h.x, h.y)) continue; g.save(); g.translate(h.x, h.y); drawHole(g, h, this.zoom); g.restore(); } });
    // Comida. A que está na copa desenha-se no fim, por cima das folhas.
    const high = new Set<number>();
    each(() => { for (let i = 0; i < cur.nf; i++) {
      const x = cur.food[i * 4]!, y = cur.food[i * 4 + 1]!, kind = cur.food[i * 4 + 2]!, ripe = cur.food[i * 4 + 3]!;
      if (!seen(x, y)) continue;
      if (ripe < 0) { high.add(i); continue; }
      const pulp = cur.pulp?.[i], red = cur.red?.[i] ? 1 : 0;
      if (kind === 3 && pulp) { drawEgg(g, x, y); continue; }
      if (!pulp) { drawFood(g, kind, x, y, ripe, red); continue; }
      const s = fruitSize((pulp - 1) / 62); g.save(); g.translate(x, y); g.scale(s, s); drawFood(g, kind, 0, 0, ripe, red); g.restore();
    } });
    // Bichos
    const simple = z < 0.9;
    if (hello.buoy && !this.film) each(() => this.wakes(g, cur, prev, at, seen));
    const critter = (c: Critter) => {
      const p = at(c); if (!seen(p.x, p.y) && !(c.r > 14 && seen0({ ...p, reach: c.r * 2 }))) return;
      const dim = this.highlight && c.species !== this.highlight;
      if (c.id === this.followId && this.vision && !this.film) {
        g.fillStyle = 'rgba(255,253,245,.2)'; g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, this.vision.range, p.a - this.vision.fov, p.a + this.vision.fov); g.closePath(); g.fill();
      }
      g.save(); g.translate(p.x, p.y);
      if (c.id === this.followId) { g.strokeStyle = '#fff'; g.lineWidth = 2.5 / this.zoom + 1; g.beginPath(); g.arc(0, 0, c.r * 2.1, 0, 7); g.stroke(); }
      if (c.under) g.scale(0.8, 0.8);
      g.rotate(p.a); g.globalAlpha = c.under ? dim ? 0.12 : 0.5 : dim ? 0.18 : this.tint !== 'natural' ? 1 : 0.55 + 0.45 * Math.min(1, c.energy * 2.5);
      if (hello.guise && !hello.display && !simple && !this.film && c.glow > 0.3) drawCrest(g, c.r, c.glow, `hsl(${Math.round(c.hue * 360)} 62% 42%)`);
      drawCritter(g, { ...c, size: 0, shown: c.glow }, c.r, this.still ? 0 : now / 90 + c.id, c.biting, simple, this.tint === 'natural' || this.film ? undefined : this.tint === 'attack' ? attackColor(c) : this.tint === 'line' ? lineColor(live.lines.get(c.id)) : this.tint === 'warm' ? heatColor(c.warm ?? 0.5) : scaleColor(c[this.tint] ?? 0), c.aloft ? this.still ? 1 : 0.72 + 0.28 * Math.sin(now / 70 + c.id) : 0);
      if (hello.shout && !this.film && !simple && c.voice) drawShout(g, c.r, c.voice, this.still ? 0.4 : (now / 900 + c.id * 0.37) % 1);
      if ((hello.grass || hello.brine) && !this.film && z > 0.8 && lawn.busy.has(c.id)) drawMunch(g, c.r, this.still ? 0 : now / 160 + c.id);
      if (hello.leaves && !this.film && z > 0.8 && live.browsing.has(c.id)) drawBrowse(g, c.neck ?? 0, c.r, this.still ? 0 : now / 160 + c.id);
      if (hello.seabirds && !this.film && z > 0.8 && c.aloft && live.fishing.has(c.id)) drawCatch(g, c.r, this.still ? 0.25 : (now / 600 + c.id * 0.37) % 1);
      if (hello.cleaning && !this.film && this.zoom > 1.4) drawTicks(g, c.mites ?? 0, c.r, c.id);
      if (hello.lodgers && !this.film && this.zoom > 1.4) { const l = live.lodged.get(c.id); if (l) drawLodged(g, l, c.r); }
      if (hello.cleaning && !this.film && z > 0.8 && c.picking) drawShine(g, c.r, this.still ? 0.5 : (now / 700 + c.id * 0.37) % 1);
      if (FESTIVE && c.named) {
        const r = c.r; g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(r * 0.25, -r * 0.62); g.lineTo(r * 0.25, r * 0.62); g.lineTo(-r * 1.05, r * 0.25); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.fillRect(r * 0.16, -r * 0.68, r * 0.26, r * 1.36); g.beginPath(); g.arc(-r * 1.05, r * 0.25, r * 0.24, 0, 7); g.fill();
      }
      g.restore();
      if (c.asleep && z > 1 && !dim && !this.film) drawZ(g, p.x, p.y, c.r, this.still ? 0.4 : (now / 2600 + c.id * 0.37) % 1);
      if (hello.breath && z > 1 && !dim && !this.film && spentOnMap(c.breath, c.wind)) { g.globalAlpha = 1; drawPant(g, p.x, p.y, p.a, c.r, this.still ? 0.5 : (now / 900 + c.id * 0.37) % 1); }
    };
    if (hello.deep) each(() => { for (const c of cur.critters.values()) if (c.under) critter(c); });
    // Um gigante desenha-se antes dos outros, para não tapar quem anda junto dele.
    const ranked = hello.giants ? [...cur.critters.values()].sort((p, q) => q.r - p.r) : null; each(() => { for (const c of ranked ?? cur.critters.values()) if (!c.aloft && !c.under && !c.denned) critter(c); });
    // De quem está numa toca só se vê o focinho. Quem atacou de lá há pouco vê-se inteiro, onde está, com a terra a saltar.
    if (hello.burrows) { const homes = peepers(cur.critters.values(), live.holes); each(() => { for (const { c, x, y, below } of homes) {
      if (!seen(x, y)) continue; if (hello.ambush && live.lunging.has(c.id)) { if (!this.film && z > 0.6) { g.save(); g.translate(x, y); g.globalAlpha = 1; drawBurst(g, at(c).a, this.still ? 0.4 : (now / 450 + c.id * 0.37) % 1); g.restore(); } critter(c); continue; }
      g.save(); g.translate(x, y); if (c.id === this.followId) { g.strokeStyle = '#fff'; g.lineWidth = 2.5 / this.zoom + 1; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.stroke(); }
      const big = Math.max(1, 0.6 / this.zoom); g.scale(big, big); g.rotate(c.a); g.globalAlpha = this.highlight && c.species !== this.highlight ? 0.18 : 1; if (below && hello.tunnels) drawRidge(g, c.r); else drawPeek(g, c.r, this.tint === 'natural' || this.film ? bodyColor(c.hue) : this.tint === 'attack' ? attackColor(c) : this.tint === 'line' ? lineColor(live.lines.get(c.id)) : this.tint === 'warm' ? heatColor(c.warm ?? 0.5) : scaleColor(c[this.tint] ?? 0), c.night ?? 0); g.restore();
    } }); }
    if (hello.deep && !this.film && !this.still) { this.bubbles.look(cur.critters.values(), now); each(() => this.bubbles.draw(g, now, seen)); }
    if (hello.buoy && hello.deep && !this.film && !this.still) { this.spouts.look(cur.critters, now); each(() => this.spouts.draw(g, now, (id) => { const c = cur.critters.get(id), p = c && at(c); return p && seen(p.x, p.y) ? { x: p.x, y: p.y, r: c.r } : null; })); }
    g.globalAlpha = 1;
    // Copas por cima de tudo, transparentes quando se olha de perto
    g.globalAlpha = this.zoom > 1.6 ? 0.6 : 0.92;
    if (!this.film) each(() => { for (let i = 0; i < live.trees.length; i += 2) {
      const x = live.trees[i]!, y = live.trees[i + 1]!; if (!seen(x, y)) continue;
      const dna = this.dna(i);
      if (!dna) { this.fx.palm(g, this.palms[this.red(i)]!, x, y, now, this.season, z); continue; }
      const steeped = hello.mangroves && this.atSea(x, y); if (steeped) drawStilts(g, x, y, Math.max(9, crownSize(dna[2]!) * this.stand(i).by * this.stand(i).wide / 2.6));
      if (this.herb(g, i, dna, x, y)) continue; const t = this.stand(i), s = crownSize(dna[2]!) * t.by * t.wide, b = 28 * fullness(dna, cur.tick) * t.by * t.fruit;
      const bare = this.wintry(i, dna); this.foot(g, dna, t.tall, x, y, s, bare);
      this.fx.palm(g, this.crown(dna[3]!, t.left, t.thick, bare.stage, bare.part), x, y, now, this.season, z, s);
      if (hello.outcry && this.zoom > 0.8 && live.crying.has(i / 2)) drawCry(g, x, y, s, this.still ? 0 : now / 1000);
      if (bare.part && !this.still && this.zoom > 0.8) drawDrop(g, bare.stage, x, y, s, now / 1000);
      if (live.treeSick[i / 2] === '1') drawWilt(g, x, y, s);
      if (hello.cones && this.zoom > 0.8) drawCones(g, readCones(live.treeCones[i / 2]), x, y, s);
      if (t.size < 1 || bare.bald) continue; // ainda não tem fruta de que falar, ou está sem folhas
      g.drawImage(bunches(dna[0]!, dna[1]!, BUNCH[this.red(i)]), x - b / 2, y - b / 2, b, b); drawEpoch(g, dna, x, y, s);
      if (hello.flavours) drawFlavour(g, dna[7]!, x, y, s);
      if (hello.perfume && this.zoom > 1.2) drawPerfume(g, dna[6] ?? 0, x, y, s, this.still ? 0 : now / 1000);
      if (hello.guards && this.zoom > 0.8) drawSap(g, dna[15] ?? 0, x, y, s);
      if (hello.poison && this.zoom > 0.8) drawPoison(g, dna[10]!, x, y, s);
    } });
    g.globalAlpha = 1;
    each(() => { for (const i of high) if (!globe.w || seen(cur.food[i * 4]!, cur.food[i * 4 + 1]!)) drawHanging(g, cur.food[i * 4]!, cur.food[i * 4 + 1]!, cur.pulp?.[i] ? fruitSize((cur.pulp[i]! - 1) / 62) : 1); });
    // Os enxames andam por cima das folhas, e mal se notam ao longe.
    if (hello.insects && !this.film) {
      const t = this.still ? 0 : now / 1000; g.globalAlpha = this.highlight ? 0.3 : 0.95;
      const homes = live.swarms.map((s) => ({ s, ...this.hives.place(live.swarms, s) })); each(() => { for (const { s, ...p } of homes) { if (!seen(p.x, p.y)) continue; g.save(); g.translate(p.x, p.y); drawSwarm(g, s, t, this.zoom); g.restore(); } });
      if (hello.pollen && this.zoom > 1.2) { const busy = live.swarms.filter((s) => s.diet < 0.5).map((s) => ({ s, ...this.hives.place(live.swarms, s) })); each(() => { for (const { s, ...p } of busy) if (seen(p.x, p.y)) drawPollen(g, s.id, p.x, p.y, this.inBloom(s, cur.tick, p.x), this.still ? null : t, this.zoom); }); }
      if (this.zoom > 1.2) each(() => { for (const s of live.swarms) { const c = s.victim ? cur.critters.get(s.victim) : undefined; if (!c) continue; const p = at(c); if (seen(p.x, p.y)) drawSting(g, p.x, p.y, c.r, t); } });
      g.globalAlpha = 1;
    }
    // Quem está no ar passa por cima das árvores.
    if (hello.wings) { each(() => { for (const c of cur.critters.values()) if (c.aloft) { const p = at(c); if (seen(p.x, p.y)) drawShadow(g, p.x, p.y, p.a, c.r, c.wings ?? 0); } }); each(() => { for (const c of cur.critters.values()) if (c.aloft) critter(c); }); g.globalAlpha = 1; }
    each(() => { if (burns) this.fire.sky(g, fire!, sight); for (const [v, x] of hot) x.sky(g, v, sight); });
    const veil = hello.craters && !this.old ? veilAt(live.craters?.skies, cur.tick) : 0; if (veil) drawAshSky(g, canvas.width, canvas.height, veil, this.still || this.film ? null : now / 1000, d);
    if (!this.film) this.night.over(g, { now, cur, trees: live.trees, seen, at, highlight: this.highlight, scale: this.tint !== 'natural', turns });
    each(() => { if (burns) this.fire.glow(g, fire!, sight, hello); for (const [v, x] of hot) x.glow(g, v, sight, hello); });
    if (hello.fire && !this.film && !this.old) each(() => drawFire(g, hello.tw, hello.tile, this.still ? 0 : now / 1000, this.zoom > 0.6));
    // Os olhos de quem vê de noite, por cima do escuro. Com a ilha pintada por uma escala não se acendem.
    if (hello.nights && !this.film && this.tint === 'natural') each(() => { for (const c of cur.critters.values()) { if (c.denned) continue; const p = at(c); if (seen(p.x, p.y) && !(this.highlight && c.species !== this.highlight)) drawGleam(g, p.x, p.y, p.a, c.r, c.night ?? 0, this.night.dark, z, c.shape === undefined ? 0 : ahead(c.shape, c.aqua)); } });
    if (shaken >= 0) each(() => drawRings(g, quake!, shaken, this.zoom, this.still));
    if (!this.film) this.fx.top(g, each);
    if ((hello.encounters || hello.courtship) && !this.film) this.glances.draw(g, live.glances, { now, still: this.still, zoom: this.zoom, follow: this.followId, critters: cur.critters, seen, at, each });
    if (hello.company && !this.film) this.hunts.draw(g, live.hunts, { now, still: this.still, zoom: this.zoom, follow: this.followId, critters: cur.critters, seen, at, each });
    if (!this.film && hello.isles?.length) each(() => this.names(g, z, d));
    if (hello.springs?.length && (this.zoom > 0.3 || this.tint === 'line')) each(() => this.wells(g, hello.springs!, z, d));
    if (!this.film && fire?.name && this.zoom < 1.9) each(() => this.islet(g, fire, z, d));
    if (this.zoom < 1.9) each(() => { for (const v of vents) if (v.on || v.name || v.dry && v.dead < 0) this.islet(g, { ...v, name: v.label }, z, d); });
  };
}
