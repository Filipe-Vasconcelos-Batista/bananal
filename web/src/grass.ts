/** A erva no mapa: tufos que se adensam onde ela cresce e terra à vista onde foi comida. */
import { lawn } from './lawn.ts';
import { column, fromColumn, toColumn } from './round.ts';
import { stretch } from './stretch.ts';

/** Cores por estação, e no fim as da seca: a folha escura, a clara e a sombra do prado. */
const LOOKS: [dark: string, light: string, shade: string][] = [['#3f8f3a', '#cdea78', '60 140 62'], ['#5c8f2c', '#eaf08a', '86 138 40'], ['#9a7a2c', '#ffe9a0', '170 130 40'], ['#6d9483', '#f7fcf4', '110 150 135'], ['#a07c38', '#f3dfa8', '180 140 70']];
/** As algas do mar baixo, da mais escura à mais clara, e a sombra delas na água. */
const WEED = ['#0b6a63', '#17857a', '#3fae93'] as const, WEEDY = '8 92 84';
/** O verde rasteiro, do mais escuro ao mais claro, e a sombra dele na rocha. */
const MOSS = ['#4f7a34', '#6d9a3f', '#9cc255'] as const, MOSSY = '96 140 60';
/** A erva rija puxa para a palha clara, seja qual for a cor da estação: `part` é quanto, de 0 a 1. */
const STRAW = [226, 214, 164] as const;
export const strawy = (colour: string, part: number): string => `rgb(${STRAW.map((v, k) => { const was = parseInt(colour.slice(1 + 2 * k, 3 + 2 * k), 16); return Math.round(was + (v - was) * part); }).join(' ')})`;
const EARTH = '205 165 96', CELL = 20, /** unidades que cada desenho sai para fora da casa */ OUT = 5, VARIANTS = 8, K = 3;
const hash = (n: number): number => { let h = Math.imul(n ^ 0x51ed270b, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

export class Meadow {
  private cv: HTMLCanvasElement | null = null; private look = -1; private sprites = new Map<number, HTMLCanvasElement>();
  /** Casas que falta pintar para a estação nova, saltando de umas para outras: a cor muda aos poucos por toda a ilha. */
  private turning = 0;
  /** O tom do chão, um ponto por casa: verde onde está alta, terra onde foi comida. Esticado, fica sem arestas. */
  private tone: CanvasRenderingContext2D | null = null;
  private sprite(tall: number, variant: number, tough = 0): HTMLCanvasElement {
    const key = tough << 8 | tall << 3 | variant, had = this.sprites.get(key); if (had) return had;
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!, side = CELL + 2 * OUT, [dark, light] = LOOKS[this.look]!, stiff = tough / 3, r = (k: number) => hash(variant * 97 + k); cv.width = cv.height = side * K; g.scale(K, K); g.translate(OUT, OUT);
    const n = tall ? 1 + tall : 0, high = 1.8 + tall * 0.72; g.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      // Um tufo: três folhas em leque, a do meio mais clara.
      const x = 1.5 + r(40 + k * 3) * 17, y = 3 + r(41 + k * 3) * 16, h = high * (0.8 + r(42 + k * 3) * 0.4);
      // A rija tem as folhas mais direitas e juntas, e a do meio puxa para a palha.
      for (const [lean, colour, w] of [[-0.62 + 0.34 * stiff, dark, 1.15], [0.62 - 0.34 * stiff, dark, 1.15], [0, tough ? strawy(light, 0.6 * stiff) : light, 0.9 + 0.15 * stiff]] as const) { g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * h * 0.25, y - h * 0.6, x + lean * h * 0.8, y - h * (lean ? 0.8 : 1)); g.stroke(); }
    }
    this.sprites.set(key, cv); return cv;
  }
  /** Fitas de algas deitadas pela água, tão compridas como as há. */
  private weed(tall: number, variant: number): HTMLCanvasElement {
    const key = 64 | tall << 3 | variant, had = this.sprites.get(key); if (had) return had;
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!, side = CELL + 2 * OUT, r = (k: number) => hash(variant * 131 + k); cv.width = cv.height = side * K; g.scale(K, K); g.translate(OUT, OUT); g.lineCap = 'round'; g.globalAlpha = 0.62;
    for (let k = 0; k < 1 + Math.ceil(tall / 2); k++) { const x = 1 + r(k * 4) * 16, y = 3 + r(k * 4 + 1) * 14, long = (2 + tall * 0.75) * (0.7 + r(k * 4 + 2) * 0.6); g.strokeStyle = WEED[Math.floor(r(k * 4 + 3) * 3)]!; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + long * 0.35, y - 2.2, x + long * 0.65, y + 2.2, x + long, y); g.stroke(); }
    this.sprites.set(key, cv); return cv;
  }
  /** O verde rasteiro: nódoas redondas agarradas ao chão, sem folhas. */
  private moss(tall: number, variant: number): HTMLCanvasElement {
    const key = 128 | tall << 3 | variant, had = this.sprites.get(key); if (had) return had;
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!, side = CELL + 2 * OUT, r = (k: number) => hash(variant * 173 + k); cv.width = cv.height = side * K; g.scale(K, K); g.translate(OUT, OUT); g.globalAlpha = 0.8;
    for (let k = 0; k < 2 + tall; k++) { const x = r(k * 4) * CELL, y = r(k * 4 + 1) * CELL, big = (0.8 + tall * 0.24) * (0.7 + r(k * 4 + 2) * 0.8); g.fillStyle = MOSS[Math.floor(r(k * 4 + 3) * 3)]!; g.beginPath(); g.ellipse(x, y, big * 1.25, big, r(k) * 3, 0, 7); g.fill(); }
    this.sprites.set(key, cv); return cv;
  }
  private stamp(g: CanvasRenderingContext2D, i: number, tw: number, x = i % tw): void {
    const tall = lawn.tall[i]!; if (!tall) return;
    g.drawImage((lawn.sea[i] === 2 ? this.moss(tall, Math.floor(hash(i) * VARIANTS)) : lawn.sea[i] ? this.weed(tall, Math.floor(hash(i) * VARIANTS)) : this.sprite(tall, Math.floor(hash(i) * VARIANTS), lawn.tough[i] ?? 0)), x * CELL - OUT, Math.floor(i / tw) * CELL - OUT, CELL + 2 * OUT, CELL + 2 * OUT);
  }
  private shade(i: number, tw: number): void {
    const t = this.tone!, x = i % tw, y = Math.floor(i / tw), tall = lawn.tall[i]!, worn = lawn.worn[i]!; t.clearRect(x, y, 1, 1);
    if (lawn.sea[i] === 2) { if (tall) { t.fillStyle = `rgb(${MOSSY} / ${0.05 * tall})`; t.fillRect(x, y, 1, 1); } return; }
    if (lawn.sea[i]) { if (tall) { t.fillStyle = `rgb(${WEEDY} / ${0.03 * tall})`; t.fillRect(x, y, 1, 1); } return; }
    if (tall) { t.fillStyle = `rgb(${LOOKS[this.look]![2]} / ${0.055 * tall})`; t.fillRect(x, y, 1, 1); } if (worn) { t.fillStyle = `rgb(${EARTH} / ${0.095 * worn})`; t.fillRect(x, y, 1, 1); }
  }
  /** Limpa uma casa e pinta-a outra vez, com o que lhe chega das vizinhas. */
  private mend(g: CanvasRenderingContext2D, i: number, tw: number, th: number): void {
    const x = i % tw, y = Math.floor(i / tw); g.save(); g.beginPath(); g.rect(x * CELL, y * CELL, CELL, CELL); g.clip(); g.clearRect(x * CELL, y * CELL, CELL, CELL);
    for (let b = Math.max(0, y - 1); b <= Math.min(th - 1, y + 1); b++) for (let a = fromColumn(x - 1); a <= toColumn(x + 1, tw); a++) this.stamp(g, b * tw + column(a, tw), tw, a); g.restore();
  }
  /** Ao longe usa uma imagem guardada, em que só se emendam as casas que mudaram, uns milissegundos por imagem. De perto desenha as que se veem, com mais pormenor. */
  draw(g: CanvasRenderingContext2D, tw: number, th: number, season: number, dry: boolean, zoom: number, a: { x: number; y: number }, b: { x: number; y: number }): void {
    const n = lawn.tall.length, look = dry ? 4 : season; if (n !== tw * th) return;
    if (this.look !== look) { this.look = look; this.sprites.clear(); this.turning = n; }
    this.tone ??= Object.assign(document.createElement('canvas'), { width: tw, height: th }).getContext('2d')!;
    const cv = this.cv ??= Object.assign(document.createElement('canvas'), { width: tw * (tw > 120 ? 12 : CELL), height: th * (tw > 120 ? 12 : CELL) }), c = cv.getContext('2d')!; c.setTransform(cv.width / tw / CELL, 0, 0, cv.width / tw / CELL, 0, 0);
    for (const until = performance.now() + 3; performance.now() < until && (lawn.stale.size || this.turning);) {
      const next = lawn.stale.values().next().value; if (next === undefined) { const i = --this.turning * 7919 % n; this.shade(i, tw); this.mend(c, i, tw, th); continue; }
      // Os tufos de uma casa passam um pouco para as do lado: emendam-se todas.
      lawn.stale.delete(next); this.shade(next, tw); const x = next % tw, y = Math.floor(next / tw); for (let v = Math.max(0, y - 1); v <= Math.min(th - 1, y + 1); v++) for (let u = fromColumn(x - 1); u <= toColumn(x + 1, tw); u++) this.mend(c, v * tw + column(u, tw), tw, th);
    }
    stretch(g, this.tone.canvas, tw * CELL, th * CELL);
    if (zoom < 1.5) { g.drawImage(cv, 0, 0, tw * CELL, th * CELL); return; }
    for (let y = Math.max(0, Math.floor(a.y / CELL)); y <= Math.min(th - 1, Math.floor(b.y / CELL)); y++) for (let x = Math.max(0, Math.floor(a.x / CELL)); x <= Math.min(tw - 1, Math.floor(b.x / CELL)); x++) this.stamp(g, y * tw + x, tw);
  }
}
/** Três folhas a sair da boca de quem pasta, que se mexem de um lado para o outro. O bicho está virado para a direita. */
export function drawMunch(g: CanvasRenderingContext2D, r: number, wag: number): void {
  const x = r * 1.02, long = r * 0.62; g.save(); g.lineJoin = 'round'; g.lineWidth = Math.max(0.5, r * 0.07); g.strokeStyle = '#10213f';
  for (const [lean, colour] of [[-0.7, '#5fb03c'], [0.7, '#5fb03c'], [0, '#a8e05a']] as const) { g.save(); g.translate(x, lean * r * 0.3); g.rotate(lean + Math.sin(wag * 1.7) * 0.2); g.beginPath(); g.moveTo(0, -r * 0.12); g.quadraticCurveTo(long * 0.6, -r * 0.2, long, 0); g.quadraticCurveTo(long * 0.6, r * 0.2, 0, r * 0.12); g.closePath(); g.fillStyle = colour; g.fill(); g.stroke(); g.restore(); }
  g.restore();
}
/** Do que vive e o que a erva lhe rende, em palavras. */
export function feeds(o: { share: number | null; worth: number; here: number; /** quanto é rija, só onde isso existe */ rija?: number }): string {
  const pct = (v: number) => `${Math.round(v * 100)}%`, gut = o.worth >= 1.6 ? 'Num prado cheio, parado, tira da erva mais do que gasta: pode viver dela' : o.worth >= 1 ? 'Num prado cheio, parado, a erva dá-lhe à justa para o que gasta' : o.worth >= 0.35 ? `Num prado cheio, parado, a erva paga-lhe ${pct(o.worth)} do que gasta` : 'É pequeno de mais, ou gosta demais de carne, para tirar grande coisa da erva';
  return `${o.share === null ? 'Ainda não comeu nada.' : o.share < 0.005 ? 'Do que já comeu, quase nada foi erva.' : `Do que já comeu, ${pct(o.share)} da energia veio da erva.`} ${gut}. ${o.here < 0.02 ? 'Aqui não há erva.' : `Aqui a erva vai em ${pct(o.here)} da mais alta que pode haver.${(o.rija ?? 0) < 0.1 ? '' : o.rija! < 0.4 ? ' É um pouco rija.' : ' É rija: arranca-se menos e alimenta menos.'}`}`;
}
