// Só a rocha, sem ninguém: que terra fazem as placas, os vulcões e o mar que desce. Uso: MUNDO=2 TERRA=mar node src/rock-try.ts <semente> <anos> [cada]
import { DAY, SEASON, TH, TW, YEAR } from './engine/config.ts'; import { STAGES } from './engine/geography.ts'; import { BEAT, OFF } from './engine/craters.ts'; import { World } from './engine/world.ts';
const seed = +(process.argv[2] ?? 1), years = +(process.argv[3] ?? 300), each = +(process.argv[4] ?? 75), w = new World(seed, false, 2); w.spontaneous = false; w.shatter(); w.crack(); w.rise(); w.trees = [];
const count: Record<string, number> = {}, t = Date.now(), show = (): void => {
  const e = w.terrain.elevation, seen = new Set<number>(), sizes: number[] = []; for (let i = 0; i < e.length; i++) { if (e[i]! <= w.sea || seen.has(i)) continue; const l = [i]; seen.add(i); for (const j of l) for (const k of [j - 1, j + 1, j - TW, j + TW]) if (e[k]! > w.sea && !seen.has(k)) { seen.add(k); l.push(k); } sizes.push(l.length); }
  console.log(`ano ${Math.floor(w.tick / YEAR)}: terra ${(sizes.reduce((a, v) => a + v, 0) / e.length * 100).toFixed(1)}%, ilhas com mais de 20 casas: ${sizes.filter((s) => s > 20).sort((a, b) => b - a).join(' ')}; mais alto ${Math.max(...e).toFixed(2)}; vulcões vivos ${w.craters!.all.filter((v) => v.dead < 0).length} de ${w.craters!.all.length}`);
  for (let y = 0; y < TH; y += 4) { let l = ''; for (let x = 0; x < TW; x += 2) { const v = Math.max(e[y * TW + x]!, e[(y + 2) * TW + x] ?? 0); l += v > w.sea + 0.25 ? '▲' : v > w.sea ? '#' : v > w.sea - 0.1 ? ':' : ' '; } console.log(l); }
};
show(); while (w.tick < years * YEAR) { w.tick++; const s = w.tick % SEASON; if (!s) w['flood'](); if (s < STAGES) w['reshape'](w.geo!, s); if (w.tick % BEAT === OFF) w.craters!.step(w); void DAY; for (const e of w.events.splice(0)) count[e.type] = (count[e.type] ?? 0) + 1; if (w.tick % (each * YEAR) === 0) show(); }
console.log(JSON.stringify(count), ((Date.now() - t) / 1000).toFixed(0), 's');
