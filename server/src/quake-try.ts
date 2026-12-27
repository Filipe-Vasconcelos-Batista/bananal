// Só a rocha, sem ninguém: o que fazem os terramotos ao relevo. Uso: MUNDO=2 TERRA=mar node src/quake-try.ts <anos> <semente>...
import { DAY, SEASON, TH, TW, YEAR } from './engine/config.ts'; import { BEAT, OFF } from './engine/craters.ts'; import { STAGES } from './engine/geography.ts'; import { STEEP } from './engine/quakes.ts'; import { World } from './engine/world.ts'; import { narrate } from './chronicle.ts';
const [years = 300, ...seeds] = process.argv.slice(2).map(Number), WHAT = ['terramoto', 'onda', 'barragem'];
for (const seed of seeds) {
  const w = new World(seed, false, 2); let toes = 0, wet = 0; w.spontaneous = false; w.shatter(); w.crack(); w.tremble(); w.rise(); w.trees = []; const n: Record<string, number> = { sentidos: 0 }, sum: Record<string, number> = {}, told: string[] = [], t0 = Date.now(); let steep = 0, land = 0;
  while (w.tick < years * YEAR) {
    w.tick++; const s = w.tick % SEASON; if (!s) w['flood'](); if (s < STAGES) w['reshape'](w.geo!, s); if (w.tick % BEAT === OFF) w.craters!.step(w); if (w.tick % DAY >= 100) { const was = w.waters!.fresh, e = w.terrain.elevation; w.quakes!.step(w); if (w.terrain.elevation !== e) { const now = w.waters!.fresh; for (let i = 0; i < e.length; i++) { if (was[i] && w.terrain.elevation[i]! > e[i]!) toes++; if (now[i] === 2 && was[i] !== 2) wet++; } } } if (w.quakes!.last?.at === w.tick && w.quakes!.last.force >= 3) n.sentidos!++;
    for (const e of w.events.splice(0)) if (WHAT.includes(e.type)) { n[e.type] = (n[e.type] ?? 0) + 1; for (const k of ['derrocadas', 'casas', 'grande']) if (e.data[k]) sum[`${e.type} ${k}`] = (sum[`${e.type} ${k}`] ?? 0) + +e.data[k]!; if (e.type !== 'terramoto' || e.data.grande) told.push(`${(e.tick / YEAR).toFixed(0)}: ${narrate(e)!.text}`); }
    if (w.tick % (50 * YEAR) === 0) { const e = w.terrain.elevation; for (let i = TW; i < TW * (TH - 1); i++) if (e[i]! > w.sea) { land++; if (Math.max(e[i]! - e[i + 1]!, e[i]! - e[i - 1]!, e[i]! - e[i + TW]!, e[i]! - e[i - TW]!) > STEEP) steep++; } }
  }
  console.log(seed, JSON.stringify(n), JSON.stringify(sum), `casas de rio tapadas ${toes}, casas novas de lago ${wet}`, `íngremes ${(steep / land * 100).toFixed(1)}%`, `${((Date.now() - t0) / 1000).toFixed(0)}s`); for (const t of told.slice(0, 9)) console.log('  ', t);
}
