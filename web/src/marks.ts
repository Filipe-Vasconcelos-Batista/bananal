/** O cheiro que cada cor deixa na terra: como chega, os territórios que se veem no mapa, e o que a ficha diz do sítio onde o bicho está. */
import { bytes } from './land.ts';
import type { Hello } from './net';
import { FAMILIES } from './swarms.ts';
import { column, globe } from './round.ts';
import { stretch } from './stretch.ts';

const F = FAMILIES.length;
/** O lado de um pedaço, em casas do mapa, e o cheiro a partir do qual um sítio já é de alguém. O mesmo que em server/src/engine/marks.ts. */
export const PATCH = 4, TRACE = 0.05;
export interface Smells { across: number; down: number; /** seis por pedaço, de 0 a 1; negativo onde só há água */ v: Float32Array }
export function readMarks(s: string, tw: number, th: number): Smells {
  const v = new Float32Array(s.length); for (let i = 0; i < v.length; i++) v[i] = (s.charCodeAt(i) - 48) / 63; return { across: Math.ceil(tw / PATCH), down: Math.ceil(th / PATCH), v };
}
/** Os três pesos com que um ponto mistura o seu pedaço e os do lado, para as manchas saírem redondas. `t` vai de −0,5 a 0,5. */
const blend = (t: number): [number, number, number] => [0.5 * (0.5 - t) ** 2, 0.75 - t * t, 0.5 * (0.5 + t) ** 2];
/** O cheiro de cada cor em cada ponto de uma grelha com `sub` pontos por pedaço. A água à volta não conta: junto à costa cheira ao mesmo. */
export function spread(m: Smells, sub: number): { w: number; h: number; at: Float32Array } {
  const w = m.across * sub, h = m.down * sub, at = new Float32Array(w * h * F), ways = Array.from({ length: sub }, (_, i) => blend((i + 0.5) / sub - 0.5));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = Math.floor(x / sub), py = Math.floor(y / sub), wx = ways[x % sub]!, wy = ways[y % sub]!, o = (y * w + x) * F; let all = 0;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const qx = globe.w ? column(px + i - 1, m.across) : px + i - 1, qy = py + j - 1, p = (qy * m.across + qx) * F; if (qx < 0 || qy < 0 || qx >= m.across || qy >= m.down || m.v[p]! < 0) continue;
      const k = wx[i]! * wy[j]!; all += k; for (let f = 0; f < F; f++) at[o + f]! += k * m.v[p + f]!;
    }
    if (all) for (let f = 0; f < F; f++) at[o + f]! /= all;
  }
  return { w, h, at };
}
/** De que cor é um ponto, ou −1 se quase não cheira a nada. */
export function kinAt(at: Float32Array, i: number): number { let best = 0; for (let f = 1; f < F; f++) if (at[i * F + f]! > at[i * F + best]!) best = f; return at[i * F + best]! < TRACE ? -1 : best; }
/** Os troços de fronteira entre duas cores: quatro números cada, em pontos da grelha. O sítio certo é onde as duas cheiram ao mesmo. */
export function borders(at: Float32Array, kin: Int8Array, w: number, h: number): number[] {
  const out: number[] = [], cut: number[] = [];
  const edge = (i: number, x: number, y: number, j: number, u: number, v: number) => {
    const a = kin[i]!, b = kin[j]!; if (a === b || a < 0 || b < 0) return; const p = at[i * F + a]! - at[i * F + b]!, q = at[j * F + b]! - at[j * F + a]!, t = p / (p + q || 1); cut.push(x + (u - x) * t, y + (v - y) * t);
  };
  for (let y = 0; y + 1 < h; y++) for (let x = 0; x < (globe.w ? w : w - 1); x++) {
    const i = y * w + x, r = y * w + (x + 1) % w; cut.length = 0; edge(i, x, y, r, x + 1, y); edge(i, x, y, i + w, x, y + 1); edge(r, x + 1, y, r + w, x + 1, y + 1); edge(i + w, x, y + 1, r + w, x + 1, y + 1);
    if (cut.length === 4) out.push(...cut);
    // Onde se encontram três cores, os troços juntam-se no meio.
    else if (cut.length > 4) { let mx = 0, my = 0; const n = cut.length / 2; for (let k = 0; k < cut.length; k += 2) { mx += cut[k]! / n; my += cut[k + 1]! / n; } for (let k = 0; k < cut.length; k += 2) out.push(cut[k]!, cut[k + 1]!, mx, my); }
  }
  return out;
}
/** As cores das manchas, em vermelho, verde e azul: as dos bichos, um pouco mais carregadas. */
const INK = [[226, 48, 40], [246, 196, 22], [22, 140, 52], [20, 178, 178], [40, 84, 224], [232, 66, 170]] as const;
/** A cor da terra de ninguém nesta vista. */
const PALE = [250, 243, 222] as const;
/** Quanto demora uma mancha a passar à seguinte, em milésimos de segundo. */
const EASE = 700;
interface Sheet { from: Smells; land: number; wash: HTMLCanvasElement; lines: Path2D; since: number }
/** A vista dos territórios. Só se pinta quando o cheiro muda, e só enquanto está à vista. */
export class Realms {
  private now: Sheet | null = null; private was: Sheet | null = null;
  draw(g: CanvasRenderingContext2D, m: Smells, hello: Hello, sea: number, rev: number, zoom: number, now: number, still: boolean): void {
    if (this.now?.from !== m || this.now.land !== rev) { this.was = this.now; this.now = this.paint(m, hello, sea, rev, now); }
    const k = still ? 1 : Math.min(1, (now - this.now.since) / EASE), side = PATCH * hello.tile; g.save(); g.lineCap = g.lineJoin = 'round';
    for (const [s, a] of [[this.was, 1 - k], [this.now, k]] as const) {
      if (!s || a <= 0) continue; g.globalAlpha = a; stretch(g, s.wash, m.across * side, m.down * side);
      g.strokeStyle = 'rgba(16,33,63,.3)'; g.lineWidth = 3.4 / zoom + 1.6; g.stroke(s.lines); g.strokeStyle = '#fffdf5'; g.lineWidth = 1.5 / zoom + 0.7; g.stroke(s.lines);
    }
    g.restore();
  }
  private paint(m: Smells, hello: Hello, sea: number, land: number, since: number): Sheet {
    const sub = m.across > 60 ? 4 : m.across > 30 ? 6 : 10, step = PATCH * hello.tile / sub, { w, h, at } = spread(m, sub), kin = new Int8Array(w * h), e = bytes(hello.elevation), { tw, th } = hello;
    const wash = document.createElement('canvas'); wash.width = w; wash.height = h; const g = wash.getContext('2d')!, img = g.createImageData(w, h);
    const high = (i: number, j: number) => e[Math.max(0, Math.min(th - 1, j)) * tw + column(i, tw)]! / 255;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const u = (x + 0.5) * step / hello.tile - 0.5, v = (y + 0.5) * step / hello.tile - 0.5, a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b;
      const up = (high(a, b) * (1 - s) + high(a + 1, b) * s) * (1 - t) + (high(a, b + 1) * (1 - s) + high(a + 1, b + 1) * s) * t - sea, k = kin[i] = up <= 0 ? -1 : kinAt(at, i); if (up <= 0) continue;
      // Por baixo das manchas a terra fica pálida, como num mapa de países: sobre o verde da erva, o rosa e o vermelho saíam castanhos.
      const v0 = k < 0 ? 0 : at[i * F + k]!, much = k < 0 ? 0 : Math.min(1, (v0 - TRACE) / 0.1) * (0.4 + 0.6 * v0), ink = INK[Math.max(0, k)]!;
      for (let c = 0; c < 3; c++) img.data[i * 4 + c] = PALE[c]! + (ink[c]! - PALE[c]!) * much; img.data[i * 4 + 3] = 255 * Math.min(1, up / 0.02) * (0.55 + 0.35 * much);
    }
    g.putImageData(img, 0, 0); const lines = new Path2D(), cuts = borders(at, kin, w, h), q = (n: number) => (n + 0.5) * step; for (let i = 0; i < cuts.length; i += 4) { lines.moveTo(q(cuts[i]!), q(cuts[i + 1]!)); lines.lineTo(q(cuts[i + 2]!), q(cuts[i + 3]!)); }
    return { from: m, land, wash, lines, since };
  }
}

export interface Nose { /** se está na água, onde não fica cheiro */ wet: boolean; /** a sua cor, e a parte do cheiro que é dela */ mine: number; own: number; /** a cor que mais se cheira, e a parte dela */ top: number | null; share: number }
/** A que cheira o sítio onde está, em palavras. */
export function smells(o: Nose): string {
  if (o.wet) return 'Está na água, onde não fica cheiro nenhum.';
  if (o.top === null) return 'Aqui quase não cheira a ninguém.';
  const name = FAMILIES[o.top]![0], tail = o.top !== o.mine && o.own >= 0.1 ? ' Também se cheiram os da sua cor.' : '';
  if (o.top === o.mine) return o.share > 0.9 ? `Aqui só cheira aos seus, os ${name}.` : o.share > 0.5 ? `Aqui cheira sobretudo aos seus, os ${name}.` : `Aqui misturam-se cheiros de várias cores, e o mais forte é o dos seus, os ${name}.`;
  return `${o.share > 0.5 ? `Aqui cheira sobretudo aos ${name}` : `Aqui misturam-se cheiros de várias cores, e o mais forte é o dos ${name}`}.${tail}`;
}
