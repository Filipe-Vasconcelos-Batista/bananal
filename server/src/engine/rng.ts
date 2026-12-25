/** sfc32: gerador pequeno, rápido e com estado serializável. */
export class Rng {
  s: [number, number, number, number];
  constructor(seed: number | [number, number, number, number]) {
    if (typeof seed === 'number') {
      this.s = [seed | 0, 0x9e3779b9 | 0, 0x243f6a88 | 0, 1];
      for (let i = 0; i < 16; i++) this.next();
    } else this.s = [...seed];
  }
  next(): number {
    const s = this.s;
    const t = (((s[0] + s[1]) | 0) + s[3]) | 0;
    s[3] = (s[3] + 1) | 0;
    s[0] = s[1] ^ (s[1] >>> 9);
    s[1] = (s[2] + (s[2] << 3)) | 0;
    s[2] = (s[2] << 21) | (s[2] >>> 11);
    s[2] = (s[2] + t) | 0;
    return (t >>> 0) / 4294967296;
  }
  range(a: number, b: number): number { return a + (b - a) * this.next(); }
  int(n: number): number { return Math.floor(this.next() * n); }
  chance(p: number): boolean { return this.next() < p; }
  /** Normal(0,1) por Box-Muller, sem guardar o segundo valor (menos estado). */
  gauss(): number {
    return Math.sqrt(-2 * Math.log(1 - this.next())) * Math.cos(2 * Math.PI * this.next());
  }
  pick<T>(a: readonly T[]): T { return a[this.int(a.length)]!; }
}

/** Transforma qualquer texto numa semente (FNV-1a). */
export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h | 0;
}
