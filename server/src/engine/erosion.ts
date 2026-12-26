import { SEA, TH, TW } from './config.ts';
import { Rng } from './rng.ts';
import { drain, type Waters } from './rivers.ts';

/**
 * A terra que a água leva. Três regras: quanto mais água e mais descida, mais terra o rio consegue levar; se leva menos do que consegue,
 * escava, e se leva mais, larga-a. Num lago a água para e larga quase tudo, por isso os lagos enchem-se. O que chega ao mar fica na foz, e a
 * costa cresce ali. Aqui nenhuma terra aparece nem desaparece: só muda de sítio.
 *
 * Só com isto a ilha acabava rasa. Por isso há também `heave`: o fundo empurra devagar cada sítio para a altura que lhe cabe, e essa altura
 * sobe e desce ao longo dos séculos, como uma onda muito lenta. É ela que faz nascer covas e serras novas.
 */
/** Terra que um rio consegue levar, por raiz da água que leva e por unidade de descida. */
export const CARRY = 0.02;
/** Parte do que lhe falta que escava por estação, e do que leva a mais que larga. */
export const DIG = 0.3, DROP = 0.5;
/** Parte que larga ao passar num lago. */
export const SETTLE = 0.6;
/** A que altura acima do mar pode crescer a terra largada na foz. */
export const DELTA = 0.012;

/** Uma estação de água a correr. Muda `elevation` e diz quanta terra se mexeu. */
export function erode(elevation: Float32Array, w: Waters = drain(elevation), sea = SEA): number {
  const n = TW * TH, order: number[] = [], load = new Float64Array(n); let moved = 0;
  for (let i = 0; i < n; i++) if (w.down[i]! >= 0) order.push(i);
  // A água só aumenta a descer: por ordem dela, cada casa vem depois de todas as que escorrem para ela.
  order.sort((a, b) => w.flow[a]! - w.flow[b]! || a - b);
  const put = (i: number, q: number) => { const was = elevation[i]!; elevation[i] = was + q; return elevation[i]! - was; };
  for (const i of order) {
    const to = w.down[i]!, depth = w.level[i]! - elevation[i]!; let q = load[i]!;
    if (depth > 0) q -= put(i, Math.min(depth, q * SETTLE));
    else {
      const fall = Math.max(0, elevation[i]! - Math.max(sea, elevation[to]!)), room = CARRY * Math.sqrt(w.flow[i]!) * fall;
      // Nunca escava abaixo da casa para onde corre, nem larga tanto que a água deixe de passar.
      if (q < room) { const dug = Math.min((room - q) * DIG, fall / 2); const got = -put(i, -dug); q += got; moved += got; }
      else q -= put(i, Math.min((q - room) * DROP, fall / 2));
    }
    if (w.down[to]! >= 0) { load[to]! += q; continue; }
    // A foz: enche a casa de mar e, quando já é terra, passa às vizinhas mais fundas.
    for (let at = to, k = 0; q > 1e-9 && k < 12; k++) {
      q -= put(at, Math.min(q, Math.max(0, sea + DELTA - elevation[at]!))); if (q <= 1e-9) break;
      const x = at % TW, y = at / TW | 0; let best = at;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) { const a = x + dx, b = y + dy, j = b * TW + a; if (a >= 0 && b >= 0 && a < TW && b < TH && elevation[j]! < elevation[best]!) best = j; }
      if (best === at) break; at = best;
    }
    if (q > 0) put(i, q);
  }
  return moved;
}

/** Parte do caminho até à sua altura que cada sítio sobe ou desce por estação, e quanto essa altura varia, no máximo, no meio da terra. */
export const LIFT = 0.006, SWELL = 0.12;
/** Anos que demora a onda a passar. */
export const AGE = 240;
/** O fundo empurra. `root` é o relevo com que a ilha nasceu, que não muda, e `year` a idade dela. */
export function heave(elevation: Float32Array, root: Float32Array, seed: number, year: number): void {
  const rng = new Rng(seed ^ 0x2f6e2b1), waves = Array.from({ length: 3 }, () => ({ a: rng.range(-2.5, 2.5) / TW, b: rng.range(-2.5, 2.5) / TW, at: rng.next(), turn: rng.chance(0.5) ? 1 : -1 }));
  for (let i = 0; i < elevation.length; i++) {
    const x = i % TW, y = i / TW | 0, inland = Math.max(0, Math.min(1, (root[i]! - SEA) * 5)); let up = 0;
    if (inland) for (const w of waves) up += Math.sin(6.2832 * (w.a * x + w.b * y + w.at + w.turn * year / AGE)) / waves.length;
    elevation[i] = Math.max(0, Math.min(1, elevation[i]! + LIFT * (root[i]! + SWELL * inland * up - elevation[i]!)));
  }
}
