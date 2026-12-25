import { G, type Genome } from './genome.ts';
import type { Rng } from './rng.ts';

const START = ['Musa', 'Bana', 'Pluri', 'Cavendi', 'Tropi', 'Lumi', 'Frugi', 'Sela', 'Mora', 'Vento', 'Ilho', 'Cari', 'Nani', 'Para', 'Zebu', 'Oro', 'Tamo', 'Guari', 'Melo', 'Rimo'];
const END = ['nax', 'saurus', 'lopus', 'don', 'mys', 'phila', 'vagus', 'ria', 'pes', 'ceros', 'theca', 'ptera', 'nella', 'gale', 'cola'];
const FREE = ['curiosus', 'insularis', 'paciens', 'velox', 'natalis', 'errans', 'fortunatus', 'obscurus', 'hibernus', 'solitarius', 'audax', 'minor', 'serenus', 'antiquus', 'novus', 'vagabundus', 'tenax', 'mirabilis', 'dubius', 'litoralis'];
const PEOPLE = ['Amélia', 'Baltasar', 'Benedita', 'Camilo', 'Capitolina', 'Dinis', 'Eça', 'Florbela', 'Gaspar', 'Graça', 'Inês', 'Jacinto', 'Leonor', 'Lídia', 'Melchior', 'Natália', 'Olímpia', 'Pessoa', 'Ricardo', 'Rosalina', 'Simão', 'Sofia', 'Tomé', 'Urraca', 'Vasco', 'Zulmira', 'Aniceto', 'Brites', 'Clementina', 'Fausto', 'Gertrudes', 'Hermínio', 'Iria', 'Júlio', 'Lopo', 'Matilde', 'Nuno', 'Odete', 'Quitéria', 'Raul', 'Teodora', 'Xavier'];

export const newGenus = (rng: Rng): string => rng.pick(START) + rng.pick(END);

/** O epíteto descreve o bicho quando ele tem algo de notável. */
export function epithet(g: Genome, rng: Rng): string {
  const o: string[] = [];
  if (g[G.diet]! > 0.6) o.push('vorax', 'ferox', 'carnifex');
  if (g[G.aqua]! > 0.7) o.push('natans', 'marinus', 'algivorus');
  if (g[G.size]! > 0.75) o.push('gigas', 'robustus', 'maximus');
  if (g[G.size]! < 0.2) o.push('minimus', 'pusillus', 'nanus');
  if (g[G.speed]! > 0.78) o.push('celer', 'cursor');
  if (g[G.vision]! > 0.78) o.push('vigilans', 'oculatus');
  if (g[G.vision]! < 0.15) o.push('caecus', 'myops');
  return o.length && rng.chance(0.75) ? rng.pick(o) : rng.pick(FREE);
}

export const personName = (id: number): string => PEOPLE[(Math.imul(id, 2654435761) >>> 0) % PEOPLE.length]!;
