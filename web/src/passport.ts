import { notify, send, state, type Bicho } from './net';

const KIND = 'bananal-passaporte';
/** Os genes que vieram depois, a partir do fôlego, e o valor com que todos nascem. */
const LATER = 11, BORN = [0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Guarda o bicho num ficheiro pequeno, com o genoma completo. */
export function savePassport(b: Bicho): void {
  // Os últimos que estão como nasceram não se escrevem, para que um Bananal de antes de esses genes existirem o saiba ler.
  let n = b.genes.length; while (n > LATER && b.genes[n - 1] === BORN[n - 1 - LATER]) n--;
  // Um cérebro que cresce, ou com sentidos a mais, já vem escrito do servidor.
  const genes = b.genes.slice(0, n), bytes = new Uint8Array(Float32Array.from([...genes, ...b.weights]).buffer);
  let s = ''; for (const v of bytes) s += String.fromCharCode(v);
  const file = new Blob([JSON.stringify({ tipo: KIND, versao: 1, nome: b.name, especie: b.species, geracao: b.gen, ilha: state.hello?.ilha, genoma: b.code ?? btoa(s) }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = `${b.name}-${b.species}.bicho.json`.replace(/\s+/g, '-').toLowerCase(); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export async function readPassport(f: File | undefined): Promise<void> {
  if (!f) return;
  try {
    if (f.size > 20_000) throw new Error('grande');
    const p = JSON.parse(await f.text()) as Record<string, unknown>;
    if (p.tipo !== KIND || p.versao !== 1 || typeof p.genoma !== 'string') throw new Error('tipo');
    send({ t: 'arrive', species: String(p.especie), from: String(p.ilha), genome: p.genoma });
  } catch { notify('Esse ficheiro não é um passaporte do Bananal.'); }
}
