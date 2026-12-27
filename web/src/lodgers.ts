/** O parasita com duas casas: como chega de cada bicho, a marca que se vê, e o que a ficha diz. As contas estão em server/src/engine/lodgers.ts. */

/** Números por bicho, na ordem em que o servidor os manda. Só vêm os que têm algum. */
export const LODGED = 3;
/** Quanto mexe a larva, de 0 a 1, ou nada se não tem nenhuma, e quantos adultos leva. */
export type Lodged = [larva: number | null, worms: number];
export function readLodged(v: readonly number[]): Map<number, Lodged> {
  const out = new Map<number, Lodged>(); for (let i = 0; i + LODGED <= v.length; i += LODGED) out.set(v[i]!, [v[i + 1]! < 0 ? null : v[i + 1]! / 100, v[i + 2]!]); return out;
}
/** Num bicho já posto na origem e virado para a direita: a larva é um anel claro nas costas, maior quanto mais mexe. Um adulto é um fio ondulado atrás. */
export function drawLodged(g: CanvasRenderingContext2D, [larva, worms]: Lodged, r: number): void {
  g.save(); g.lineCap = 'round';
  if (larva !== null) { const k = r * (0.14 + 0.16 * larva); for (const [w, ink] of [[0.2, '#10213f'], [0.1, '#fff3c4']] as const) { g.lineWidth = r * w; g.strokeStyle = ink; g.beginPath(); g.arc(-r * 0.15, 0, k, 0.4, 5.6); g.stroke(); } }
  if (worms) for (const [w, ink] of [[0.24, '#10213f'], [0.12, '#ffd9d0']] as const) { g.lineWidth = r * w; g.strokeStyle = ink; g.beginPath(); g.moveTo(-r * 0.55, -r * 0.3); g.bezierCurveTo(-r * 0.95, -r * 0.1, -r * 0.35, r * 0.1, -r * 0.8, r * 0.34); g.stroke(); }
  g.restore();
}
export interface Lodging { larva: number | null; worms: number; /** o que lhe resta da velocidade e da vista */ legs: number; eyes: number; /** o que gasta a mais, parado */ keep: number }
const pct = (v: number): string => `${Math.max(1, Math.round(v * 100))}%`;
/** Que hóspedes tem e o que lhe fazem, em palavras. */
export function lodges(o: Lodging): string {
  if (o.larva === null && !o.worms) return 'Não tem hóspedes: nem larva, nem adultos.';
  const larva = o.larva === null ? '' : `Engoliu um ovo com a comida, e tem uma larva no corpo. ${o.larva < 0.03 ? 'Ela quase não mexe nele.' : o.legs > 0.995 && o.eyes > 0.995 ? 'Ela tenta mexer nele, mas não lhe muda nada.' : `Ela mexe nele: anda ${pct(1 - o.legs)} mais devagar e vê ${pct(1 - o.eyes)} menos longe.`} Só se reproduz se alguém o comer.`;
  const worms = o.worms ? `Comeu carne com larvas, e tem ${o.worms === 1 ? 'um parasita adulto' : `${o.worms} parasitas adultos`} na barriga. Vai largando ovos deles por onde passa.` : '';
  return [larva, worms, `Por causa disto gasta mais ${pct(o.keep)} parado.`].filter(Boolean).join(' ');
}
