/** A forma do corpo: o contorno que sai dos genes, e o que a ficha diz dela. Desenha-se em shape.ts. */
/** Comprido, largo à frente, cauda, barbatanas e o sítio delas. Tudo a zero é o corpo de sempre. */
export type Shape = readonly number[];
/** Têm de ser os do motor (server/src/engine/shape.ts): uma prova compara os dois contornos. */
export const POINTS = 48; const RUMP = -0.62;
export const STEPS = 7, NEUTRAL = 7 * (15 ** 4 + 15 ** 3 + 15 ** 2 + 15 + 1);
const smooth = (v: number): number => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
/** Meio contorno, do focinho à cauda, x e y à vez, com a área de uma elipse de meios eixos `a` e `b`. */
export function outline([long, front, tail, fins, place]: Shape, a: number, b: number): Float64Array {
  const k = Math.exp(0.35 * long!), A = a * k, B = b / k, p = 0.6 * place!, out = new Float64Array(POINTS * 2); let area = 0, was = 0, x0 = a, y0 = 0;
  for (let i = 0; i < POINTS; i++) {
    const end = i === POINTS - 1, t = i / (POINTS - 1) * Math.PI, u = end ? -1 : Math.cos(t), s = end ? 0 : Math.sin(t);
    const fin = fins! * 0.95 * Math.exp(-(((u - p) / 0.2) ** 2)) * Math.sqrt(s), w = Math.max(0, (RUMP - u) / (1 + RUMP)), lobe = tail! * 0.78 * smooth((w - 0.35) / 0.45) * (1 - smooth((w - 0.82) / 0.18));
    out[2 * i] = A * u - 0.5 * fin * b - tail! * a * (1.05 * smooth(w / 0.85) - 0.34 * smooth((w - 0.76) / 0.24)); out[2 * i + 1] = B * s * (1 + 0.6 * front! * u) * (1 - 0.6 * tail! * smooth(w / 0.5)) + b * (fin + lobe);
    if (i) { area += (out[2 * i - 2]! - out[2 * i]!) * (out[2 * i + 1]! + out[2 * i - 1]!); was += (x0 - a * u) * (b * s + y0); x0 = a * u; y0 = b * s; }
  }
  const f = Math.sqrt(was / area); return out.map((v) => v * f);
}
export const code = (s: Shape): number => s.reduce((n, v) => n * 15 + Math.max(0, Math.min(14, Math.round(v * STEPS) + STEPS)), 0);
export function decode(n: number): number[] { const out: number[] = []; for (let i = 0; i < 5; i++) { out.unshift((n % 15 - STEPS) / STEPS); n = Math.floor(n / 15); } return out; }

/** Os sítios de um corpo onde se agarram as outras peças, com raio 1: para onde vai uma peça que no corpo de sempre estava em x, e quantas vezes a largura de lá é a de então. */
export interface Anchors { tail: number; at: (x: number) => number; k: (x: number) => number }
/** Os sítios onde as peças se agarram, sem o desenho. */
export function anchors(s: Shape, long: number, wide: number): Anchors & { half: Float64Array } {
  const half = outline(s, long, wide), rump = Math.round(Math.acos(RUMP) / Math.PI * (POINTS - 1)), nose = half[0]! / long, back = half[2 * rump]! / (Math.cos(rump / (POINTS - 1) * Math.PI) * long), at = (x: number) => x * (x > 0 ? nose : back);
  // As lombas não contam: uma pata não vai para a ponta de uma barbatana.
  const trunk = s[3] ? outline([s[0]!, s[1]!, s[2]!, 0, 0], long, wide) : half;
  const width = (x: number) => { for (let i = 2; i < trunk.length; i += 2) if (trunk[i]! <= x) { const d = trunk[i - 2]! - trunk[i]!, f = d ? (x - trunk[i]!) / d : 0; return trunk[i + 1]! + (trunk[i - 1]! - trunk[i + 1]!) * f; } return 0; };
  return { half, tail: s[2]!, at, k: (x) => width(at(x)) / (wide * Math.sqrt(Math.max(0.01, 1 - (x / long) ** 2))) };
}
/** Que forma tem cada bicho: chega à parte, dois números por bicho. */
export function readShapes(v: readonly number[]): Map<number, number> { const m = new Map<number, number>(); for (let i = 0; i < v.length; i += 2) m.set(v[i]!, v[i + 1]!); return m; }
/** Onde a forma se herda: os genes, em palavras, e quantas vezes anda na água, vira em terra e na água e guarda o calor, com o corpo de sempre a valer 1. */
export interface Frame { v: number[]; says: string; glide: number; turn: number; steer: number; keep: number }
export function formed({ says, glide, turn, steer, keep }: Frame, heat = false): string {
  const by = (v: number, more: string, less: string) => { const p = Math.round((v - 1) * 100); return p ? [`${Math.abs(p)}% ${p > 0 ? more : less}`] : []; };
  const does = [...by(glide, 'mais depressa a nadar', 'mais devagar a nadar'), ...by(turn, 'mais depressa a virar-se', 'mais devagar a virar-se')], sea = Math.abs(steer - turn) >= 0.02 ? ` Na água as barbatanas ajudam: vira-se a ${Math.round(steer * 100)}% do que viraria o corpo de sempre.` : '';
  const warm = heat ? by(keep, 'mais calor guardado', 'menos calor guardado') : [], all = [...does, ...warm];
  return `Tem ${says.replace(/^corpo/, 'o corpo')}. ${all.length ? `Comparado com o corpo de sempre: ${all.join(', ')}.` : 'Mexe-se como sempre se mexeram todos.'}${sea}`;
}
