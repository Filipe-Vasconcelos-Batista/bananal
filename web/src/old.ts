/** Os browsers das televisões têm alguns anos. Isto dá-lhes as duas coisas que a página usa e eles podem não ter. */
interface Listy { length: number; [i: number]: unknown }
function at(this: Listy, n: number): unknown { const i = Math.trunc(n) || 0; return this[i < 0 ? this.length + i : i]; }
function findLast(this: Listy, ok: (v: unknown, i: number, all: Listy) => unknown): unknown { for (let i = this.length - 1; i >= 0; i--) if (ok(this[i], i, this)) return this[i]; return undefined; }
const give = (o: object, name: string, value: unknown) => { if (!(name in o)) Object.defineProperty(o, name, { value, writable: true, configurable: true }); };
const typed = Object.getPrototypeOf(Uint8Array.prototype) as object;
for (const o of [Array.prototype, typed]) { give(o, 'at', at); give(o, 'findLast', findLast); } give(String.prototype, 'at', at);
export {};
