import { DatabaseSync } from 'node:sqlite';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { Entry } from './chronicle.ts';
import { DAY } from './engine/config.ts';
import type { Snapshot, WorldEvent } from './engine/world.ts';

export interface SpeciesRow { id: number; parent: number; name: string; born: number; recognised: number; died: number | null; peak: number; genome: string }
export interface StatRow { tick: number; pop: number; species: number; carn: number; swim: number; food: number; trees: number; gen: number }

export const STAT_EVERY = DAY / 2;

/** Um ficheiro SQLite por ilha. Tudo o que é histórico vive aqui; o motor só conhece o presente. */
export class Store {
  private db: DatabaseSync;
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;
      CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY, tick INTEGER, type TEXT, title TEXT, text TEXT, weight INTEGER, ref INTEGER);
      CREATE INDEX IF NOT EXISTS entries_tick ON entries(tick);
      CREATE TABLE IF NOT EXISTS species(id INTEGER PRIMARY KEY, parent INTEGER, name TEXT, born INTEGER, recognised INTEGER, died INTEGER, peak INTEGER, genome TEXT);
      CREATE INDEX IF NOT EXISTS species_peak ON species(peak);
      CREATE TABLE IF NOT EXISTS stats(tick INTEGER PRIMARY KEY, pop INTEGER, species INTEGER, carn INTEGER, swim INTEGER, food INTEGER, trees INTEGER, gen INTEGER);
      CREATE TABLE IF NOT EXISTS snapshots(tick INTEGER PRIMARY KEY, body BLOB);`);
  }
  /** Carrega o último instante guardado e apaga o que foi escrito depois dele. */
  restore(): Snapshot | null {
    const row = this.db.prepare('SELECT tick, body FROM snapshots ORDER BY tick DESC LIMIT 1').get() as { tick: number; body: Uint8Array } | undefined;
    const tick = row?.tick ?? -1;
    this.db.prepare('DELETE FROM entries WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM stats WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM species WHERE recognised > ?').run(tick);
    this.db.prepare('UPDATE species SET died = NULL WHERE died > ?').run(tick);
    if (!row) return null;
    const snap = JSON.parse(gunzipSync(row.body).toString()) as Snapshot, alive = new Set(snap.species.map((s) => s.id));
    // Com a ilha em pausa o tick não anda: uma espécie pode ter ficado escrita sem chegar ao instante guardado.
    for (const s of this.db.prepare('SELECT id FROM species WHERE died IS NULL').all() as { id: number }[]) {
      if (!alive.has(s.id)) this.db.prepare('DELETE FROM species WHERE id = ?').run(s.id);
    }
    return snap;
  }
  save(s: Snapshot): void {
    this.db.prepare('INSERT OR REPLACE INTO snapshots VALUES(?, ?)').run(s.tick, gzipSync(JSON.stringify(s), { level: 4 }));
    this.db.exec('DELETE FROM snapshots WHERE tick NOT IN (SELECT tick FROM snapshots ORDER BY tick DESC LIMIT 3)');
  }
  add(e: Entry): Entry & { id: number } {
    const r = this.db.prepare('INSERT INTO entries(tick,type,title,text,weight,ref) VALUES(?,?,?,?,?,?)').run(e.tick, e.type, e.title, e.text, e.weight, e.ref);
    return { ...e, id: Number(r.lastInsertRowid) };
  }
  track(e: WorldEvent): void {
    const d = e.data;
    if (e.type === 'espécie') this.db.prepare('INSERT OR REPLACE INTO species VALUES(?,?,?,?,?,NULL,?,?)').run(d.id!, d.pai!, d.nome!, d.nasceu!, e.tick, 0, d.genoma!);
    if (e.type === 'extinção') this.db.prepare('UPDATE species SET died=?, peak=? WHERE id=?').run(e.tick, d.pico!, d.id!);
  }
  private statCount = 0;
  stat(s: StatRow): void {
    this.db.prepare('INSERT OR REPLACE INTO stats VALUES(?,?,?,?,?,?,?,?)').run(s.tick, s.pop, s.species, s.carn, s.swim, s.food, s.trees, s.gen);
    // O passado distante fica com menos pormenor, para o histórico não crescer sem fim.
    if (++this.statCount % 500 === 0) for (const [age, keep] of [[2000, 8], [40000, 64]] as const) {
      this.db.prepare('DELETE FROM stats WHERE tick < ? AND CAST(tick / ? AS INTEGER) % ? != 0').run(s.tick - age * STAT_EVERY, STAT_EVERY, keep);
    }
  }
  entries(before: number, limit: number, minWeight: number): (Entry & { id: number })[] {
    return this.db.prepare('SELECT * FROM entries WHERE id < ? AND weight >= ? ORDER BY id DESC LIMIT ?').all(before, minWeight, limit) as never;
  }
  /** As espécies que interessa desenhar: vivas, as extintas mais numerosas, a escolhida, e os antepassados de todas. */
  species(living: number[], selected: number, top = 40): SpeciesRow[] {
    const found = new Map<number, SpeciesRow>(), best = this.db.prepare('SELECT id FROM species ORDER BY peak DESC LIMIT ?').all(top) as { id: number }[];
    for (let id of [...living, selected, ...best.map((b) => b.id)]) {
      while (id && !found.has(id)) { const r = this.speciesById(id); if (!r) break; found.set(id, r); id = r.parent; }
    }
    return [...found.values()].sort((a, b) => a.id - b.id);
  }
  speciesTotal(): number { return (this.db.prepare('SELECT COUNT(*) n FROM species').get() as { n: number }).n; }
  speciesById(id: number): SpeciesRow | undefined { return this.db.prepare('SELECT * FROM species WHERE id = ?').get(id) as never; }
  /** Histórico reduzido a cerca de `points` amostras, espaçadas no tempo, com a mais recente incluída. */
  stats(points = 400): StatRow[] {
    const { a, b } = this.db.prepare('SELECT MIN(tick) a, MAX(tick) b FROM stats').get() as { a: number | null; b: number };
    if (a === null) return [];
    const step = Math.max(STAT_EVERY, Math.ceil((b - a) / points));
    // Com MAX(), o SQLite devolve as outras colunas da mesma linha.
    return this.db.prepare('SELECT MAX(tick) tick, pop, species, carn, swim, food, trees, gen FROM stats GROUP BY CAST((? - tick) / ? AS INTEGER) ORDER BY tick').all(b, step) as never;
  }
  close(): void { this.db.close(); }
}
