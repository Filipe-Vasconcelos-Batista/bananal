import { G } from './engine/genome.ts';
import { KIT } from './engine/attacks.ts';
import { personName } from './engine/names.ts';
import type { Creature, World } from './engine/world.ts';

interface Rec { id: number; parent: number; name: string; species: string; gen: number; born: number; died: number | null; look: number[]; /** olhos de noite, pescoço, mergulho, garras e patas, só nas ilhas em que os há */ more?: number[] }
export interface Relative { id: number; name: string; species: string; gen: number; born: number; died: number | null; look: { size: number; diet: number; aqua: number; hue: number; pattern: number; wings?: number; shell?: number; teeth?: number; kit?: number[]; night?: number; neck?: number; dive?: number; dig?: number; legs?: number } }
/** Até onde se recorda para trás. Sem limite, a árvore crescia uma geração de cada vez para sempre. */
const DEPTH = 40;

/** Registo civil: observa o mundo por fora, sem o alterar, e só recorda quem tem descendência viva. */
export class Pedigree {
  private recs = new Map<number, Rec>();
  private next = 0;
  constructor(world: World, saved: Rec[] = []) {
    for (const r of saved) if (r.id < world.nextId) this.recs.set(r.id, r);
    for (const c of world.creatures) if (!this.recs.has(c.id)) this.add(world, c);
    this.next = world.nextId;
  }
  private add(w: World, c: Creature): void {
    const g = c.genome, r = (v: number) => Math.round(v * 100) / 100;
    this.recs.set(c.id, { id: c.id, parent: c.parent, name: c.name ?? personName(c.id), species: w.species.get(c.species)!.name, gen: c.gen, born: c.born, died: null, look: [G.size, G.diet, G.aqua, G.hue, G.pattern, ...(w.wings || w.armour || w.attacks ? [G.wings] : []), ...(w.armour || w.attacks ? [G.shell, G.teeth] : []), ...(w.attacks ? KIT : [])].map((i) => r(g[i]!)), ...((w.nights || w.leaves || w.depths || w.burrows || w.brine) && { more: [G.night, G.neck, G.dive, G.dig, ...(w.brine ? [G.legs] : [])].map((i) => r(g[i]!)) }) });
  }
  /** Chamar depois de cada instante. Os recém-nascidos estão sempre no fim da lista. */
  watch(w: World): void {
    if (w.nextId === this.next) return;
    for (let i = w.creatures.length - 1; i >= 0 && w.creatures[i]!.id >= this.next; i--) this.add(w, w.creatures[i]!);
    this.next = w.nextId;
  }
  /** Esquece as linhas que acabaram. */
  prune(w: World): void {
    const keep = new Set<number>();
    for (const c of w.creatures) {
      const own = this.recs.get(c.id); if (own && c.name) own.name = c.name;
      let id = c.id;
      for (let d = 0; id && d <= DEPTH; d++) { keep.add(id); id = this.recs.get(id)?.parent ?? 0; }
    }
    for (const [id, r] of this.recs) if (!keep.has(id)) this.recs.delete(id); else if (r.died === null && !w.byId.has(id)) r.died = w.tick;
  }
  get size(): number { return this.recs.size; }
  save(): Rec[] { return [...this.recs.values()]; }
  family(w: World, id: number): { ancestors: Relative[]; siblings: Relative[]; children: Relative[]; descendants: number } | null {
    const me = this.recs.get(id); if (!me) return null;
    const show = (r: Rec): Relative => { const [night, neck, dive, dig, legs] = r.more ?? [], [size, diet, aqua, hue, pattern, wings, shell, teeth, ...kit] = r.look as [number, number, number, number, number, number?, number?, number?, ...number[]]; return { id: r.id, name: w.byId.get(r.id)?.name ?? r.name, species: r.species, gen: r.gen, born: r.born, died: w.byId.has(r.id) ? null : r.died ?? w.tick, look: { size, diet, aqua, hue, pattern, ...(wings && { wings }), ...(shell && { shell }), ...(teeth && { teeth }), ...(kit.length && { kit }), ...(night && { night }), ...(neck && { neck }), ...(dive && { dive }), ...(dig && { dig }), ...(legs !== undefined && { legs }) } }; };
    const ancestors: Relative[] = [], siblings: Relative[] = [], children: Relative[] = [];
    for (let p = this.recs.get(me.parent); p && ancestors.length < 12; p = this.recs.get(p.parent)) ancestors.push(show(p));
    let descendants = 0;
    for (const c of w.creatures) {
      if (c.id !== id && c.parent === id) children.push(show(this.recs.get(c.id)!));
      else if (c.id !== id && me.parent && c.parent === me.parent) siblings.push(show(this.recs.get(c.id)!));
      let p = c.parent; for (let d = 0; p && d <= DEPTH; d++) { if (p === id) { descendants++; break; } p = this.recs.get(p)?.parent ?? 0; }
    }
    return { ancestors, siblings, children, descendants };
  }
}
