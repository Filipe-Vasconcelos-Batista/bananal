/**
 * Depois de uma grande extinção, volta o mesmo mundo? Uso: aftermath <mundo.gz> <fome | nada> <anos depois> [estações de fome] [luz que resta] [réplica]
 *
 * Parte de um mundo que já viveu muito, tal como ficou guardado. Vivem-se três anos iguais nos dois lados, para saber de que é feito. Depois, em «fome», o céu
 * escurece como debaixo de uma grande cinza, e quase nada cresce durante umas estações: nem fruta, nem erva, nem algas. Ninguém é escolhido para morrer, cada um aguenta o que
 * o corpo aguentar. Em «nada», nada. A seguir o céu abre e o mundo segue sozinho.
 *
 * Compara-se o que se faz para viver, e não quem o faz: em que meio, de quê e com que tamanho, as trinta e seis casas do mapa das vidas (ver census.ts). A diferença entre dois mundos é a parte
 * dos bichos que teria de mudar de vida para ficarem iguais: 0 é o mesmo, 1 não têm nada em comum.
 */
import { readFileSync } from 'node:fs';
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib';
import { SEASON, YEAR } from './engine/config.ts';
import { distance, G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { PLACES, placesOf } from './census.ts';

const [file, arm, after, seasons, left, copy] = [process.argv[2]!, process.argv[3]!, Number(process.argv[4] ?? 30), Number(process.argv[5] ?? 4), Number(process.argv[6] ?? 0.05), Number(process.argv[7] ?? 1)];
const SETTLE = 3, raw = readFileSync(file), body = raw[0] === 0x1f ? gunzipSync(raw) : raw[0] === 123 ? raw : (() => { try { return brotliDecompressSync(raw); } catch { return inflateSync(raw); } })();
const w = World.load(JSON.parse(body.toString())); w.rng = new Rng(7100 + copy); w.parasites = process.env.PARASITAS === '1';

const roles = (): number[] => placesOf(w.creatures).map((k) => k / w.creatures.length);
const apart = (a: number[], b: number[]): number => a.reduce((s, v, i) => s + Math.abs(v - b[i]!), 0) / 2;
const sample = (n: number): Genome[] => { const dice = new Rng(77); return Array.from({ length: Math.min(n, w.creatures.length) }, () => dice.pick(w.creatures).genome); };
const between = (a: Genome[], b: Genome[]): number => { const dice = new Rng(78); let s = 0; for (let i = 0; i < 3000; i++) s += distance(dice.pick(a), dice.pick(b)) / 3000; return s; };
/** Quão longe andam dois povos um do outro, descontado o que já se afastam entre si os de cada um. */
const strayed = (a: Genome[], b: Genome[]): number => 2 * between(a, b) - between(a, a) - between(b, b);
const year = (ticks: number, each?: () => void): void => { for (let t = 0; t < ticks; t++) { w.step(); w.events.length = 0; each?.(); } };

const was = new Array<number>(PLACES).fill(0); let pop = 0; for (let y = 0; y < SETTLE; y++) { year(YEAR); roles().forEach((v, i) => { was[i]! += v / SETTLE; }); pop += w.creatures.length / SETTLE; }
const folk = sample(300), kinds = new Set(w.creatures.map((c) => c.species)), start = w.creatures.length, means = () => [G.size, G.diet, G.aqua, G.speed, G.invest, G.mutation].map((i) => Math.round(w.creatures.reduce((s, c) => s + c.genome[i]!, 0) / w.creatures.length * 1000) / 1000), before = means();
let low = start, survivors: number[] | null = null, kindsLeft = kinds.size, born = w.everBorn;
if (arm === 'fome') {
  let dim: number = w['dim']; Object.defineProperty(w, 'dim', { configurable: true, enumerable: true, get: () => dim * left, set: (v: number) => { dim = v; } }); const plenty = w.harvest; w.harvest = plenty * left;
  year(seasons * SEASON, () => { low = Math.min(low, w.creatures.length); }); Object.defineProperty(w, 'dim', { configurable: true, enumerable: true, writable: true, value: dim }); w.harvest = plenty;
} else year(seasons * SEASON, () => { low = Math.min(low, w.creatures.length); });
if (w.creatures.length) { survivors = means(); const now = new Set(w.creatures.map((c) => c.species)); kindsLeft = [...kinds].filter((k) => now.has(k)).length; }
const logo = w.creatures.length ? apart(was, roles()) : 1, rows: { n: number; papeis: number; genes: number; antigas: number; especies: number }[] = [];
for (let y = 0; y < after && w.creatures.length; y++) {
  year(YEAR); if (!w.creatures.length) break;
  rows.push({ n: w.creatures.length, papeis: apart(was, roles()), genes: strayed(folk, sample(300)), antigas: w.creatures.filter((c) => kinds.has(c.species)).length / w.creatures.length, especies: [...w.species.values()].filter((s) => s.recognised && s.count >= 5).length });
}
const last = rows.slice(-10), mean = (k: keyof (typeof rows)[number]): number => last.reduce((s, r) => s + r[k], 0) / last.length;
console.log(JSON.stringify({ mundo: file.split('/').at(-1)!.replace('.gz', ''), braco: arm, anos: after, estacoes: seasons, luz: left, antes: Math.round(pop), ficaram: low / start, volta: rows.findIndex((r) => r.n >= 0.9 * pop) + 1 || null, logo, papeis: mean('papeis'), genes: mean('genes'), especies: mean('especies'), especiesAntes: kinds.size, especiesFicam: kindsLeft, nasceram: w.everBorn - born, medias: { antes: before, logo: survivors, fim: means() }, papel: { antes: was, fim: roles() }, rows }));
