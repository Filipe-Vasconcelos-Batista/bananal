import { acrossTiles, GLOBE } from './engine/round.ts';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { TH, TILE, TW, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { tileAt } from './engine/terrain.ts';
import type { World } from './engine/world.ts';
import type { Store } from './store.ts';

/**
 * O atlas: uma folha por ano, com o relevo, as árvores e onde estava cada bicho. O filme mostra os bichos a passar; aqui a terra também muda, e
 * pode voltar-se a qualquer ano com calma. Só guarda o que a ilha já sabe, e por isso não muda nada nela.
 * Onde há erva, cada folha leva também quanta havia em cada casa, de 0 a 7; as folhas de antes disso não a têm. Onde a terra começou nua, leva ainda
 * quanto do chão estava coberto, também de 0 a 7 (as primeiras folhas desses mundos não o levam).
 * O primeiro byte diz o que lá vem: 1, mais 1 com erva, mais 2 se o número da casa leva quatro bytes, mais 4 com o chão coberto.
 */
export interface Sheet { tick: number; tw: number; th: number; sea: number; relief: Uint8Array; trees: number[]; /** casa, cor (0 a 255), dieta (0 a 255) e espécie de cada bicho */ who: [tile: number, hue: number, diet: number, species: number][]; /** erva de cada casa, de 0 a 7; nada onde não há erva ou a folha é de antes de se guardar */ grass: Uint8Array | null; /** quanto do chão estava coberto, de 0 a 7, onde a terra começou nua */ cover: Uint8Array | null }
/** Num mapa com mais de 65 536 casas o número da casa já não cabe em dois bytes e leva quatro: são as folhas 3 e 4. As outras ficam como sempre foram. */
const HEAD = 16, wide = (n: number): number => n > 65536 ? 4 : 2, byte = (v: number): number => Math.max(0, Math.min(255, Math.round(v * 255)));

export function encodeSheet(w: World): Buffer {
  const { elevation } = w.terrain, n = elevation.length, lawn = w.grass?.lawn, land = w.verdure, W = wide(n), b = Buffer.alloc(HEAD + n + w.trees.length * W + w.creatures.length * (W + 6) + (lawn ? n : 0) + (land ? n : 0));
  b.writeUInt8(1 + (lawn ? 1 : 0) + (W === 4 ? 2 : 0) + (land ? 4 : 0), 0); b.writeUInt8(byte(w.sea), 1); b.writeUInt16LE(TW, 2); b.writeUInt16LE(TH, 4); b.writeUInt32LE(w.tick, 6); b.writeUInt16LE(w.trees.length, 10); b.writeUInt16LE(w.creatures.length, 12);
  let at = HEAD; for (let i = 0; i < n; i++) { const v = byte(elevation[i]!); b[at++] = elevation[i]! > w.sea ? Math.max(b[1]! + 1, v) : Math.min(b[1]!, v); }
  for (const t of w.trees) at = b.writeUIntLE(tileAt(t.x, t.y), at, W);
  for (const c of w.creatures) { at = b.writeUIntLE(tileAt(c.x, c.y), at, W); at = b.writeUInt8(byte(c.genome[G.hue]!), at); at = b.writeUInt8(byte(c.genome[G.diet]!), at); at = b.writeUInt32LE(w.species.get(c.species)?.recognised ? c.species : 0, at); }
  if (lawn) for (let i = 0; i < n; i++) b[at++] = elevation[i]! > w.sea ? Math.max(0, Math.min(7, Math.round(lawn[i]! * 7))) : 0;
  if (land) for (let i = 0; i < n; i++) b[at++] = elevation[i]! > w.sea ? Math.round(Math.min(1, land.film[i]! * 0.55 + land.soil[i]! * 0.9) * 7) : 0;
  return deflateRawSync(b);
}
export function decodeSheet(body: Uint8Array): Sheet {
  const b = inflateRawSync(body), tw = b.readUInt16LE(2), th = b.readUInt16LE(4), trees: number[] = [], who: Sheet['who'] = [], n = tw * th, has = b[0]! - 1, W = has & 2 ? 4 : 2; let at = HEAD + n;
  for (let k = b.readUInt16LE(10); k > 0; k--, at += W) trees.push(b.readUIntLE(at, W)); for (let k = b.readUInt16LE(12); k > 0; k--, at += W + 6) who.push([b.readUIntLE(at, W), b[at + W]!, b[at + W + 1]!, b.readUInt32LE(at + W + 2)]);
  const grass = has & 1 ? b.subarray(at, at += n) : null, cover = has & 4 ? b.subarray(at, at + n) : null;
  return { tick: b.readUInt32LE(6), tw, th, sea: b[1]!, relief: b.subarray(HEAD, HEAD + n), trees, who, grass, cover };
}
/** Uma folha como a página a lê, com o nome de quem lá vivia, dos mais para os menos, e o que se passou nesse ano. Onde a terra começou nua vai também o que a cobria; nas folhas que não o guardaram, vai a erva. */
export function sheet(store: Store, tick: number, naked = false) {
  const body = store.sheet(tick); if (!body) return null; const { grass, cover, ...s } = decodeSheet(body), clad = naked ? cover ?? grass : null, n = new Map<number, number>(); for (const [, , , id] of s.who) if (id) n.set(id, (n.get(id) ?? 0) + 1);
  const top = [...n].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 8), names = store.namesOf(top.map(([id]) => id));
  return { ...s, tile: TILE, relief: Buffer.from(s.relief).toString('base64'), ...(clad && { cover: Buffer.from(clad).toString('base64') }), ...(naked && !cover && { partial: true }), kinds: top.map(([id, count]) => ({ id, count, name: names.get(id) ?? 'sem nome', hue: s.who.find((x) => x[3] === id)![1] })), news: store.headlines(s.tick - YEAR, s.tick, 4) };
}
/** Por onde andou uma espécie: o meio dos seus bichos em cada folha onde havia pelo menos três. */
export function trail(store: Store, id: number): [tick: number, x: number, y: number, n: number][] {
  const out: [number, number, number, number][] = [];
  for (const body of store.sheets()) { const s = decodeSheet(body), own = s.who.filter((x) => x[3] === id); if (own.length < 3) continue; const first = own[0]![0] % s.tw; let x = 0, y = 0; for (const [t] of own) { x += first + acrossTiles(t % s.tw - first) + 0.5; y += Math.floor(t / s.tw) + 0.5; } x /= own.length; if (GLOBE) x = (x + s.tw) % s.tw; out.push([s.tick, +x.toFixed(2), +(y / own.length).toFixed(2), own.length]); }
  return out;
}
