import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { createServer, get } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { WebSocket, WebSocketServer } from 'ws';
import { allowed, openGate, relayed } from '../src/gate.ts';

test('de quem vê só passa o bicho que está a seguir e o nome que lhe dá', () => {
  assert.equal(allowed('{"t":"seguir","id":7,"x":1}'), '{"t":"seguir","id":7}');
  assert.equal(allowed('{"t":"name","id":7,"name":"Rosa","x":1}'), '{"t":"name","id":7,"name":"Rosa"}');
  for (const m of ['{"t":"velocidade","v":0}', '{"t":"ilha","nome":"x"}', '{"t":"bananas","x":1,"y":1}', '{"t":"tree","x":1,"y":1}', '{"t":"plague","x":1,"y":1}', '{"t":"name","id":1}', '{"t":"name","id":1.5,"name":"a"}', '{"t":"revive","id":1}', '{"t":"arrive"}', '{"t":"duelo","a":1,"b":2}', '{"t":"seguir","id":"7"}', 'null', '[]', 'lixo']) assert.equal(allowed(m), null, m);
});
test('entre o telemóvel e a televisão só passa o que é para ver', () => {
  assert.equal(relayed('{"t":"angulo","v":"lutas","x":1}'), '{"t":"angulo","v":"lutas"}'); assert.equal(relayed('{"t":"mostrar","id":3}'), '{"t":"mostrar","id":3}'); assert.equal(relayed('{"t":"cena"}'), '{"t":"cena"}'); assert.equal(relayed('{"t":"filme","x":1}'), '{"t":"filme"}');
  for (const m of ['{"t":"angulo","v":"x"}', '{"t":"mostrar","id":"3"}', '{"t":"velocidade","v":0}', '{"t":"plague","x":1,"y":1}', 'nada', 'null']) assert.equal(relayed(m), null, m);
  assert.equal(JSON.parse(relayed(JSON.stringify({ t: 'tv', angulo: 'tudo', texto: 'a'.repeat(3000) }))!).texto.length, 900);
});
test('do telemóvel escolhe-se o sítio e o mundo, e só os que há', () => {
  assert.equal(relayed('{"t":"sitio","k":"v12","x":1}'), '{"t":"sitio","k":"v12"}'); assert.equal(relayed('{"t":"sitio","k":"i0"}'), '{"t":"sitio","k":"i0"}'); assert.equal(relayed('{"t":"sitio","k":"longe"}'), '{"t":"sitio","k":"longe"}'); assert.equal(relayed('{"t":"sitio","k":"a7"}'), '{"t":"sitio","k":"a7"}'); for (const k of ['m', 'r', 't']) assert.equal(relayed(`{"t":"sitio","k":"${k}"}`), `{"t":"sitio","k":"${k}"}`); for (const k of ['"x1"', '"m2"', '"longe2"', '7', '"v<b>"']) assert.equal(relayed(`{"t":"sitio","k":${k}}`), null);
  assert.equal(relayed('{"t":"mundo","porta":8807}', [8806, 8807]), '{"t":"mundo","porta":8807}'); assert.equal(relayed('{"t":"mundo","porta":22}', [8806]), null); assert.equal(relayed('{"t":"mundo","porta":"8806"}', [8806]), null); assert.equal(relayed('{"t":"mundo","porta":8806}'), null);
  const l = JSON.parse(relayed(JSON.stringify({ t: 'sitios', v: [...Array(50).fill({ k: 'v1', name: 'a'.repeat(99), note: 'n', x: 1 }), null] }))!); assert.equal(l.v.length, 32); assert.deepEqual(Object.keys(l.v[0]), ['k', 'name', 'note']); assert.equal(l.v[0].name.length, 40); assert.equal(relayed('{"t":"sitios","v":1}'), null);
});
test('o porteiro mostra os mundos, não deixa mandar neles, e só abre a quem entra pelo nome certo', async () => {
  const heard: string[] = [], asked: string[] = [], hosts = new Set<string | undefined>(), world = createServer((q, r) => { hosts.add(q.headers.host); asked.push(`${q.method} ${q.url}`); const page = q.url === '/' || q.url === '/filme'; r.setHeader('content-type', page ? 'text/html' : 'application/json'); r.end(page ? '<head></head><body></body>' : q.url === '/api/decadas' ? '{"agora":1,"decadas":[]}' : q.url!.startsWith('/api/ilhas') ? '{"atual":"a","ilhas":[{"nome":"a","quando":"Ano 3","bichos":9,"especies":2}]}' : '[{"type":"ano","date":"d","title":"Balanço","text":"t"}]'); }).listen(0);
  const inner = new WebSocketServer({ server: world }); inner.on('connection', (w) => { w.send('{"t":"ola"}'); w.on('message', (m) => heard.push(m.toString())); }); await once(world, 'listening');
  const web = await mkdtemp(join(tmpdir(), 'casa-')); await writeFile(join(web, 'index.html'), 'casa'); const base = 18_800 + process.pid % 1000 * 3, gates = openGate([{ nome: 'A', sobre: 's', url: `http://127.0.0.1:${(world.address() as AddressInfo).port}` }, { nome: 'B', sobre: 's', url: 'http://127.0.0.1:1' }], base, ['127.0.0.1'], web); await Promise.all(gates.map((g) => g.listening || once(g, 'listening')));
  try {
    const home = `http://127.0.0.1:${base}`, there = `http://127.0.0.1:${base + 1}`;
    const [w] = await (await fetch(`${home}/api/casa`)).json() as any[]; assert.deepEqual([w.nome, w.porta, w.vivo.bichos, w.balanco.title], ['A', base + 1, 9, 'Balanço']);
    assert.equal(await (await fetch(home)).text(), 'casa'); 
    const page = await fetch(`${home}/descobertas`); assert.equal(page.status, 200); assert.match(page.headers.get('content-type')!, /text\/html/); assert.equal(await page.text(), 'casa'); for (const method of ['POST', 'PUT', 'DELETE']) assert.equal((await fetch(`${home}/descobertas`, { method })).status, 405, method); assert.equal((await fetch(`${home}/descobertas/x`)).status, 404);
    const tv = await fetch(`${home}/tv`, { redirect: 'manual' }); assert.equal(tv.status, 302); assert.match(tv.headers.get('location')!, /^http:\/\/127\.0\.0\.1:\d+\/tv$/);
    const beside = await fetch(`${home}/lado-a-lado`); assert.equal(beside.status, 200); assert.equal(await beside.text(), 'casa'); assert.equal((await fetch(`${home}/lado-a-lado/x`)).status, 404);
    // O segundo mundo está em baixo: aparece na mesma, sem números. Dois pedidos seguidos só perguntam uma vez ao mundo.
    for (let i = 0; i < 2; i++) assert.deepEqual(await (await fetch(`${home}/api/lado-a-lado`)).json(), [{ nome: 'A', porta: base + 1, decadas: { agora: 1, decadas: [] } }, { nome: 'B', porta: base + 2, decadas: null }]);
    assert.equal(asked.filter((x) => x === 'GET /api/decadas').length, 1);
    const before = asked.length; for (const path of ['/lado-a-lado', '/api/lado-a-lado']) for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) assert.equal((await fetch(home + path, { method })).status, 405, `${method} ${path}`); assert.equal(asked.length, before);
    for (const path of ['/api/decadas', '/api/especies', '/api/ilhas']) assert.equal((await fetch(home + path)).status, 404, `${path} não se pede à primeira porta`);
    assert.equal((await fetch(`${home}/..%2f..%2fetc/passwd`)).status, 404);
    assert.match(await (await fetch(there)).text(), /casa\.js/); assert.equal((await fetch(there, { method: 'POST' })).status, 405); assert.deepEqual([...hosts], ['localhost']);
    assert.deepEqual(await (await fetch(`${there}/mundos`)).json(), [{ nome: 'A', porta: base + 1 }, { nome: 'B', porta: base + 2 }]);
    const film = await fetch(`${there}/filme`); assert.equal(film.status, 200); assert.match(await film.text(), /casa\.js/); assert.equal((await fetch(`${there}/api/atlas/folha?quando=5`)).status, 200); assert.equal((await fetch(`${there}/api/filme/antes`)).status, 200);
    const count = asked.length; for (const path of ['/filme', '/api/atlas/folha?quando=5', '/api/filme/antes']) for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) assert.equal((await fetch(there + path, { method })).status, 405, `${method} ${path}`); assert.equal(asked.length, count, 'nada disto chega ao mundo'); assert.ok(asked.every((x) => x.startsWith('GET ')));
    for (const path of ['/filme', '/glossario', '/livro']) assert.equal((await fetch(home + path)).status, 404, `${path} é de um mundo, e não da primeira porta`);
    const status = await new Promise((ok) => get(home, { headers: { host: 'outro.exemplo' } }, (r) => { r.resume(); ok(r.statusCode); })); assert.equal(status, 403);
    const eye = new WebSocket(`ws://127.0.0.1:${base + 1}/ao-vivo`, { headers: { origin: there } }); assert.equal(String((await once(eye, 'message'))[0]), '{"t":"ola"}');
    for (const m of ['{"t":"velocidade","v":0}', '{"t":"bananas","x":1,"y":1}', '{"t":"seguir","id":4}']) eye.send(m); for (let i = 0; i < 100 && !heard.length; i++) await new Promise((r) => setTimeout(r, 20)); assert.deepEqual(heard, ['{"t":"seguir","id":4}']); eye.terminate();
    const [tele, phone] = [0, 1].map(() => new WebSocket(`ws://127.0.0.1:${base + 1}/comando`, { headers: { origin: there } })) as [WebSocket, WebSocket]; await Promise.all([once(tele, 'open'), once(phone, 'open')]);
    phone.send('{"t":"velocidade","v":0}'); phone.send('{"t":"mostrar","id":8}'); assert.equal(String((await once(tele, 'message'))[0]), '{"t":"mostrar","id":8}'); assert.deepEqual(heard, ['{"t":"seguir","id":4}'], 'ao mundo não chegou nada'); tele.terminate(); phone.terminate();
    const alien = new WebSocket(`ws://127.0.0.1:${base + 1}/ao-vivo`, { headers: { origin: 'http://outro.exemplo' } }); await once(alien, 'error');
  } finally { for (const g of gates) { g.close(); g.closeAllConnections(); } for (const c of inner.clients) c.terminate(); world.close(); world.closeAllConnections(); }
});
