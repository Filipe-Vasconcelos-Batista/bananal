import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { Worker } from 'node:worker_threads';
import { WebSocketServer, type WebSocket } from 'ws';
import { census, memory } from './census.ts';
import { dateOf, narrate } from './chronicle.ts';
import { waysOfLife } from './ways.ts';
import { OPEN, DAY, H, SEASON, SIZE, TH, TILE, TW, W, YEAR } from './engine/config.ts';
import { F, MEAN, meanFlora } from './engine/flora.ts';
import { EXTRA } from './engine/extra.ts';
import { ERAS, LONGEST, SHORTEST } from './engine/eras.ts';
import { RAIN } from './engine/rain.ts';
import { decodeGenome, encodeGenome, G, GENES, INPUTS, OUTPUTS } from './engine/genome.ts';
import { kitGenes, killShares } from './engine/attacks.ts';
import { cleaningStats } from './engine/cleaning.ts';
import { larderStats } from './engine/larder.ts';
import { sharedPart } from './engine/company.ts';
import { partOf } from './engine/depths.ts';
import { partOf as shareIn } from './engine/burrows.ts';
import { SWIMMER } from './engine/brine.ts';
import { bodyOf, glossary } from './glossary.ts';
import { FIRST } from './engine/origin.ts';
import { descent } from './descent.ts';
import { dig, timeline } from './ages.ts';
import { reign } from './dynasty.ts';
import { trades } from './trades.ts';
import { ask, due, newsOf } from './instincts.ts';
import { gazette } from './gazette.ts';
import { asked, welcome } from './newcomers.ts';
import { Islands, slug } from './islands.ts';
import { hashSeed } from './engine/rng.ts';
import { GLOBE } from './engine/round.ts';
import { CLIMATE, World, type Command } from './engine/world.ts';
import { birthMap, courses, encodeBrood, encodeDams, encodeSeaAir, encodePools, encodeFights, encodeFilm, encodeFishing, encodeFrame, encodeGlances, encodeHeat, encodeHoles, encodeLunges, encodeMarks, encodeMounds, encodeSeams, encodeTremor, encodeHunts, encodeShoals, encodeLeaves, encodeLines, encodeLodged, encodeShapes, encodeSprings, lineStats, encodeLight, encodeSizes, encodeWinter, encodeCones, encodeSick, encodeSwarms, encodeCraters, encodeVolcano, GRAIN, grassStats, grazing, Ground, Lawn, leafStats, lightStats, nightStats, oldBeds, swarmStats, Tufts, Woods } from './frame.ts';
import { progress } from './progress.ts';
import { inventions } from './inventions.ts';
import { museum } from './museum.ts';
import { Pedigree } from './pedigree.ts';
import { tileAt } from './engine/terrain.ts';
import { count as tally, Kept, meansOf, noToll, type Span, sownOf, type Toll, treesOf } from './lifespan.ts';
import { ranges, wanderings } from './ranges.ts';
import { measure, river } from './river.ts';
import { sidesOf } from './sides.ts';
import { skill } from './skill.ts';
import { encodeSheet, sheet, trail } from './atlas.ts';
import { STAT_EVERY, Store } from './store.ts';

const env = process.env;
const PORT = Number(env.PORT ?? 8000), DATA = env.DATA_DIR ?? '/data', WEB = env.WEB_DIR ?? '/app/web';
const HOSTS = new Set((env.ALLOWED_HOSTS ?? 'localhost,127.0.0.1').split(',').map((h) => h.trim()));
const SPEEDS = [0, 1, 4, 16, 64];
const CARE = env.CUIDADO === '1', FLORA = env.FLORA === '1';

mkdirSync(DATA, { recursive: true });
const islands = new Islands(DATA, slug(env.ILHA ?? '') || 'natal-2026');
let kept = new Kept(), toll: Toll = noToll(), span: Span | null = null;
let store!: Store, world!: World, pedigree!: Pedigree, ground!: Ground, lawn!: Lawn, woods!: Woods, tufts!: Tufts, birth: ReturnType<typeof birthMap> | null = null, landRev = 0, waiting = 0;
/** Se a página ainda mostra alguma casa a arder. */
let burning = false;
let speed = SPEEDS.includes(Number(env.VELOCIDADE)) ? Number(env.VELOCIDADE) : 4;
/** As regras só contam para uma ilha que nasce agora. Depois pertencem-lhe, e voltam com ela. */
function openIsland(name: string, rules: { climate?: boolean; flora?: boolean; sorts?: boolean; tide?: boolean; rain?: boolean; breath?: boolean; wings?: boolean; armour?: boolean; attacks?: boolean; eras?: boolean; weight?: boolean; buoy?: boolean; seeds?: boolean; wind?: boolean; slips?: boolean; taste?: boolean; minds?: boolean; insects?: boolean; rivers?: boolean; encounters?: boolean; geography?: boolean; courtship?: boolean; grass?: boolean; company?: boolean; nights?: boolean; deep?: boolean; leaves?: boolean; burrows?: boolean; wide?: boolean; marks?: boolean; volcano?: boolean; craters?: boolean; quakes?: boolean; seaAir?: boolean; cleaning?: boolean; origin?: boolean; flesh?: boolean; quality?: boolean; stomach?: boolean; warmth?: boolean; perfume?: boolean; childhood?: boolean; alone?: boolean; seabirds?: boolean; sea?: boolean; bare?: boolean; gradual?: boolean; springs?: boolean; naked?: boolean; pioneer?: boolean; guise?: boolean; display?: boolean; flavours?: boolean; brush?: boolean; dung?: boolean; ambush?: boolean; outcry?: boolean; noise?: boolean; shout?: boolean; fire?: boolean; feast?: boolean; unripe?: boolean; clearings?: boolean; lodgers?: boolean; saplings?: boolean; mangroves?: boolean; guards?: boolean; pollen?: boolean; gloom?: boolean; winter?: boolean; cones?: boolean; paced?: boolean; tussock?: boolean; mills?: boolean; dams?: boolean; tuning?: boolean; raising?: boolean; lasting?: boolean; fondness?: boolean; giants?: boolean; kinfolk?: boolean; sieve?: boolean; sharing?: boolean; gulp?: boolean; anchors?: boolean; reef?: boolean; atolls?: boolean; trunks?: boolean; repaying?: boolean; torpor?: boolean; fame?: boolean; defending?: boolean; ward?: boolean; tending?: boolean; moult?: boolean; pair?: boolean; nursery?: boolean; eggs?: boolean; beetles?: boolean; webs?: boolean; rasp?: boolean; gore?: boolean; gas?: boolean; small?: boolean; thrives?: boolean; parents?: boolean; shape?: boolean; poison?: boolean; atOnce?: boolean; ebb?: boolean; moon?: boolean; fish?: boolean; salts?: boolean; frost?: boolean; crust?: boolean; peaks?: boolean; sleep?: boolean; larder?: boolean; light?: boolean; equator?: boolean; /** anos de uma volta das eras, se não forem os do costume */ turn?: number } = {}): void {
  // Abre a nova antes de largar a antiga: se falhar, a que está aberta continua.
  const next = new Store(join(DATA, `${name}.db`)), saved = next.restore(), flora = FLORA || (saved ? !!saved.flora : !!rules.flora || !!rules.sorts || !!rules.leaves || !!rules.light || !!rules.perfume || !!rules.flavours || !!rules.outcry || !!rules.poison || !!rules.feast || !!rules.unripe || !!rules.saplings || !!rules.mangroves || !!rules.guards || !!rules.winter || !!rules.cones || !!rules.pollen), nextWorld = saved ? World.load(saved) : new World(hashSeed(name), true, flora && (rules.sorts || rules.light || rules.perfume || rules.flavours || rules.outcry || rules.poison || rules.saplings || rules.mangroves || rules.guards || rules.winter || rules.cones || rules.pollen) ? 2 : flora, !!rules.tide && SIZE === 1);
  if (!saved && rules.rain) nextWorld.rain = RAIN;
  if (!saved && (rules.weight || rules.buoy)) nextWorld.weight = true;
  if (!saved && rules.buoy) nextWorld.float();
  if (!saved && rules.seeds) nextWorld.swallow();
  if (!saved && rules.wind) nextWorld.gale();
  if (!saved && rules.perfume) nextWorld.scented();
  if (!saved && rules.flavours) nextWorld.savour();
  if (!saved && rules.slips) nextWorld.slips = true;
  if (!saved && (rules.climate || rules.eras)) nextWorld.climate = { force: CLIMATE, years: 0, told: false, ...(rules.eras && { eras: rules.turn ?? ERAS }) };
  // O equador conta a terra que há, e os rios dependem dele: tem de vir antes deles.
  if (!saved && rules.equator) nextWorld.tropics();
  if (!saved && rules.breath) nextWorld.breath = nextWorld.breathMutates = true;
  if (!saved && rules.wings) nextWorld.wings = nextWorld.wingsMutate = true;
  if (!saved && rules.taste) nextWorld.deceive();
  if (!saved && rules.armour) nextWorld.armour = nextWorld.armourMutates = true;
  if (!saved && rules.attacks) nextWorld.attacks = nextWorld.attacksMutate = true;
  if (!saved && rules.minds) nextWorld.minds = nextWorld.mindsMutate = true;
  if (!saved && rules.insects) nextWorld.hive();
  if (!saved && rules.rivers) { nextWorld.irrigate(); nextWorld.salty = true; }
  if (!saved && rules.encounters) nextWorld.acquaint();
  if (!saved && (rules.geography || rules.crust)) nextWorld.mould();
  if (!saved && rules.courtship) nextWorld.choose();
  if (!saved && rules.grass) nextWorld.pasture();
  if (!saved && rules.company) nextWorld.band();
  if (!saved && rules.nights) nextWorld.darken();
  if (!saved && rules.deep) nextWorld.deepen();
  if (!saved && rules.leaves) nextWorld.leaf();
  if (!saved && rules.outcry) nextWorld.cryOut();
  if (!saved && rules.light) nextWorld.crowd();
  if (!saved && rules.burrows) nextWorld.burrow();
  if (!saved && rules.wide && nextWorld.burrows) nextWorld.widenHoles();
  if (!saved && rules.marks) nextWorld.mark();
  if (!saved && rules.volcano) nextWorld.kindle();
  // Um mundo que nasce só mar tem o chão partido em placas: são elas que dizem onde a terra há de aparecer. E sem placas o chão não treme.
  if (!saved && (OPEN || rules.quakes)) nextWorld.shatter();
  if (!saved && rules.craters) nextWorld.crack();
  if (!saved && rules.quakes) nextWorld.tremble();
  if (!saved && rules.cleaning) nextWorld.infest();
  if (!saved && rules.origin) nextWorld.level();
  if (!saved && rules.flesh) nextWorld.thrift();
  if (!saved && rules.gradual) nextWorld.delay([...(rules.stomach ? ['estomago' as const] : []), ...(rules.warmth ? ['calor' as const] : []), ...(rules.quality ? ['qualidade' as const] : [])]);
  if (!saved && rules.quality && !rules.gradual) nextWorld.nourish();
  if (!saved && rules.stomach && !rules.gradual) nextWorld.satiate();
  if (!saved && rules.warmth && !rules.gradual) nextWorld.warm();
  if (!saved && rules.guise) nextWorld.blend();
  if (!saved && rules.display) nextWorld.flaunt();
  if (!saved && rules.shape) nextWorld.sculpt();
  if (!saved && rules.ambush) nextWorld.lurk();
  if (!saved && rules.brush) nextWorld.overgrow();
  if (!saved && rules.dung) nextWorld.manure();
  if (!saved && rules.noise) nextWorld.hark();
  if (!saved && rules.shout) nextWorld.speak();
  if (!saved && rules.fire) nextWorld.ignite();
  if (!saved && rules.feast) nextWorld.revel();
  if (!saved && rules.unripe) nextWorld.toughen();
  if (!saved && rules.clearings) nextWorld.clear();
  if (!saved && rules.lodgers) nextWorld.lodge();
  if (!saved && rules.saplings) nextWorld.raise();
  if (!saved && rules.mangroves) nextWorld.silt();
  if (!saved && rules.guards) nextWorld.seep();
  if (!saved && rules.pollen) nextWorld.pollinate();
  if (!saved && rules.gloom) nextWorld.overshade();
  if (!saved && rules.winter) nextWorld.overwinter();
  if (!saved && rules.cones) nextWorld.seal();
  if (!saved && rules.paced) nextWorld.dawdle();
  if (!saved && rules.tussock) { if (!nextWorld.grass) nextWorld.pasture(); nextWorld.bristle(); }
  if (!saved && rules.mills) { if (!nextWorld.grass) nextWorld.pasture(); if (!nextWorld.tussock) nextWorld.bristle(); nextWorld.grind(); }
  if (!saved && rules.dams) { if (!nextWorld.rivers) { nextWorld.irrigate(); nextWorld.salty = true; } nextWorld.embank(); }
  if (!saved && rules.tuning) nextWorld.attune();
  if (!saved && rules.raising) nextWorld.foster();
  if (!saved && rules.lasting) nextWorld.outlast();
  if (!saved && rules.small) nextWorld.belittle();
  if (!saved && rules.thrives && nextWorld.raising) nextWorld.thrive();
  if (!saved && rules.parents) nextWorld.apprentice();
  if (!saved && rules.fondness) nextWorld.cherish();
  if (!saved && rules.giants) nextWorld.loom();
  if (!saved && rules.sharing) nextWorld.divvy();
  if (!saved && rules.repaying && nextWorld.sharing) nextWorld.reckonUp();
  if (!saved && rules.fame && nextWorld.sharing) nextWorld.heed();
  if (!saved && rules.defending && nextWorld.sharing) nextWorld.standUp();
  if (!saved && rules.nursery) nextWorld.gestate();
  if (!saved && rules.eggs && nextWorld.nursery) nextWorld.layEggs();
  if (!saved && rules.ward && nextWorld.sharing && (nextWorld.larder || nextWorld.nursery?.eggs)) nextWorld.watchOver();
  if (!saved && rules.tending && nextWorld.raising) nextWorld.tendTo();
  if (!saved && rules.moult) nextWorld.metamorphose();
  if (!saved && rules.pair && nextWorld.tending) nextWorld.pairUp();
  if (!saved && rules.anchors) nextWorld.moor();
  if (!saved && rules.rasp && nextWorld.anchors) nextWorld.roughen();
  if (!saved && rules.reef && nextWorld.anchors) nextWorld.cement();
  if (!saved && rules.atolls && nextWorld.reef) nextWorld.reach(); if (!saved && rules.trunks) nextWorld.founder();
  if (!saved && rules.kinfolk) nextWorld.adopt();
  if (!saved && rules.gore) nextWorld.bleed();
  if (!saved && rules.gas) nextWorld.swelter();
  if (!saved && rules.poison) nextWorld.taint();
  if (!saved && rules.atOnce) nextWorld.unison();
  if (!saved && rules.sleep) nextWorld.tuck();
  if (!saved && rules.torpor && nextWorld.sleep) nextWorld.numbDown();
  if (!saved && (rules.ebb || rules.moon)) nextWorld.swash();
  if (!saved && rules.moon) nextWorld.wax();
  if (!saved && rules.frost) nextWorld.frost();
  if (!saved && rules.crust) nextWorld.rise();
  if (!saved && rules.peaks) nextWorld.summits();
  if (!saved && rules.childhood) nextWorld.rear();
  if (!saved && rules.alone) nextWorld.alone = true;
  // A terra nua precisa das fontes, e as fontes de que a vida comece no mar.
  const wells = !!(rules.springs || rules.naked);
  if (!saved && (rules.sea || rules.bare || wells)) nextWorld.spring(!!rules.bare);
  // Os cardumes vivos e os sais precisam das algas do mar, e por isso só vêm depois delas.
  if (!saved && rules.fish) nextWorld.school();
  if (!saved && rules.sieve && nextWorld.soup) nextWorld.sift();
  if (!saved && rules.gulp && nextWorld.sieve) nextWorld.gape();
  if (!saved && rules.salts) nextWorld.brew();
  if (!saved && rules.seabirds) nextWorld.skim();
  if (!saved && rules.larder) nextWorld.hoard();
  if (!saved && wells) nextWorld.well();
  if (!saved && rules.naked) nextWorld.strip();
  if (!saved && rules.naked && rules.pioneer) nextWorld.pioneer();
  if (!saved && rules.seaAir) nextWorld.aerate();
  if (!saved && rules.beetles && nextWorld.insects && nextWorld.dung) nextWorld.scarab();
  if (!saved && rules.webs && nextWorld.insects) nextWorld.spin();
  nextWorld.parasites = env.PARASITAS === '1';
  nextWorld.care = nextWorld.careMutates = CARE;
  nextWorld.flora = flora;
  if (store) { keep(); store.close(); }
  store = next; world = nextWorld; toll = noToll(); kept = new Kept(); span = store.span(world.tick); world.passed = (c, cause) => { tally(toll, world.tick - c.born, cause); kept.pass(toll, c, world.tick, world.byId); }; ground = new Ground(world); lawn = new Lawn(world); woods = new Woods(world); tufts = new Tufts(world); landRev = world.landRev; waiting = world.dawn?.next.length ?? 0; birth = world.geo ? birthMap(world) : null; pedigree = new Pedigree(world, saved ? store.pedigree() : []); islands.open(name);
  if (!saved) world.events.push({ tick: 0, type: 'princípio', data: { so_mar: OPEN ? 1 : 0, disfarce: nextWorld.guise ? 1 : 0, mostrar: nextWorld.display ? 1 : 0, sabores: nextWorld.flavours ? 1 : 0, mato: nextWorld.brush ? 1 : 0, estrume: nextWorld.dung ? 1 : 0, emboscada: nextWorld.ambush ? 1 : 0, socorro: nextWorld.outcry ? 1 : 0, barulho: nextWorld.noise ? 1 : 0, grito: nextWorld.shout ? 1 : 0, fogo: nextWorld.fire ? 1 : 0, festa: nextWorld.feast ? 1 : 0, travo: nextWorld.unripe ? 1 : 0, clareira: nextWorld.clearings ? 1 : 0, hospedes: nextWorld.lodgers ? 1 : 0, crescer: nextWorld.saplings ? 1 : 0, mangal: nextWorld.mangroves ? 1 : 0, guardas: nextWorld.guards ? 1 : 0, polen: nextWorld.pollen ? 1 : 0, sombra: nextWorld.gloom ? 1 : 0, inverno: nextWorld.winter ? 1 : 0, pinhas: nextWorld.cones ? 1 : 0, ritmo: nextWorld.paced ? 1 : 0, rijeza: nextWorld.tussock ? 1 : 0, mos: nextWorld.mills ? 1 : 0, represas: nextWorld.dams ? 1 : 0, afinar: nextWorld.tuning ? 1 : 0, criar: nextWorld.raising ? 1 : 0, pequenos: nextWorld.raising?.small ? 1 : 0, medrar: nextWorld.raising?.thrives ? 1 : 0, durar: nextWorld.lasting ? 1 : 0, gostar: nextWorld.fondness ? 1 : 0, gigantes: nextWorld.giants ? 1 : 0, familia: nextWorld.kinfolk ? 1 : 0, coar: nextWorld.sieve ? 1 : 0, repartir: nextWorld.sharing ? 1 : 0, engolir: nextWorld.gulp ? 1 : 0, prender: nextWorld.anchors ? 1 : 0, recifes: nextWorld.reef ? 1 : 0, atois: nextWorld.reef?.growth ? 1 : 0, troncos: nextWorld.trunks ? 1 : 0, retribuir: nextWorld.repaying ? 1 : 0, hibernar: nextWorld.torpor ? 1 : 0, fama: nextWorld.fame ? 1 : 0, defender: nextWorld.defending ? 1 : 0, vigiar: nextWorld.ward ? 1 : 0, zelar: nextWorld.tending ? 1 : 0, metamorfose: nextWorld.moult ? 1 : 0, casal: nextWorld.tending?.pair ? 1 : 0, largas: nextWorld.burrows?.wide ? 1 : 0, gestacao: nextWorld.nursery ? 1 : 0, ovos: nextWorld.nursery?.eggs ? 1 : 0, escaravelhos: nextWorld.beetles ? 1 : 0, teias: nextWorld.webs ? 1 : 0, raspar: nextWorld.rasp ? 1 : 0, ferida: nextWorld.gore ? 1 : 0, estufa: nextWorld.gas ? 1 : 0, pais: nextWorld.upbringing ? 1 : 0, forma: nextWorld.shape ? 1 : 0, veneno: nextWorld.poison ? 1 : 0, juntos: nextWorld.atOnce ? 1 : 0, sono: nextWorld.sleep ? 1 : 0, mares: nextWorld.ebb ? 1 : 0, luas: nextWorld.moon ? 1 : 0, peixe: nextWorld.depths?.fish ? 1 : 0, sais: nextWorld.salts ? 1 : 0, gelo: nextWorld.strains ? 1 : 0, serras: nextWorld.crust ? 1 : 0, cumes: nextWorld.peaks ? 1 : 0, poucos: nextWorld.dawn ? 1 : 0, celula: nextWorld.brine?.bare ? 1 : 0, clima: nextWorld.climate ? 1 : 0, eras: nextWorld.climate?.eras ? 1 : 0, equador: nextWorld.climate?.equator ? 1 : 0, peso: nextWorld.weight ? 1 : 0, boia: nextWorld.buoy ? 1 : 0, barriga: nextWorld.seeds ? 1 : 0, vento: nextWorld.air ? 1 : 0, perfume: nextWorld.perfume ? 1 : 0, copia: nextWorld.slips ? 1 : 0, flora: flora ? 1 : 0, tipos: nextWorld.floraVersion === 2 ? 1 : 0, mar: nextWorld.tide ? 1 : 0, ilhas: nextWorld.isles.length, chuva: nextWorld.rain ? 1 : 0, folego: nextWorld.breath ? 1 : 0, asas: nextWorld.wings ? 1 : 0, engana: nextWorld.taste ? 1 : 0, carapaca: nextWorld.armour ? 1 : 0, ataques: nextWorld.attacks ? 1 : 0, cerebro: nextWorld.minds ? 1 : 0, insetos: nextWorld.insects ? 1 : 0, sede: nextWorld.rivers ? 1 : 0, salgada: nextWorld.salty ? 1 : 0, encontros: nextWorld.encounters ? 1 : 0, terra: nextWorld.geo ? 1 : 0, par: nextWorld.courtship ? 1 : 0, erva: nextWorld.grass ? 1 : 0, bando: nextWorld.company ? 1 : 0, noite: nextWorld.nights ? 1 : 0, fundo: nextWorld.depths ? 1 : 0, folhas: nextWorld.leaves ? 1 : 0, tocas: nextWorld.burrows ? 1 : 0, cheiro: nextWorld.marks ? 1 : 0, vulcao: nextWorld.volcano ? 1 : 0, vulcoes: nextWorld.craters ? 1 : 0, sismos: nextWorld.quakes ? 1 : 0, ar: nextWorld.seaAir ? 1 : 0, limpeza: nextWorld.cleaning ? 1 : 0, origem: nextWorld.origin ? 1 : 0, corpo: nextWorld.flesh ? 1 : 0, qualidade: nextWorld.quality ? 1 : 0, estomago: nextWorld.stomach ? 1 : 0, calor: nextWorld.warmth ? 1 : 0, infancia: nextWorld.childhood ? 1 : 0, sozinha: nextWorld.alone ? 1 : 0, avesmar: nextWorld.seabirds ? 1 : 0, berco: nextWorld.brine ? 1 : 0, fontes: nextWorld.springs?.wells.length ?? 0, nua: nextWorld.verdure ? 1 : 0, despensa: nextWorld.larder ? 1 : 0, luz: nextWorld.thicket ? 1 : 0 } });
  if (saved) { const fresh = welcome(world, asked(env.JUNTAR, name)); if (fresh.length) console.log(`Regras novas em "${name}": ${fresh.join(', ')}.`); }
  // Um século que ninguém contou, por a ilha ser mais velha do que este costume, conta-se à chegada.
  const due = Math.floor(world.tick / YEAR / 100) * 100;
  if (due && (store.lastOf('século') ?? -1) < due * YEAR) century(due);
  if (!store.ages().length && world.tick > 30 * YEAR) dig(store, world.tick);
  drain(); keep();
  console.log(`Ilha "${name}": ${saved ? `retomada no ${dateOf(world.tick)}` : 'criada agora'}, ${world.creatures.length} habitantes.`);
}
function keep(): void {
  store.save(world.save());
  pedigree.watch(world); pedigree.prune(world); store.savePedigree(pedigree.save());
  islands.note({ nome: islands.current, quando: dateOf(world.tick), bichos: world.creatures.length, especies: [...world.species.values()].filter((s) => s.recognised).length, visto: Date.now() });
}

// ---------- HTTP ----------
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
/** Recusa outros nomes de anfitrião: impede que um site qualquer mexa na ilha através do browser. */
const trusted = (req: IncomingMessage): boolean => HOSTS.has((req.headers.host ?? '').replace(/:\d+$/, ''));

const server = createServer(async (req, res) => {
  const json = (v: unknown) => { res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); };
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('content-security-policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'");
  if (!trusted(req)) { res.writeHead(403); res.end('anfitrião não autorizado'); return; }
  if (req.method !== 'GET') { res.writeHead(405); res.end(); return; }
  try {
    const url = new URL(req.url ?? '/', 'http://ilha'), q = (k: string, d: number, max: number) => {
      const v = Number(url.searchParams.get(k) ?? d); return Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : d;
    };
    if (url.pathname === '/saude') return json({ ok: true, tick: world.tick });
    const find = url.searchParams.get('procura')?.trim().slice(0, 60);
    if (url.pathname === '/api/cronica') return json((find ? store.search(find) : store.entries(q('antes', 2 ** 50, 2 ** 50), q('limite', 60, 200), q('peso', 1, 3))).map((e) => ({ ...e, date: dateOf(e.tick) })));
    if (url.pathname === '/api/especies') {
      const living = [...world.species.values()].filter((s) => s.recognised).map((s) => s.id);
      const rows = store.species(living, q('escolhida', 0, 2 ** 50)).map(({ genome, ...s }) => {
        const live = world.species.get(s.id), g = decodeGenome(genome);
        return { ...s, count: live?.count ?? 0, peak: live?.peak ?? s.peak, look: { size: Math.min(1, world.adult(g)), diet: g[G.diet], aqua: g[G.aqua], hue: g[G.hue], pattern: g[G.pattern], wings: g[G.wings], shell: g[G.shell], teeth: g[G.teeth], dive: g[G.dive], dig: g[G.dig], ...(world.attacks && { kit: kitGenes(g) }), ...(world.nights && { night: g[G.night] }), ...(world.leaves && { neck: g[G.neck] }), ...(world.brine && { legs: g[G.legs] }) } };
      });
      return json({ total: store.speciesTotal(), rows, roots: store.roots(living) });
    }
    if (url.pathname === '/api/familia') { pedigree.watch(world); return json(pedigree.family(world, q('id', 0, 2 ** 50))); }
    if (url.pathname === '/api/glossario') return json(glossary(store, world, islands.current));
    if (url.pathname === '/api/notaveis') return json(world.notables());
    if (url.pathname === '/api/ilhas') return json({ atual: islands.current, ilhas: islands.list(), volta: world.globe });
    if (url.pathname === '/api/filme') { res.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' }); res.end(store.reel()); return; }
    if (url.pathname === '/api/atlas') return json(url.searchParams.has('quando') ? sheet(store, q('quando', 0, 2 ** 50), !!world.verdure) : { folhas: store.charted(), agora: world.tick, volta: world.globe, ilha: islands.current });
    // As duas partes do filme do mundo saem como estão guardadas: quem as abre é a página, e a ilha não faz contas nenhumas.
    if (url.pathname === '/api/atlas/folha' || url.pathname === '/api/filme/antes') { const body = url.pathname === '/api/filme/antes' ? store.early() : store.sheet(q('quando', 0, 2 ** 50)); if (!body) throw new Error('não existe'); res.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); return; }
    if (url.pathname === '/api/atlas/caminho') return json(trail(store, q('especie', 0, 2 ** 50)));
    if (url.pathname === '/api/rio') return json(river(store, world, q('anos', 0, 2 ** 30)));
    if (url.pathname === '/api/faixas') return json(wanderings(store, world, q('anos', 0, 2 ** 30)));
    if (url.pathname === '/api/memoria') return json(memory(store, world));
    if (url.pathname === '/api/museu') return json(museum(store, world));
    if (url.pathname === '/api/arvore') return json(descent(store, world, q('anos', 0, 2 ** 30), q('ate', 1200, 3000)));
    if (url.pathname === '/api/invencoes') return json(inventions(store, world));
    if (url.pathname === '/api/passos') return json({ ilha: islands.current, ...progress(store, world) });
    if (url.pathname === '/api/eras') return json({ ilha: islands.current, eras: timeline(store, world.tick) });
    if (url.pathname === '/api/gazeta') return json({ ilha: islands.current, ...gazette(store, world, q('decada', 0, 2 ** 30)) });
    if (url.pathname === '/api/livro') {
      const now = Math.floor(world.tick / YEAR) + 1, to = Math.max(1, q('ate', now, now)), from = Math.max(1, to - 29, Math.min(to, q('de', Math.max(1, to - 9), now)));
      return json({ ilha: islands.current, now, from, to, entries: store.between((from - 1) * YEAR, to * YEAR + 1).map((e) => {
        // O balanço escreve-se no primeiro instante do ano seguinte, mas pertence ao ano que fecha.
        const closing = e.type === 'ano'; return { ...e, year: Math.floor(e.tick / YEAR) + (closing ? 0 : 1), date: closing ? 'fim do ano' : dateOf(e.tick) };
      }).filter((e) => e.year >= from && e.year <= to) });
    }
    if (url.pathname === '/api/mudanca') {
      const id = q('id', 0, 2 ** 50), row = store.speciesById(id), alive = world.creatures.filter((c) => c.species === id);
      const body = (g: ArrayLike<number>) => bodyOf(world, g);
      const all = alive.map((c) => body(c.genome));
      const founder = row ? body(decodeGenome(row.genome)) : null;
      return json({ founder, now: alive.length ? founder?.map((_, i) => all.reduce((s, g) => s + g[i]!, 0) / alive.length) ?? null : null });
    }
    if (url.pathname === '/api/historico') return json(store.stats());
    if (url.pathname === '/api/decadas') return json(store.decades());
    const path = normalize(url.pathname === '/' || url.pathname === '/livro' || url.pathname === '/glossario' || url.pathname === '/gazeta' || url.pathname === '/eras' || url.pathname === '/globo' || url.pathname === '/terra' || url.pathname === '/descobertas' || url.pathname === '/filme' || url.pathname === '/tv' || url.pathname === '/comando' ? '/index.html' : decodeURIComponent(url.pathname));
    const type = MIME[extname(path)];
    if (!type || path.includes('..')) throw new Error('não existe');
    const body = await readFile(join(WEB, path));
    res.writeHead(200, { 'content-type': type, 'cache-control': path.startsWith('/assets/') ? 'max-age=31536000, immutable' : 'no-cache' });
    res.end(body);
  } catch { if (!res.headersSent) res.writeHead(404); res.end('não existe'); }
});

// ---------- WebSocket ----------
interface Client { ws: WebSocket; alive: boolean; follow: number; trees: number; rivers: number; land: number; /** de que terra são as rochas do mar que já tem */ rocks: number; /** que troncos afogados já tem */ trunks: number; lawn: number; woods: number; tufts: number; /** o último recado sobre o vulcão, e sobre os que nascem e morrem */ fire: string; vents: string; tremor: string; tokens: number }
const clients = new Set<Client>();
const wss = new WebSocketServer({ noServer: true, maxPayload: 8192 });
server.on('upgrade', (req, socket, head) => {
  let same = false;
  try { same = new URL(req.headers.origin ?? '').host === req.headers.host; } catch { /* origem inválida */ }
  if (!trusted(req) || !same || clients.size >= 20) { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, (ws) => join_(ws));
});
/** Quem não lê deixa de receber, em vez de encher a memória do servidor. */
const ready = (c: Client) => c.ws.readyState === 1 && c.ws.bufferedAmount < 500_000;
const send = (c: Client, v: unknown) => { if (ready(c)) c.ws.send(JSON.stringify(v)); };
const broadcast = (v: unknown) => { const s = JSON.stringify(v); for (const c of clients) if (ready(c)) c.ws.send(s); };
setInterval(() => { for (const c of clients) { if (!c.alive) { c.ws.terminate(); continue; } c.alive = false; c.ws.ping(); } }, 30_000).unref();

function join_(ws: WebSocket): void {
  const c: Client = { ws, alive: true, follow: 0, trees: -1, rivers: -1, land: 0, rocks: -1, trunks: -1, lawn: 0, woods: 0, tufts: 0, fire: '', vents: '', tremor: '', tokens: 20 };
  clients.add(c);
  ws.on('pong', () => { c.alive = true; });
  ws.on('close', () => clients.delete(c));
  ws.on('error', () => clients.delete(c));
  ws.on('message', (raw) => { try { handle(c, JSON.parse(raw.toString())); } catch { /* mensagem inválida: ignora-se */ } });
  send(c, hello()); c.land = ground.rev; c.lawn = lawn.rev; c.woods = woods.rev; c.tufts = tufts.rev;
  send(c, status());
  if (world.marks) send(c, { t: 'cheiros', v: encodeMarks(world) });
  if (match) send(c, match);
}
const hello = () => ({
    t: 'ola', ilha: islands.current, ...(GLOBE && { round: true }), grain: GRAIN, isles: world.isles, w: W, h: H, tw: TW, th: TH, tile: TILE, speeds: SPEEDS, genes: GENES, care: world.care, breath: world.breath, wings: world.wings, taste: !!world.taste, armour: world.armour, attacks: world.attacks, minds: world.minds, insects: !!world.insects, rivers: world.rivers, encounters: !!world.encounters, courtship: !!world.courtship, company: !!world.company, nights: !!world.nights, deep: !!world.depths, buoy: !!world.buoy, seeds: !!world.seeds, wind: !!world.air, leaves: !!world.leaves, light: !!world.thicket, burrows: !!world.burrows, marks: !!world.marks, cleaning: !!world.cleaning, larder: !!world.larder, climate: !!world.climate, eras: world.climate?.eras ?? null, equator: world.climate?.equator ?? null, rain: !!world.rain, flora: world.flora, tipos: world.flora && world.floraVersion === 2, sea: world.tide && world.sea, tide: world.tide && { top: world.tide.top, period: world.tide.period, split: world.tide.split }, inputs: [...INPUTS.map((n) => world.breath && n === 'bicho: brilho' ? 'cansaço' : n === 'acaso' && world.insects ? world.taste ? 'opinião' : 'enxame: opinião' : world.taste && n === 'acaso' ? 'planta: opinião' : world.rivers && n.startsWith('água ') ? n.replace('água', 'mar') : n), ...EXTRA.filter((e) => e.on(world)).map((e) => world.outcry ? e.name.replace('no vento: fruta', 'no vento: folha roída') : e.name)], outputs: OUTPUTS,
    geography: !!world.geo, born: birth, volcano: encodeVolcano(world), craters: encodeCraters(world), quakes: !!world.quakes, seaAir: !!world.seaAir, seams: encodeSeams(world), tremor: encodeTremor(world), origin: world.origin && (world.brine ? SWIMMER : FIRST), brine: !!world.brine, springs: encodeSprings(world), naked: !!world.verdure, pioneer: !!world.verdure?.first, bare: !!world.brine?.bare, guise: world.guise, display: !!world.display, flavours: !!world.flavours, brush: !!world.brush, dung: !!world.dung, mato: world.brush ? woods.look(world).pack() : null, rijeza: world.tussock ? tufts.look(world).pack() : null, tussock: !!world.tussock, mills: !!world.mills, dams: !!world.dams, tuning: !!world.tuning, raising: !!world.raising, lasting: !!world.lasting, fondness: !!world.fondness, giants: !!world.giants, kinfolk: !!world.kinfolk, sieve: !!world.sieve, sharing: !!world.sharing, gulp: !!world.gulp, anchors: !!world.anchors, reef: !!world.reef, atolls: !!world.reef?.growth, trunks: !!world.trunks, repaying: !!world.repaying, torpor: !!world.torpor, fame: !!world.fame, defending: !!world.defending, ward: !!world.ward, tending: !!world.tending, moult: !!world.moult, tunnels: !!world.tunnels, blight: !!world.blight, pair: !!world.tending?.pair, wide: !!world.burrows?.wide, nursery: !!world.nursery, eggs: !!world.nursery?.eggs, beetles: !!world.beetles, webs: !!world.webs, rasp: !!world.rasp, gore: !!world.gore, gas: !!world.gas, small: !!world.raising?.small, thrives: !!world.raising?.thrives, parents: !!world.upbringing, ambush: !!world.ambush, outcry: !!world.outcry, noise: !!world.noise, shout: !!world.shout, fire: !!world.fire, feast: !!world.feast, unripe: !!world.unripe, clearings: world.clearings, lodgers: !!world.lodgers, saplings: !!world.saplings, mangroves: !!world.mangroves, guards: !!world.guards, pollen: !!world.pollen, gloom: !!world.gloom, winter: !!world.winter, cones: !!world.cones, paced: world.paced, shape: !!world.shape, poison: !!world.poison, atOnce: !!world.atOnce, sleep: !!world.sleep, ebb: world.ebb, moon: !!world.moon, fish: !!world.depths?.fish, salts: !!world.salts, frost: !!world.strains, crust: world.crust, peaks: world.peaks, flesh: world.flesh, quality: world.quality, stomach: world.stomach, warmth: world.warmth, perfume: world.perfume, seabirds: !!world.seabirds, childhood: world.childhood, salty: world.salty, grass: !!world.grass, prado: world.grass || world.brine ? lawn.look(world).pack() : null, ...ground.look(world).pack(),
  });
// ---------- duelos ----------
interface Side { id: number; name: string }
interface Match { t: 'duelo'; a: Side; b: Side; rounds: { n: [number, number]; done: number }[]; over: boolean; failed: boolean }
let match: Match | null = null;
/** Se a espécie está viva lutam os membros de agora; se está extinta, luta o fundador. */
function squad(id: number): { side: Side; genomes: string[] } | null {
  const live = world.species.get(id), genomes = world.creatures.filter((x) => x.species === id).slice(0, 200).map((x) => encodeGenome(x.genome));
  if (live?.recognised && genomes.length) return { side: { id, name: live.name }, genomes };
  const row = store.speciesById(id);
  return row ? { side: { id, name: row.name }, genomes: [row.genome] } : null;
}
function startDuel(c: Client, ia: number, ib: number): void {
  if (match && !match.over) { send(c, { t: 'aviso', texto: 'Já há um duelo a decorrer.' }); return; }
  const a = squad(ia), b = squad(ib);
  if (!a || !b || ia === ib) { send(c, { t: 'aviso', texto: 'Escolhe duas espécies diferentes.' }); return; }
  const m: Match = { t: 'duelo', a: a.side, b: b.side, rounds: [0, 1, 2].map(() => ({ n: [60, 60], done: 0 })), over: false, failed: false };
  match = m;
  const worker = new Worker(new URL('./duel-worker.ts', import.meta.url), { workerData: { a: a.genomes, b: b.genomes, seed: hashSeed(`${ia}:${ib}:${world.tick}`), rounds: 3, care: world.care, breath: world.breath, wings: world.wings, taste: !!world.taste, armour: world.armour, attacks: world.attacks, minds: world.minds, insects: !!world.insects, rivers: world.rivers, encounters: !!world.encounters, courtship: !!world.courtship, grass: !!world.grass, company: !!world.company, nights: !!world.nights, deep: !!world.depths, leaves: !!world.leaves, burrows: !!world.burrows, marks: !!world.marks, cleaning: !!world.cleaning, sea: !!world.brine, larder: !!world.larder, stomach: world.stomach }, resourceLimits: { maxOldGenerationSizeMb: 128 } });
  worker.on('message', (p: { r: number; n: [number, number]; done: number }) => { m.rounds[p.r] = { n: p.n, done: p.done }; broadcast(m); });
  worker.on('error', (e) => { console.error('Duelo falhou:', e.message); m.failed = true; });
  worker.on('exit', () => { m.over = true; broadcast(m); });
  broadcast(m);
}
function handle(c: Client, m: Record<string, unknown>): void {
  // Só regista o pedido: a resposta sai com o próximo fotograma, por muitos pedidos que cheguem.
  if (m.t === 'seguir') { c.follow = Number.isInteger(m.id) ? m.id as number : 0; return; }
  if (c.tokens < 1) return;
  c.tokens--;
  if (m.t === 'duelo' && Number.isInteger(m.a) && Number.isInteger(m.b)) { startDuel(c, m.a as number, m.b as number); return; }
  if (m.t === 'ilha' && typeof m.nome === 'string') {
    const name = slug(m.nome);
    if (name === islands.current) return;
    if (!islands.canOpen(name)) { send(c, { t: 'aviso', texto: name ? 'Já há ilhas a mais.' : 'Esse nome não serve. Usa letras ou números.' }); return; }
    if (match && !match.over) { send(c, { t: 'aviso', texto: 'Espera que o duelo acabe.' }); return; }
    if ((m.geografia === true || m.vulcao === true || m.vulcoes === true || m.sismos === true || m.serras === true) && m.mar === true && !islands.list().some((i) => i.nome === name)) { send(c, { t: 'aviso', texto: `${m.vulcao === true ? 'O vulcão não se junta' : m.vulcoes === true ? 'Os vulcões não se juntam' : m.sismos === true ? 'Os terramotos não se juntam' : 'A terra que muda não se junta'} com o mar que sobe e desce. Escolhe só um.` }); return; }
    try { openIsland(name, { climate: m.clima === true, flora: m.flora === true, sorts: m.tipos === true, tide: m.mar === true, rain: m.chuva === true, breath: m.folego === true, wings: m.asas === true, armour: m.carapaca === true, attacks: m.ataques === true, eras: m.eras === true, weight: m.peso === true, buoy: m.boia === true, seeds: m.barriga === true, wind: m.vento === true, slips: m.copia === true, taste: m.engana === true, minds: m.cerebro === true, insects: m.insetos === true, rivers: m.sede === true, encounters: m.encontros === true, geography: m.geografia === true, courtship: m.par === true, grass: m.erva === true, company: m.bando === true, nights: m.noite === true, deep: m.fundo === true, leaves: m.folhas === true, burrows: m.tocas === true, wide: m.largas === true, marks: m.cheiro === true, volcano: m.vulcao === true, craters: m.vulcoes === true, quakes: m.sismos === true, seaAir: m.ar === true, cleaning: m.limpeza === true, origin: m.origem === true, flesh: m.corpo === true, quality: m.qualidade === true, stomach: m.estomago === true, warmth: m.calor === true, perfume: m.perfume === true, childhood: m.infancia === true && m.criar !== true && m.gostar !== true && m.pequenos !== true && m.fontes !== true && m.nua !== true, alone: m.sozinha === true, seabirds: m.avesmar === true, sea: m.berco === true, bare: m.celula === true, gradual: m.poucos === true, springs: m.fontes === true, naked: m.nua === true, pioneer: m.primeira === true, guise: m.disfarce === true, display: m.mostrar === true, flavours: m.sabores === true, brush: m.mato === true, dung: m.estrume === true, ambush: m.emboscada === true, outcry: m.socorro === true, noise: m.barulho === true, shout: m.grito === true, fire: m.fogo === true, feast: m.festa === true, unripe: m.travo === true, clearings: m.clareira === true, lodgers: m.hospedes === true, saplings: m.crescer === true, mangroves: m.mangal === true, guards: m.guardas === true, pollen: m.polen === true, gloom: m.sombra === true, winter: m.inverno === true, cones: m.pinhas === true, paced: m.ritmo === true, tussock: m.rijeza === true, mills: m.mos === true, dams: m.represas === true, tuning: m.afinar === true, raising: m.criar === true, lasting: m.durar === true, fondness: m.gostar === true, giants: m.gigantes === true, kinfolk: m.familia === true, sieve: m.coar === true, sharing: m.repartir === true, gulp: m.engolir === true, anchors: m.prender === true, reef: m.recifes === true, atolls: m.atois === true, trunks: m.troncos === true, repaying: m.retribuir === true, torpor: m.hibernar === true, fame: m.fama === true, defending: m.defender === true, ward: m.vigiar === true, tending: m.zelar === true, moult: m.metamorfose === true, pair: m.casal === true, nursery: m.gestacao === true, eggs: m.ovos === true, beetles: m.escaravelhos === true, webs: m.teias === true, rasp: m.raspar === true, gore: m.ferida === true, gas: m.estufa === true, small: m.pequenos === true, thrives: m.medrar === true, parents: m.pais === true, shape: m.forma === true, poison: m.veneno === true, atOnce: m.juntos === true, sleep: m.sono === true, ebb: m.mares === true, moon: m.luas === true, fish: m.peixe === true, salts: m.sais === true, frost: m.gelo === true, crust: m.serras === true, peaks: m.cumes === true, larder: m.despensa === true, light: m.luz === true, equator: m.equador === true, ...(Number.isInteger(m.volta) && +m.volta! >= SHORTEST && +m.volta! <= LONGEST && { turn: +m.volta! }) }); } catch (e) { console.error('Error ao abrir a ilha:', e); send(c, { t: 'aviso', texto: 'Não consegui abrir essa ilha.' }); return; }
    match = null; owed = 0;
    for (const o of clients) { o.follow = 0; o.trees = o.rivers = -1; }
    broadcast(hello()); for (const o of clients) { o.land = ground.rev; o.lawn = lawn.rev; o.woods = woods.rev; o.tufts = tufts.rev; } return;
  }
  if (m.t === 'velocidade' && SPEEDS.includes(m.v as number)) { speed = m.v as number; broadcast(status()); return; }
  const inside = Number.isFinite(m.x) && Number.isFinite(m.y) && +m.x! >= 0 && +m.x! < W && +m.y! >= 0 && +m.y! < H;
  let cmd: Command | null = null;
  if ((m.t === 'bananas' || m.t === 'tree' || m.t === 'plague') && inside) cmd = { type: m.t, x: +m.x!, y: +m.y! };
  if (m.t === 'name' && Number.isInteger(m.id) && typeof m.name === 'string') {
    const name = m.name.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 24);
    if (name) cmd = { type: 'name', id: m.id as number, name };
  }
  if (m.t === 'revive' && Number.isInteger(m.id)) {
    const s = store.speciesById(m.id as number);
    if (s && s.died !== null) cmd = { type: 'revive', id: s.id, name: s.name, genome: s.genome };
  }
  if (m.t === 'arrive' && typeof m.species === 'string' && typeof m.from === 'string' && typeof m.genome === 'string') {
    const species = m.species.replace(/[^\p{L} ]/gu, '').trim().slice(0, 40), from = m.from.replace(/[^\p{L}\p{N} -]/gu, '').trim().slice(0, 40);
    if (species && from) cmd = { type: 'arrive', species, from, genome: m.genome };
  }
  if (!cmd) return;
  if (!world.apply(cmd)) send(c, { t: 'aviso', texto: cmd.type === 'tree' ? world.verdure ? 'Aqui não dá: é água, ainda não há solo, ou está demasiado perto de outra bananeira.' : 'Aqui não dá: é água ou está demasiado perto de outra bananeira.' : cmd.type === 'plague' ? 'Aqui não pegou: não há bichos sãos por perto, ou já há doenças a mais na ilha.' : cmd.type === 'revive' ? 'A ilha está cheia. Tenta mais tarde.' : cmd.type === 'arrive' ? 'Não pôde entrar: o passaporte está estragado, a ilha está cheia ou o cérebro dele é grande demais para ela.' : 'Esse bicho já não está na ilha.' });
  drain();
  // Guarda já: em pausa o relógio não anda e o gesto do visitante perdia-se numa falha.
  keep();
}
const status = () => {
  const top = [...world.species.values()].filter((s) => s.recognised).sort((a, b) => b.count - a.count).slice(0, 12);
  return {
    t: 'estado', tick: world.tick, date: dateOf(world.tick), season: world.season, light: world.light, weather: world.weather, speed,
    pop: world.creatures.length, gen: world.maxGen, born: world.everBorn, trees: world.trees.length, tps: Math.round(tps), ...(world.tide && { sea: world.sea }), ...(world.air && { wind: [Math.round(world.wind.angle * 100) / 100, Math.round(world.wind.force * 100) / 100] }),
    species: top.map((s) => ({ id: s.id, name: s.name, count: s.count, ...world.portrait(s.id) })),
    speciesTotal: [...world.species.values()].filter((s) => s.recognised).length,
  };
};
function sendFollowed(c: Client): void { if (c.follow) send(c, { t: 'bicho', id: c.follow, bicho: world.inspect(c.follow) }); }

// ---------- relógio ----------
function century(year: number): void {
  const l = store.legends((year - 100) * YEAR, world.tick);
  world.events.push({ tick: world.tick, type: 'século', data: { ano: year, nasceram: world.everBorn, geracoes: world.maxGen, acabaram: l.ended, vivas: [...world.species.values()].filter((s) => s.recognised).length,
    antiga: l.longest?.name ?? null, durou: l.longest ? l.longest.died! - l.longest.born : 0, maior: l.largest?.name ?? null, pico: l.largest?.peak ?? 0 } });
}
function drain(): void {
  for (const e of world.events) {
    // O antepassado pode já estar extinto, mas a história lembra-se dele.
    if (e.type === 'espécie' && e.data.pai && !e.data.paiNome && !String(e.data.nome).includes(' redivivus')) e.data.paiNome = store.speciesById(+e.data.pai)?.name ?? null;
    if (e.type === 'espécie') e.data.outra = store.lastNamed(String(e.data.nome), +e.data.id!);
    if (e.type === 'jangada') e.data.vezes = store.told('jangada', String(e.data.modo), e.tick - 10 * YEAR) + 1;
    store.track(e);
    if (e.type === 'ano' && +e.data.ano! % 100 === 0) century(+e.data.ano!);
    if (e.type === 'ano') { const n = reign(store, world); if (n) broadcast({ t: 'cronica', entry: { ...store.add(n), date: dateOf(e.tick) } }); }
    if (e.type === 'ano' && +e.data.ano! % 10 === 0) for (const n of dig(store, e.tick)) broadcast({ t: 'cronica', entry: { ...store.add(n), date: dateOf(e.tick) } });
    const n = narrate(e);
    if (n) broadcast({ t: 'cronica', entry: { ...store.add(n), date: dateOf(e.tick) } });
  }
  world.events.length = 0;
}
const SAVE_MS = 60_000, BUDGET = env.PRESSA === '1' ? 38 : 25;
openIsland(islands.current);
let owed = 0, last = performance.now(), loops = 0, tps = 0, counted = 0, countedAt = last, savedAt = last;
const timer = setInterval(() => {
  const now = performance.now();
  // No máximo 25 ms de simulação por cada 40 ms: a ilha nunca toma conta do computador. Com PRESSA, 38: um mundo para envelhecer depressa ocupa um processador inteiro.
  owed = Math.min(owed + (now - last) / 1000 * 30 * speed, 30 * speed);
  last = now;
  while (owed >= 1 && performance.now() - now < BUDGET) {
    world.step(); pedigree.watch(world); owed--; counted++;
    if (world.events.length) drain();
    if (world.tick % DAY === 0) pedigree.prune(world);
    if (world.tick % SEASON === 0) { store.bury(world.tick, toll); if (world.creatures.length) store.gauge(world.tick, { ...meansOf(world.creatures), ...treesOf(world.trees, world.trees.filter((t) => world.terrain.elevation[tileAt(t.x, t.y)]! <= world.sea).length), ...sownOf(world) }); toll = noToll(); kept.forget(world.tick - YEAR); span = store.span(world.tick); }
    if (world.tick % DAY === 0) { store.film(world.tick, encodeFilm(world)); store.flow(world.tick, measure(world)); }
    if (world.climate?.equator && world.tick % SEASON === 0) store.roam(world.tick, ranges(world));
    if (world.tick % YEAR === 0 || !store.mapped) { store.chart(world.tick, encodeSheet(world)); store.mapped = true; }
    if (world.tick % YEAR === 0) { store.remember(world.tick, census(world)); for (const n of trades(store)) broadcast({ t: 'cronica', entry: { ...store.add(n), date: dateOf(world.tick) } }); }
    if (due(world.tick)) { const read = ask(world), n = read && newsOf(store.asked(world.tick, read)); if (n) broadcast({ t: 'cronica', entry: { ...store.add(n), date: dateOf(world.tick) } }); }
    if (world.tick % STAT_EVERY !== 0) continue;
    const [polpa, casca, raiz] = world.flora && world.trees.length ? meanFlora(world.trees).map((v) => Math.round(v * 100)) as [number, number, number] : [null, null, null];
    store.stat({
      tick: world.tick, pop: world.creatures.length, species: [...world.species.values()].filter((s) => s.recognised).length,
      carn: world.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, swim: world.creatures.filter((c) => world.aquaOf(c) > 0.6).length,
      food: world.nf, trees: world.trees.length, gen: world.maxGen, skill: skill(world.creatures, 40, world.breath), muta: world.creatures.length ? Math.round(world.creatures.reduce((s, c) => s + c.genome[G.mutation]!, 0) / world.creatures.length * 100) : null, polpa, casca, raiz, neuronios: world.minds && world.creatures.length ? Math.round(world.creatures.reduce((s, c) => s + c.neurons, 0) / world.creatures.length * 10) / 10 : null, ...sidesOf(world), ...swarmStats(world), ...span, ...killShares(world.attacks ? world.foes : null), juntos: sharedPart(world.company), fundo: world.depths?.last ? Math.round((partOf(world.depths.last) ?? 0) * 100) : null, tocas: world.burrows?.last ? Math.round((shareIn(world.burrows.last.slept) ?? 0) * 100) : null, territorios: world.singleScent(), novos: world.settlers()?.here ?? null, nativos: world.settlers()?.born ?? null, ...cleaningStats(world.cleaning), ...larderStats(world.larder), perfume: world.perfume && world.trees.length ? Math.round(world.trees.reduce((s, t) => s + t.genes![F.perfume]!, 0) / world.trees.length * 100) : null, modos: waysOfLife(world.creatures), lugares: store.livedLast(), ...lineStats(world), ...grassStats(world), ...nightStats(world), ...leafStats(world), ...lightStats(world),
    });
  }
  loops++;
  if (now - countedAt > 2000) { tps = counted / (now - countedAt) * 1000; counted = 0; countedAt = now; }
  if (clients.size && loops % 2 === 0) {
    // Os enxames quase não se mexem: chega quatro vezes por segundo, em mensagem à parte.
    const frame = encodeFrame(world), swarms = world.insects && loops % 6 === 0 ? JSON.stringify({ t: 'enxames', v: encodeSwarms(world) }) : null;
    // Quem se vira para outro ou se desvia dele. Mais depressa do que 4× não se conseguia ler.
    // Um mundo pesado pedido a 64× pode andar, de verdade, quase a 1×: conta o que anda, e não o que se pediu.
    const slow = speed <= 4 || tps > 0 && tps <= 130;
    const glances = (world.encounters || world.courtship) && loops % 6 === 0 && slow ? JSON.stringify({ t: 'olhares', v: encodeGlances(world) }) : null;
    // A erva muda devagar: só vão as casas que mudaram, quatro vezes por segundo, com quem está a pastar.
    const busy = (world.grass || world.brine) && loops % 6 === 0 ? (lawn.look(world), grazing(world)) : null;
    // O mato ainda muda mais devagar.
    const shrubs = !!world.brush && loops % 12 === 0; if (shrubs) woods.look(world);
    const coarse = !!world.tussock && loops % 60 === 0; if (coarse) tufts.look(world);
    // As casas a arder, só enquanto as houver, e uma vez vazia para se apagarem na página.
    const blaze = world.fire && loops % 6 === 0 && (world.fire.burning.size || burning) ? JSON.stringify({ t: 'fogo', v: [...world.fire.burning.keys()] }) : null; if (blaze) burning = world.fire!.burning.size > 0;
    const hunts = world.company && loops % 6 === 0 && slow ? JSON.stringify({ t: 'caçadas', v: encodeHunts(world) }) : null;
    const fights = world.encounters && loops % 6 === 0 && slow ? JSON.stringify({ t: 'lutas', v: encodeFights(world) }) : null;
    const brood = world.raising && loops % 6 === 0 && slow ? JSON.stringify({ t: 'crias', v: encodeBrood(world) }) : null;
    // Os cardumes andam ainda mais devagar do que os enxames.
    const shoals = world.depths && loops % 6 === 0 ? JSON.stringify({ t: 'cardumes', v: encodeShoals(world), ...(world.seabirds && { quem: encodeFishing(world) }) }) : null;
    const leaves = world.leaves && loops % 6 === 0 ? JSON.stringify({ t: 'folhas', ...encodeLeaves(world) }) : null;
    const holes = world.burrows && loops % 6 === 0 ? JSON.stringify({ t: 'tocas', v: encodeHoles(world), ...(world.ambush && { quem: encodeLunges(world) }) }) : null;
    // Os paus das represas mudam devagar.
    const weirs = world.dams && loops % 12 === 0 ? JSON.stringify({ t: 'represas', v: encodeDams(world), agua: [...world.dams.of.keys()] }) : null;
    // O ar da água muda ainda mais devagar.
    const stale = world.seaAir && loops % 48 === 0 ? JSON.stringify({ t: 'ar', v: encodeSeaAir(world) }) : null;
    // As poças da praia, as que estão à mostra.
    const pools = world.moon && loops % 12 === 0 ? JSON.stringify({ t: 'pocas', v: encodePools(world) }) : null;
    const mounds = world.larder && loops % 12 === 0 ? JSON.stringify({ t: 'montes', v: encodeMounds(world) }) : null;
    // A temperatura de cada corpo muda devagar, e nos fotogramas já não há lugar para ela.
    const heat = world.warmth && loops % 6 === 0 ? JSON.stringify({ t: 'calores', v: encodeHeat(world) }) : null;
    // Quem tem hóspedes também muda devagar.
    const lodged = world.lodgers && loops % 6 === 0 ? JSON.stringify({ t: 'hospedes', v: encodeLodged(world) }) : null;
    // De que fonte descende cada um não muda, mas há sempre quem acabe de nascer.
    const lines = world.springs && loops % 6 === 0 ? JSON.stringify({ t: 'linhas', v: encodeLines(world) }) : null;
    const shapes = world.shape && loops % 6 === 0 ? JSON.stringify({ t: 'formas', v: encodeShapes(world) }) : null;
    // O cheiro muda ainda mais devagar: um mapa inteiro de dois em dois segundos.
    const marks = world.marks && loops % 48 === 0 ? JSON.stringify({ t: 'cheiros', v: encodeMarks(world) }) : null;
    // O vulcão só fala quando há mudança: a dormir, uma vez por estação.
    const fire = world.volcano && loops % 6 === 0 ? JSON.stringify({ t: 'vulcao', v: encodeVolcano(world) }) : null;
    const vents = world.craters && loops % 6 === 0 ? JSON.stringify({ t: 'vulcoes', v: encodeCraters(world) }) : null;
    const tremor = world.quakes && loops % 6 === 0 ? JSON.stringify({ t: 'sismo', v: encodeTremor(world) }) : null;
    // Chegou mais uma dificuldade: a página tem de a conhecer.
    if (waiting !== (world.dawn?.next.length ?? 0)) { waiting = world.dawn?.next.length ?? 0; broadcast(hello()); }
    if (world.geo && landRev !== world.landRev || world.verdure && loops % 48 === 0) { landRev = world.landRev; ground.look(world); }
    for (const c of clients) {
      if (!ready(c)) continue;
      if (world.trunks && c.trunks !== world.trunks.rev) { c.trunks = world.trunks.rev; send(c, { t: 'troncos', v: world.trunks.trunks() }); }
      if (world.depths?.fish && c.rocks !== world.landRev + (world.reef?.rev ?? 0) * 1e6) { c.rocks = world.landRev + (world.reef?.rev ?? 0) * 1e6; const v: number[] = []; world.rocksNow().forEach((on, i) => { if (on) v.push(i); }); send(c, { t: 'rochas', v, ...(world.reef && { c: world.reefNow() }) }); }
      if ((world.geo || world.verdure) && c.land !== ground.rev) { const v = ground.since(c.land); c.land = ground.rev; if (v.length) send(c, { t: 'terra', v }); }
      // Numa seca as copas gastam mais, e as contas das árvores mudam sem nascer nem morrer nenhuma.
      const trees = world.standRev * 2 + (world.thicket && world.weather === 'seca' ? 1 : 0); if (c.trees !== trees) { c.trees = trees; send(c, { t: 'arvores', arvores: world.trees.flatMap((t) => [Math.round(t.x), Math.round(t.y)]), adn: world.flora ? world.trees.flatMap((t) => (t.genes ?? MEAN).map((v) => Math.round(v * 100))) : null, pais: world.pollen ? world.trees.map((t) => t.kin ?? 0) : null, cores: world.taste ? world.trees.map((t) => t.tint ?? 0) : null, luz: encodeLight(world), tamanhos: encodeSizes(world), copas: encodeWinter(world), pinhas: encodeCones(world), doentes: encodeSick(world), altos: world.leaves || world.thicket ? world.trees.map((t) => Math.round(t.tall! * 100)) : null, folhas: world.leaves ? encodeLeaves(world).v : null }); }
      if (world.rivers && c.rivers !== world.riversRev) { c.rivers = world.riversRev; send(c, { t: 'rios', rios: courses(world), leitos: oldBeds(world) }); }
      c.ws.send(frame);
      if (swarms) c.ws.send(swarms);
      if (glances) c.ws.send(glances);
      if (shrubs) { const v = woods.since(c.woods); c.woods = woods.rev; if (v.length) send(c, { t: 'mato', v }); }
      if (coarse) { const v = tufts.since(c.tufts); c.tufts = tufts.rev; if (v.length) send(c, { t: 'rijeza', v }); }
      if (busy) { send(c, { t: 'erva', v: lawn.since(c.lawn), quem: busy }); c.lawn = lawn.rev; }
      if (blaze) c.ws.send(blaze);
      if (hunts) c.ws.send(hunts);
      if (fights) c.ws.send(fights);
      if (brood) c.ws.send(brood);
      if (shoals) c.ws.send(shoals);
      if (leaves) c.ws.send(leaves);
      if (holes) c.ws.send(holes);
      if (weirs) c.ws.send(weirs);
      if (stale) c.ws.send(stale);
      if (pools) c.ws.send(pools);
      if (mounds) c.ws.send(mounds);
      if (lodged) c.ws.send(lodged);
      if (heat) c.ws.send(heat);
      if (lines) c.ws.send(lines);
      if (shapes) c.ws.send(shapes);
      if (marks) c.ws.send(marks);
      if (fire && fire !== c.fire) { c.fire = fire; c.ws.send(fire); }
      if (vents && vents !== c.vents) { c.vents = vents; c.ws.send(vents); }
      if (tremor && tremor !== c.tremor) { c.tremor = tremor; c.ws.send(tremor); }
      if (loops % 6 === 0) sendFollowed(c);
      c.tokens = Math.min(20, c.tokens + 0.4);
    }
    if (loops % 12 === 0) broadcast(status());
  }
  if (now - savedAt > SAVE_MS) { savedAt = now; keep(); }
}, 40);

server.listen(PORT, () => console.log(`Bananal à escuta na porta ${PORT}.`));
for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => {
  clearInterval(timer);
  keep(); store.close();
  console.log(`Ilha guardada no ${dateOf(world.tick)}.`);
  process.exit(0);
});
