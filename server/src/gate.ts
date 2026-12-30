/**
 * O porteiro: deixa ver os mundos a partir de outros aparelhos da casa, sem deixar mexer: o mais que se pode é dar nome a um bicho. Os mundos continuam fechados neste computador; ele fala com
 * eles por dentro e só deixa passar leituras e nomes. Na primeira porta está a página com todos; em cada uma das seguintes, um mundo.
 *
 * MUNDOS é uma lista JSON de { nome, sobre, url }, PORTA a primeira porta, e NOMES os endereços por que se pode entrar.
 */
import { readFile } from 'node:fs/promises';
import { createServer, get, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { WebSocket, WebSocketServer } from 'ws';
import type { Decades } from './store.ts';

export interface Place { nome: string; sobre: string; url: string }
interface Entry { type: string; date: string; title: string; text: string }
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'";
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
/** As páginas da primeira porta. São todas o mesmo ficheiro, que escolhe o que mostrar pelo caminho. */
const PAGES = new Set(['/casa', '/descobertas', '/lado-a-lado']);
/** Quantos aparelhos podem ver ao vivo ao mesmo tempo. Cada mundo aceita vinte, e sobram alguns para este computador. */
const CROWD = 12;
/** O que se tira da página de um mundo para quem só vê, e o caminho de volta. */
const guest = (home: number) => `<style>[aria-label="Velocidade"],[aria-label="Ferramenta"],.extras button:first-child{display:none!important}#casa{position:fixed;left:20px;top:128px;z-index:5;background:#fffdf5;color:#10213f;padding:9px 14px;border-radius:6px;font-weight:600}.reading #casa{left:auto;top:auto;right:16px;bottom:16px;background:#1746a2;color:#fffdf5}</style><script src="/casa.js" data-porta="${home}" defer></script>`;
const BACK = "{const s=document.currentScript,a=document.createElement('a');a.id='casa';a.textContent='Todos os mundos';a.href='http://'+location.hostname+':'+s.dataset.porta+'/';document.body.append(a)}";
/** Só isto passa de quem vê para o mundo: qual é o bicho que está a seguir, e o nome que lhe quer dar. Nada que mude o que acontece lá dentro. */
export function allowed(raw: string): string | null {
  try {
    const m = JSON.parse(raw); if (!Number.isInteger(m?.id)) return null; if (m.t === 'seguir') return JSON.stringify({ t: 'seguir', id: m.id });
    return m.t === 'name' && typeof m.name === 'string' && m.name.length <= 40 ? JSON.stringify({ t: 'name', id: m.id, name: m.name }) : null;
  } catch { return null; }
}
const ANGLES = new Set(['tudo', 'lutas', 'encontros', 'evolução', 'ilha', 'seguir']), short = (v: unknown, n: number) => typeof v === 'string' ? v.slice(0, n) : '';
/** O que passa entre um telemóvel e uma televisão que mostram o mesmo mundo. Fica-se pelo porteiro: o mundo nem sabe. */
export function relayed(raw: string, ports: readonly number[] = []): string | null {
  try {
    const m = JSON.parse(raw); if (m?.t === 'cena') return '{"t":"cena"}'; if (m?.t === 'filme') return '{"t":"filme"}'; if (m?.t === 'sitio') return typeof m.k === 'string' && /^([avi]\d{0,6}|[mrt]|longe)$/.test(m.k) ? JSON.stringify({ t: 'sitio', k: m.k }) : null;
    if (m?.t === 'mundo') return ports.includes(m.porta) ? JSON.stringify({ t: 'mundo', porta: m.porta }) : null;
    if (m?.t === 'sitios') return Array.isArray(m.v) ? JSON.stringify({ t: 'sitios', v: m.v.slice(0, 32).map((s: Record<string, unknown> | null) => ({ k: short(s?.k, 8), name: short(s?.name, 40), note: short(s?.note, 40) })) }) : null; if (m?.t === 'angulo') return ANGLES.has(m.v) ? JSON.stringify({ t: 'angulo', v: m.v }) : null; if (m?.t === 'mostrar') return Number.isInteger(m.id) ? JSON.stringify({ t: 'mostrar', id: m.id }) : null;
    return m?.t === 'tv' && ANGLES.has(m.angulo) ? JSON.stringify({ t: 'tv', angulo: m.angulo, cena: short(m.cena, 40), nome: short(m.nome, 90), sub: short(m.sub, 90), texto: short(m.texto, 900), id: Number.isInteger(m.id) ? m.id : 0 }) : null;
  } catch { return null; }
}
const HUSH = JSON.stringify({ t: 'aviso', texto: 'Daqui só se vê, e dá-se nome aos bichos. O resto é com eles.' });
/** O que é notícia grande sem ser o fim de mais uma espécie. */
const DULL = new Set(['extinção', 'espécie', 'jangada', 'ano', 'século']);
/** Os mundos só respondem a quem os chama por `localhost`, e o `fetch` não deixa escolher o nome. */
const fetchFrom = (url: string, wait: number) => new Promise<{ status: number; type: string; cache: string; body: Buffer }>((ok, fail) => {
  const q = get(url, { headers: { host: 'localhost' }, timeout: wait }, (r) => { const all: Buffer[] = []; r.on('data', (b: Buffer) => all.push(b)); r.on('error', fail); r.on('end', () => ok({ status: r.statusCode ?? 502, type: r.headers['content-type'] ?? 'application/octet-stream', cache: r.headers['cache-control'] ?? 'no-store', body: Buffer.concat(all) })); });
  q.on('timeout', () => q.destroy(new Error('demorou demais'))); q.on('error', fail);
});
const note = (e?: Entry) => e ? { date: e.date, title: e.title, text: e.text } : null;

export function openGate(places: Place[], first: number, names: string[], web: string) {
  const hosts = new Set(names), known = (req: IncomingMessage) => hosts.has((req.headers.host ?? '').replace(/:\d+$/, ''));
  const ask = async <T>(p: Place, path: string): Promise<T> => { const r = await fetchFrom(`${p.url}/api/${path}`, 6000); if (r.status !== 200) throw new Error(`HTTP ${r.status}`); return JSON.parse(r.body.toString()) as T; };
  // Diz uma vez por aparelho que ele chegou cá: é assim que se sabe se um telemóvel consegue entrar.
  const met = new Set<string>(), greet = (req: IncomingMessage) => { const who = req.socket.remoteAddress ?? ''; if (met.size < 200 && !met.has(who)) { met.add(who); console.log(`Entrou ${who.replace('::ffff:', '')}${known(req) ? '' : ', por um endereço que não conheço'}.`); } };
  let last = { at: 0, body: Promise.resolve('[]') };
  const summary = async (): Promise<string> => JSON.stringify(await Promise.all(places.map(async (p, k) => {
    const base = { nome: p.nome, sobre: p.sobre, porta: first + 1 + k };
    try {
      const [all, big, some] = await Promise.all([ask<{ atual: string; volta?: boolean; ilhas: { nome: string; quando: string; bichos: number; especies: number }[] }>(p, 'ilhas'), ask<Entry[]>(p, 'cronica?peso=3&limite=200'), ask<Entry[]>(p, 'cronica?peso=2&limite=200')]), i = all.ilhas.find((x) => x.nome === all.atual);
      // Só têm passos os mundos em que a vida começou no mar, e um mundo mais antigo pode nem saber responder.
      const steps = await ask<{ steps: { state: string }[] }>(p, 'passos').then((r) => r.steps ?? [], () => []), passos = steps.length ? { feitos: steps.filter((s) => s.state === 'feito').length, todos: steps.length } : null;
      return { ...base, passos, globo: !!all.volta, vivo: i ? { quando: i.quando, bichos: i.bichos, especies: i.especies } : null, balanco: note(some.find((e) => e.type === 'ano')), seculo: note(big.find((e) => e.type === 'século')), novas: big.filter((e, i) => !DULL.has(e.type) && big.findIndex((o) => o.type === e.type) === i).slice(0, 6).map(note) };
    } catch { return { ...base, vivo: null, balanco: null, seculo: null, novas: [] }; }
  })));
  // As décadas mudam devagar, e cada mundo lê as espécies todas para as contar: por mais aparelhos que peçam, pergunta-se uma vez por minuto. Se algum mundo faltou, volta-se a tentar mais cedo.
  let side = { until: 0, body: Promise.resolve('[]') };
  const compare = async (): Promise<string> => {
    const all = await Promise.all(places.map(async (p, k) => ({ nome: p.nome, porta: first + 1 + k, decadas: await ask<Decades | null>(p, 'decadas').catch(() => null) })));
    side.until = Date.now() + (all.every((w) => w.decadas) ? 60_000 : 10_000); return JSON.stringify(all);
  };
  const start = (port: number, answer: (req: IncomingMessage, res: ServerResponse, url: URL) => Promise<void>) => createServer(async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('content-security-policy', CSP); res.setHeader('referrer-policy', 'no-referrer');
    greet(req);
    if (!known(req)) { res.writeHead(403); res.end('endereço não autorizado'); return; } if (req.method !== 'GET') { res.writeHead(405); res.end(); return; }
    try { await answer(req, res, new URL(req.url ?? '/', 'http://casa')); } catch { if (!res.headersSent) res.writeHead(502); res.end('este mundo não respondeu'); }
  }).listen(port);
  const out = [start(first, async (req, res, url) => {
    if (url.pathname === '/') { res.writeHead(302, { location: '/casa' }); res.end(); return; }
    // Um endereço curto, que se escreve bem com um comando de televisão: /tv abre a Novena, ou o último mundo se ela não estiver cá.
    if (url.pathname === '/tv' || url.pathname === '/comando') { const k = places.findIndex((p) => p.nome === 'Novena'); res.writeHead(302, { location: `http://${req.headers.host!.replace(/:\d+$/, '')}:${first + 1 + (k < 0 ? places.length - 1 : k)}${url.pathname}` }); res.end(); return; }
    if (url.pathname === '/api/casa') { if (Date.now() - last.at > 15_000) last = { at: Date.now(), body: summary() }; const body = await last.body; res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); return; }
    if (url.pathname === '/api/lado-a-lado') { if (Date.now() > side.until) side = { until: Date.now() + 60_000, body: compare() }; const body = await side.body; res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); return; }
    const path = PAGES.has(url.pathname) ? '/index.html' : normalize(decodeURIComponent(url.pathname)); let body: Buffer;
    try { if (path.includes('..') || path.includes('\0')) throw new Error(); body = await readFile(join(web, path)); } catch { res.writeHead(404); res.end('não existe'); return; }
    res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream', 'cache-control': path.startsWith('/assets/') ? 'max-age=31536000, immutable' : 'no-cache' }); res.end(body);
  })];
  places.forEach((p, k) => {
    const server = start(first + 1 + k, async (_req, res, url) => {
      // Os mundos que há, para o telemóvel escolher o que a televisão mostra.
      if (url.pathname === '/mundos') { res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(places.map((q, i) => ({ nome: q.nome, porta: first + 1 + i })))); return; }
      if (url.pathname === '/casa.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); res.end(BACK); return; }
      const r = await fetchFrom(p.url + url.pathname + url.search, 20_000); let { body } = r;
      if (r.type.startsWith('text/html')) body = Buffer.from(body.toString().replace('</head>', () => `${guest(first)}</head>`));
      res.writeHead(r.status, { 'content-type': r.type, 'cache-control': r.cache }); res.end(body);
    }), wss = new WebSocketServer({ noServer: true, maxPayload: 1024 }), room = new WebSocketServer({ noServer: true, maxPayload: 6000 });
    server.on('upgrade', (req, socket, head) => {
      let same = false; try { same = new URL(req.headers.origin ?? '').host === req.headers.host; } catch { /* origem inválida */ }
      if (!known(req) || !same || wss.clients.size >= CROWD) { socket.destroy(); return; }
      if (req.url === '/comando') {
        if (room.clients.size >= CROWD) { socket.destroy(); return; }
        room.handleUpgrade(req, socket, head, (one) => {
          one.on('error', () => one.terminate()); one.on('message', (raw) => { const m = relayed(raw.toString(), places.map((_, i) => first + 1 + i)); if (m) for (const o of room.clients) if (o !== one && o.readyState === 1 && o.bufferedAmount < 50_000) o.send(m); });
          let alive = true; const beat = setInterval(() => { if (!alive) { one.terminate(); return; } alive = false; one.ping(); }, 30_000); one.on('pong', () => { alive = true; }); one.on('close', () => clearInterval(beat));
        }); return;
      }
      wss.handleUpgrade(req, socket, head, (seen) => {
        const world = new WebSocket(`${p.url.replace(/^http/, 'ws')}/ao-vivo`, { headers: { host: 'localhost', origin: 'http://localhost' } });
        // Um telemóvel lento perde fotogramas, em vez de encher a memória. Os recados em texto têm de chegar todos: se nem esses couberem, desliga-se e ele volta a entrar.
        world.on('message', (data, binary) => { if (seen.readyState !== 1) return; if (seen.bufferedAmount > 400_000) { if (!binary) seen.terminate(); return; } seen.send(data, { binary }); });
        seen.on('message', (raw) => { const m = allowed(raw.toString()); if (!m) { if (seen.readyState === 1) seen.send(HUSH); return; } if (world.readyState === 1) world.send(m); });
        for (const [a, b] of [[seen, world], [world, seen]] as const) { a.on('close', () => b.terminate()); a.on('error', () => b.terminate()); }
        const beat = setInterval(() => { if (!alive) { seen.terminate(); return; } alive = false; seen.ping(); }, 30_000); let alive = true; seen.on('pong', () => { alive = true; }); seen.on('close', () => clearInterval(beat));
      });
    });
    out.push(server);
  });
  return out;
}
if (process.argv[1]?.endsWith('gate.ts')) {
  const { MUNDOS = '[]', PORTA = '8800', NOMES = 'localhost,127.0.0.1', WEB_DIR = 'web' } = process.env;
  openGate(JSON.parse(MUNDOS), +PORTA, NOMES.split(',').map((n) => n.trim()), WEB_DIR); console.log(`Porteiro na porta ${PORTA}.`); process.on('SIGTERM', () => process.exit(0));
}
