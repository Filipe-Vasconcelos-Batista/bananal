/** O filme do mundo: as folhas do atlas a passar, de dez em dez anos ou todas. Antes da primeira folha só há os pontos do filme antigo, sem a terra. */
import { YEAR, yearOf } from './river.ts';

/** O que se sabe de um ano. `relief` só falta nos anos de antes do atlas, e `grass` nas folhas de antes de se guardar a erva. `cover` é quanto do chão estava coberto, onde a terra começou nua. */
export interface Scene { tick: number; tw: number; th: number; sea: number; relief: Uint8Array | null; grass: Uint8Array | null; cover?: Uint8Array | null; trees: number[]; who: [tile: number, hue: number, diet: number, species: number][] }
/** Abre uma folha tal como a ilha a guarda (server/src/atlas.ts), já descomprimida. */
export function readSheet(b: Uint8Array): Scene {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), tw = v.getUint16(2, true), th = v.getUint16(4, true), n = tw * th, has = b[0]! - 1, W = has & 2 ? 4 : 2, tile = (i: number) => W === 4 ? v.getUint32(i, true) : v.getUint16(i, true), trees: number[] = [], who: Scene['who'] = []; let at = 16 + n;
  for (let k = v.getUint16(10, true); k > 0; k--, at += W) trees.push(tile(at));
  for (let k = v.getUint16(12, true); k > 0; k--, at += W + 6) who.push([tile(at), b[at + W]!, b[at + W + 1]!, v.getUint32(at + W + 2, true)]);
  const grass = has & 1 ? b.subarray(at, at += n) : null, cover = has & 4 ? b.subarray(at, at + n) : null;
  return { tick: v.getUint32(6, true), tw, th, sea: b[1]!, relief: b.subarray(16, 16 + n), trees, who, grass, ...(cover && { cover }) };
}
export async function openSheet(body: ArrayBuffer): Promise<Scene> { return readSheet(new Uint8Array(await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())); }
/** Os anos de antes do atlas, no mapa do mesmo tamanho: só onde estava cada bicho, e a cor. */
export function readDots(buf: ArrayBuffer, tw: number, th: number): Scene[] {
  const v = new DataView(buf), out: Scene[] = [];
  for (let o = 0; o + 8 <= buf.byteLength;) {
    const s: Scene = { tick: v.getUint32(o, true), tw, th, sea: 0, relief: null, grass: null, trees: [], who: [] }, n = v.getUint32(o + 4, true); o += 8;
    for (let i = 0; i < n; i++, o += 4) s.who.push([Math.floor((v.getUint8(o + 1) + 0.5) / 256 * th) * tw + Math.floor((v.getUint8(o) + 0.5) / 256 * tw), v.getUint8(o + 2), 0, 0]);
    out.push(s);
  }
  return out;
}
/** Escolhe um instante de `years` em `years` anos, sempre com o primeiro e com o último. */
export function pickEvery(ticks: number[], years: number): number[] {
  const out: number[] = []; for (const t of ticks) if (!out.length || t - out.at(-1)! >= years * YEAR) out.push(t);
  if (ticks.length && out.at(-1) !== ticks.at(-1)) out.push(ticks.at(-1)!); return out;
}
/** Até `most` instantes repartidos por igual, sempre com o primeiro e o último. */
export function frames(ticks: readonly number[], most: number): number[] {
  if (ticks.length <= most) return [...ticks]; return Array.from({ length: most }, (_, i) => ticks[Math.round(i * (ticks.length - 1) / (most - 1))]!);
}
export interface Sums { bichos: number; /** com nome; nada nos anos sem folha */ especies: Set<number> | null; arvores: number | null; /** em cada cem casas do mapa, as de terra */ terra: number | null; /** em cada cem casas de terra, as que têm erva */ erva: number | null }
export function sums(s: Scene): Sums {
  if (!s.relief) return { bichos: s.who.length, especies: null, arvores: null, terra: null, erva: null };
  let land = 0, green = 0; for (let i = 0; i < s.relief.length; i++) if (s.relief[i]! > s.sea) { land++; if (s.grass?.[i]) green++; }
  return { bichos: s.who.length, especies: new Set(s.who.map((x) => x[3]).filter(Boolean)), arvores: s.trees.length, terra: Math.round(land / s.relief.length * 100), erva: s.grass ? land ? Math.round(green / land * 100) : 0 : null };
}
export const many = (n: number, one: string, more: string): string => `${n} ${n === 1 ? one : more}`;
const moved = (what: string, a: number, b: number, unit = ''): string | null => a === b ? null : `${what} de ${a}${unit} para ${b}${unit}.`;
/** O que mudou de uma imagem para a outra. Só subtrai números das duas: não diz porquê, que elas não o sabem. */
export function changes(a: Scene, b: Scene): string[] {
  const x = sums(a), y = sums(b), out: (string | null)[] = [x.bichos === y.bichos ? `Os bichos eram tantos como antes: ${y.bichos}.` : moved('Os bichos passaram', x.bichos, y.bichos)];
  if (x.especies && y.especies) {
    const gone = [...x.especies].filter((s) => !y.especies!.has(s)).length, fresh = [...y.especies].filter((s) => !x.especies!.has(s)).length;
    if (gone) out.push(x.especies.size === 1 ? 'A única espécie com nome já não estava cá.' : gone === x.especies.size ? `Das ${gone} espécies com nome não ficou nenhuma.` : `Das ${x.especies.size} espécies com nome, ${gone === 1 ? 'uma já não estava' : `${gone} já não estavam`} cá.`);
    if (fresh) out.push(fresh === 1 ? 'Há uma espécie com nome que antes não havia.' : `Há ${fresh} espécies com nome que antes não havia.`);
    if (!gone && !fresh && y.especies.size) out.push('As espécies com nome são as mesmas.');
  }
  if (x.arvores !== null && y.arvores !== null) out.push(moved('As árvores passaram', x.arvores, y.arvores));
  if (x.terra !== null && y.terra !== null) out.push(moved('A terra passou', x.terra, y.terra, '% do mapa')?.replace('% do mapa para', '% para') ?? null);
  if (x.erva !== null && y.erva !== null) out.push(moved('A terra com erva passou', x.erva, y.erva, '%'));
  return out.filter((s) => s !== null);
}
/** Há quanto tempo foi a imagem anterior, em anos. */
export const span = (a: number, b: number): string => { const n = yearOf(b) - yearOf(a); return n < 1 ? 'Em menos de um ano' : n === 1 ? 'Num ano' : `Em ${n} anos`; };
