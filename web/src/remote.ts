/** A ligação entre o telemóvel e a televisão. Passa pelo porteiro (server/src/gate.ts), que só deixa passar isto: que mundo, que sítio, que ângulo, que bicho, outra cena, e o que está na TV. Nada chega ao mundo. */
import type { Focus } from './director';
import type { Spot } from './sites';
export type Order = { t: 'angulo'; v: Focus } | { t: 'mostrar'; id: number } | { t: 'cena' } | { /** passar o filme do mundo, e depois voltar ao que se passa agora */ t: 'filme' } | { /** ir a um sítio do mapa */ t: 'sitio'; k: string } | { /** a televisão passa para outro mundo, que está nesta porta */ t: 'mundo'; porta: number };
export interface Spots { t: 'sitios'; v: Spot[] }
export type Word = Order | OnAir | Spots;
export interface OnAir { t: 'tv'; angulo: Focus; cena: string; nome: string; sub: string; texto: string; id: number }
/** Só há com quem falar quando a página vem do porteiro. */
export const gated = (): boolean => !!document.querySelector('script[data-porta]');

export class Remote {
  private ws: WebSocket | null = null; private wait = 1000; private timer = 0; private closed = false; private first: string | null = null;
  private heard: (m: Word) => void; private there: (on: boolean) => void;
  constructor(heard: (m: Word) => void, there: (on: boolean) => void = () => {}) { this.heard = heard; this.there = there; this.open(); }
  private open(): void {
    const ws = this.ws = new WebSocket(`ws://${location.host}/comando`);
    ws.onopen = () => { this.wait = 1000; this.there(true); if (this.first) { ws.send(this.first); this.first = null; } };
    ws.onmessage = ({ data }) => { try { this.heard(JSON.parse(data as string)); } catch { /* não era para nós */ } };
    ws.onclose = () => { this.there(false); if (!this.closed) { this.timer = window.setTimeout(() => this.open(), this.wait); this.wait = Math.min(15_000, this.wait * 1.7); } };
  }
  /** Um pedido feito antes de a ligação abrir segue logo que ela abra. */
  send(m: Word): void { const s = JSON.stringify(m); if (this.ws?.readyState === 1) this.ws.send(s); else if (m.t !== 'tv' && m.t !== 'sitios') this.first = s; }
  close(): void { this.closed = true; clearTimeout(this.timer); this.ws?.close(); }
}
