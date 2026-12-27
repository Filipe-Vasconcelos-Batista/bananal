import { G, type Genome } from './genome.ts';

/**
 * A forma do corpo. Até aqui a silhueta era um desenho feito à mão. Aqui é um contorno só, tirado de cinco genes que se herdam com erros: quanto o corpo
 * é comprido, se é mais largo à frente ou atrás, a cauda, as barbatanas, e em que sítio do corpo elas saem. Todos nascem com o corpo de sempre.
 *
 * A área é sempre a mesma: quem ganha cauda ou barbatanas tira-as do resto do corpo, e ninguém fica maior. O que a forma faz mede-se no contorno, com as
 * contas da física, e cada coisa tem o seu preço:
 * - na água, um corpo estreito que afila para trás empurra menos água, e uma cauda larga empurra-o para a frente. Um corpo largo trava;
 * - para rodar é preciso mover o que está longe do meio. Um corpo comprido ou com cauda vira-se mais devagar, em todo o lado. Na água, umas barbatanas
 *   longe do meio servem de leme, mas também travam;
 * - o calor sai pela borda. Quanto mais recortado o corpo, menos calor guarda. Isso é mau no frio e bom no calor.
 *
 * O corpo de sempre já é quase redondo, e um redondo é o que melhor roda e melhor guarda o calor. Ninguém sente a sua forma nem é premiado por ela.
 */
/** Cinco números: comprido, largo à frente e lugar das barbatanas vão de −1 a 1; cauda e barbatanas de 0 a 1. Tudo a zero é o corpo de sempre. */
export type Shape = readonly [long: number, front: number, tail: number, fins: number, place: number];
export const SHAPE = [G.long, G.front, G.tail, G.fins, G.place] as const;
export const shapeOf = (g: ArrayLike<number>): Shape => [g[G.long]!, g[G.front]!, g[G.tail]!, g[G.fins]!, g[G.place]!];
/** O corpo de sempre: meio comprimento e meia largura, em raios. */
export const LONG = 1.12, WIDE = 0.92;
/** Pontos de meio contorno, do focinho à cauda. A outra metade é igual. */
export const POINTS = 48;
/** Onde começa a cauda, no corpo que vai de 1, o focinho, a −1. */
const RUMP = -0.62;
const smooth = (v: number): number => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

/** Meio contorno em raios, x e y à vez, com a área do corpo de sempre. A página tem uma cópia igual (web/src/outline.ts), e uma prova compara-as. */
export function outline([long, front, tail, fins, place]: Shape, a = LONG, b = WIDE): Float64Array {
  const k = Math.exp(0.35 * long), A = a * k, B = b / k, p = 0.6 * place, out = new Float64Array(POINTS * 2); let area = 0;
  for (let i = 0; i < POINTS; i++) {
    const t = i / (POINTS - 1) * Math.PI, u = i === POINTS - 1 ? -1 : Math.cos(t), s = i === POINTS - 1 ? 0 : Math.sin(t);
    // As barbatanas são uma lomba do próprio contorno, um pouco puxada para trás.
    const fin = fins * 0.95 * Math.exp(-(((u - p) / 0.2) ** 2)) * Math.sqrt(s);
    // A cauda é o fim do corpo, que se estica, aperta e abre em leque.
    const w = Math.max(0, (RUMP - u) / (1 + RUMP)), lobe = tail * 0.78 * smooth((w - 0.35) / 0.45) * (1 - smooth((w - 0.82) / 0.18));
    out[2 * i] = A * u - 0.5 * fin * b - tail * a * (1.05 * smooth(w / 0.85) - 0.34 * smooth((w - 0.76) / 0.24)); out[2 * i + 1] = B * s * (1 + 0.6 * front * u) * (1 - 0.6 * tail * smooth(w / 0.5)) + b * (fin + lobe);
    if (i) area += (out[2 * i - 2]! - out[2 * i]!) * (out[2 * i + 1]! + out[2 * i - 1]!);
  }
  const f = Math.sqrt(ellipse(a, b) / area); if (f !== 1) for (let i = 0; i < out.length; i++) out[i]! *= f; return out;
}
/** A área da elipse, somada da mesma maneira, para o corpo de sempre ficar tal e qual. */
function ellipse(a: number, b: number): number {
  let area = 0, x0 = a, y0 = 0; for (let i = 1; i < POINTS; i++) { const last = i === POINTS - 1, t = i / (POINTS - 1) * Math.PI, x = a * (last ? -1 : Math.cos(t)), y = b * (last ? 0 : Math.sin(t)); area += (x0 - x) * (y + y0); x0 = x; y0 = y; } return area;
}

/** O último ponto antes da cauda. */
const TRUNK = 2 * Math.floor(Math.acos(RUMP) / Math.PI * (POINTS - 1));
export interface Measures { /** contorno todo, meia largura maior antes da cauda, que é fina e não trava, o que falta daí até ao fim do corpo, e a inércia a rodar à volta do meio */ edge: number; wide: number; taper: number; inertia: number; /** onde é o meio */ middle: number }
export function measure(o: Float64Array): Measures {
  let edge = 0, wide = 0, at = 0, back = Infinity, area = 0, mx = 0, xx = 0, yy = 0;
  for (let i = 0; i < o.length; i += 2) {
    const x = o[i]!, y = o[i + 1]!; if (y > wide && i <= TRUNK) { wide = y; at = x; } if (x < back) back = x; if (!i) continue;
    const x0 = o[i - 2]!, y0 = o[i - 1]!, d = x0 - x, m = (x + x0) / 2, h = (y + y0) / 2; edge += Math.hypot(d, y - y0); area += d * h; mx += d * h * m; xx += d * h * m * m; yy += d * h ** 3 / 3;
  }
  const middle = mx / area; return { edge, wide, taper: at - back, inertia: (xx + yy) / area - middle * middle, middle };
}
/** O que pesa a frente e o que pesa a borda no travão da água, quanto uma cauda empurra e quanto umas barbatanas viram. */
export const FRONTAL = 0.7, PUSH = 0.5, RUDDER = 1.2;
/** Vezes que anda na água, que vira, que vira na água e que guarda o calor, com o corpo de sempre a valer 1. */
export interface Build { glide: number; turn: number; steer: number; keep: number }
export const USUAL: Build = Object.freeze({ glide: 1, turn: 1, steer: 1, keep: 1 });
const PLAIN = measure(outline([0, 0, 0, 0, 0]));
export function buildOf(s: Shape): Build {
  if (!s[0] && !s[1] && !s[2] && !s[3]) return USUAL;
  const m = measure(outline(s)), turn = PLAIN.inertia / m.inertia, drag = FRONTAL * (m.wide / PLAIN.wide) ** 2 * Math.sqrt(PLAIN.taper / Math.max(0.2, m.taper)) + (1 - FRONTAL) * m.edge / PLAIN.edge;
  // Com o dobro do travão, a mesma força dá uma velocidade raiz de dois vezes menor.
  return { glide: Math.sqrt((1 + PUSH * s[2]) / drag), turn, steer: turn * (1 + RUDDER * s[3] * Math.abs(0.6 * s[4] * LONG - m.middle)), keep: PLAIN.edge / m.edge };
}

/** Só para as experiências: de que vizinho é a física deste corpo. É sempre o mesmo, e não gasta a sorte da ilha. */
export function lender(others: readonly { genome: Genome }[], id: number, seed: number): Shape | null {
  if (!others.length) return null; let h = Math.imul(id ^ seed, 0x9e3779b1); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 13, 0x297a2d39); return shapeOf(others[((h ^ h >>> 16) >>> 0) % others.length]!.genome);
}

/** Notícia: a primeira espécie com nome cuja forma média se afastou isto do corpo de sempre, com pelo menos tantos bichos, durante um ano. */
export const ODD = 0.5, MANY = 12, ODD_DAYS = 12;
export interface Figure { /** há quantos dias se vê uma espécie assim, e se já foi notícia */ days: number; told: boolean }
/** Quanto uma forma se afasta da de sempre: conta a parte que mais mudou. O sítio das barbatanas só conta com elas. */
export const apart = (s: Shape): number => Math.max(Math.abs(s[0]), Math.abs(s[1]), s[2], s[3]);
export function meanShape(all: readonly { genome: Genome }[]): Shape { const sum = [0, 0, 0, 0, 0]; for (const c of all) shapeOf(c.genome).forEach((v, i) => { sum[i]! += v; }); return sum.map((v) => v / (all.length || 1)) as unknown as Shape; }

/** Uma forma em palavras. */
export function describe([long, front, tail, fins, place]: Shape): string {
  const some = (v: number) => v < 0.35 ? 'um pouco ' : v > 0.75 ? 'muito ' : '', parts: string[] = [];
  if (Math.abs(long) >= 0.12) parts.push(long > 0 ? `corpo ${some(long)}comprido` : `corpo ${some(-long)}mais largo do que o de sempre`);
  if (Math.abs(front) >= 0.12) parts.push(`${some(Math.abs(front))}mais ${Math.abs(front) > 0.75 ? 'cheio' : 'largo'} ${front > 0 ? 'à frente' : 'atrás'}`);
  if (tail >= 0.08) parts.push(tail < 0.3 ? 'com uma ponta de cauda' : tail > 0.7 ? 'com uma grande cauda' : 'com cauda');
  if (fins >= 0.08) parts.push(`com ${fins < 0.3 ? 'duas lombas' : fins > 0.7 ? 'grandes barbatanas' : 'barbatanas'} ${place > 0.33 ? 'à frente' : place < -0.33 ? 'atrás' : 'a meio'}`);
  if (!parts.length) return 'corpo como o de sempre'; if (!parts[0]!.startsWith('corpo')) parts[0] = `corpo ${parts[0]}`; return parts.join(', ');
}

/** Níveis de cada lado do zero com que uma forma se escreve para o mapa. */
export const STEPS = 7;
/** Uma forma num número só, arredondada: chega para a desenhar. Lido em web/src/outline.ts. */
export const code = (s: Shape): number => s.reduce((n, v) => n * 15 + Math.max(0, Math.min(14, Math.round(v * STEPS) + STEPS)), 0);
