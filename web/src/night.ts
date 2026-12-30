import type { Critter, Frame, Hello } from './net';
import { globe, once, type Each } from './round.ts';

type RGB = [number, number, number];
const DAY = 1200, TAU = Math.PI * 2;
/** A 4× passam 120 ticks por segundo e a 16× quase 500: acima do limite a luz deixa de seguir o relógio, e só volta passado um bocado. */
const FAST = { gap: 30, perSecond: 260, rest: 2500 };
/** A tinta por que se multiplica o mapa a cada hora, da meia-noite à meia-noite. Acompanha a luz que os bichos têm para ver. */
const INKS: [number, RGB][] = [
  [0, [118, 131, 194]], [0.09, [118, 131, 194]], [0.155, [150, 148, 216]], [0.215, [232, 182, 222]], [0.27, [255, 224, 216]], [0.33, [255, 255, 255]],
  [0.665, [255, 255, 255]], [0.725, [255, 226, 190]], [0.785, [252, 182, 170]], [0.845, [176, 130, 186]], [0.91, [118, 131, 194]], [1, [118, 131, 194]],
];
const clamp = (v: number): number => Math.max(0, Math.min(1, v));
const hash = (n: number): number => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** A tinta de uma hora do dia, de 0 (meia-noite) a 1. */
export function ink(phase: number): RGB {
  const p = ((phase % 1) + 1) % 1, i = Math.max(1, INKS.findIndex(([at]) => at >= p)), [a, from] = INKS[i - 1]!, [b, to] = INKS[i]!, k = (p - a) / (b - a);
  return from.map((v, j) => v + (to[j]! - v) * k) as RGB;
}
/** Quanto é noite, de 0 a 1. É o contrário da luz do motor (`World.light`). */
export const dark = (phase: number): number => 1 - clamp(0.65 - 0.75 * Math.cos(phase * TAU));
const mean = (f: (phase: number) => number): number => { let s = 0; for (let i = 0; i < 96; i++) s += f(i / 96); return s / 96; };
// Com o tempo a correr, os brilhos ficam sempre acesos: na média certa seriam nevoeiro, e por isso valem menos.
const MEAN_INK = [0, 1, 2].map((j) => mean((p) => ink(p)[j]!)) as RGB, MEAN_DARK = mean(dark) * 0.3;

/** A luz de agora. Segue a hora da ilha com suavidade e, quando o tempo corre depressa, fica parada na média de um dia. */
export class Daylight {
  /** Tinta a oeste e a leste: o sol chega primeiro a leste. */
  west: RGB = [255, 255, 255]; east: RGB = [255, 255, 255]; dark = 0;
  fast = false;
  private then = -1; private tick = 0; private tickAt = 0; private fastAt = -1e9;
  update(now: number, tick: number): void {
    if (tick !== this.tick) {
      // Olha-se também para o tempo que passou: um soluço do servidor ou da página não é pressa.
      const gap = Math.abs(tick - this.tick); if (this.then >= 0 && gap > FAST.gap && gap / (now - this.tickAt) * 1000 > FAST.perSecond) this.fastAt = now;
      this.tick = tick; this.tickAt = now;
    }
    const p = tick / DAY, fast = this.fast = now - this.fastAt < FAST.rest, k = this.then < 0 ? 1 : 1 - Math.exp(-Math.min(200, now - this.then) / (fast ? 1200 : 350));
    const w = fast ? MEAN_INK : ink(p - 0.018), e = fast ? MEAN_INK : ink(p + 0.018);
    this.then = now;
    for (const j of [0, 1, 2] as const) { this.west[j] += (w[j] - this.west[j]) * k; this.east[j] += (e[j] - this.east[j]) * k; }
    this.dark += ((fast ? MEAN_DARK : dark(p)) - this.dark) * k;
  }
}

/** O que o mapa diz à noite em cada imagem. */
export interface Scene {
  now: number; cur: Frame; trees: number[]; seen: (x: number, y: number) => boolean; at: (c: Critter) => { x: number; y: number };
  /** Espécie em destaque, ou 0. */ highlight: number; /** O mapa está pintado por uma escala, que tem de se ler. */ scale: boolean;
  /** Onde o mundo dá a volta: de quanto se desloca cada uma das vezes que se vê. */ turns?: readonly number[];
}

/** Quem brilha, onde, até onde e quanto. */
type Light = [Critter, number, number, number, number];
const HUES = 32, STRIPS = 48, HERE: readonly number[] = [0];
/** Meia largura e altura do rasto da lua, em unidades da ilha. */
const MOON = [150, 520] as const;
/**
 * A luz do dia, a noite e o que nela brilha. A luz é uma folha à parte, com a tinta da hora e uma mancha por cada
 * brilho, que no fim se multiplica pelo mapa: à volta de quem brilha volta a haver cor, e nada fica tapado.
 * Só o brilho dos bichos é um dado; a lua, a aurora e as luzes de Natal são enfeite.
 */
export class Night {
  private light = new Daylight();
  get dark(): number { return this.light.dark; }
  private sheet = document.createElement('canvas');
  private s = this.sheet.getContext('2d', { alpha: false })!;
  private glows: (HTMLCanvasElement | undefined)[] = [];
  private bulbs: HTMLCanvasElement | null;
  private moon: [Path2D, Path2D];
  private aurora: { ink: string; folds: Path2D[] }[];
  /** O brilho chega aos saltos, doze vezes por segundo: aqui vai mudando devagar. */
  private lit = new Map<number, number>();
  private then = 0; private where = ''; private rested = false;
  private hello: Hello; private still: boolean;

  constructor(hello: Hello, still: boolean, festive: boolean) {
    this.hello = hello; this.still = still; this.moon = this.traceMoon();
    this.bulbs = festive ? this.paintBulbs() : null; this.aurora = hello.climate ? this.traceAurora() : [];
  }

  /** Acerta a luz e pousa no mar o rasto da lua, antes de tudo o que se mexe. */
  under(g: CanvasRenderingContext2D, now: number, tick: number, each: Each = once): void {
    this.light.update(now, tick);
    const a = clamp((this.light.dark - 0.55) / 0.45); if (a < 0.02) return;
    g.fillStyle = '#fff6d8';
    each(() => this.moon.forEach((p, i) => { g.globalAlpha = a * (this.still ? 0.7 : 0.7 + 0.2 * Math.sin(now / 1500 + i * Math.PI)); g.fill(p); }));
    g.globalAlpha = 1;
  }

  /** Cobre o mapa com a luz da hora e acende os brilhos. Recebe e devolve a tela em coordenadas da ilha. */
  over(g: CanvasRenderingContext2D, v: Scene): void {
    const { sheet, light: { dark, west, east } } = this, m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, d = W / (g.canvas.clientWidth || W);
    const k = 1 - Math.exp(-Math.min(200, v.now - this.then) / (this.light.fast ? 1500 : 260)), old = this.lit, lights: Light[] = [], bodies: number[] = [];
    // Ao longe as manchas não encolhem com o mapa: os bichos são pontos, e tem de se continuar a ver onde estão e quem brilha.
    const night = Math.min(...west, ...east) < 253, deep = clamp((dark - 0.35) / 0.65), far = 6.5 * d / m.a, small = 2.2 * d / m.a;
    this.then = v.now; this.lit = new Map();
    for (const c of v.cur.critters.values()) {
      const was = old.get(c.id) ?? c.glow, glow = was + (c.glow - was) * k; if (glow > 0.01) this.lit.set(c.id, glow);
      if (c.denned || !night && glow < 0.08) continue; const p = v.at(c); if (!v.seen(p.x, p.y)) continue;
      const aside = v.highlight && c.species !== v.highlight;
      for (const s of v.turns ?? HERE) {
        if (deep > 0.02 && !aside) bodies.push(p.x + s, p.y, Math.max(c.r * 0.76, Math.min(c.r * 1.1, small)));
        if (glow >= 0.08) lights.push([c, p.x + s, p.y, Math.max(c.r * 4.4, far), glow * (aside ? 0.15 : 1)]);
      }
    }
    if (night) {
      // Com o mapa parado, a folha pinta-se imagem sim, imagem não: um bicho pouco anda nesse tempo, e custa metade.
      const where = `${W} ${H} ${m.a} ${m.e} ${m.f}`; this.rested = !this.rested && this.where === where;
      if (!this.rested) { this.where = where; this.paintSheet(v, m, d, W, H, lights, bodies, deep); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(sheet, 0, 0); g.setTransform(m);
    }
    // A mesma mancha outra vez, agora a somar: é o que se vê sobre o mar escuro. De dia é um quase nada, que só se desenha de perto.
    g.globalCompositeOperation = 'screen';
    if (!v.scale && (dark > 0.02 || m.a > d)) for (const [c, x, y, r, a] of lights) { g.globalAlpha = a * (0.07 + 0.33 * dark); g.drawImage(this.glow(c.hue), x - r, y - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  private paintSheet(v: Scene, m: DOMMatrix, d: number, W: number, H: number, lights: Light[], bodies: number[], deep: number): void {
    const { s, sheet, light: { dark, west, east }, hello } = this, soft = v.scale ? 0.5 : 1;
    if (sheet.width !== W || sheet.height !== H) { sheet.width = W; sheet.height = H; }
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1;
    // Se o mundo dá a volta, a tinta vai e volta também, para as duas pontas serem iguais.
    // De oeste para leste em tiras tão parecidas que não se distinguem; um degradê a sério custa dez vezes mais.
    const step = Math.ceil(W / STRIPS); s.fillRect(0, 0, W, H);
    for (let i = 0; i < STRIPS; i++) {
      const u = ((i + 0.5) * step - m.e) / m.a / hello.w, k = globe.w ? 0.5 - 0.5 * Math.cos(u * TAU) : clamp(u); s.fillStyle = `rgb(${west.map((a, j) => Math.round(255 + (a + (east[j]! - a) * k - 255) * soft)).join(' ')})`; s.fillRect(i * step, 0, step, H);
    }
    s.setTransform(m);
    if (deep > 0.02 && (hello.equator || -m.e / m.a < hello.w / 2)) for (const turn of v.turns ?? HERE) for (const [n, a] of this.aurora.entries()) {
      // Cada cortina anda e respira por si, muito devagar.
      const t = this.still ? 0 : v.now / 1000; s.save(); s.translate(Math.sin(t / 7 + n * 2) * 22 + turn, 0); s.fillStyle = a.ink; s.globalAlpha = deep * (0.085 + 0.02 * Math.sin(t / 3 + n * 2.4)); for (const p of a.folds) s.fill(p); s.restore();
    }
    s.globalCompositeOperation = 'lighter';
    // O corpo de cada um clareia um pouco, só ele, para a noite não esconder ninguém. De longe basta um quadradinho, que custa menos.
    s.fillStyle = '#8f8a78'; s.globalAlpha = deep * 0.7;
    s.beginPath();
    for (let i = 0; i < bodies.length; i += 3) {
      const x = bodies[i]!, y = bodies[i + 1]!, r = bodies[i + 2]!, q = r * 0.75;
      if (r * m.a < 4 * d) s.fillRect(x - q, y - q, q * 2, q * 2); else { s.moveTo(x + r, y); s.arc(x, y, r, 0, TAU); }
    }
    s.fill();
    if (dark > 0.05) for (const [c, x, y, r, a] of lights) { s.globalAlpha = a * Math.min(1, dark * 1.6); s.drawImage(this.glow(v.scale ? -1 : c.hue), x - r, y - r, r * 2, r * 2); }
    this.hang(v, deep);
  }

  /** As luzes de Natal nas bananeiras. */
  private hang(v: Scene, a: number): void {
    if (!this.bulbs || a < 0.02) return;
    for (let i = 0; i < v.trees.length; i += 2) {
      const x = v.trees[i]!, y = v.trees[i + 1]!; if (!v.seen(x, y)) continue;
      this.s.globalAlpha = a * (this.still ? 0.9 : 0.86 + 0.14 * Math.sin(v.now / 1700 + x)); for (const s of v.turns ?? HERE) this.s.drawImage(this.bulbs, x + s - 27, y - 27, 54, 54);
    }
  }

  // ---------- manchas: pintam-se uma vez e guardam-se ----------
  /** Três rodelas lisas, uma dentro da outra, na cor do bicho; branca quando a cor quer dizer outra coisa. */
  private glow(hue: number): HTMLCanvasElement {
    const i = hue < 0 ? HUES : Math.round(hue * HUES) % HUES;
    return this.glows[i] ??= paint(96, 96, (g) => {
      g.fillStyle = hue < 0 ? '#bbb' : `hsl(${i / HUES * 360} 92% 56%)`;
      for (const [r, a] of [[47, 0.2], [32, 0.3], [18, 0.5]] as const) { g.globalAlpha = a; g.beginPath(); g.arc(48, 48, r, 0, TAU); g.fill(); }
    });
  }
  private paintBulbs(): HTMLCanvasElement {
    return paint(192, 192, (g) => {
      g.translate(96, 96); g.fillStyle = '#ffb347'; g.globalAlpha = 0.1; g.beginPath(); g.arc(0, 0, 84, 0, TAU); g.fill();
      // Os mesmos sítios e cores das bolas pintadas na copa, no mapa.
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * TAU + (i % 2) * 0.16, L = i % 2 ? 50 : 62; g.fillStyle = ['#ff5a4f', '#fff3b0', '#6fd0ff', '#ffb52e'][i % 4]!;
        for (const [r, a] of [[14, 0.35], [7, 1]] as const) { g.globalAlpha = a; g.beginPath(); g.arc(Math.cos(t) * L, Math.sin(t) * L, r, 0, TAU); g.fill(); }
      }
    });
  }
  /** Cortinas de luz sobre o lado gelado, ou sobre as duas pontas onde há equador, a afinar nas pontas: cada uma são duas manchas lisas, a estreita dentro da larga. */
  private traceAurora(): { ink: string; folds: Path2D[] }[] {
    const { w, h, equator } = this.hello;
    if (equator) return ['#5dffc0', '#a996ff'].flatMap((ink, n) => [0, 1].map((south) => ({ ink, folds: [105, 42].map((wide) => {
      const u = hash(31 + n + south * 5), path = new Path2D(), back: [number, number][] = [];
      for (let i = 0; i <= 48; i++) {
        const t = i / 48, x = w * (0.03 + 0.12 * n + (0.94 - 0.2 * n) * t), far = h * (0.05 + 0.13 * n) + Math.sin(t * 5 + u * 6) * 34 + Math.sin(t * 12 + u * 9) * 14, y = south ? h - far : far, r = wide * 0.6 * Math.sin(Math.PI * t) ** 0.7;
        path.lineTo(x, y - r * 0.35); back.push([x, y + r]);
      }
      for (const [x, y] of back.reverse()) path.lineTo(x, y);
      path.closePath(); return path;
    }) })));
    return ['#5dffc0', '#a996ff', '#5dffc0'].map((ink, n) => ({ ink, folds: [105, 42].map((wide) => {
      const u = hash(31 + n), path = new Path2D(), back: [number, number][] = [];
      for (let i = 0; i <= 48; i++) {
        const t = i / 48, x = w * (0.06 + 0.115 * n) + Math.sin(t * 5 + u * 6) * 70 + Math.sin(t * 12 + u * 9) * 26, y = h * (0.03 + 0.12 * n + (0.94 - 0.2 * n) * t), r = wide * Math.sin(Math.PI * t) ** 0.7;
        path.lineTo(x - r * 0.35, y); back.push([x + r, y]);
      }
      for (const [x, y] of back.reverse()) path.lineTo(x, y);
      path.closePath(); return path;
    }) }));
  }
  /** Traços deitados no maior pedaço de mar aberto, estreitos ao longe e largos ao perto; dois grupos, que cintilam à vez. */
  private traceMoon(): [Path2D, Path2D] {
    const { w, h, tw, th, tile } = this.hello, e = Uint8Array.from(atob(this.hello.elevation), (c) => c.charCodeAt(0)), out: [Path2D, Path2D] = [new Path2D(), new Path2D()], [wide, tall] = MOON;
    const sea = (x: number, y: number) => x > 0 && x < w && y > 0 && y < h && e[Math.min(th - 1, Math.floor(y / tile)) * tw + Math.floor(x / tile)]! < 0.33 * 255;
    let cx = 0, top = 0, best = -1;
    for (let y = 10; y < h - tall; y += tile * 2) for (let x = wide; x < w - wide; x += tile * 2) {
      let n = 0; for (let j = 1; j < 12; j++) for (const d of [-0.8, -0.4, 0, 0.4, 0.8]) if (sea(x + d * wide * (0.3 + 0.7 * j / 12), y + tall * j / 12)) n++;
      n -= Math.abs(x / w - 0.5) * 8; if (n > best) { best = n; cx = x; top = y; }
    }
    for (let i = 0, y = 0; y < tall; y += 11 + 9 * y / tall) for (let j = 0; j < 3; j++, i++) {
      const t = y / tall, u = (hash(i * 3) + hash(i * 3 + 1) - 1) * (j ? 1 : 0.4), x = cx + u * wide * (0.25 + 0.75 * t) * (t > 0.8 ? 1.8 - t : 1), l = (10 + 26 * t) * (0.5 + 0.7 * hash(i * 3 + 2)) * (1.1 - Math.abs(u)), thick = 2.6 + 3 * t, yy = top + y + hash(i + 900) * 7;
      if (![-l - 6, 0, l + 6].every((d) => sea(x + d, yy))) continue;
      const p = out[i % 2]!; p.moveTo(x - l, yy); p.quadraticCurveTo(x, yy - thick, x + l, yy); p.quadraticCurveTo(x, yy + thick, x - l, yy);
    }
    return out;
  }
}
function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = Math.round(w); cv.height = Math.round(h); draw(cv.getContext('2d')!); return cv;
}
