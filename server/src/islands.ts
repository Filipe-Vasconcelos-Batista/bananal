import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface IslandInfo { nome: string; quando: string; bichos: number; especies: number; visto: number }
interface Book { /** último valor de ILHA */ pedido: string; atual: string; ilhas: Record<string, IslandInfo> }
export const MAX_ISLANDS = 40;

/** Nome seguro para ficheiro: sem acentos, minúsculas e hífenes. */
export const slug = (name: string): string => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

/** Lembra que ilhas existem e qual está aberta. A variável ILHA só manda quando muda. */
export class Islands {
  private book: Book;
  private path: string;
  constructor(dir: string, asked: string) {
    this.path = join(dir, 'ilhas.json');
    let old: Book | null = null;
    try { if (existsSync(this.path)) old = JSON.parse(readFileSync(this.path, 'utf8')) as Book; } catch { /* ficheiro estragado: recomeça a lista, as ilhas não se perdem */ }
    this.book = { pedido: asked, atual: old && old.pedido === asked ? old.atual : asked, ilhas: old?.ilhas ?? {} };
  }
  get current(): string { return this.book.atual; }
  list(): IslandInfo[] { return Object.values(this.book.ilhas).sort((a, b) => b.visto - a.visto); }
  canOpen(name: string): boolean { return !!name && (name in this.book.ilhas || Object.keys(this.book.ilhas).length < MAX_ISLANDS); }
  open(name: string): void { this.book.atual = name; }
  note(info: IslandInfo): void {
    this.book.ilhas[info.nome] = info;
    writeFileSync(`${this.path}.tmp`, JSON.stringify(this.book)); renameSync(`${this.path}.tmp`, this.path);
  }
}
