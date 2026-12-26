import { SEA, TH, TW } from './config.ts';

/**
 * Por onde corre a água doce. Só três regras: chove em todo o lado, a água desce sempre pelo sítio mais baixo, e uma cova enche até
 * transbordar. Onde se junta muita há um rio, e onde a cova ficou cheia há um lago. Nada é desenhado à mão: tudo sai do relevo.
 */
/** Casas de terra que têm de escorrer para uma casa para ela levar um rio, numa ilha em que chove por igual. */
export const SPRING = 110;
/** Fundura, em elevação, a partir da qual uma cova cheia é um lago, e casas que precisa de ter. */
export const POND = 0.006, LAKE = 5;

/** `down` é a casa para onde a água segue, ou −1 no mar; `flow` as casas de terra que escorrem por ali; `fresh` 0 terra ou mar, 1 rio, 2 lago; `level` a altura a que a água fica. */
export interface Waters { down: Int32Array; flow: Float32Array; fresh: Uint8Array; level: Float32Array }

const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]] as const;

/** `rain` diz quanta água cai em cada casa, em vezes a média; sem ele chove por igual. */
export function drain(elevation: Float32Array, sea = SEA, rain?: (tile: number) => number): Waters {
  const n = TW * TH, down = new Int32Array(n).fill(-1), flow = new Float32Array(n), fresh = new Uint8Array(n), level = Float32Array.from(elevation), seen = new Uint8Array(n), order: number[] = [];
  // Do mar para dentro, sempre pela casa mais baixa que ainda falta (Priority-Flood): quando se chega a uma, sabe-se por onde sai a água dela.
  const heap: number[] = [], less = (a: number, b: number) => level[a]! < level[b]! || level[a] === level[b] && a < b;
  const push = (v: number) => { let i = heap.push(v) - 1; while (i) { const p = i - 1 >> 1; if (!less(heap[i]!, heap[p]!)) break; [heap[i], heap[p]] = [heap[p]!, heap[i]!]; i = p; } };
  const pop = () => { const top = heap[0]!, last = heap.pop()!; if (heap.length) { heap[0] = last; for (let i = 0; ;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && less(heap[k + 1]!, heap[k]!)) k++; if (!less(heap[k]!, heap[i]!)) break; [heap[i], heap[k]] = [heap[k]!, heap[i]!]; i = k; } } return top; };
  // O mar é o que está abaixo do nível e chega à borda do mapa. Uma cova funda no meio da terra é doce.
  const salt = (i: number) => { if (!seen[i] && elevation[i]! <= sea) { seen[i] = 1; level[i] = sea; stack.push(i); } }, stack: number[] = [];
  for (let x = 0; x < TW; x++) { salt(x); salt((TH - 1) * TW + x); } for (let y = 0; y < TH; y++) { salt(y * TW); salt(y * TW + TW - 1); }
  while (stack.length) { const i = stack.pop()!; push(i); const x = i % TW, y = i / TW | 0; for (const [dx, dy] of STEPS) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < TW && b < TH) salt(b * TW + a); } }
  const ocean = seen.slice();
  while (heap.length) {
    const i = pop(), x = i % TW, y = i / TW | 0; if (!ocean[i]) order.push(i);
    for (const [dx, dy] of STEPS) {
      const a = x + dx, b = y + dy, j = b * TW + a; if (a < 0 || b < 0 || a >= TW || b >= TH || seen[j]) continue;
      seen[j] = 1; down[j] = i; level[j] = Math.max(elevation[j]!, level[i]!); push(j);
    }
  }
  for (let k = order.length - 1; k >= 0; k--) { const i = order[k]!; flow[i]! += rain ? rain(i) : 1; if (down[i]! >= 0) flow[down[i]!]! += flow[i]!; }
  for (const i of order) if (flow[i]! >= SPRING) fresh[i] = 1;
  // Os lagos: covas cheias, juntas, com tamanho que se veja.
  const done = new Uint8Array(n);
  for (const s of order) {
    if (done[s] || level[s]! - elevation[s]! < POND) continue;
    const pool = [s]; done[s] = 1;
    for (let k = 0; k < pool.length; k++) { const x = pool[k]! % TW, y = pool[k]! / TW | 0; for (const [dx, dy] of STEPS) { const a = x + dx, b = y + dy, j = b * TW + a; if (a < 0 || b < 0 || a >= TW || b >= TH || done[j] || ocean[j] || level[j]! - elevation[j]! < POND) continue; done[j] = 1; pool.push(j); } }
    if (pool.length >= LAKE) for (const i of pool) fresh[i] = 2;
  }
  return { down, flow, fresh, level };
}

/** Para cada casa, a casa de água doce mais próxima em passos de terra (o mar não se atravessa a cheirar), ou −1 se não há caminho. */
export function nearestFresh(fresh: Uint8Array, elevation: Float32Array, sea = SEA): Int32Array {
  const near = new Int32Array(TW * TH).fill(-1), line: number[] = [];
  for (let i = 0; i < fresh.length; i++) if (fresh[i]) { near[i] = i; line.push(i); }
  for (let k = 0; k < line.length; k++) {
    const i = line[k]!, x = i % TW, y = i / TW | 0;
    for (const [dx, dy] of STEPS) {
      const a = x + dx, b = y + dy, j = b * TW + a;
      if (a < 0 || b < 0 || a >= TW || b >= TH || near[j]! >= 0 || elevation[j]! <= sea) continue;
      near[j] = near[i]!; line.push(j);
    }
  }
  return near;
}
