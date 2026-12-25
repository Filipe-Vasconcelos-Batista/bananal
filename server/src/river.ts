/** O rio da vida: quantos eram de cada espécie, dia a dia. Só observa: nunca mexe no mundo nem no seu acaso. */
import { DAY, YEAR } from './engine/config.ts';
import { decodeGenome, G } from './engine/genome.ts';
import type { World } from './engine/world.ts';
import type { Store } from './store.ts';

/** [espécie, quantos]. A espécie 0 são os outros: todos os que ainda não têm nome na crónica. */
export type Flow = [id: number, count: number];
export interface Current { id: number; name: string; /** o antepassado mais próximo que também aparece */ parent: number; /** a espécie de que descende mesmo */ from: string; born: number; died: number | null; /** quantos são neste instante */ now: number; peak: number; /** a do autocolante: a de hoje se vive, a do fundador se já desapareceu */ hue: number; start: number; counts: number[] }
export interface River { now: number; /** primeira medida que existe */ since: number | null; ticks: number[]; currents: Current[]; others: number[]; /** espécies com nome juntas aos outros, por serem pequenas */ folded: number }

export function measure(w: World): Flow[] {
  const flows: Flow[] = [[0, 0]];
  for (const s of w.species.values()) if (s.recognised) flows.push([s.id, s.count]); else flows[0]![1] += s.count;
  return flows;
}

/** Intervalo entre medidas: um dia ou anos inteiros, sempre no primeiro dia da primavera. Com outro intervalo, as estações desenhavam ondas que não existem. */
export const strideOf = (span: number, points: number): number => span <= points * DAY ? DAY : Math.ceil(span / points / YEAR) * YEAR;

/** A resposta tem tamanho limitado, por mais velha que a ilha seja: até `points` medidas e `most` espécies. O resto junta-se aos outros. */
export function river(store: Store, w: World, years = 0, points = 400, most = 600): River {
  const { since, rows } = store.river(years ? w.tick - years * YEAR : 0, points), ticks = rows.map((r) => r.tick);
  const area = new Map<number, number>(), last = new Map(rows.at(-1)?.flows.map(([id, n]) => [id, n]));
  rows.forEach((r, i) => {
    // As medidas não estão todas à mesma distância: cada uma vale o tempo que representa.
    const time = Math.max(1, (ticks[i + 1] ?? r.tick) - (ticks[i - 1] ?? r.tick));
    for (const [id, n] of r.flows) if (id) area.set(id, (area.get(id) ?? 0) + n * time);
  });
  const top = (m: Map<number, number>, n: number) => [...m].filter(([id]) => id).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n).map(([id]) => id);
  // As maiores de hoje entram sempre, mesmo que ainda tenham pouca história.
  const keep = new Map<number, Current>();
  for (const id of [...top(last, Math.floor(most / 4)), ...top(area, most)]) {
    if (keep.size >= most || keep.has(id)) continue;
    const s = store.speciesById(id), live = w.species.get(id);
    if (s) keep.set(id, { id, name: s.name, parent: s.parent, from: '', born: s.recognised, died: s.died, now: live?.count ?? 0, peak: live?.peak ?? s.peak, hue: Math.round((live ? w.portrait(id).hue : decodeGenome(s.genome)[G.hue] ?? 0) * 1000) / 1000, start: 0, counts: [] });
  }
  for (const c of keep.values()) {
    if (!c.parent) continue;
    c.from = store.speciesById(c.parent)?.name ?? '';
    for (const seen = new Set<number>(); c.parent && !keep.has(c.parent);) { if (seen.has(c.parent)) { c.parent = 0; break; } seen.add(c.parent); c.parent = store.speciesById(c.parent)?.parent ?? 0; }
  }
  const others = rows.map((r, i) => {
    let rest = 0;
    for (const [id, n] of r.flows) {
      const c = keep.get(id); if (!c) { rest += n; continue; }
      if (!c.counts.length) c.start = i;
      while (c.counts.length < i - c.start) c.counts.push(0);
      c.counts.push(n);
    }
    return rest;
  });
  return { now: w.tick, since, ticks, currents: [...keep.values()].sort((a, b) => a.id - b.id), others, folded: [...area.keys()].filter((id) => !keep.has(id)).length };
}
