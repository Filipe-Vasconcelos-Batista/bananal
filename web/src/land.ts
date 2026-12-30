/** Onde a terra muda: o relevo que a página tem, e em que volta mudou cada casa, para o mapa pintar só essas. */
import { globe } from './round.ts';

export interface Relief { elevation: string; fertility: string }
export const land = { rev: 0, at: new Map<number, number>() };
export const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const text = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
/** Aplica o que mudou, três números por casa: qual é, altura e fertilidade. Escrito em server/src/frame.ts. */
export function amend(r: Relief, v: readonly number[]): void {
  if (!v.length) return; const e = bytes(r.elevation), f = bytes(r.fertility); land.rev++;
  for (let k = 0; k < v.length; k += 3) { const i = v[k]!; e[i] = v[k + 1]!; f[i] = v[k + 2]!; land.at.set(i, land.rev); }
  r.elevation = text(e); r.fertility = text(f);
}
/** Uma ligação nova traz a terra inteira: muda o que for diferente do que cá estava. */
export function renew(old: Relief, now: Relief): void {
  const e = bytes(old.elevation), f = bytes(old.fertility), E = bytes(now.elevation), F = bytes(now.fertility); land.rev++;
  E.forEach((v, i) => { if (v !== e[i] || F[i] !== f[i]) land.at.set(i, land.rev); });
}
/** Os quadrados entre meios de casas que é preciso pintar outra vez, por linhas: cada ponto do mapa mistura as quatro casas à volta. */
export function stale(since: number, tw: number, th: number): [row: number, from: number, to: number][] {
  const hit = new Set<number>(), out: [number, number, number][] = [], n = tw + 1;
  for (const [i, rev] of land.at) if (rev > since) { const x = i % tw, y = Math.floor(i / tw); for (const k of [y * n + x, y * n + x + 1, (y + 1) * n + x, (y + 1) * n + x + 1]) hit.add(k); if (globe.w && (!x || x === tw - 1)) for (const k of [y, y + 1]) hit.add(k * n + (x ? 0 : tw)); }
  for (let y = 0; y <= th; y++) for (let x = 0; x < n; x++) { if (!hit.has(y * n + x)) continue; const from = x; while (x < n && hit.has(y * n + x)) x++; out.push([y - 1, from - 1, x - 1]); }
  return out;
}
