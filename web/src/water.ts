import { beside, near, once, type Each } from './round.ts';

/** Quatro números por casa: qual é, para onde segue a água, as casas de terra que para ali escorrem, e o que há agora: 0 leito seco, 1 rio, 2 lago. Escrito em server/src/frame.ts. */
export type Courses = number[];
type At = [x: number, y: number];
/** Largura de um rio no mapa: cresce devagar com a água que leva. De dois em dois, para haver poucos traços diferentes. */
export const widthOf = (flow: number): number => Math.max(4, Math.min(16, 2 * Math.round(1 + Math.sqrt(flow / 110) * 1.6)));
/** As casas à volta de uma, com ela, e as que chegam para ligar cada par uma só vez: colunas e linhas. */
const AROUND = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const, AHEAD = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1]] as const;
const WATER = '#5cb8cf', DEEP = '#2b93bd', BED = '#c9a877', MUD = '#b8986a';
/** O meio de cada casa, um pouco desviado e sempre para o mesmo lado: sem isto os rios pareciam feitos de régua. */
export const middle = (i: number, tw: number, tile: number): At => { const h = Math.imul(i + 1, 0x9e3779b1) >>> 0, off = (v: number) => (v / 255 - 0.5) * tile * 0.55; return [(i % tw + 0.5) * tile + off(h & 255), (Math.floor(i / tw) + 0.5) * tile + off(h >> 8 & 255)]; };

interface Drawn { lakes: Path2D; deep: Path2D; wet: Map<number, Path2D>; /** a foz, só de água: a areia não entra pelo mar */ mouths: Map<number, Path2D>; dry: Path2D }
/** Rios e lagos desenhados em traços, e por isso lisos a qualquer distância. As curvas passam pelo meio de duas casas seguidas. */
/** Estações que um leito demora a apagar-se. */
const FADE = 40;
export class Rivers {
  private old: number[] | null = null; private ages: Drawn[] = [];
  private key: Courses | null = null; private drawn: Drawn | null = null;
  /** `loose` deixa um leito acabar no meio da casa seguinte, quando ela já não é leito. */
  private trace(list: Courses, tw: number, tile: number, loose = false): Drawn {
    const kind = new Map<number, number>(), ups = new Map<number, number[]>(), d: Drawn = { lakes: new Path2D(), deep: new Path2D(), wet: new Map(), mouths: new Map(), dry: new Path2D() };
    for (let k = 0; k < list.length; k += 4) kind.set(list[k]!, list[k + 3]!);
    for (let k = 0; k < list.length; k += 4) { const u = ups.get(list[k + 1]!); if (u) u.push(list[k]!); else ups.set(list[k + 1]!, [list[k]!]); }
    const at = (i: number) => middle(i, tw, tile), half = (a: At, b: At): At => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lake = (i: number) => kind.get(i) === 2, inner = (i: number) => AROUND.every(([x, y]) => lake(beside(i, x, y, tw))),
      /** o mesmo sítio, do lado da costura em que está `p` */ by = (p: At, q: At): At => [near(q[0], p[0]), q[1]];
    for (let k = 0; k < list.length; k += 4) {
      const [i, down, flow, now] = list.slice(k, k + 4) as [number, number, number, number], p = at(i);
      if (now === 2) {
        // Traços largos entre casas vizinhas, que juntos tapam tudo. Ao centro, onde há lago a toda a volta, é mais fundo.
        for (const [path, has] of [[d.lakes, lake], [d.deep, inner]] as const) if (has(i)) for (const [x, y] of AHEAD) { const j = beside(i, x, y, tw); if (has(j)) { path.moveTo(...p); path.lineTo(...by(p, at(j))); } }
        continue;
      }
      const of = (m: Map<number, Path2D>) => { const w = widthOf(flow), path = m.get(w) ?? new Path2D(); m.set(w, path); return path; }, path = now ? of(d.wet) : d.dry;
      const next = by(p, at(down)), end = lake(down) || loose && !kind.has(down) ? next : half(p, next), from = (ups.get(i) ?? []).filter((u) => !now || kind.get(u));
      if (now && !kind.has(down)) { const m = of(d.mouths); m.moveTo(...end); m.lineTo(...next); }
      if (!from.length) { path.moveTo(...p); path.lineTo(...end); }
      for (const u of from) { const q = by(p, at(u)); path.moveTo(...(lake(u) ? q : half(q, p))); path.quadraticCurveTo(...p, ...end); }
    }
    return d;
  }
  /** Por onde a água já não passa: uma fita de areia onde havia rio e lama seca onde havia lago, que se apagam com os anos. */
  beds(g: CanvasRenderingContext2D, beds: number[], tw: number, tile: number, each: Each = once): void {
    if (this.old !== beds) {
      this.old = beds; const by: Courses[] = [[], [], [], []];
      for (let k = 0; k < beds.length; k += 3) by[Math.min(3, Math.floor(beds[k + 2]! / FADE * 4))]!.push(beds[k]!, beds[k + 1]!, 0, beds[k + 1]! < 0 ? 2 : 0);
      this.ages = by.map((l) => this.trace(l, tw, tile, true));
    }
    g.save(); g.lineCap = g.lineJoin = 'round';
    this.ages.forEach(({ lakes, dry }, k) => {
      const line = (p: Path2D, w: number, c: string, a: number) => { g.globalAlpha = a * [1, 0.7, 0.45, 0.25][k]!; g.lineWidth = w; g.strokeStyle = c; each(() => g.stroke(p)); };
      line(lakes, tile * 1.35, MUD, 0.45); line(dry, 8, MUD, 0.7); line(dry, 4.5, '#ecd9a8', 1); g.setLineDash([3, 6]); line(dry, 1.6, MUD, 1); g.setLineDash([]);
    });
    g.restore();
  }
  /** `sand` é a cor da areia nesta estação, e `now` o relógio, ou null para a água parada. */
  draw(g: CanvasRenderingContext2D, list: Courses, tw: number, tile: number, sand: string, now: number | null, zoom: number, each: Each = once): void {
    if (this.key !== list) { this.key = list; this.drawn = this.trace(list, tw, tile); }
    const { lakes, deep, wet, mouths, dry } = this.drawn!, line = (p: Path2D, w: number, c: string) => { g.lineWidth = w; g.strokeStyle = c; each(() => g.stroke(p)); };
    g.save(); g.lineCap = g.lineJoin = 'round';
    line(dry, 5, sand); g.setLineDash([3, 6]); line(dry, 1.6, BED); g.setLineDash([]);
    line(lakes, tile * 1.7, sand); for (const [w, p] of wet) line(p, w + 5, sand);
    line(lakes, tile * 1.35, WATER); for (const [w, p] of [...wet, ...mouths]) line(p, w, WATER);
    line(deep, tile * 1.35, DEEP);
    // De perto vê-se a corrente.
    if (now !== null && zoom > 1.3) { g.setLineDash([5, 17]); g.lineDashOffset = -now / 45; g.globalAlpha = 0.55 * Math.min(1, (zoom - 1.3) * 2); for (const [w, p] of wet) line(p, w / 6, '#fffdf5'); }
    g.restore();
  }
}
