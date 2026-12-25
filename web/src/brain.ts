/** Cópia do cérebro do motor (server/src/engine/genome.ts). Um teste do servidor garante que pensam igual. Tem tantos neurónios quantos couberem em `hid`. */
export const NI = 22, NO = 7;
export function think(w: ArrayLike<number>, inp: Float64Array, hid: Float64Array, out: Float32Array): void {
  const NH = hid.length; let k = 0;
  for (let h = 0; h < NH; h++) { let s = 0; for (let i = 0; i < NI; i++) s += w[k++]! * inp[i]!; hid[h] = Math.tanh(s); }
  for (let o = 0; o < NO; o++) { let s = 0; for (let h = 0; h < NH; h++) s += w[k++]! * hid[h]!; out[o] = Math.tanh(s + w[k++]!); }
}
