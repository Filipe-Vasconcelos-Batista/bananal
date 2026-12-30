/** O pólen: quem foi a mãe e o pai de uma árvore, e os grãos que os enxames levam de umas para as outras. A regra está em server/src/engine/pollen.ts. */

import { gap } from './round.ts';

/** Até onde vai um enxame às flores: o mesmo número do servidor. */
export const REACH = 130;
/** Onde estavam a mãe e, se o houve, o pai. Zero onde não se sabe: as árvores de antes da regra, e as que ninguém semeou. */
export type Kin = readonly number[] | 0;
const WINDS = ['leste', 'sueste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste'];
/** Para que lado fica, e a que distância, em números redondos. */
export function whither(dx: number, dy: number): string {
  const d = Math.hypot(dx, dy), k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)); return `a ${d < 10 ? 'menos de 10' : Math.round(d / 10) * 10} passos para ${WINDS[(k + 8) % 8]}`;
}
/** O que se diz dos pais da árvore que está em (x, y). `trees` são as que estão de pé, para saber se eles ainda lá estão. */
export function family(kin: Kin | undefined, trees: readonly number[], x: number, y: number): string {
  if (!kin) return 'Não se sabe quem foram os pais.';
  const stands = (px: number, py: number) => { for (let i = 0; i < trees.length; i += 2) if (trees[i] === px && trees[i + 1] === py) return true; return false; };
  const [mx, my, px, py] = kin as number[], one = (ax: number, ay: number) => `${stands(ax, ay) ? 'está' : 'estava, e já morreu,'} ${whither(gap(ax - x), ay - y)}`;
  return px === undefined || py === undefined ? `Só tem mãe, que ${one(mx!, my!)}: a flor fez a semente sozinha.` : `Tem mãe e pai. A mãe, que deu a fruta, ${one(mx!, my!)}. O pai, de onde um enxame trouxe o pólen, ${one(px, py)}.`;
}

/** Se uma árvore desta época tem agora muitas flores: a menos de um quarto de ano do auge dela. `phase` é a altura do ano, de 0 a 1. */
export const abloom = (epoch: number, phase: number): boolean => Math.cos((phase - epoch) * 2 * Math.PI) > 0;
/** Quanto demora uma viagem, em segundos, e quantos grãos vão juntos. */
export const TRIP = 5, GRAINS = 3;
const chance = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Entre que duas destas árvores vai o pólen de um enxame nesta viagem, ou null se não há duas. É só um desenho: o servidor não diz cada viagem. */
export function trip(id: number, turn: number, n: number): [from: number, to: number] | null {
  if (n < 2) return null; const a = Math.floor(chance(id, turn) * n), b = Math.floor(chance(id + 7, turn) * (n - 1)); return [a, b < a ? b : b + 1];
}
/** Os grãos dourados de um enxame que está em (x, y), a ir de uma flor para outra. `spots` são as árvores em flor ao seu alcance, seguidas. `t` é o tempo em segundos, ou null se nada se deve mexer. Ao longe não encolhem mais do que se vê. */
export function drawPollen(g: CanvasRenderingContext2D, id: number, x: number, y: number, spots: readonly number[], t: number | null, zoom = 2): void {
  const at = t === null ? 0 : t / TRIP + chance(id, 3), way = trip(id, Math.floor(at), spots.length / 2); if (!way) return;
  const [a, b] = way, ax = spots[a * 2]!, ay = spots[a * 2 + 1]!, bx = spots[b * 2]!, by = spots[b * 2 + 1]!; g.save(); g.fillStyle = '#ffd23f'; g.strokeStyle = '#7a4d00'; const r = Math.max(0.8, 1.8 / zoom); g.lineWidth = r * 0.3;
  for (let k = 0; k < GRAINS; k++) {
    const u = t === null ? 0.35 + 0.15 * k : (at % 1) * 1.2 - k * 0.05; if (u <= 0 || u >= 1) continue; const v = 1 - u, wave = t === null ? 0 : Math.sin(t * 5 + k * 2) * 1.5;
    g.beginPath(); g.arc(v * v * ax + 2 * v * u * x + u * u * bx, v * v * ay + 2 * v * u * y + u * u * by + wave, r, 0, 7); g.fill(); g.stroke();
  }
  g.restore();
}
