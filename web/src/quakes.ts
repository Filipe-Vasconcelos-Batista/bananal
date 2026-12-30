/** Os terramotos na página: o ecrã que abana um pouco, os anéis onde a borda cedeu, e as bordas das placas para quem as quiser ver. */
import { gap, globe, near, wrap } from './round.ts';

/** O último: quando foi, a força, em quantas casas de terra entrou a onda, e onde cedeu, três a três: x, y e quanto soltou, em centésimos. Escrito em server/src/frame.ts. */
export interface Tremor { at: number; force: number; wave: number; spots: number[] }
/** Uma borda: 0 se as placas chocam, 1 se se afastam, 2 se roçam, e as casas dela. */
export interface Edge { way: number; tiles: number[] }

/** Milissegundos que se vê, e os pontos do ecrã que ele anda no máximo. */
export const LASTS = 4500, SWAY = 3;
/** Instantes, a 1×, em que ainda é novo. Com o tempo a correr passam mais entre um recado e o seguinte. */
export const FRESH = 300, STAGE = 900;
const TAU = Math.PI * 2;

/** O meio de onde cedeu, com mais peso onde soltou mais. */
export function middleOf(t: Tremor): { x: number; y: number } {
  let x = 0, y = 0, all = 0; for (let i = 0; i < t.spots.length; i += 3) { const q = t.spots[i + 2]!; x += near(t.spots[i]!, t.spots[0]!) * q; y += t.spots[i + 1]! * q; all += q; } return all ? { x: wrap(x / all), y: y / all } : { x: t.spots[0] ?? 0, y: t.spots[1] ?? 0 };
}
/** O que a câmara filma: o último, se foi há pouco e se foi forte bastante para se dar por ele. */
export function onFault(t: Tremor | null, tick: number, speed: number): { x: number; y: number; force: number; wave: number } | null {
  if (!t || t.force < 3 || tick < t.at || tick - t.at > STAGE * Math.max(1, speed)) return null; return { ...middleOf(t), force: t.force, wave: t.wave };
}
/** Quanto o ecrã sai do sítio, em pontos, passados estes milissegundos. Um forte abana mais, e um que ficou fora da vista quase nada. */
export function sway(force: number, age: number, near: boolean): { x: number; y: number } {
  if (age < 0 || age >= LASTS) return { x: 0, y: 0 }; const a = Math.min(SWAY, 0.7 * Math.sqrt(force)) * (1 - age / LASTS) ** 2 * (near ? 1 : 0.25); return { x: a * Math.sin(age / 23), y: a * 0.7 * Math.sin(age / 31 + 1) };
}
/** Sabe que terramoto se está a ver, e desde quando. */
export class Shock {
  private at = -1; private since = -Infinity; private still: boolean;
  constructor(still: boolean) { this.still = still; }
  /** Diz há quantos milissegundos começou o que se está a ver, ou −1 se não há nada para ver. Um que já era velho quando a página abriu não se mostra. */
  look(t: Tremor | null, tick: number, speed: number, now: number): number {
    if (t && t.at !== this.at) { this.at = t.at; this.since = tick >= t.at - 60 && tick - t.at <= FRESH * Math.max(1, speed) ? now : -Infinity; } const age = now - this.since; return t && age < LASTS ? age : -1;
  }
  shift(t: Tremor, age: number, near: boolean): { x: number; y: number } { return this.still ? { x: 0, y: 0 } : sway(t.force, age, near); }
}
/** Os anéis, um conjunto por cada pedaço que cedeu. Quem pediu menos movimento vê-os parados. */
export function drawRings(g: CanvasRenderingContext2D, t: Tremor, age: number, zoom: number, still: boolean): void {
  const k = age / LASTS; g.save(); g.strokeStyle = '#fff3d6';
  for (let i = 0; i < t.spots.length; i += 3) {
    const far = 60 + 70 * Math.sqrt(t.spots[i + 2]! / 100);
    for (let n = 0; n < 3; n++) { const u = still ? (n + 1) / 3 : k * 1.6 - n * 0.2; if (u <= 0 || u > 1) continue; g.globalAlpha = 0.5 * (still ? 1 - k : 1 - u); g.lineWidth = 2 / Math.max(0.4, zoom); g.beginPath(); g.arc(t.spots[i]!, t.spots[i + 1]!, far * u, 0, TAU); g.stroke(); }
  }
  g.restore();
}
/** Uma borda em linhas: de cada casa à mais próxima que falta, a saltar algumas para não fazer dentes. Onde há um buraco, começa outra. */
export function strands(tiles: readonly number[], tw: number, tile: number, each = 4): { x: number; y: number }[][] {
  const left = tiles.map((i) => ({ x: (i % tw + 0.5) * tile, y: (Math.floor(i / tw) + 0.5) * tile })), out: { x: number; y: number }[][] = [];
  while (left.length) {
    let walk = [left.shift()!]; const done = () => { const line = walk.filter((_, k) => k % each === 0 || k === walk.length - 1); if (line.length > 1) out.push(line); }; for (;;) { const p = walk.at(-1)!; let best = -1, least = (3 * tile) ** 2; left.forEach((q, k) => { const d = gap(q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d <= least) { least = d; best = k; } }); if (best < 0) break; const q = left.splice(best, 1)[0]!;
      // Na costura acaba uma linha e começa outra, cada uma a passar um pouco da borda.
      if (globe.w && Math.abs(q.x - p.x) > globe.w / 2) { walk.push({ x: near(q.x, p.x), y: q.y }); done(); walk = [{ x: near(p.x, q.x), y: p.y }, q]; } else walk.push(q); }
    done();
  }
  return out;
}
/** Desenha as bordas, cada uma com o seu traço: dentes onde chocam, duas linhas onde se afastam, tracejado onde roçam. */
export class Edges {
  private made: Edge[] | null = null; private lines: { way: number; line: { x: number; y: number }[] }[] = [];
  draw(g: CanvasRenderingContext2D, all: Edge[], tw: number, tile: number, zoom: number): void {
    if (this.made !== all) { this.made = all; this.lines = all.flatMap((e) => strands(e.tiles, tw, tile).map((line) => ({ way: e.way, line }))); }
    const s = 1 / Math.max(0.15, zoom), path = (line: { x: number; y: number }[], off: number): void => {
      g.beginPath(); line.forEach((p, k) => { const a = line[Math.max(0, k - 1)]!, b = line[Math.min(line.length - 1, k + 1)]!, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = p.x - (b.y - a.y) / d * off, y = p.y + (b.x - a.x) / d * off; if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
    };
    g.save(); g.lineJoin = g.lineCap = 'round'; g.globalAlpha = 0.75; g.strokeStyle = g.fillStyle = '#10213f';
    for (const { way, line } of this.lines) {
      g.lineWidth = 2 * s; g.setLineDash(way === 2 ? [7 * s, 6 * s] : []); if (way === 1) { path(line, 3 * s); path(line, -3 * s); continue; } path(line, 0); if (way === 2) continue;
      // Um dente de tantos em tantos pontos do ecrã, sempre para o mesmo lado.
      let run = 0; for (let k = 1; k < line.length; k++) { const a = line[k - 1]!, b = line[k]!, d = Math.hypot(b.x - a.x, b.y - a.y); run += d; if (run < 26 * s || !d) continue; run = 0; const ux = (b.x - a.x) / d * 5 * s, uy = (b.y - a.y) / d * 5 * s; g.beginPath(); g.moveTo(b.x - ux, b.y - uy); g.lineTo(b.x + ux, b.y + uy); g.lineTo(b.x - uy * 1.7, b.y + ux * 1.7); g.fill(); }
    }
    g.restore();
  }
}
