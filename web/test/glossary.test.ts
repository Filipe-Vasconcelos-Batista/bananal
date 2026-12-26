import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GENE } from '../src/genes.ts';
import { gaps, MEANS, nearest, unlike, type Kind } from '../src/glossary.ts';

const kind = (id: number, genes: number[], near = 0): Kind => ({ id, name: `E${id}`, count: 12, peak: 20, since: 1, from: '', look: { size: genes[0]!, diet: 0, aqua: 0, hue: 0, pattern: 0 }, genes, dry: 50, near }), which = [0, 1, 2];
test('as diferenças dizem-se da maior para a mais pequena, e uma pequena não se diz', () => {
  assert.deepEqual(gaps([0.9, 0.2, 0.5], [0.4, 0.5, 0.48], which, 0.1, 4), ['são maiores', 'são mais lentos']);
  const a = kind(1, [0.9, 0.2, 0.5], 3), b = kind(2, [0.4, 0.5, 0.5]), c = kind(3, [0.89, 0.2, 0.5], 1), all = [a, b, c];
  assert.equal(unlike(a, all, which), 'Comparados com a média das outras espécies, são maiores e são mais lentos.'); assert.equal(nearest(a, all, which)!.name, 'E3'); assert.match(nearest(a, all, which)!.text, /quase não se distinguem/);
  assert.match(unlike(a, [a], which), /única espécie/); assert.equal(nearest(kind(9, [0, 0, 0]), all, which), null);
});
test('cada gene do corpo tem explicação', () => { assert.equal(MEANS.length, GENE.length); });
