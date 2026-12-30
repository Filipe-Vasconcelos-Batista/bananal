import { DatabaseSync } from 'node:sqlite';
import { gunzipSync, gzipSync } from 'node:zlib';
import { lived, type Census } from './census.ts';
import type { Reading } from './instincts.ts';
import { spanOf, type Span, type Toll } from './lifespan.ts';
import type { Entry } from './chronicle.ts';
import { DAY, YEAR } from './engine/config.ts';
import type { Snapshot, WorldEvent } from './engine/world.ts';
import { strideOf as stretchOf, type Range } from './ranges.ts';
import { strideOf, type Flow } from './river.ts';
import type { Sides } from './sides.ts';

export interface SpeciesRow { id: number; parent: number; name: string; born: number; recognised: number; died: number | null; peak: number; genome: string }
export interface StatRow extends Sides { tick: number; pop: number; species: number; carn: number; swim: number; food: number; trees: number; gen: number; skill: number | null; /** gene da mutação, em média, em centésimos */ muta: number | null; /** médias dos genes das bananeiras, em centésimos; vazias sem flora */ polpa: number | null; casca: number | null; raiz: number | null; /** neurónios de cada bicho, em média, com uma casa decimal; vazio onde o cérebro não cresce */ neuronios: number | null;
  /** Enxames que vivem das flores e dos restos, e o ferrão e o mel médios, em centésimos; vazios sem insetos. */ flores?: number | null; restos?: number | null; ferrao?: number | null; mel?: number | null; /** o jeito para o estrume e para fiar, em média; vazios onde não os há */ estrume?: number | null; teias?: number | null;
  /** quanto se viveu no último ano completo (ver lifespan.ts) */ vida?: number | null; estacao?: number | null; fome?: number | null;
  /** Percentagem das mortes por dentada que coube a cada ataque no último ano completo; vazias onde só há um. */ agarrar?: number | null; apertar?: number | null; veneno?: number | null;
  /** Percentagem das mortes por dentada do último ano completo em que morderam pelo menos dois; vazia onde não se caça em companhia. */ juntos?: number | null;
  /** Percentagem da energia do último ano completo que veio do mar fundo; vazia onde lá não há nada. */ fundo?: number | null;
  /** Em cada cem bichos, os que num dia do último ano completo dormiram numa toca, em média; vazia onde não as há. */ tocas?: number | null;
  /** Percentagem da terra que cheira sobretudo a uma só cor; vazia onde não se cheira nada. */ territorios?: number | null;
  /** Quantos vivem na ilha que o vulcão fez, e quantos deles lá nasceram; vazias onde não há vulcão. */ novos?: number | null; nativos?: number | null;
  /** Em cada cem partes do que se limpou no último ano completo, as que foram entre cores diferentes, e em cada cem do que se comeu, as que vieram das carraças; vazias onde não as há. */ entreCores?: number | null; limpeza?: number | null;
  /** Frutos enterrados no último ano completo, e em cada cem dos desenterrados os que o foram por quem não os enterrou; vazios onde não se guarda comida. */ guardados?: number | null; roubados?: number | null;
  /** Modos de vida com gente que chegue (ver ways.ts). */ modos?: number | null;
  /** Lugares do mapa das vidas com gente que chegue, no princípio do ano; vazia até ao primeiro ano que se contou. */ lugares?: number | null;
  /** Percentagem da energia do último ano completo que veio da erva, e do prado que está de pé; vazias onde não a há. */ pasto?: number | null; erva?: number | null;
  /** Percentagem do que se comeu no último ano completo que foi comido de noite, e média do gene dos olhos de noite; vazias onde não os há. */ noite?: number | null; olhos?: number | null;
  /** Em cada cem bichos, os que descendem de cada fonte, e em cada cem casas as do mar baixo com algas e as de terra com verde; vazias onde não há fontes ou a terra não começou nua. */ linha1?: number | null; linha2?: number | null; linha3?: number | null; linha4?: number | null; linha5?: number | null; linha6?: number | null; linha7?: number | null; linha8?: number | null; linha9?: number | null; algas?: number | null; verde?: number | null;
  /** Perfume médio das bananeiras, em centésimos; vazio onde não o têm. */ perfume?: number | null;
  /** Altura média das árvores e pescoço médio dos bichos, em centésimos; vazios onde não se comem as folhas. */ altura?: number | null; pescoco?: number | null;
  /** Altura e densidade da copa médias das árvores, em centésimos, e percentagem da luz que apanham que acaba em fruta; vazias onde não a disputam. */ tronco?: number | null; densa?: number | null; emFruta?: number | null }

export const STAT_EVERY = DAY / 2;
const DECADE = 10 * YEAR;
/** Quanto tempo uma espécie tem de aguentar, desde que recebe nome, para se dizer que durou. */
const LASTING = 5 * YEAR;
/** `de` é a idade do mundo, em anos, quando a década começa. `cedo` são as que têm nome há menos de cinco anos, e ainda não se sabe se duram; estão também em `nomes`. */
export interface Decade { de: number; nomes: number; duraram: number; cedo: number; bichos: number | null; especies: number | null }
export interface Decades { agora: number; decadas: Decade[] }
/** As medidas que vieram depois das primeiras. Uma base mais antiga ganha as colunas ao abrir, vazias no passado. */
const LATER = ['skill', 'polpa', 'casca', 'raiz', 'lados', 'pedacos', 'tamOeste', 'tamLeste', 'climaOeste', 'climaLeste', 'muta', 'neuronios', 'flores', 'restos', 'ferrao', 'mel', 'agarrar', 'apertar', 'veneno', 'modos', 'lugares', 'pasto', 'erva', 'juntos', 'noite', 'olhos', 'fundo', 'altura', 'pescoco', 'tocas', 'territorios', 'novos', 'nativos', 'entreCores', 'limpeza', 'guardados', 'roubados', 'tronco', 'densa', 'emFruta', 'perfume', 'linha1', 'linha2', 'linha3', 'linha4', 'linha5', 'linha6', 'linha7', 'linha8', 'linha9', 'algas', 'verde', 'estrume', 'teias', 'vida', 'estacao', 'fome'] as const;
const COLUMNS = ['tick', 'pop', 'species', 'carn', 'swim', 'food', 'trees', 'gen', ...LATER] as const satisfies (keyof StatRow)[];

/** De quanto em quanto tempo se guarda uma cópia inteira do mundo, e quantas se guardam ao todo. Cada uma ocupa entre 1 e 2 MB. */
export const ALBUM_EVERY = 10 * YEAR, ALBUM = 40;
/** A cópia que faz menos falta quando já são de mais: a que tem as vizinhas mais juntas, e das iguais a mais antiga. A primeira e a última ficam sempre. */
export function spare(ticks: number[]): number | null {
  if (ticks.length <= ALBUM) return null; let at = 1;
  for (let i = 2; i < ticks.length - 1; i++) if (ticks[i + 1]! - ticks[i - 1]! < ticks[at + 1]! - ticks[at - 1]!) at = i;
  return ticks[at]!;
}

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
      CREATE TABLE IF NOT EXISTS film(tick INTEGER PRIMARY KEY, body BLOB);
      CREATE TABLE IF NOT EXISTS atlas(tick INTEGER PRIMARY KEY, body BLOB);
      CREATE TABLE IF NOT EXISTS river(tick INTEGER PRIMARY KEY, body TEXT);
      CREATE TABLE IF NOT EXISTS ranges(tick INTEGER PRIMARY KEY, body TEXT);
      CREATE TABLE IF NOT EXISTS census(tick INTEGER PRIMARY KEY, body TEXT);
      CREATE TABLE IF NOT EXISTS pedigree(id INTEGER PRIMARY KEY, body BLOB);
      CREATE TABLE IF NOT EXISTS album(tick INTEGER PRIMARY KEY, body BLOB);
      CREATE TABLE IF NOT EXISTS snapshots(tick INTEGER PRIMARY KEY, body BLOB);
      CREATE TABLE IF NOT EXISTS ages(since INTEGER PRIMARY KEY, body TEXT);
      CREATE TABLE IF NOT EXISTS tolls(tick INTEGER PRIMARY KEY, body TEXT);
      CREATE TABLE IF NOT EXISTS genes(tick INTEGER PRIMARY KEY, body TEXT);
      CREATE TABLE IF NOT EXISTS instincts(tick INTEGER PRIMARY KEY, body TEXT);`);
    const columns = new Set((this.db.prepare('PRAGMA table_info(stats)').all() as { name: string }[]).map((c) => c.name));
    for (const c of LATER) if (!columns.has(c)) this.db.exec(`ALTER TABLE stats ADD COLUMN ${c} INTEGER`);
    // O Natal vem todos os anos e chegou a encher um terço das notícias importantes: passou a notícia pequena.
    this.db.exec("UPDATE entries SET weight = 1 WHERE type = 'natal' AND weight > 1");
  }
  /** Carrega o último instante guardado e apaga o que foi escrito depois dele. */
  restore(): Snapshot | null {
    const row = this.db.prepare('SELECT tick, body FROM snapshots ORDER BY tick DESC LIMIT 1').get() as { tick: number; body: Uint8Array } | undefined;
    const tick = row?.tick ?? -1;
    this.db.prepare('DELETE FROM entries WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM stats WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM film WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM river WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM atlas WHERE tick > ?').run(tick); this.mapped = this.charted().length > 0;
    this.db.prepare('DELETE FROM census WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM instincts WHERE tick > ?').run(tick); this.db.prepare('DELETE FROM tolls WHERE tick > ?').run(tick); this.db.prepare('DELETE FROM genes WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM album WHERE tick > ?').run(tick);
    this.db.prepare('DELETE FROM ranges WHERE tick > ?').run(tick);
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
    const body = gzipSync(JSON.stringify(s), { level: 4 });
    this.db.prepare('INSERT OR REPLACE INTO snapshots VALUES(?, ?)').run(s.tick, body);
    const kept = this.album(); if (!kept.length || s.tick - kept.at(-1)! >= ALBUM_EVERY) { this.db.prepare('INSERT INTO album VALUES(?, ?)').run(s.tick, body); const old = spare([...kept, s.tick]); if (old !== null) this.db.prepare('DELETE FROM album WHERE tick = ?').run(old); }
    this.db.exec('DELETE FROM snapshots WHERE tick NOT IN (SELECT tick FROM snapshots ORDER BY tick DESC LIMIT 3)');
  }
  /** Os instantes de que há uma cópia inteira do mundo, para se poder voltar atrás e perguntar «e se?». Ver album.ts. */
  album(): number[] { return (this.db.prepare('SELECT tick FROM album ORDER BY tick').all() as { tick: number }[]).map((r) => r.tick); }
  savePedigree(v: unknown): void { this.db.prepare('INSERT OR REPLACE INTO pedigree VALUES(1, ?)').run(gzipSync(JSON.stringify(v), { level: 4 })); }
  pedigree<T>(): T[] {
    const r = this.db.prepare('SELECT body FROM pedigree WHERE id = 1').get() as { body: Uint8Array } | undefined;
    return r ? JSON.parse(gunzipSync(r.body).toString()) as T[] : [];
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
    this.db.prepare(`INSERT OR REPLACE INTO stats(${COLUMNS.join()}) VALUES(${COLUMNS.map(() => '?').join()})`).run(...COLUMNS.map((c) => s[c] ?? null));
    // O passado distante fica com menos pormenor, para o histórico não crescer sem fim.
    if (++this.statCount % 500 === 0) for (const [age, keep] of [[2000, 8], [40000, 64]] as const) {
      this.db.prepare('DELETE FROM stats WHERE tick < ? AND CAST(tick / ? AS INTEGER) % ? != 0').run(s.tick - age * STAT_EVERY, STAT_EVERY, keep);
    }
  }
  entries(before: number, limit: number, minWeight: number): (Entry & { id: number })[] {
    return this.db.prepare('SELECT * FROM entries WHERE id < ? AND weight >= ? ORDER BY id DESC LIMIT ?').all(before, minWeight, limit) as never;
  }
  /** A primeira notícia deste género, se já houve alguma. */
  first(type: string): (Entry & { id: number }) | undefined { return this.db.prepare('SELECT * FROM entries WHERE type = ? ORDER BY id LIMIT 1').get(type) as never; }
  /** Procura no título e no texto; % e _ são letras como as outras. */
  search(text: string, limit = 100): (Entry & { id: number })[] {
    const like = `%${text.replace(/[\\%_]/g, '\\$&')}%`;
    return this.db.prepare("SELECT * FROM entries WHERE title LIKE ? ESCAPE '\\' OR text LIKE ? ESCAPE '\\' ORDER BY id DESC LIMIT ?").all(like, like, limit) as never;
  }
  /** As espécies que interessa desenhar: vivas, as extintas mais numerosas, a escolhida, e os antepassados de todas. */
  species(living: number[], selected: number, top = 40): SpeciesRow[] {
    const found = new Map<number, SpeciesRow>(), best = this.db.prepare('SELECT id FROM species ORDER BY peak DESC LIMIT ?').all(top) as { id: number }[];
    for (let id of [...living, selected, ...best.map((b) => b.id)]) {
      while (id && !found.has(id)) { const r = this.speciesById(id); if (!r) break; found.set(id, r); id = r.parent; }
    }
    return [...found.values()].sort((a, b) => a.id - b.id);
  }
  /** Quando se extinguiu a última espécie que teve este nome. Os nomes de espécies extintas podem voltar a ser dados. */
  lastNamed(name: string, except: number): number | null {
    return (this.db.prepare('SELECT died FROM species WHERE name = ? AND id != ? AND died IS NOT NULL ORDER BY died DESC LIMIT 1').get(name, except) as { died: number } | undefined)?.died ?? null;
  }
  /** O que ficou de um período: a espécie com nome que durou mais e a que chegou a ser mais numerosa, entre as que acabaram. */
  legends(from: number, to: number): { longest: SpeciesRow | undefined; largest: SpeciesRow | undefined; ended: number } {
    const best = (order: string) => this.db.prepare(`SELECT * FROM species WHERE died > ? AND died <= ? ORDER BY ${order} DESC, id LIMIT 1`).get(from, to) as SpeciesRow | undefined;
    return { longest: best('died - born'), largest: best('peak'), ended: (this.db.prepare('SELECT COUNT(*) n FROM species WHERE died > ? AND died <= ?').get(from, to) as { n: number }).n };
  }
  /** Quantas entradas deste tipo falam disto desde então. */
  told(type: string, word: string, since: number): number { return (this.db.prepare('SELECT COUNT(*) n FROM entries WHERE type = ? AND tick > ? AND instr(text, ?) > 0').get(type, since, word) as { n: number }).n; }
  lastOf(type: string): number | null { return (this.db.prepare('SELECT MAX(tick) t FROM entries WHERE type = ?').get(type) as { t: number | null }).t; }
  /** De que espécies do princípio descendem estas, pela linha das mães, e quantas vêm de cada uma. Uma espécie sem antepassados foi fundada por um só bicho. */
  roots(living: number[]): { name: string; born: number; n: number }[] {
    return this.db.prepare(`WITH RECURSIVE up(id, parent) AS (SELECT id, parent FROM species WHERE id IN (SELECT value FROM json_each(?)) UNION ALL SELECT s.id, s.parent FROM up JOIN species s ON s.id = up.parent)
      SELECT s.name, s.born, COUNT(*) n FROM up JOIN species s ON s.id = up.id WHERE NOT EXISTS (SELECT 1 FROM species p WHERE p.id = up.parent) GROUP BY up.id ORDER BY n DESC, up.id`).all(JSON.stringify(living)) as never;
  }
  speciesTotal(): number { return (this.db.prepare('SELECT COUNT(*) n FROM species').get() as { n: number }).n; }
  /** Uma folha do atlas. Fica uma por ano; passados 300 anos, uma de cinco em cinco. A primeira nunca se apaga. */
  chart(tick: number, body: Buffer): void {
    this.db.prepare('INSERT OR REPLACE INTO atlas VALUES(?, ?)').run(tick, body);
    this.db.prepare('DELETE FROM atlas WHERE tick < ? AND CAST(tick / ? AS INTEGER) % 5 != 0 AND tick > (SELECT MIN(tick) FROM atlas)').run(tick - 300 * YEAR, YEAR);
  }
  /** Se já há alguma folha: a primeira faz-se logo, sem esperar pelo fim do ano. */ mapped = false;
  charted(): number[] { return (this.db.prepare('SELECT tick FROM atlas ORDER BY tick').all() as { tick: number }[]).map((r) => r.tick); }
  sheet(tick: number): Uint8Array | null { return (this.db.prepare('SELECT body FROM atlas WHERE tick <= ? ORDER BY tick DESC LIMIT 1').get(tick) as { body: Uint8Array } | undefined)?.body ?? null; }
  *sheets(): Iterable<Uint8Array> { for (const t of this.charted()) yield this.sheet(t)!; }
  namesOf(ids: number[]): Map<number, string> { return new Map((this.db.prepare('SELECT id, name FROM species WHERE id IN (SELECT value FROM json_each(?))').all(JSON.stringify(ids)) as { id: number; name: string }[]).map((r) => [r.id, r.name])); }
  /** O mais importante que se escreveu entre dois instantes. */
  headlines(a: number, b: number, n: number): { tick: number; title: string }[] { return this.db.prepare('SELECT tick, title FROM (SELECT id, tick, title, weight FROM entries WHERE tick > ? AND tick <= ? AND weight >= 2 ORDER BY weight DESC, id DESC LIMIT ?) ORDER BY id').all(a, b, n) as never; }
  private filmCount = 0;
  film(tick: number, body: Buffer): void {
    this.db.prepare('INSERT OR REPLACE INTO film VALUES(?, ?)').run(tick, body);
    if (++this.filmCount % 200 === 0) for (const [age, keep] of [[1200, 4], [12000, 32]] as const) {
      this.db.prepare('DELETE FROM film WHERE tick < ? AND CAST(tick / ? AS INTEGER) % ? != 0').run(tick - age * DAY, DAY, keep);
    }
  }
  /** A história toda em, no máximo, cerca de 600 imagens. */
  reel(points = 600): Buffer {
    const { a, b } = this.db.prepare('SELECT MIN(tick) a, MAX(tick) b FROM film').get() as { a: number | null; b: number };
    if (a === null) return Buffer.alloc(0);
    const step = Math.max(DAY, Math.ceil((b - a) / points));
    const rows = this.db.prepare('SELECT MAX(tick) tick, body FROM film GROUP BY CAST((? - tick) / ? AS INTEGER) ORDER BY tick').all(b, step) as { body: Uint8Array }[];
    return Buffer.concat(rows.map((r) => r.body));
  }
  /** Os anos de que só há os pontos do filme, por ainda não haver atlas: a primeira imagem de cada ano, sem a terra. */
  early(): Buffer {
    const first = this.charted()[0]; if (first === undefined) return Buffer.alloc(0);
    return Buffer.concat((this.db.prepare('SELECT body FROM film WHERE tick IN (SELECT MIN(tick) FROM film WHERE tick < ? GROUP BY CAST(tick / ? AS INTEGER)) ORDER BY tick').all(first, YEAR) as { body: Uint8Array }[]).map((r) => r.body));
  }
  private riverCount = 0;
  flow(tick: number, flows: Flow[]): void {
    this.db.prepare('INSERT OR REPLACE INTO river VALUES(?, ?)').run(tick, JSON.stringify(flows));
    // Ao fim de 100 anos fica uma medida por ano, ao fim de 1000 uma de três em três: sempre no mesmo dia do ano, para as estações não enganarem. A primeira nunca se apaga: diz desde quando se conta.
    if (++this.riverCount % 200 === 0) for (const [age, keep] of [[1200, 12], [12000, 36]] as const) {
      this.db.prepare('DELETE FROM river WHERE tick < ? AND CAST(tick / ? AS INTEGER) % ? != 0 AND tick > (SELECT MIN(tick) FROM river)').run(tick - age * DAY, DAY, keep);
    }
  }
  /** As medidas desde `from`, em cerca de `points` no máximo: todos os dias, ou só primeiros dias de ano, com o mais recente incluído. */
  river(from: number, points: number): { since: number | null; rows: { tick: number; flows: Flow[] }[] } {
    const { a, b } = this.db.prepare('SELECT MIN(tick) a, MAX(tick) b FROM river').get() as { a: number | null; b: number };
    if (a === null) return { since: null, rows: [] };
    const start = Math.max(a, from), stride = strideOf(b - start, points), phase = stride > DAY ? YEAR : DAY;
    const rows = this.db.prepare('SELECT MIN(tick) tick, body FROM river WHERE tick >= ? AND tick % ? = 0 GROUP BY CAST(tick / ? AS INTEGER) UNION SELECT tick, body FROM river WHERE tick = (SELECT MAX(tick) FROM river WHERE tick % ? = 0) ORDER BY tick').all(start, phase, stride, phase) as { tick: number; body: string }[];
    return { since: a, rows: rows.map((r) => ({ tick: r.tick, flows: JSON.parse(r.body) as Flow[] })) };
  }
  /** Por onde anda cada espécie, uma vez por estação. Ao fim de 200 anos fica uma medida por ano, ao fim de 2000 uma de quatro em quatro. A primeira nunca se apaga. */
  roam(tick: number, ranges: Range[]): void {
    this.db.prepare('INSERT OR REPLACE INTO ranges VALUES(?, ?)').run(tick, JSON.stringify(ranges));
    if (tick / YEAR % 20 === 0) for (const [age, keep] of [[200, 1], [2000, 4]] as const) {
      this.db.prepare('DELETE FROM ranges WHERE tick < ? AND tick % ? != 0 AND tick > (SELECT MIN(tick) FROM ranges)').run(tick - age * YEAR, keep * YEAR);
    }
  }
  /** As medidas desde `from`, em cerca de `points` no máximo, com a mais recente incluída. */
  ranges(from: number, points: number): { since: number | null; rows: { tick: number; ranges: Range[] }[] } {
    const { a, b } = this.db.prepare('SELECT MIN(tick) a, MAX(tick) b FROM ranges').get() as { a: number | null; b: number };
    if (a === null) return { since: null, rows: [] };
    const start = Math.max(a, from), stride = stretchOf(b - start, points);
    const rows = this.db.prepare('SELECT tick, body FROM ranges WHERE tick >= ? AND (tick % ? = 0 OR tick = ? OR tick = ?) ORDER BY tick').all(start, stride, a, b) as { tick: number; body: string }[];
    return { since: a, rows: rows.map((r) => ({ tick: r.tick, ranges: JSON.parse(r.body) as Range[] })) };
  }
  /** Guarda quem morreu na estação que acaba neste instante. */
  /** A média de cada gene do corpo, uma vez por estação, para um dia se poder contar como lá chegaram. */
  gauge(tick: number, means: Record<string, number>): void { this.db.prepare('INSERT OR REPLACE INTO genes VALUES(?, ?)').run(tick, JSON.stringify(means)); }
  bury(tick: number, t: Toll): void { this.db.prepare('INSERT OR REPLACE INTO tolls VALUES(?, ?)').run(tick, JSON.stringify(t)); }
  /** Quanto se viveu nas quatro estações que acabaram até este instante. */
  span(tick: number): Span { return spanOf((this.db.prepare('SELECT body FROM tolls WHERE tick <= ? ORDER BY tick DESC LIMIT 4').all(tick) as { body: string }[]).map((r) => JSON.parse(r.body) as Toll)); }
  /** Guarda a prova dos instintos deste ano (ver instincts.ts) e devolve todas, da mais antiga à mais nova. */
  asked(tick: number, r: Reading): { tick: number; read: Reading }[] {
    this.db.prepare('INSERT OR REPLACE INTO instincts VALUES(?, ?)').run(tick, JSON.stringify(r));
    return (this.db.prepare('SELECT tick, body FROM instincts ORDER BY tick').all() as { tick: number; body: string }[]).map((x) => ({ tick: x.tick, read: JSON.parse(x.body) as Reading }));
  }
  /** Uma vez por ano, sempre no primeiro instante da primavera. Ao fim de 1000 anos fica um em cada três, como no rio, e o primeiro nunca se apaga. */
  remember(tick: number, c: Census): void {
    this.db.prepare('INSERT OR REPLACE INTO census VALUES(?, ?)').run(tick, JSON.stringify([c.places, c.kin]));
    if (tick / YEAR % 50 === 0) this.db.prepare('DELETE FROM census WHERE tick < ? AND CAST(tick / ? AS INTEGER) % 3 != 0 AND tick > (SELECT MIN(tick) FROM census)').run(tick - 1000 * YEAR, YEAR);
  }
  /** Os anos de que há memória, cerca de `points` no máximo, com o mais recente incluído. */
  memories(points: number): { tick: number; census: Census }[] {
    const { a, b } = this.db.prepare('SELECT MIN(tick) a, MAX(tick) b FROM census').get() as { a: number | null; b: number };
    if (a === null) return [];
    const rows = this.db.prepare('SELECT MAX(tick) tick, body FROM census GROUP BY CAST((? - tick) / ? AS INTEGER) ORDER BY tick').all(b, Math.max(1, Math.ceil((b - a) / YEAR / points)) * YEAR) as { tick: number; body: string }[];
    return rows.map((r) => { const [places, kin] = JSON.parse(r.body) as [Census['places'], Census['kin']]; return { tick: r.tick, census: { places, kin } }; });
  }
  /** Os últimos censos, do mais velho ao mais novo. */
  censuses(last: number): { tick: number; census: Census }[] {
    return (this.db.prepare('SELECT tick, body FROM census ORDER BY tick DESC LIMIT ?').all(last) as { tick: number; body: string }[]).reverse().map((r) => { const [places, kin] = JSON.parse(r.body) as [Census['places'], Census['kin']]; return { tick: r.tick, census: { places, kin } }; });
  }
  /** Quantos lugares tinham gente que chegasse da última vez que se contou. */
  livedLast(): number | null {
    const r = this.db.prepare('SELECT body FROM census ORDER BY tick DESC LIMIT 1').get() as { body: string } | undefined;
    return r ? lived((JSON.parse(r.body) as [number[]])[0]) : null;
  }
  between(from: number, to: number): (Entry & { id: number })[] {
    return this.db.prepare('SELECT * FROM entries WHERE tick >= ? AND tick < ? ORDER BY id LIMIT 5000').all(from, to) as never;
  }
  /** As eras que já acabaram e têm nome (ver ages.ts), da mais antiga para a mais nova. Depois de escritas não mudam. */
  ages<T>(): T[] { return (this.db.prepare('SELECT body FROM ages ORDER BY since').all() as { body: string }[]).map((r) => JSON.parse(r.body) as T); }
  addAge(since: number, a: unknown): void { this.db.prepare('INSERT OR IGNORE INTO ages VALUES(?, ?)').run(since, JSON.stringify(a)); }
  allStats(): StatRow[] { return this.db.prepare('SELECT * FROM stats ORDER BY tick').all() as never; }
  typed(type: string): { tick: number; title: string }[] { return this.db.prepare('SELECT tick, title FROM entries WHERE type = ? ORDER BY tick').all(type) as never; }
  /** As medidas de um período, com o último instante incluído: a que se tira à meia-noite do último dia ainda é desse período. */
  statsIn(from: number, to: number): StatRow[] { return this.db.prepare('SELECT * FROM stats WHERE tick > ? AND tick <= ? ORDER BY tick').all(from, to) as never; }
  /** Os balanços de cada ano e, onde já se media o rio, quantos eram de cada espécie nesse mesmo instante. */
  yearEnds(to: number): { tick: number; text: string | null; flows: Flow[] | null }[] {
    const ends = new Map<number, { tick: number; text: string | null; flows: Flow[] | null }>();
    for (const e of this.db.prepare("SELECT tick, text FROM entries WHERE type = 'ano' AND tick <= ?").all(to) as { tick: number; text: string }[]) ends.set(e.tick, { ...e, flows: null });
    for (const r of this.db.prepare('SELECT tick, body FROM river WHERE tick % ? = 0 AND tick <= ?').all(YEAR, to) as { tick: number; body: string }[]) ends.set(r.tick, { tick: r.tick, text: ends.get(r.tick)?.text ?? null, flows: JSON.parse(r.body) as Flow[] });
    return [...ends.values()].sort((a, b) => a.tick - b.tick);
  }
  /** Todas as espécies com nome, sem os genomas, que são quase todo o peso da tabela. */
  lineages(): Omit<SpeciesRow, 'genome'>[] { return this.db.prepare('SELECT id, parent, name, born, recognised, died, peak FROM species ORDER BY id').all() as never; }
  /**
   * O mundo década a década: quantas espécies receberam nome, quantas dessas duraram, e quantos bichos e espécies havia em média.
   * As que têm nome há menos de `LASTING` contam à parte: ainda não tiveram tempo de durar. As contas fazem-se todas na base, que assim não lê os genomas.
   */
  decades(): Decades | null {
    const now = (this.db.prepare('SELECT MAX(tick) t FROM stats').get() as { t: number | null }).t; if (now === null) return null;
    const list: Decade[] = Array.from({ length: Math.ceil(now / DECADE) }, (_, i) => ({ de: i * 10, nomes: 0, duraram: 0, cedo: 0, bichos: null, especies: null }));
    for (const r of this.db.prepare('SELECT CAST(recognised / ? AS INTEGER) d, COUNT(*) n, SUM(COALESCE(died, ?) - recognised >= ?) k, SUM(recognised > ?) c FROM species GROUP BY 1').all(DECADE, now, LASTING, now - LASTING) as { d: number; n: number; k: number; c: number }[]) if (list[r.d]) Object.assign(list[r.d]!, { nomes: r.n, duraram: r.k, cedo: r.c });
    for (const r of this.db.prepare('SELECT CAST(tick / ? AS INTEGER) d, AVG(pop) p, AVG(species) e FROM stats WHERE tick < ? GROUP BY 1').all(DECADE, now) as { d: number; p: number; e: number }[]) if (list[r.d]) Object.assign(list[r.d]!, { bichos: Math.round(r.p), especies: Number(r.e.toFixed(1)) });
    return { agora: now, decadas: list };
  }
  /** Os genomas das que receberam nome a partir deste instante, com ele incluído. */
  founders(since: number): { id: number; recognised: number; genome: string }[] { return this.db.prepare('SELECT id, recognised, genome FROM species WHERE recognised >= ?').all(since) as never; }
  speciesById(id: number): SpeciesRow | undefined { return this.db.prepare('SELECT * FROM species WHERE id = ?').get(id) as never; }
  /** Histórico reduzido a cerca de `points` amostras, espaçadas no tempo, com a mais recente incluída. */
  stats(points = 400): StatRow[] {
    const { a, b } = this.db.prepare('SELECT MIN(tick) a, MAX(tick) b FROM stats').get() as { a: number | null; b: number };
    if (a === null) return [];
    const step = Math.max(STAT_EVERY, Math.ceil((b - a) / points));
    // Com MAX(), o SQLite devolve as outras colunas da mesma linha.
    return this.db.prepare(`SELECT MAX(tick) tick, ${COLUMNS.slice(1).join()} FROM stats GROUP BY CAST((? - tick) / ? AS INTEGER) ORDER BY tick`).all(b, step) as never;
  }
  close(): void { this.db.close(); }
}
