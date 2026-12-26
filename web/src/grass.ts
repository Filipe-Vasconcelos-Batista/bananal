/** A erva no mapa: tufos que se adensam onde ela cresce e terra à vista onde foi comida. */
import { lawn } from './lawn';

/** Cores por estação, e no fim as da seca: a folha escura, a clara e a sombra do prado. */
const LOOKS: [dark: string, light: string, shade: string][] = [['#3f8f3a', '#cdea78', '60 140 62'], ['#5c8f2c', '#eaf08a', '86 138 40'], ['#9a7a2c', '#ffe9a0', '170 130 40'], ['#6d9483', '#f7fcf4', '110 150 135'], ['#a07c38', '#f3dfa8', '180 140 70']];
const EARTH = '176 124 70', CELL = 20, /** unidades que cada desenho sai para fora da casa */ OUT = 5, VARIANTS = 8, K = 3;
const hash = (n: number): number => { let h = Math.imul(n ^ 0x51ed270b, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

export class Meadow {
  private cv: HTMLCanvasElement | null = null; private look = -1; private sprites = new Map<number, HTMLCanvasElement>();
  /** Casas que falta pintar para a estação nova, saltando de umas para outras: a cor muda aos poucos por toda a ilha. */
  private turning = 0;
  private sprite(tall: number, worn: number, variant: number): HTMLCanvasElement {
    const key = tall << 6 | worn << 3 | variant, had = this.sprites.get(key); if (had) return had;
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!, side = CELL + 2 * OUT, [dark, light, shade] = LOOKS[this.look]!, r = (k: number) => hash(variant * 97 + k); cv.width = cv.height = side * K; g.scale(K, K); g.translate(OUT, OUT);
    const dab = (k: number, rgb: string, a: number, size: number) => { g.fillStyle = `rgb(${rgb} / ${a})`; g.beginPath(); g.ellipse(4 + r(k) * 12, 4 + r(k + 1) * 12, size * (0.9 + r(k + 2) * 0.4), size * (0.65 + r(k + 3) * 0.3), r(k + 4) * 3, 0, 7); g.fill(); };
    if (tall) for (let k = 0; k < 2; k++) dab(k * 5, shade, 0.045 * tall, 10);
    if (worn > 1) for (let k = 0; k < 3; k++) dab(20 + k * 5, EARTH, 0.075 * worn, 7);
    const n = tall ? Math.round(1 + tall * 0.75) : 0, high = 1.8 + tall * 0.75; g.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      // Um tufo: três folhas em leque, a do meio mais clara.
      const x = 1.5 + r(40 + k * 3) * 17, y = 3 + r(41 + k * 3) * 16, h = high * (0.8 + r(42 + k * 3) * 0.4);
      for (const [lean, colour, w] of [[-0.62, dark, 1.15], [0.62, dark, 1.15], [0, light, 0.9]] as const) { g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * h * 0.25, y - h * 0.6, x + lean * h * 0.8, y - h * (lean ? 0.8 : 1)); g.stroke(); }
    }
    this.sprites.set(key, cv); return cv;
  }
  private stamp(g: CanvasRenderingContext2D, i: number, tw: number): void {
    const tall = lawn.tall[i]!, worn = lawn.worn[i]!; if (!tall && worn < 2) return;
    g.drawImage(this.sprite(tall, worn, Math.floor(hash(i) * VARIANTS)), i % tw * CELL - OUT, Math.floor(i / tw) * CELL - OUT, CELL + 2 * OUT, CELL + 2 * OUT);
  }
  /** Limpa uma casa e pinta-a outra vez, com o que lhe chega das vizinhas. */
  private mend(g: CanvasRenderingContext2D, i: number, tw: number, th: number): void {
    const x = i % tw, y = Math.floor(i / tw); g.save(); g.beginPath(); g.rect(x * CELL, y * CELL, CELL, CELL); g.clip(); g.clearRect(x * CELL, y * CELL, CELL, CELL);
    for (let b = Math.max(0, y - 1); b <= Math.min(th - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(tw - 1, x + 1); a++) this.stamp(g, b * tw + a, tw); g.restore();
  }
  /** Ao longe usa uma imagem guardada, em que só se emendam as casas que mudaram, uns milissegundos por imagem. De perto desenha as que se veem, com mais pormenor. */
  draw(g: CanvasRenderingContext2D, tw: number, th: number, season: number, dry: boolean, zoom: number, a: { x: number; y: number }, b: { x: number; y: number }): void {
    const n = lawn.tall.length, look = dry ? 4 : season; if (n !== tw * th) return;
    if (this.look !== look) { this.look = look; this.sprites.clear(); this.turning = n; }
    const cv = this.cv ??= Object.assign(document.createElement('canvas'), { width: tw * (tw > 120 ? 12 : CELL), height: th * (tw > 120 ? 12 : CELL) }), c = cv.getContext('2d')!; c.setTransform(cv.width / tw / CELL, 0, 0, cv.width / tw / CELL, 0, 0);
    for (const until = performance.now() + 3; performance.now() < until && (lawn.stale.size || this.turning);) {
      const next = lawn.stale.values().next().value; if (next === undefined) { this.mend(c, --this.turning * 7919 % n, tw, th); continue; }
      // Os tufos de uma casa passam um pouco para as do lado: emendam-se todas.
      lawn.stale.delete(next); const x = next % tw, y = Math.floor(next / tw); for (let v = Math.max(0, y - 1); v <= Math.min(th - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(tw - 1, x + 1); u++) this.mend(c, v * tw + u, tw, th);
    }
    if (zoom < 1.5) { g.drawImage(cv, 0, 0, tw * CELL, th * CELL); return; }
    for (let y = Math.max(0, Math.floor(a.y / CELL)); y <= Math.min(th - 1, Math.floor(b.y / CELL)); y++) for (let x = Math.max(0, Math.floor(a.x / CELL)); x <= Math.min(tw - 1, Math.floor(b.x / CELL)); x++) this.stamp(g, y * tw + x, tw);
  }
}
/** Folhas a sair da boca de quem pasta, que se mexem de um lado para o outro. O bicho está virado para a direita. */
export function drawMunch(g: CanvasRenderingContext2D, r: number, wag: number): void {
  const x = r * 1.12, sway = Math.sin(wag * 1.7) * 0.22; g.save(); g.lineCap = 'round';
  for (const [width, colours] of [[r * 0.3, ['#10213f', '#10213f', '#10213f']], [r * 0.15, ['#8fd14f', '#c6ee7c', '#8fd14f']]] as const) { g.lineWidth = width; [-0.75, 0.05, 0.8].forEach((lean, k) => { const t = lean + sway; g.strokeStyle = colours[k]!; g.beginPath(); g.moveTo(x, lean * r * 0.2); g.quadraticCurveTo(x + r * 0.4, t * r * 0.35, x + r * 0.72, t * r * 0.9); g.stroke(); }); }
  g.restore();
}
/** Do que vive e o que a erva lhe rende, em palavras. */
export function feeds(o: { share: number | null; worth: number; here: number }): string {
  const pct = (v: number) => `${Math.round(v * 100)}%`, gut = o.worth >= 1.6 ? 'Num prado cheio, parado, tira da erva mais do que gasta: pode viver dela' : o.worth >= 1 ? 'Num prado cheio, parado, a erva dá-lhe à justa para o que gasta' : o.worth >= 0.35 ? `Num prado cheio, parado, a erva paga-lhe ${pct(o.worth)} do que gasta` : 'É pequeno de mais, ou gosta demais de carne, para tirar grande coisa da erva';
  return `${o.share === null ? 'Ainda não comeu nada.' : o.share < 0.005 ? 'Do que já comeu, quase nada foi erva.' : `Do que já comeu, ${pct(o.share)} da energia veio da erva.`} ${gut}. ${o.here < 0.02 ? 'Aqui não há erva.' : `Aqui a erva vai em ${pct(o.here)} da mais alta que pode haver.`}`;
}
