import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ANSWERS, byTheme, DISCOVERIES, MEANING, tally, THEMES } from '../src/discoveries.ts';

const docs = new URL('../../docs/', import.meta.url), notebook = readFileSync(new URL('experiencias.md', docs), 'utf8');
const sections = new Map(notebook.split(/^## /m).slice(1).map((s) => [s.slice(0, s.indexOf('\n')).trim(), s]));
/** A secção e os ficheiros que ela liga. */
const evidence = (title: string) => { const s = sections.get(title)!; return [s, ...[...s.matchAll(/\]\((experiencias\/[\w-]+\.md)\)/g)].map((m) => readFileSync(new URL(m[1]!, docs), 'utf8'))].join('\n'); };

test('cada descoberta tem tudo o que a página mostra, e nenhuma se repete', () => {
  for (const pick of ['key', 'question'] as const) assert.equal(new Set(DISCOVERIES.map((d) => d[pick])).size, DISCOVERIES.length, pick);
  for (const d of DISCOVERIES) {
    assert.match(d.key, /^[a-z0-9-]+$/); assert.ok(d.theme in THEMES, d.key); assert.ok(ANSWERS.includes(d.answer), d.key); assert.match(d.question, /\?$/, d.key);
    for (const t of [...d.number, d.seen, d.unknown, d.source]) assert.ok(t.trim(), d.key);
    const sentences = d.seen.match(/[.:](\s|$)/g)!.length; assert.ok(sentences >= 2 && sentences <= 6, `${d.key}: ${sentences} frases`);
    assert.doesNotMatch([d.question, ...d.number, d.seen, d.unknown].join(' '), /erros?.padrão|\bbraços?\b|\bcontrolos?\b|desvio|estatístic/i, d.key);
  }
});
/** O que só explica a escala, e por isso não se procura no caderno. */
const SCALE = /de 0 a 1(00)?\b|seria 1\b|média é 1\b/g;
test('cada descoberta aponta para uma secção do caderno, e os seus números estão lá', () => {
  for (const d of DISCOVERIES) {
    assert.ok(sections.has(d.source), `${d.key}: não há «${d.source}»`); const proof = evidence(d.source);
    for (const [n] of [d.question, ...d.number, d.seen, d.unknown].join(' | ').replace(SCALE, '').matchAll(/\d+(?: \d{3}\b)*(?:,\d+)?%?/g)) assert.match(proof, new RegExp(`(?<![\\d,])${n}(?![\\d]|,\\d)`), `${d.key}: ${n} não está no caderno`);
  }
});
test('as contagens e os temas vêm dos dados, e filtrar não perde nenhuma', () => {
  const n = tally(); assert.equal(ANSWERS.reduce((s, a) => s + n[a], 0), DISCOVERIES.length);
  assert.equal(byTheme(null).flatMap((t) => t.list).length, DISCOVERIES.length); assert.equal(byTheme(null).length, Object.keys(THEMES).length);
  for (const a of ANSWERS) { assert.ok(n[a] > 0 && MEANING[a], a); const shown = byTheme(a).flatMap((t) => t.list); assert.equal(shown.length, n[a]); assert.ok(shown.every((d) => d.answer === a)); }
});
