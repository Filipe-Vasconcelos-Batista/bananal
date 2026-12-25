import type { Critter, Entry, Frame } from './net';
import { api } from './net';

export interface Reel { frames: Frame[]; captions: Entry[] }
export async function loadReel(w: number, h: number): Promise<Reel> {
  const [r, captions] = await Promise.all([fetch('/api/filme'), api<Entry[]>('cronica?peso=3&limite=200')]);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const v = new DataView(await r.arrayBuffer()), frames: Frame[] = [];
  for (let o = 0; o < v.byteLength;) {
    const tick = v.getUint32(o, true), n = v.getUint32(o + 4, true), critters = new Map<number, Critter>(); o += 8;
    for (let i = 0; i < n; i++, o += 4) {
      const s = v.getUint8(o + 3), size = (s & 127) / 127;
      critters.set(i, { id: i, x: (v.getUint8(o) + 0.5) / 256 * w, y: (v.getUint8(o + 1) + 0.5) / 256 * h, a: (i * 2.4) % 6.28, r: 6 + 9 * size, hue: v.getUint8(o + 2) / 255, pattern: 0, diet: 0, aqua: s > 127 ? 0.9 : 0.1, energy: 1, biting: false, hurt: false, named: false, ill: 0, glow: 0, species: 0, care: 0, breath: 0.5, wind: 1, wings: 0, aloft: false, learn: 0 });
    }
    frames.push({ at: 0, tick, critters, food: new Float32Array(0), nf: 0 });
  }
  return { frames, captions: captions.reverse() };
}
