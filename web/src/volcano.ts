import { bytes, land, type Relief } from './land.ts';
import { beside } from './round.ts';

/** O vulcão, em unidades da ilha: a boca, o maior raio e o de agora, se está a deitar lava, há quantas estações se calou (−1 se nunca acordou), o nome da ilha, vazio enquanto não a há, e as casas a arder, duas a duas: qual é, e o calor, de 1 a 9. Escrito em server/src/frame.ts. */
export interface Fire { x: number; y: number; most: number; reach: number; on: boolean; quiet: number; name: string; hot: number[] }
interface View { now: number; zoom: number; dark: number; seen: (x: number, y: number) => boolean }
type RGB = readonly number[];

const TAU = Math.PI * 2, YEAR = 4;
/** Uma casa e as quatro encostadas a ela: colunas e linhas. */
const CROSS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const hash = (n: number): number => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mix = (a: RGB, b: RGB, k: number): RGB => a.map((v, i) => v + (b[i]! - v) * k);

// ---------- a cor da terra nova ----------
/** Rocha acabada de arrefecer, areia preta, e a neve que lá cai. */
const ROCK: RGB = [58, 50, 60], SAND: RGB = [98, 88, 96], SNOW: RGB = [226, 232, 236], TOP: RGB = [128, 108, 104];
/** Até onde, da boca, a terra é do vulcão: fica aquém da costa mais próxima. */
export const extent = (f: Fire, tile: number): number => f.most * 1.29 + 0.6 * tile;
/**
 * A cor de um ponto da ilha do vulcão. A rocha é preta e clareia para cima, em degraus; conforme vai dando mais, passa também em degraus à cor
 * que a terra tem nesta época. A praia fica preta para sempre.
 */
export function rock(natural: RGB, height: number, fertile: number, beach: boolean, winter: boolean): RGB {
  const bare = beach ? SAND : mix(ROCK, TOP, Math.min(3, Math.floor(Math.max(0, height - 0.4) / 0.04)) * 0.16), cold = winter ? mix(bare, SNOW, 0.34) : bare;
  return mix(cold, natural, beach ? 0.12 : Math.min(4, Math.floor(fertile * 5.2)) / 4);
}

// ---------- o que se vê a acontecer ----------
/** Para onde vai o fumo, por unidade de altura, e para onde lhe cai a sombra. */
const WIND = [0.62, -0.78] as const, SHADE = [0.5, 0.62] as const;
const PUFFS = 30, CLIMB = 11_000, HIGH = 430;
interface Puff { x: number; y: number; r: number; high: number; a: number; tone: number }
/** As baforadas deste instante: sobem, abrem e desfazem-se. `t` em milissegundos. */
export function puffs(t: number, n = PUFFS, high = HIGH, size = 1): Puff[] {
  return Array.from({ length: n }, (_, i) => {
    const u = t / CLIMB + i / n, turn = Math.floor(u), k = u - turn, s = hash(i * 97 + turn * 13), up = high * (1 - (1 - k) ** 1.5);
    const aside = Math.sin(k * 5 + s * TAU) * 26 * k * size + (s - 0.5) * 46 * k * size;
    return { x: WIND[0] * up + aside, y: WIND[1] * up + aside * 0.6, r: (13 + 62 * k ** 0.8) * (0.75 + 0.5 * hash(i * 31 + turn)) * size, high: up, a: Math.min(1, k * 9) * Math.min(1, (1 - k) * 2.2), tone: s };
  }).sort((a, b) => a.high - b.high);
}

/** Desenha o vulcão por três vezes: no chão, por cima de quem vive, e depois da noite, que não apaga a lava. Quando ele dorme não desenha nada. */
export class Eruption {
  /** Quanto se vê, de 0 a 1: acende-se e apaga-se devagar. */
  private lit = 0; private wisp = 0; private then = 0;
  private still: boolean; private halo: HTMLCanvasElement | null = null;
  private relief = ''; private wet = new Set<number>(); private rev = -1; private key = '';

  constructor(still: boolean) { this.still = still; }
  /** Acerta a força com que se vê. Devolve falso se não há nada para desenhar. */
  look(f: Fire | null, now: number): f is Fire {
    const k = this.still ? 1 : 1 - Math.exp(-Math.min(200, now - this.then) / 900); this.then = now; if (!f) return false;
    // Um ano depois ainda sai algum vapor da cratera.
    const wisp = !f.on && f.quiet >= 0 && f.quiet < YEAR && f.name ? 1 - f.quiet / YEAR * 0.7 : 0;
    this.lit += (+f.on - this.lit) * k; this.wisp += (wisp - this.wisp) * k; if (this.lit < 0.01) this.lit = 0; if (this.wisp < 0.01) this.wisp = 0;
    return this.lit > 0 || this.wisp > 0 || f.hot.length > 0;
  }
  /** Quais das casas a arder estão debaixo de água, e quais têm mar ao lado. */
  private shore(f: Fire, r: Relief, tw: number): { sunk: (i: number) => boolean; edge: number[] } {
    const key = f.hot.filter((_, k) => !(k % 2)).join();
    if (r.elevation !== this.relief || land.rev !== this.rev || key !== this.key) {
      this.relief = r.elevation; this.rev = land.rev; this.key = key; const e = bytes(r.elevation); this.wet = new Set();
      for (let k = 0; k < f.hot.length; k += 2) for (const [x, y] of CROSS) { const i = beside(f.hot[k]!, x, y, tw); if (e[i]! <= 0.36 * 255) this.wet.add(i); }
    }
    const edge: number[] = []; for (let k = 0; k < f.hot.length; k += 2) { const i = f.hot[k]!; if (CROSS.some(([x, y]) => this.wet.has(beside(i, x, y, tw)))) edge.push(i); }
    return { sunk: (i) => this.wet.has(i), edge };
  }
  private *tiles(f: Fire, tw: number, tile: number): Generator<[i: number, x: number, y: number, heat: number]> {
    for (let k = 0; k < f.hot.length; k += 2) { const i = f.hot[k]!; yield [i, (i % tw + 0.1 + 0.8 * hash(i)) * tile, (Math.floor(i / tw) + 0.1 + 0.8 * hash(i + 77)) * tile, f.hot[k + 1]! / 9]; }
  }
  /** A lava, em tintas lisas umas dentro das outras: crosta, vermelho, laranja, amarelo. */
  private lava(g: CanvasRenderingContext2D, f: Fire, tw: number, tile: number, t: number, sunk: (i: number) => boolean, from = 0): void {
    const all = [...this.tiles(f, tw, tile)], inks: [string, number, number][] = [['#2b2029', 0.98, 0], ['#b3261e', 0.8, 0.12], ['#f0621f', 0.58, 0.34], ['#ffc13d', 0.32, 0.6]];
    for (const [ink, size, need] of inks.slice(from)) {
      g.fillStyle = ink; g.beginPath();
      for (const [i, x, y, heat] of all) { if (heat < need || sunk(i)) continue; const r = tile * size * (0.72 + 0.28 * heat) * (1 + 0.09 * Math.sin(t / 380 + i * 1.7)) * (0.75 + 0.6 * hash(i + 5)); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
      g.fill();
    }
  }
  ground(g: CanvasRenderingContext2D, f: Fire, v: View, hello: Relief & { tw: number; tile: number }): void {
    if (!v.seen(f.x, f.y) && !this.near(f, v)) return; const t = this.still ? 0 : v.now, { tw, tile } = hello, { sunk, edge } = this.shore(f, hello, tw);
    // Debaixo de água vê-se um clarão, e o mar à volta fica turvo e a ferver.
    const drowned = [...this.tiles(f, tw, tile)].filter(([i]) => sunk(i));
    if (drowned.length > 5) {
      for (const [r, a] of [[92, 0.24], [58, 0.3]] as const) { g.globalAlpha = a * this.lit; g.fillStyle = '#b5e3d3'; g.beginPath(); g.ellipse(f.x, f.y, r * (1 + 0.03 * Math.sin(t / 700)), r * 0.8, 0.3, 0, TAU); g.fill(); }
      for (const [ink, size, a] of [['#c93a1c', 1, 0.7], ['#ff8a2b', 0.66, 0.8], ['#ffd257', 0.32, 0.85]] as const) { g.globalAlpha = a * this.lit; g.fillStyle = ink; g.beginPath(); for (const [i, x, y, heat] of drowned) { const r = tile * size * heat * (0.8 + 0.2 * Math.sin(t / 300 + i)); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
    }
    g.globalAlpha = 1; this.lava(g, f, tw, tile, t, sunk);
    // Vapor onde a lava toca o mar.
    g.fillStyle = '#f3f8f7'; g.beginPath();
    const every = Math.max(1, Math.ceil(edge.length / 16)); for (const [n, i] of edge.entries()) for (let j = 0; j < 2; j++) {
      if (n % every) continue; const u = t / 1900 + hash(i * 3 + j), k = u % 1, x = (i % tw + hash(i + j * 9)) * tile + 14 * k, y = (Math.floor(i / tw) + hash(i + j * 5 + 3)) * tile - 30 * k, r = (2.5 + 9 * k) * (k < 0.75 ? 1 : (1 - k) * 4); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU);
    }
    g.globalAlpha = 0.62; g.fill(); g.globalAlpha = 1;
  }
  private near(f: Fire, v: View): boolean { return [0, 0.5, 1].some((k) => v.seen(f.x + WIND[0] * HIGH * k, f.y + WIND[1] * HIGH * k) || v.seen(f.x + SHADE[0] * HIGH * k, f.y + SHADE[1] * HIGH * k)); }
  /** O fumo e a sua sombra, e a cinza que cai do lado para onde vai o vento. */
  sky(g: CanvasRenderingContext2D, f: Fire, v: View): void {
    if (!this.near(f, v)) return; const t = this.still ? 4000 : v.now;
    if (this.lit > 0) {
      const all = puffs(t), veil = v.zoom > 1.6 ? 0.72 : 0.92;
      g.fillStyle = '#10213f'; g.globalAlpha = 0.17 * this.lit * (1 - v.dark * 0.6); g.beginPath();
      for (const p of all) { const x = f.x + p.x + SHADE[0] * p.high, y = f.y + p.y + (SHADE[1] - WIND[1]) * p.high * 0.8, r = p.r * p.a * 0.95; g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); }
      g.fill();
      for (const p of all) {
        const x = f.x + p.x, y = f.y + p.y, l = 27 + 50 * p.high / HIGH + p.tone * 12; if (!v.seen(x, y)) continue;
        // Duas tintas por baforada: a escura, e a clara do lado do sol.
        g.globalAlpha = p.a * this.lit * veil; g.fillStyle = `hsl(285 7% ${l}%)`; g.beginPath(); g.arc(x, y, p.r, 0, TAU); g.fill();
        g.fillStyle = `hsl(300 8% ${l + 11}%)`; g.beginPath(); g.arc(x - p.r * 0.2, y - p.r * 0.24, p.r * 0.68, 0, TAU); g.fill();
      }
      g.fillStyle = '#4a424c'; g.globalAlpha = 0.75 * this.lit; const s = Math.max(1.8, 1.3 / v.zoom); g.beginPath();
      for (let i = 0; i < 80; i++) { const k = (t / 6000 * (0.7 + 0.6 * hash(i + 400)) + hash(i)) % 1, d = 60 + 430 * hash(i + 200), w = (hash(i + 300) - 0.5) * 320; g.rect(f.x + WIND[0] * d + w * 0.78 + 40 * k, f.y + WIND[1] * d + w * 0.62 - 60 + 130 * k, s, s); }
      g.fill();
    } else if (this.wisp > 0) {
      g.fillStyle = '#f0f2f1'; for (const p of puffs(t, 7, 120, 0.42)) { g.globalAlpha = 0.42 * p.a * this.wisp; g.beginPath(); g.arc(f.x + p.x, f.y + p.y, p.r, 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  /** Depois da noite: o clarão, a lava outra vez acesa e as faúlhas. */
  glow(g: CanvasRenderingContext2D, f: Fire, v: View, hello: Relief & { tw: number; tile: number }): void {
    if (!v.seen(f.x, f.y) && !this.near(f, v)) return; const t = this.still ? 0 : v.now, { tw, tile } = hello, { sunk } = this.shore(f, hello, tw);
    if (v.dark > 0.02 && f.hot.length) { g.globalAlpha = Math.min(1, v.dark * 1.15); this.lava(g, f, tw, tile, t, sunk, 1); }
    const halo = this.halo ??= gleam(), at = (x: number, y: number, r: number, a: number) => { g.globalAlpha = a; g.drawImage(halo, x - r, y - r, r * 2, r * 2); };
    for (const [i, x, y, heat] of this.tiles(f, tw, tile)) if (!((i + Math.floor(i / tw)) % 2)) at(x, y, 46, heat * (0.05 + 0.3 * v.dark));
    if (this.lit > 0) at(f.x, f.y, 120 + 150 * v.dark + 6 * Math.sin(t / 210), this.lit * (0.3 + 0.55 * v.dark) * (1 + 0.08 * Math.sin(t / 130)));
    if (this.lit > 0) {
      g.strokeStyle = '#ffd257'; g.lineCap = 'round'; g.lineWidth = Math.max(1.8, 1.4 / v.zoom); g.globalAlpha = this.lit; g.beginPath();
      for (let i = 0; i < 26; i++) {
        const u = t / 1500 + hash(i), n = Math.floor(u), a = hash(i * 7 + n * 3) * TAU, far = 26 + 74 * hash(i * 5 + n), p = (k: number): [number, number] => [f.x + Math.cos(a) * far * k, f.y + Math.sin(a) * far * k * 0.8 - 4 * 52 * k * (1 - k)], k = u - n;
        g.moveTo(...p(Math.max(0, k - 0.07))); g.lineTo(...p(k));
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}
/** A mancha do clarão: pinta-se uma vez, forte no meio e a perder-se para fora. */
function gleam(): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = cv.height = 192; const g = cv.getContext('2d')!, r = g.createRadialGradient(96, 96, 0, 96, 96, 96);
  for (const [at, ink] of [[0, 'rgba(255,214,120,.95)'], [0.1, 'rgba(255,160,54,.8)'], [0.28, 'rgba(244,98,31,.45)'], [0.6, 'rgba(214,58,38,.16)'], [1, 'rgba(180,30,40,0)']] as const) r.addColorStop(at, ink);
  g.fillStyle = r; g.fillRect(0, 0, 192, 192); return cv;
}
