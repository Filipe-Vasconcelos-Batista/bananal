/** O mundo visto como uma bola. O mapa é a pele dela: os lados leste e oeste são o mesmo sítio, e as pontas de cima e de baixo são os polos. */
export interface Lens { size: number; /** por ponto do ecrã: a parte de cima a baixo do mapa, de 0 a 1, ou −1 fora da bola */ row: Float32Array; /** a parte da volta a que está do meio, de −0,5 a 0,5 */ turn: Float32Array; /** a luz, de 0 a 1 */ lit: Float32Array; /** quanto do ponto está dentro da bola */ edge: Float32Array }
/** As contas que não mudam enquanto a bola roda. `tilt` é quanto se inclina para nós o polo norte, em radianos. */
export function lens(size: number, tilt: number): Lens {
  const n = size * size, l: Lens = { size, row: new Float32Array(n).fill(-1), turn: new Float32Array(n), lit: new Float32Array(n), edge: new Float32Array(n) }, R = size / 2 - 1, c = Math.cos(tilt), s = Math.sin(tilt);
  for (let py = 0, i = 0; py < size; py++) for (let px = 0; px < size; px++, i++) {
    let x = (px + 0.5 - size / 2) / R, y = -(py + 0.5 - size / 2) / R; const r = Math.hypot(x, y), edge = Math.min(1, (1 - r) * R + 0.5); if (edge <= 0) continue; if (r > 0.9999) { x *= 0.9999 / r; y *= 0.9999 / r; }
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), up = y * c + z * s, out = z * c - y * s;
    l.edge[i] = edge; l.row[i] = 0.5 - Math.asin(Math.max(-1, Math.min(1, up))) / Math.PI; l.turn[i] = Math.atan2(x, out) / (2 * Math.PI);
    l.lit[i] = Math.min(1, 0.34 + 0.8 * Math.max(0, -0.42 * x + 0.36 * y + 0.83 * z));
  }
  return l;
}
/** Pinta a bola com a pele `skin`, de `w` por `h` pontos. `at` é que parte da volta está de frente para nós, de 0 a 1. */
export function wrapUp(out: Uint8ClampedArray, l: Lens, skin: Uint8ClampedArray, w: number, h: number, at: number): void {
  for (let i = 0, o = 0; i < l.row.length; i++, o += 4) {
    if (l.row[i]! < 0) { out[o + 3] = 0; continue; }
    const u = at + l.turn[i]!, k = (Math.min(h - 1, Math.floor(l.row[i]! * h)) * w + Math.min(w - 1, Math.floor((u - Math.floor(u)) * w))) * 4, lit = l.lit[i]!;
    out[o] = skin[k]! * lit; out[o + 1] = skin[k + 1]! * lit; out[o + 2] = skin[k + 2]! * lit; out[o + 3] = l.edge[i]! * 255;
  }
}
/** Quantos segundos leva a dar uma volta. */
export const LAP = 48;
