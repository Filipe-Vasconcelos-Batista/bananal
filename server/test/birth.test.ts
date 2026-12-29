import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { WebSocket } from 'ws';

/** As regras da Maresia, que nasceu só mar e com tudo. */
const ALL = 'clima flora tipos chuva folego asas carapaca ataques eras peso boia barriga vento copia cerebro insetos sede encontros geografia par erva bando noite fundo folhas tocas cheiro limpeza origem corpo qualidade estomago calor perfume sozinha avesmar berco fontes nua disfarce sabores mato estrume barulho grito fogo travo clareira crescer polen sombra rijeza mos forma veneno sono mares serras cumes despensa luz equador pinhas vulcoes mangal poucos celula primeira sismos ar guardas inverno represas afinar criar pais familia durar gostar gigantes ferida estufa luas peixe coar engolir repartir retribuir fama defender gestacao ovos vigiar zelar casal metamorfose largas medrar escaravelhos teias hibernar prender raspar recifes atois troncos raizes secar sais gelo juntos mostrar emboscada socorro hospedes ritmo'.split(' ');

test('um mundo pode nascer só mar e com as regras todas, pedido como a página o pede', { timeout: 90_000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'nascer-')), port = 21_000 + process.pid % 1000, at = `localhost:${port}`;
  const child = spawn(process.execPath, ['src/main.ts'], { env: { ...process.env, PORT: `${port}`, DATA_DIR: dir, MUNDO: '3', TERRA: 'mar', PRESSA: '1', ILHA: 'antes', VELOCIDADE: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = ''; child.stdout.on('data', (b) => { said += b; }); child.stderr.on('data', (b) => { said += b; });
  try {
    for (let i = 0; ; i++) { if (await fetch(`http://${at}/saude`).then((r) => r.ok, () => false)) break; assert.ok(i < 160 && child.exitCode === null, said); await new Promise((r) => setTimeout(r, 250)); }
    const ws = new WebSocket(`ws://${at}/`, { headers: { origin: `http://${at}` } }), heard: string[] = [];
    const born = new Promise<string>((ok) => ws.on('message', (m, bin) => { if (bin) return; const j = JSON.parse(m.toString()); heard.push(j.t); if (j.t === 'aviso') ok(j.texto); if (j.t === 'ola' && j.ilha === 'maresia') ok('nasceu'); }));
    await once(ws, 'open'); ws.send(JSON.stringify({ t: 'ilha', nome: 'maresia', volta: 60, ...Object.fromEntries(ALL.map((k) => [k, true])) }));
    assert.equal(await born, 'nasceu', said); ws.close();
  } finally { child.kill('SIGKILL'); }
});
