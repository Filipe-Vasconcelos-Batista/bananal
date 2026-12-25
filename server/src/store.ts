import { DatabaseSync } from 'node:sqlite';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { Entry } from './chronicle.ts';
import type { Snapshot, WorldEvent } from './engine/world.ts';

export interface SpeciesRow { id: number; parent: number; name: string; born: number; recognised: number; died: number | null; peak: number; genome: string }
export interface StatRow { tick: number; pop: number; species: number; carn: number; swim: number; food: number; trees: number; gen: number }

/** Um ficheiro SQLite por ilha. Tudo o que é histórico vive aqui; o motor só conhece o presente. */
export class Store {
  private db: DatabaseSync;
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;
      CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY, tick INTEGER, type TEXT, title TEXT, text TEXT, weight INTEGER, ref INTEGER);
      CREATE INDEX IF NOT EXISTS entries_tick ON entries(tick);
      CREATE TABLE IF NOT EXISTS species(id INTEGER PRIMARY KEY, parent INTEGER, name TEXT, born INTEGER, recognised INTEGER, died INTEGER, peak INTEGER, genome TEXT);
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
    return row ? JSON.parse(gunzipSync(row.body).toString()) as Snapshot : null;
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
  stat(s: StatRow): void {
    this.db.prepare('INSERT OR REPLACE INTO stats VALUES(?,?,?,?,?,?,?,?)').run(s.tick, s.pop, s.species, s.carn, s.swim, s.food, s.trees, s.gen);
  }
  entries(before: number, limit: number, minWeight: number): (Entry & { id: number })[] {
    return this.db.prepare('SELECT * FROM entries WHERE id < ? AND weight >= ? ORDER BY id DESC LIMIT ?').all(before, minWeight, limit) as never;
  }
  species(): SpeciesRow[] { return this.db.prepare('SELECT * FROM species ORDER BY id').all() as never; }
  speciesById(id: number): SpeciesRow | undefined { return this.db.prepare('SELECT * FROM species WHERE id = ?').get(id) as never; }
  /** Histórico reduzido a, no máximo, ~`points` amostras. */
  stats(points = 400): StatRow[] {
    const { n } = this.db.prepare('SELECT COUNT(*) n FROM stats').get() as { n: number };
    const every = Math.max(1, Math.ceil(n / points));
    return this.db.prepare('SELECT * FROM (SELECT *, ROW_NUMBER() OVER (ORDER BY tick) rn FROM stats) WHERE rn % ? = 0 ORDER BY tick').all(every) as never;
  }
  close(): void { this.db.close(); }
}
