import {
  ALGA, ALGA_LIFE, ALGA_RATE, AREA, BANANA, BANANA_RATE, BIRTH_COOLDOWN, CELL, DAY, GH, GW, H, MATURITY, MAX_CREATURES,
  MAX_FOOD, MAX_TREES, MEAT, MEAT_LIFE, MIN_TREES, RECOGNISED_AT, RIPE_AT, ROT_AT, SEA, SEASON, SPECIES_THRESHOLD,
  ISLES, OPEN, SIZE, START_TREES, TILE, TH, TW, W, YEAR,
} from './config.ts';
import { CARE_AGE, CARE_KEPT, CARE_RATE, CARE_REACH, CARING_AT } from './care.ts';
import {
  F, genesOf, inSeason, lasts, MEAN, meanFlora, mutateFlora, opens, phaseOf, pulpOf, share, SORTS, sortName, splitOf, suits, watchSort, wildFlora, withers, yieldOf,
  type Flora, type FloraVersion, type Sort,
} from './flora.ts';
import {
  crossover, decodeGenome, distance, encodeGenome, fit, foreignGenome, G, grows, inherit, inheritCare, lastPiece, layered, mutate, mutateExtras, narrow, neuronsOf, NG, NI, NO, unwired, randomGenome, renumber, rewire, SLIP, think, widen, type Genome,
} from './genome.ts';
import { BORN, NEURON_COST, SLOTS } from './mind.ts';
import { colourName, epithet, newGenus, personName } from './names.ts';
import {
  apart, CATCH, DEFENCE, DRAIN, DRIFT, DRIFT_CHANCE, ILLNESS, IMMUNITY, MAX_PLAGUES, OUTBREAK_AT, REACH, SPARK, SPARK_HOSTS, wrap, type Plague,
} from './parasites.ts';
import { DAILY, isleAt, islesOf, voyage, type Isle } from './isles.ts';
import { EXTRA, type Extra } from './extra.ts';
import { Noise } from './noise.ts';
import { Feast, PLENTY, QUIET as FEAST_QUIET, type SavedFeast } from './feast.ts';
import { BORN as TINY, climbs, copySaplings, EACH, keeps as hungers, lives, MIDDLE as EVEN, nursery, waits, type Saplings } from './sapling.ts';
import { BRIM, lightAt, takes } from './clearing.ts';
import { green, yields as opensGreen, type Unripe } from './unripe.ts';
import { FRESH as STILL_ALIVE, COME, HOSTS as LODGED, Lodgers, MEDDLER, RETURNS, type SavedLodgers } from './lodgers.ts';
import { drained, gloom, MANY, STORES, type Gloom } from './gloom.ts';
import { altered, COARSE, donor, feeds, hurry, taken, torn, toughness, tussock, type SavedTussock, type Tussock } from './tussock.ts';
import { copyGuards, crowd as crewOf, drip, FEWEST, FRUIT as RIPE_WORTH, guards, jab, stung, SWEET, toll as loses, type Crew, type Guards } from './guards.ts';
import { ALIKE, asunder, copyPollen, draw, kinOf, packBred, pollen as noPollen, unpackBred, VISITS, type Bred, type Kin, type Parent, type Pollen, type SavedPollen } from './pollen.ts';
import { gardeners, GROVE, loadMangroves, mangroves, MUD, REACH as SHOALS, saveMangroves, stands, type Mangroves, type SavedMangroves } from './mangrove.ts';
import { beats, tempoOf } from './pace.ts';
import { Craters, DARK, type Crater, type SavedCraters } from './craters.ts';
import { Quakes, type SavedQuakes } from './quakes.ts';
import { KEEP as BLOOD_KEEP, SeaAir, type SavedSeaAir } from './seaair.ts';
import { Dams, LOOK as DAM_LOOK, NOTABLE, type SavedDams } from './dams.ts';
import { dulled, gritty, GROUND, MILL_KEEP, MOLARS, type Mills } from './mills.ts';
import { Fire, type Blaze, type SavedFire } from './fire.ts';
import { AtOnce, fate, stride, type Stride } from './atonce.ts';
import { COST as HOARSENESS, Shout, voice } from './shout.ts';
import { costs, hurts, LIVER_KEEP, lot, MOSTLY, Poison, verdict as tasteOf, type SavedPoison } from './poison.ts';
import { blank, bruise, FIERCE, linger, LOOK, NEAR, SWAYED, verdict, type Memory, type Pair } from './encounters.ts';
import { dawn, driftAt, heatAt, thinner, latitude, stretch, zoneOf } from './eras.ts';
import { copyTrail, follower, herds, peaks, shifts, type Trail } from './trail.ts';
import { drought, rainAt } from './rain.ts';
import { ajar, changed, close, countSenses, inDays, newTuned, OPEN_CLAN, OPEN_DAYS, openCost, OPENED, opened, openMinded, OPENS, packTuned, refit, reopen, SENSES, shutAge, tune, unpackTuned, type SavedTuned, type Tuned, type Tuning } from './tuning.ts';
import { apply, DULL, learnFrom, learned, LESSON_COST, newLore, packLore, unpackLore, type Lore, type SavedLore } from './lessons.ts';
import { airAt, airborne, blow, FLIGHT, GUST, musk, reek, SETS, sniffed, stillAir, TAKES, windAt, type Air, type Wind } from './breeze.ts';
import { alive, cones as noCones, COOLS as ASHEN, copyCones, FLUSH, held, shut, type Cone, type Cones } from './cones.ts';
import { cellAt, contentAt, copyLarder, KEEPERS, KEEPS, KNOWS, LABOUR, MOST as BURIED, noLarder, PROVIDENT, recalled, RECALLS, RIPE, Shelves, SLOWED, SMELT, SPELL, TAKES as REBORN, type Buried, type Larder, type Winter } from './larder.ts';
import { BELLY, copySeeds, dunged, GUT, type Seed } from './seeds.ts';
import { burden, floating, gliding, nimble, plain, SCHOOLED, WHALE, WHALE_DAYS, type Buoy } from './weight.ts';
import { bodyOf, whole } from './flesh.ts';
import { CHILL, CLOSE, DEN, FUR_KEEP, holds, hourly, huddled, PLACE, retains, settles, shaded, strain, sun, warmed, WATER } from './warmth.ts';
import { GREENS, HOLDS, matter, PROTEIN, SUGAR, type Fare } from './quality.ts';
import { COLONY, COLONY_DAYS, PUSHED, snatch, SWOOP, type Seabirds } from './seabirds.ts';
import { calm, carry, foodSmell, MEMORY, rising, SCENT, spot, smelt, strength, whiffAt } from './perfume.ts';
import { copyBelly, digestInto, digestion, emptyBelly, filled, GUT_KEEP, GUT_SLOW, holdsOf, keeps, SCRAPS, type Belly } from './stomach.ts';
import { across, beside as nextTo, column, eastOf, fromColumn, GLOBE, gridColumn, hem, lon, off, toColumn, westOf } from './round.ts';
import { LANDED, LANDLY, parches, type Drying } from './drying.ts';
import { among, cradled, SPREAD as ROOTS_TO, type Stilts } from './stilts.ts';
import { feathers, sizeAt, stageAt, STAGES as GROWN, stageOf, strides } from './childhood.ts';
import { EACH as LEARN_EACH, handed, passed, teachKids, type Parents } from './parents.ts';
import { keepOf, Lasting, lastsOf, DAYS as LASTING_DAYS, type SavedLasting } from './lasting.ts';
import { adultOf, CLAN, CLAN_DAYS, heavier, hungrier, LARGE, over, slower, type Giants } from './giants.ts';
import { Gas, type SavedGas } from './gas.ts';
import { bleeds, closes, DEEP, type Gore } from './gore.ts';
import { elder, parentNear, type Kinfolk, type Tie } from './kinfolk.ts';
import { trickle, gives, REACHES, SAVED, SHARE_EACH, STARVING, type Sharing } from './share.ts';
import { BED, EASE, FOOT, FROM, STREAM, type Anchors } from './anchor.ts';
import { FAINT as NUMB, HUDDLE, MANY as DOZENS, pulse, REWARM, type Torpor } from './torpor.ts';
import { OVER, rasps, type Rasp } from './rasp.ts';
import { graze, GUILD, noBeetles, STEP as DRIFTS, TRADE, type Beetles } from './beetles.ts';
import { noWebs, snare, GUILD as SPINNERS, TRADE as SPINS, type Webs } from './webs.ts';
import { CLOSE as BESIDE, copyWard, GONE as AWAY, HARDER, LATER as AFTERWARDS, noWard, ROUND as WATCHES, type Left, type Ward } from './ward.ts';
import { carryDown, copyDownstream, FLOW_EACH, noDownstream, type Downstream } from './downstream.ts';
import { alike, Blight, TOLL as ROTTED, type SavedBlight, type Sick } from './blight.ts';
import { BELOW, CRAWL, GNAWS, SPOIL, stays, TOWN, type Tunnels } from './tunnels.ts';
import { copyMoult, noMoult, REBUILD, SEAGOING, swimsNow, turned as moulted, TURNS as MOULTS, type Moult } from './moult.ts';
import { FUEL as BODILY, GLOW, HASTE, LAP, MINDFUL, copyTending, noTending, SAT, type Dear, type Tending } from './tend.ts';
import { BACK, blow as clout, EFFORT, LUNGE, noDefending, type Defending, type Mugging } from './defend.ts';
import { IDLES, LAYERS, LAYS as OVIPAROUS, LEAST as YOLK, LONG as AGES, LOOK as TURNS, noNursery, opens as thaws, term, type Nursery, type SavedNursery, type Unborn } from './nursery.ts';
import { esteem, HEEDS, NEARBY, SNUB, witness, type Fame } from './fame.ts';
import { Faces, FRIENDS, note, RECALL, trusts, type Debt, type Repaying } from './repay.ts';
import { FOREST, Sunken, type SavedSunken } from './sunken.ts';
import { LAGOON, lagoonOf, BIG as REEF_BIG, GRIP, LAYS, LIME, NEAR as REEF_NEAR, reaches, Reef, type SavedReef } from './reef.ts';
import { AHEAD, CAUGHT, fitsIn, UNDERWAY, type Gulp } from './gulp.ts';
import { BLUNT, DRAGS, SIFTERS, SIFTS, strainOut, worth, type Sieve } from './sieve.ts';
import { DOTES, FOND, FOND_CLAN, FOND_DAYS, Fondness, type SavedFondness } from './fondness.ts';
import { grows as builds, HEED, NURSERY, NURSERY_DAYS, Raising, STAYS, UNDONE, type SavedRaising } from './raising.ts';
import { UNLIKE, firstGenome, type Origin } from './origin.ts';
import { blends, groundOf, looks, seenFrom, SETTLE, SHOWY, SLOW } from './disguise.ts';
import { APART as PAUSE, CROWD, LATER, type Dawn, type Hardship } from './dawn.ts';
import { ASHORE_DAYS, BAND, coastOf, COPIES, FILM, HATCH, LEGGED, orchard, scrape, SHRUNK, SWIMMER, TOIL, treads, THIN, yields, type Basket, type Brine, type SavedBrine } from './brine.ts';
import { AFAR, around, beside, BROOD, CREEPS, DAILY_RAFTS, FULL, garden, HATCHES, KNOWN, LIVES, makeSprings, meetings, RIPE as THICK, settled, SPECK, SPILLS, type SavedSprings, type Springs, type Well } from './springs.ts';
import { byTheSea, dampness, GROWN as LUSH, HERB, herb, LANDS, MAKES, PACE as MOSSES, ROOTED as EARTHY, SEAFIRST, SEVERAL, SPORE, THIN as MOSS, TRUNKED, WALKS, WASHED as DRIFTWOOD, yielding, type SavedVerdure, type Verdure } from './verdure.ts';
import { Rng } from './rng.ts';
import { breathe, gaitOf, MIDDLE, paceOf, type Gait } from './stamina.ts';
import { basin, brackish, DRINK, driedUp, flowing, FORD, freshNow, HOT, LOSS, PARCH, PARCHED, RUN, STORE, STORE_KEEP, SUMMER, type Fresh } from './thirst.ts';
import type { Waters } from './rivers.ts';
import { erode, heave, waves } from './erosion.ts';
import { REMAINS, sunkTo, lift, news as uplifts, resting as uplifted } from './crust.ts';
import { swell } from './ebb.ts';
import { Moon, type SavedMoon } from './moon.ts';
import { apart as unlike, buildOf, describe, lender, MANY as SHAPED, meanShape, ODD, ODD_DAYS, SHAPE, shapeOf, USUAL, type Build, type Figure, type Shape } from './shape.ts';
import { CRY, exhale, FRESH, gnawed, ledTo, pays, quiet, type Outcry, type SavedOutcry } from './outcry.ts';
import { bared, COVER, surprises, SURPRISE, TOLL, type Ambush } from './ambush.ts';
import { copyFlavours, flavourName, gap, match, middle as midFlavour, noFlavours, parted as dining, scaleOf, TABLE as TASTED, type Flavours } from './flavours.ts';
import { appears, BRISTLE, copyDisplay, fledBy, MANE_KEEP, swollen, WAIT, type Display } from './display.ts';
import { ASLEEP, copySleep, DROWSY, legs as unsteady, noSleep, RESTED, SAVES, tires, type Sleep } from './sleep.ts';
import { bedsAfter, chart, NEWS_YEARS, newsBetween, packChart, packRelief, seasonOf, STAGES, unpackChart, unpackRelief, type Geography, type SavedGeography } from './geography.ts';
import { CROP, HARM, learn, LEARN_COST, spell, type Likes, type Taste, type Tint } from './taste.ts';
import { cone, COOLS, flow, footprint, GONE, GROWS, hollow, inPit, ISLET, LASTS, makeVolcano, mouth, packVolcano, PULSE, resting, SLEEP, soil, STREAMS, unpackVolcano, WASHED, type SavedVolcano, type Volcano } from './volcano.ts';
import { makeTerrain, richness, tileAt, type Terrain } from './terrain.ts';
import {
  APPETITE, ARRIVES, bloom, BLOWN, BUG, CRUMB, edible, fade, FAINT, familyOf, FAMILIES, FEW, FOUNDERS, GULP, HALF, heed, homely, HUSH, HUSH_EVERY, HUSH_SUMMERS, JAR, LEAST, MAX_SWARMS, mutateBug, NECTAR, NECTAR_REACH,
  nectarOf, NEST, pollen, RESCUE, ROUND, SCRAP_REACH, scrapOf, spends, SPLIT, SPREAD, STALE, STING, swarmUpkeep, warnings, WARNS, wildBug, yearOf, ZONE_H, ZONE_TREES, ZONE_W, type BugGenes, type Hunch, type Insects, type Swarm,
} from './insects.ts';
import { chew, crushed, heft, moist, nip, plots, PLOT, QUIET as BRUSH_QUIET, room as brushRoom, ROUND as BRUSH_ROUND, GROW as BRUSH_GROW, thicken, through, UMBRA, wade, watch, WOODY, type Brush, type Cleared, type SavedBrush } from './brush.ts';
import { caps, digest, FRUIT, GROW, grazer, HERD, HERD_DAYS, pluck, regrow, shareOf, SWEEP, vigour, WHOLE, type Grass, type Menu } from './grass.ts';
import { drop as dropDung, foul, GARDEN, lush, mend, noDung, ROUND as DUNG_ROUND, swallow as swallowDung, type Dung, type SavedDung } from './dung.ts';
import { FREEZING as GELID } from './light.ts';
import { BAREST, chill, leafed, owed, seasonal, turned, works, type Deciduous } from './winter.ts';
import { catches, copyThicket, CROWDED, FEW as RARE, foliage, frosted, fruitless, adrift as lightSeeds, lightOn, NIP, spend, type Spent, type Thicket } from './light.ts';
import { bears, browse, copyLeafage, EXPOSED, FOLIAGE, LEAF_FRUIT, NECK_KEEP, statureOf, taller, UNDER, within, type Leafage } from './leaves.ts';
import { makeTide, seaAt, shore, type Tide } from './tide.ts';
import { CHEW, CLAD, CLAD_DAYS, has, HEAVY, noArms, pierce, SHELL_KEEP, TEETH_KEEP, type Arms } from './armour.ts';
import { COIL, copyFoes, CRUSH, DOSE, HOLD, KIT, kitGenes, kitKeep, kitOf, lets, LOOSEN, NEST_OF, noFoes, PLAIN, SPREADS, TRACE, VENOM_DAYS, venomous, type Foes, type Kit } from './attacks.ts';
import { BITING, copyCompany, FIRST, GIANT, lately, noCompany, noteBite, PERIL, SHOWN, type Bites, type Company, type Hunt } from './company.ts';
import { CHOICE, doubt, impression, LIMIT, parted, PATIENCE, type Couple, type Court } from './courtship.ts';
import { copyNights, darkShare, eye, isNight, lamp, nocturnal, noNights, OWL_DAYS, OWLS, rest, SHINE, shine, type Hours, type Nights } from './night.ts';
import { AT_FIRST, FISH, hits, isLiving, meanFish, newcomer, SCHOOLS, settle, QUICK, SOUP, SPLIT as PARTS, STRAYS, SHOWS, shoaling, type Living } from './fish.ts';
import { basks, COLD_COST, glimmer, MILD, neighbour, PATCH as COLD_PATCH, sips, Strains, survives, TOUGHENED, WISP, type SavedStrains } from './strains.ts';
import { salted, LOOSE, Salts, STIRS, type SavedSalts } from './salts.ts';
import { outside, rocksOf, SHADE as REEF_SHADE } from './rocks.ts';
import { airAfter, BEAT, breed, BREED, CLUMSY, copyDepths, deepAt, deepTiles, drift, KEEP as DIVE_KEEP, LOW, partOf, POD, POD_DAYS, SCHOOL, seafarer, sip, TOP, wildShoals, WORTH, type Depths, type Haul, type Shoal } from './depths.ts';
import { APART, CAVES_IN, copyBurrows, CLIMB, digs, fitOf, FITS, FRUIT as ROOTED, GRAND, widening, gallery, middle, MOST, MOUTH, NAP, OLD, partOf as shareIn, PEEK, ROOM, rootCaps, SETTLES, SLOWER, SPROUTS, STARCH, STILL, unearth, WORK, type Burrows, type Hole, type Part } from './burrows.ts';
import { allAt, BEAT as WAFT, dryPatches, elsewhere, felt, leave as scentOf, noMarks, owner, packScent, patchAt, realms, REALM, unpackScent, wane, type Marks } from './marks.ts';
import { AJAR, BARE, BLOOD, CLEANER_DAYS, CLEANERS, copyCleaning, DROP, gathers, ITCH, LIVING, noCleaning, picks, SEA_LICE, skin, SMALLER, toll, type Cleaning } from './cleaning.ts';
import { AIR, AIR_BITE, CROWN, FLOCK, FLOCK_DAYS, FUEL, GROUNDED, HANG, heightAt, HOP, KEEP, liftOf, PUSH, reachOf, SEEN, SOAKED, type Flock } from './wings.ts';

export type Cause = 'fome' | 'velhice' | 'predação' | 'sede' | 'lava' | 'frio' | 'calor' | 'fogo' | 'veneno' | 'terramoto' | 'ar';
export interface Creature {
  id: number; parent: number; species: number; gen: number; born: number;
  x: number; y: number; a: number; v: number;
  energy: number; health: number; cooldown: number;
  kids: number; kills: number; eaten: number; name: string | null;
  genome: Genome; out: Float32Array; attacker: number;
  /** Antepassado de quem descende em linha direta, desde a última Eva. */
  house: number;
  /** Epidemia de que está doente (0 se nenhuma), chave do parasita que tem e instante em que sara. */
  plague: number; key: number; heals: number;
  /** A última chave que venceu, e até quando se defende dela. */
  immuneKey: number; immuneUntil: number;
  /** Último instante em que deu comida a uma cria e em que a recebeu. Só para mostrar: não se guardam. */
  gave: number; got: number;
  /** Tudo o que recebeu na vida, da mãe e da boca. Só onde o corpo se faz do que se come. */
  grown?: number;
  /** Quando teve a última cria, só em quem as ligações do cérebro voltam a abrir por isso (ver fondness.ts). */
  bore?: number;
  /** Quem gerou quem o gerou, só onde se aprende com a família (ver kinfolk.ts), porque depois de ele morrer já não há a quem perguntar. */
  granny?: number;
  /** O outro par de quem o gerou, só onde o pai conta (ver tend.ts). */
  sire?: number;
  /** Ferida aberta por dentadas, de 0 a 1, só onde o sangue cheira (ver gore.ts). */
  gash?: number;
  /** O que alguém aprendeu a viver e lhe chegou por quem não o gerou, em parte da força das ligações abertas. */
  lessons?: number;
  /** Onde se reparte (ver share.ts): a energia que já deu e a que já recebeu. */
  alms?: [gave: number, got: number];
  /** De quem se lembra, e o que houve entre os dois, só em quem tem o gene de retribuir. */
  debts?: Debt[];
  /** Quem viu dar ou levar, e quanto, só em quem tem o gene da fama (ver fame.ts). */
  seen?: Debt[];
  /** A carne que já fez, só em quem nasceu por acabar e ainda não acabou (ver raising.ts). */
  made?: number;
  /** Em que degrau do crescimento está, e o tamanho que tem agora, na medida do gene: o de adulto, onde não se cresce. */
  stage: number; size: number;
  /** Fôlego que lhe resta, de 0 a 1. Só mexe, e só se guarda, nas ilhas em que correr cansa. */
  wind: number;
  /** Até quando está no chão, por lá ter apanhado comida. Só mexe, e só se guarda, nas ilhas com asas. */
  down: number;
  /** Asa que conta e impulso que ela dá a este corpo (1 chega para voar): 0 onde não há asas ou elas não servem para nada. */
  wing: number; lift: number;
  /** Até que altura da copa chega (0 a borda, 1 o cimo), pelo tamanho e pelas asas. */
  reach: number;
  /** O que aprendeu de cada cor de fruta, de −1 a 1. Nasce a zero e não passa para as crias. Só mexe, e só se guarda, nas ilhas em que a fruta engana. */
  likes: Likes; /** O que aprendeu com o que lhe aconteceu, só onde se aprende e só quem tem o gene. */ lore: Lore | null; /** O cérebro que se foi afinando, só onde há ligações por fechar e só em quem nasceu com alguma. */ tuned: Tuned | null;
  /** O que aprendeu de cada família de cores dos enxames, de −1 a 1. Nasce a zero e não passa para as crias. Só mexe, e só se guarda, nas ilhas com insetos. */
  hunch: Hunch;
  /** Carapaça e dentes que contam: 0 onde não os há ou não servem para nada. */
  shell: number; teeth: number;
  /** Água que lhe resta, de 0 a 1, e quantas reservas normais leva. Só mexe, e só se guarda, nas ilhas com rios. */
  water: number; flask: number;
  /** Como morde e a que resiste: a boca de sempre onde não há outros ataques ou eles não servem para nada. */
  kit: Kit;
  /** Veneno que ainda tem no corpo, e quanto está preso por quem o aperta, de 0 a 1. Só mexem, e só se guardam, nas ilhas com esses ataques. */
  dose: number; held: number;
  /** O que aprendeu de cada família de cores dos outros bichos, e o último instante em que mordeu alguém. Só mexem, e só se guardam, nas ilhas com encontros. */
  memory: Memory; struck: number;
  /** Há quantos instantes espera por um par que lhe agrade. Só mexe, e só se guarda, nas ilhas em que se escolhe. A última escolha é só para mostrar. */
  wait: number; court: Court | null;
  /** Energia que lhe veio da erva e de tudo o que comeu, e o último instante em que pastou, que é só para mostrar. Só mexe, e a primeira só se guarda, nas ilhas com erva. */
  menu: Menu; grazed: number;
  /** O mesmo, para as folhas das árvores. Só mexe, e a primeira só se guarda, nas ilhas em que se comem. */
  fodder: Menu; browsed: number;
  /** Pescoço que conta, 0 onde não serve para nada, e a altura a que chega a boca sem saltar. */
  neck: number; stature: number;
  /** Quem mordeu por último e quando, quem o tem mordido a ele, e quantas das suas presas teve ajuda para matar. Só mexem, e só se guardam, nas ilhas em que se caça em companhia. */
  prey: number; bit: number; bites: Bites; shared: number;
  /** O que comeu e andou de noite e ao todo. Só mexe, e só se guarda, nas ilhas com olhos de noite. */
  hours: Hours;
  /** Mergulho que conta, o ar que lhe resta, de 0 a 1, se está em baixo, e a energia que lhe veio dos cardumes e de tudo o que comeu. Só mexem, e só se guardam, nas ilhas com fundo do mar. */
  dive: number; lung: number; under: boolean; haul: Haul;
  /** O que a forma do corpo lhe faz (ver shape.ts), e, só numa experiência, de que outra forma isso vem. Não se guardam. */
  build: Build; lent?: Shape;
  /** Garras de escavar que contam, a toca em que está, ou 0, os instantes que hoje lá passou, e a energia que lhe veio das raízes e de tudo o que comeu. Só mexem, e só se guardam, nas ilhas com tocas. `hid` é a toca que o esconde, que é a mesma a não ser numa experiência, e `spade` o último instante em que escavou, só para mostrar. */
  claws: number; den: number; nap: number; tubers: Part; hid: number; spade: number;
  /** Até quando fica à vista por ter atacado de dentro da toca, a partir de quando pode surpreender ou ser surpreendido, e quem atacou de surpresa da última vez e quanto lhe tirou de lá. Só mexem, e só se guardam, nas ilhas com emboscadas. */
  bared: number; ready: number; toll: [id: number, harm: number];
  /** Carraças que leva, de 0 a 1, e a energia que lhe veio das que comeu aos outros e de tudo o que comeu. Só mexem, e só se guardam, nas ilhas com carraças. `picking` é o último instante em que limpou alguém, e `groomed` quem o limpou por último e quando, só para mostrar. */
  mites: number; gleaned: Part; picking: number; groomed: [by: number, tick: number] | null;
  /** Patas que contam, a energia que lhe veio das árvores e de tudo o que comeu, e o último instante em que rapou algas, que é só para mostrar. Só mexem, e a segunda só se guarda, nas ilhas em que a vida começa no mar. */
  legs: number; basket: Basket; scraped: number;
  /** De que fonte descende, pela linha das mães, a contar de 1; 0 se veio de fora. Só se guarda nas ilhas com fontes. */
  well: number;
  /** Energia que apanhou no mar a voar, já contada em `haul`, e o último instante em que o fez, que é só para mostrar. Só mexem, e a primeira só se guarda, nas ilhas em que quem voa pesca. */
  caught: number; swooped: number;
  /** Onde o nariz diz a verdade: quanto lhe tem cheirado a comida nos últimos pensamentos, ou −1 se ainda não pensou. */ aroma: number;
  /** Até quando está ocupado a enterrar um fruto, e o que comeu neste inverno. Só mexem, e só se guardam, nas ilhas em que se guarda comida. */
  busy: number; winter: Winter;
  /** A matéria que tem para fazer crias. Só mexe, e só se guarda, nas ilhas em que nem toda a comida serve para isso. */
  stuff: number;
  /** O que tem por digerir e o que lhe cabe na barriga. Só mexem, e o primeiro só se guarda, nas ilhas com barriga. */
  belly: Belly; holds: number;
  /** A que ritmo vive o corpo: 1 é o de sempre, e 0,5 é fazer tudo em metade da pressa (ver pace.ts). Vem do genoma, e não se guarda. */
  tempo: number;
  /** Onde há mós: a parte da rijeza da erva que esta boca sente (ver mills.ts). Vem do genoma, e não se guarda. */
  gritty: number;
  /** A temperatura do corpo: entre −1 e 1 está bem. Só mexe, e só se guarda, nas ilhas em que se sente o frio e o calor. */
  temp: number;
  /** A que distância do equador estava, no último auge das eras, ele ou o antepassado que vivia nesse dia, pela linha das mães (ver trail.ts). Só se guarda nos mundos com equador, e nada no mundo olha para isto. */
  anchor: number;
  /** A espécie desse antepassado, ou 0 se não vivia nenhum. */
  stock: number; /** Onde há disfarces: há quanto tempo está quieto, de 0 a 1. */ still: number; /** Onde se dorme: o cansaço, de 0 a 1, e se está a dormir. */ tired: number; asleep: boolean;
  /** Derivados do genoma, recalculados ao carregar. */
  r: number; emax: number; vmax: number; range: number; cosFov: number; life: number; upkeep: number; gait: Gait;
  /** Quantos neurónios tem, e o genoma com que pensa: é o seu, a não ser numa experiência. */
  neurons: number; mind: Genome;
}
export interface Species {
  id: number; parent: number; /** antepassado reconhecido mais próximo */ root: number;
  name: string; born: number; count: number; peak: number; recognised: boolean; founder: Genome;
  /** Já foi notícia, ou descende de quem o foi, por cuidar das crias. */
  caring?: boolean;
  /** Veio do mar numa jangada, ou nasceu de quem veio antes de ter nome. */
  raft?: boolean;
  /** Só onde todos começam com o mesmo corpo: veio de outra ilha, ou descende de quem veio, e por isso não descende dos primeiros. */
  foreign?: boolean;
  /** Só onde a vida começa no mar: há quantos dias vive em terra, as patas que tinha quando lá vivia, ou as de quem descende, e há quantos dias voltou à água. */
  ashore?: number; landed?: number; back?: number;
}
/** Mãe, cria ou irmão. */
export const family = (c: Creature, o: Creature): boolean => o.id === c.parent || o.parent === c.id || !!c.parent && o.parent === c.parent;
export const WAYS = ['caçadores', 'nadadores', 'terrestres'] as const;
/** Modo de vida de um bicho, segundo o corpo. */
export const wayOf = (g: Genome): 0 | 1 | 2 => g[G.diet]! > 0.45 ? 0 : g[G.aqua]! > 0.6 ? 1 : 2;
export interface Way { genome: string; seen: number }
export interface Climate { force: number; /** há quantos anos seguidos os do frio são maiores do que os do calor */ years: number; told: boolean; /** anos que o clima demora a aquecer, arrefecer e voltar; sem isto está parado */ eras?: number; /** Só nos mundos com equador, em que o calor depende da latitude: a que distância do meio já faz o máximo do frio, de 0 a 1 (ver eras.ts) */ equator?: number }
/** Quanto pesa o clima numa ilha que o tem: o valor com que se fez a experiência (ver docs/experiencias.md). */
export const CLIMATE = 0.6;
/** O que um corpo gasta parado, antes do que cada regra lhe junta: o tamanho, as pernas e os olhos. */
const bare = (size: number, g: Genome): number => size + 0.012 * g[G.speed]! + 0.014 * g[G.vision]! * (0.4 + g[G.fov]!);
export interface House { born: number; species: string }
/** `genes` só existe em árvores nascidas com a flora ligada; sem ele, valem os genes médios. */
export interface Tree { x: number; y: number; dies: number; genes?: Flora; /** Só onde o fungo passa de árvore em árvore: com que chave, e desde quando. */ sick?: Sick; /** Só onde há pólen: onde estavam a mãe e o pai, se se sabe. */ kin?: Kin; /** Só onde a fruta engana: a cor dos frutos, tirada à sorte quando nasce. */ tint?: Tint; /** Só onde há insetos: que parte das flores teve quem as polinizasse. */ bees?: number; /** Só onde se comem as folhas: a altura, de 0 a 1, e que parte das folhas tem. */ tall?: number; leaves?: number; /** Só onde se disputa a luz: a densidade da copa, de 0 a 1. A altura é a de cima. */ crown?: number; /** Só onde as árvores roídas cheiram: o cheiro por largar, a fruta que deve por ele, e o último sopro em que o largou, para se ver. */ cry?: number; owes?: number; cried?: number; /** Só onde há seiva doce: que operárias lá andam desde a última ronda. */ crew?: Crew; /** Só onde há fogo: quando começou o último que lhe chegou. */ singed?: number; /** Só onde há pinhas: as sementes que tem fechadas na copa, e quando nasceu, se foi de uma pinha. */ cones?: Cone[]; risen?: number; /** Só para as experiências: a espera de outra. */ lentBide?: number; /** Só onde há festas: a fruta que tem guardada. */ saved?: number; /** Só nas que ainda crescem: a altura e a copa que os genes mandam. São as que passam às sementes, porque `tall` e `crown` são as de agora. */ full?: readonly [tall: number, crown: number]; /** o tamanho de agora, de 0 a 1, e há quantos dias não lhe chega a luz */ size?: number; dark?: number; /** Só para as experiências: a pressa de outra. */ lent?: number; /** Só nas ilhas com árvores de inverno (ver winter.ts). A copa que tem quando não lhe falta nenhuma folha, enquanto falta: `crown` é a de agora. */ whole?: number; /** quão despida está, de 0 a 1, e quanto está abaixo de gelar onde ela está */ bare?: number; cold?: number; /** as folhas novas por pagar, e que parte do que lhe sobra não vai para elas */ bill?: number; spare?: number; /** Só para as experiências: a queda de outra. */ lentFall?: number }
/** O dado próprio das plantas, e a última média dos genes que foi notícia. */
export interface FloraState { rng: [number, number, number, number]; told: [number, number, number] | null; since: number; /** sem ela, é a primeira: quatro genes por árvore */ version?: 2; /** com a segunda versão, os tipos de árvore que já se veem, por gene */ sorts?: Sort[] }
export type Weather = 'normal' | 'seca' | 'abundância' | 'rigor' | 'praga';
export interface WorldEvent { tick: number; type: string; data: Record<string, string | number | null> }
export type Command =
  | { type: 'bananas'; x: number; y: number }
  | { type: 'tree'; x: number; y: number }
  | { type: 'plague'; x: number; y: number }
  | { type: 'name'; id: number; name: string }
  | { type: 'revive'; id: number; name: string; genome: string }
  | { type: 'arrive'; species: string; from: string; genome: string };

export interface Snapshot {
  version: 1; seed: number; tick: number; rng: [number, number, number, number]; nextId: number; nextSpecies: number;
  weather: Weather; everBorn: number; maxGen: number;
  year: World['year']; records: World['records']; /** Só onde o mundo dá a volta. */ round?: true; /** Só onde a pele de quem nada seca em terra. */ drying?: Drying; /** Só onde os rios levam a fruta. */ downstream?: Downstream; /** Só onde um corpo pode passar do maior de sempre. */ giants?: Giants; /** Só onde se aprende com a família. */ kinfolk?: Kinfolk; /** Só onde se pode coar o plâncton. */ sieve?: Sieve; /** Só onde se pode repartir. */ sharing?: Sharing; /** Só onde uma boca aberta engole quem lá cabe. */ gulp?: Gulp; /** Só onde se pode ficar preso ao fundo. */ anchors?: Anchors; /** Só onde as conchas fazem pedra. */ reef?: SavedReef; /** Só onde a madeira que o mar tapa fica no fundo. */ trunks?: SavedSunken; /** Só onde as raízes do mangal escondem quem é pequeno. */ stilts?: Stilts; /** Só onde se lembra de quem deu. */ repaying?: Repaying; /** Só onde se repara em quem dá. */ fame?: Fame; /** Só onde uma cria leva tempo a formar-se. */ nursery?: SavedNursery; /** Só onde uns se atiram a quem morde os outros. */ defending?: Defending; /** Só onde se pode vigiar o que se deixou no chão. */ ward?: Ward; /** Só onde se pode sentir e aquecer os seus. */ tending?: Tending; /** Só onde se anda debaixo do chão. */ tunnels?: Tunnels; /** Só onde o fungo passa de árvore em árvore. */ blight?: SavedBlight; /** Só onde o corpo pode mudar de meio ao crescer. */ moult?: Moult; /** Só onde um enxame pode viver do estrume. */ beetles?: Beetles; /** Só onde um enxame pode fiar. */ webs?: Webs; /** Só onde se pode dormir fundo. */ torpor?: Torpor; /** Só onde quem raspa a rocha raspa quem lá está. */ rasp?: Rasp; /** Só onde o sangue cheira. */ gore?: Gore; /** Só onde o ar guarda calor. */ gas?: SavedGas; /** Só onde os cardumes são vivos: o plâncton. */ soup?: string; /** Só nas ilhas em que o mundo se complica aos poucos. */ dawn?: Dawn; /** Só nas ilhas em que há disfarces. */ guise?: true; /** Só nas ilhas em que há jubas. */ display?: Display; /** Só nas ilhas em que a fruta tem sabores. */ flavours?: Flavours; /** Só nas ilhas com mato. */ brush?: SavedBrush; /** Só nas ilhas com fogo. */ fire?: SavedFire; /** Só nas ilhas com festas de fruta. */ feast?: SavedFeast; /** Só nas ilhas em que a fruta verde pode ser dura. */ unripe?: Unripe; /** Só nas ilhas em que as árvores crescem. */ saplings?: Saplings; /** Só nas ilhas com mangal. */ mangroves?: SavedMangroves; /** Só nas ilhas em que as árvores podem dar seiva doce. */ guards?: Guards; /** Só nas ilhas em que uma semente pode ter pai. */ pollen?: SavedPollen; /** Só nas ilhas em que se morre à sombra. */ gloom?: Gloom; /** Só nas ilhas com árvores de inverno. */ winter?: Deciduous; /** Só nas ilhas com pinhas. */ cones?: Cones; /** Só nas ilhas em que a erva tem um gene. */ tussock?: SavedTussock; /** Só nas ilhas em que o limite das árvores está no sítio. */ clearings?: true; /** Só nas ilhas com o parasita de duas casas. */ lodgers?: SavedLodgers; /** Só nas ilhas em que o ritmo do corpo se herda. */ paced?: true; /** Só nas ilhas com mós. */ mills?: Mills; /** Só nas ilhas com represas. */ dams?: SavedDams; /** Só nas ilhas em que as ligações podem ficar por fechar. */ tuning?: { told: boolean; days: number }; /** Só nas ilhas em que se pode nascer por acabar. */ raising?: SavedRaising; /** Só nas ilhas em que quanto se vive se herda. */ lasting?: SavedLasting; /** Só nas ilhas em que se pode gostar das crias. */ fondness?: SavedFondness; /** Só nas ilhas em que as crias aprendem com quem as gerou. */ upbringing?: { told: boolean }; /** Só nas ilhas com estrume. */ dung?: SavedDung; /** Só nas ilhas em que quem se mexe se ouve. */ noise?: true; /** Só nas ilhas em que a fruta pode ser venenosa. */ poison?: SavedPoison; /** Só nas ilhas em que se grita. */ shout?: true; /** Só nas ilhas em que todos decidem ao mesmo tempo. */ atOnce?: true; /** Só nas ilhas em que se morde de dentro de uma toca. */ ambush?: Ambush; /** Só nas ilhas em que as árvores roídas cheiram. */ outcry?: SavedOutcry; /** Só nas ilhas em que a forma do corpo se herda. */ shape?: Figure; /** Só nas ilhas em que nascem serras, e nas que têm marés. */ crust?: true; remains?: number; /** Só nos mundos com placas. */ plates?: true; /** Enquanto não houver terra nenhuma. */ sunken?: true; ebb?: true; /** Só nas ilhas com uma lua. */ moon?: SavedMoon; /** Só nas ilhas em que faz mais frio em cima das serras. */ peaks?: true; /** Só nas ilhas em que é preciso dormir. */ sleep?: Sleep; houses?: [number, House][]; ways?: (Way | null)[]; plagues?: Plague[]; nextPlague?: number; climate?: Climate; /** Só nos mundos com equador e eras: onde vivia cada espécie no último auge. */ trail?: Trail; rain?: number; weight?: true; /** Só nas ilhas em que a água segura o peso. */ buoy?: Buoy; /** Só nas ilhas em que se nasce pequeno. */ childhood?: true; /** Só nas ilhas em que todos começam com o mesmo corpo. */ flesh?: true; /** Só nas ilhas em que nem toda a comida serve para fazer crias. */ quality?: true; /** Só nas ilhas com barriga. */ stomach?: true; /** Só nas ilhas em que o cheiro diz de onde vem, e as árvores têm perfume. */ perfume?: true; /** Só nas ilhas em que se sente o frio e o calor. */ warmth?: true; /** Só nas ilhas a que ninguém volta do mar. */ alone?: true; /** Só nas ilhas em que quem voa pesca. */ seabirds?: Seabirds; /** Só nas ilhas em que se bebe do mar. */ salty?: true; origin?: Origin; /** Só nas ilhas em que a vida começa no mar. */ brine?: SavedBrine; /** Só nas ilhas com fontes. */ springs?: SavedSprings; /** Só nas ilhas em que a terra começa nua. */ verdure?: SavedVerdure; /** Só nas ilhas em que as sementes viajam na barriga. */ seeds?: Seed[]; /** Só nas ilhas em que se guarda comida. */ larder?: Larder; /** Só nas ilhas com vento. */ air?: { fruit: string; meat: string; hunt?: string }; /** Só nas ilhas em que se aprende com o que acontece. */ lessons?: true; slips?: true; tide?: Tide; /** Só nas ilhas em que a terra muda. */ geo?: SavedGeography; /** Só nos mundos maiores do que uma ilha. */ size?: number; isles?: boolean; /** Só nos mundos que começaram só com mar. */ open?: true; breath?: true; /** Só nas ilhas com asas. */ wings?: Flock; taste?: Taste; /** Só nas ilhas com carapaça e dentes. */ armour?: Arms; /** Só nas ilhas com rios. */ rivers?: true; /** Só nas ilhas com vários ataques. */ attacks?: Foes; /** Só nas ilhas com encontros. */ encounters?: [string, Pair][]; /** Só nas ilhas em que se escolhe o par. */ courtship?: [string, Couple][]; /** Só nas ilhas com olhos de noite. */ nights?: Nights; /** Só nas ilhas com erva. */ grass?: Omit<Grass, 'lawn'> & { lawn: string }; /** Só nas ilhas em que as árvores disputam a luz. */ thicket?: Thicket; /** Só nas ilhas em que se comem as folhas. */ leaves?: Leafage; /** Só nas ilhas em que se caça em companhia. */ company?: Company; /** Só nas ilhas com fundo do mar. */ depths?: Depths; /** Só nas ilhas com tocas. */ burrows?: Omit<Burrows, 'roots' | 'work'> & { roots: string; work: [number, number][] }; /** Só nas ilhas com cheiro. */ marks?: { scent: string; held: number[] }; /** Só nas ilhas com um vulcão. */ craters?: SavedCraters; /** Só nos mundos em que a terra treme. */ quakes?: SavedQuakes; /** Só nos mundos em que a água tem ar. */ seaAir?: SavedSeaAir; /** Só onde as algas precisam de sais. */ salts?: SavedSalts; /** Só onde o gelo mata a erva e as algas. */ strains?: SavedStrains; volcano?: SavedVolcano; /** Só nas ilhas com carraças. */ cleaning?: Cleaning; /** Só onde o cérebro cresce: o próximo número de origem. */ minds?: number; /** Só nas ilhas com insetos. */ insects?: Omit<Insects, 'swarms'> & { swarms: Omit<Swarm, 'hit'>[] };
  creatures: (Omit<Creature, 'stage' | 'size' | 'lore' | 'tuned' | 'genome' | 'out' | 'gave' | 'got' | 'r' | 'emax' | 'vmax' | 'range' | 'cosFov' | 'life' | 'upkeep' | 'gait' | 'neurons' | 'mind' | 'wind' | 'down' | 'wing' | 'lift' | 'reach' | 'likes' | 'hunch' | 'shell' | 'teeth' | 'water' | 'flask' | 'kit' | 'dose' | 'held' | 'memory' | 'struck' | 'wait' | 'court' | 'menu' | 'grazed' | 'fodder' | 'browsed' | 'neck' | 'stature' | 'prey' | 'bit' | 'bites' | 'shared' | 'hours' | 'dive' | 'lung' | 'under' | 'haul' | 'claws' | 'den' | 'nap' | 'tubers' | 'hid' | 'spade' | 'bared' | 'ready' | 'toll' | 'mites' | 'gleaned' | 'picking' | 'build' | 'lent' | 'groomed' | 'legs' | 'well' | 'basket' | 'scraped' | 'caught' | 'swooped' | 'busy' | 'winter' | 'stuff' | 'belly' | 'holds' | 'tempo' | 'gritty' | 'aroma' | 'temp' | 'anchor' | 'stock' | 'still' | 'tired' | 'asleep'> & { /** Se anda por baixo do chão. */ below?: true; still?: number; tired?: number; asleep?: boolean; aroma?: number; anchor?: number; stock?: number; stuff?: number; belly?: Belly; temp?: number; caught?: number; well?: number; basket?: Basket; busy?: number; winter?: Winter; mites?: number; gleaned?: Part; den?: number; nap?: number; tubers?: Part; bared?: number; ready?: number; toll?: [number, number]; lung?: number; under?: boolean; haul?: Haul; prey?: number; bit?: number; bites?: Bites; shared?: number; hours?: Hours; wait?: number; menu?: Menu; fodder?: Menu; dose?: number; held?: number; genome: string; out: number[]; wind?: number; water?: number; memory?: Memory; struck?: number; down?: number; lore?: SavedLore; likes?: Likes; tuned?: SavedTuned; hunch?: Hunch })[];
  species: (Omit<Species, 'founder'> & { founder: string })[];
  trees: Tree[]; food: { x: number[]; y: number[]; kind: number[]; born: number[]; value: number[]; /** Os genes de cada banana, por ordem, quatro a quatro, ou seis a seis na segunda versão da flora. */ genes?: number[]; /** Onde a fruta engana, a cor de cada alimento. */ tint?: number[]; /** Onde se disputa a luz, a copa da mãe de cada fruto. */ crown?: number[]; /** Onde se caça em companhia, o morto de que veio cada pedaço de carne ainda guardado, ou 0. */ dead?: number[]; /** Onde há ovos, qual deles é cada alimento, ou 0. */ egg?: number[]; /** Onde há o parasita de duas casas, a larva que está em cada pedaço de carne (ver `fw`). */ guest?: number[]; /** Onde se comem as folhas, a altura da mãe de cada banana. */ tall?: number[]; /** Nas ilhas com barriga, a parte de cada alimento que ainda ninguém comeu. */ left?: number[] };
  flora?: FloraState;
}

const LIT = CELL * 4, LW = Math.ceil(W / LIT), LH = Math.ceil(H / LIT);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** Casas fora de água que chegam para se dizer que um mundo só de mar já tem terra. */
const FIRST_LAND = 12;
const emptyYear = (): { births: number; fome: number; velhice: number; 'predação': number; spontaneous: number; /** só aparecem se alguém morreu delas */ sede?: number; lava?: number; frio?: number; calor?: number; fogo?: number; veneno?: number; terramoto?: number; ar?: number } => ({ births: 0, fome: 0, velhice: 0, 'predação': 0, spontaneous: 0 });

export class World {
  readonly seed: number;
  readonly terrain: Terrain;
  rng: Rng;
  tick = 0;
  creatures: Creature[] = [];
  byId = new Map<number, Creature>();
  species = new Map<number, Species>();
  trees: Tree[] = [];
  treesRev = 0;
  houses = new Map<number, House>();
  /** O último exemplar próspero de cada modo de vida, para poder voltar numa jangada. */
  /** As ilhas de um mundo grande, ou nada. Vêm da semente. */
  readonly isles: Isle[];
  ways: (Way | null)[] = [null, null, null];
  /** Epidemias em curso; cada uma acaba com o último doente. */
  plagues = new Map<number, Plague>();
  nextPlague = 1;
  weather: Weather = 'normal';
  /** Se podem aparecer parasitas novos. Desligada por omissão, porque falhou a validação do equilíbrio (ver README); não faz parte do estado guardado. */
  parasites = false;
  /** Se cuidar das crias tem efeito, e se o gene do cuidado pode mudar. Separados para as experiências; quem abre a ilha é que decide, e não fazem parte do estado guardado. */
  care = false;
  careMutates = false;
  /** Se correr cansa. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  breath = false;
  /** Se o gene do fôlego pode mudar, e se todos correm como se o tivessem a meio. Separados para as experiências; não fazem parte do estado guardado. */
  breathMutates = false;
  breathEven = false;
  /** Se há asas, e fruta que fica na copa. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  wings = false;
  /** Se o gene das asas pode mudar, e se não serve para nada nem custa nada. Separados para as experiências; não fazem parte do estado guardado. */
  wingsMutate = false;
  wingsNumb = false;
  /** Há quantos dias se vê um bando a voar, e se já foi notícia. */
  flock: Flock = { days: 0, told: false };
  /** A fruta que engana, ou null se toda é boa. Escolhe-se quando a ilha nasce, com `deceive`, e guarda-se com ela. */
  taste: Taste | null = null;
  /** Se o gene de aprender pode mudar, e o que se sente em vez da opinião verdadeira. Para as experiências: não fazem parte do estado guardado. */
  learnMutates = false;
  feel: ((c: Creature, opinion: number) => number) | null = null;
  /** Quem mediu quer saber de cada fruta comida, e se fez mal. */
  tasted: ((c: Creature, ill: boolean) => void) | null = null;
  /** Os enxames, ou null se não os há. Escolhe-se quando a ilha nasce, com `hive`, e guarda-se com ela. */
  insects: Insects | null = null;
  /** Se um enxame pode viver do estrume (ver beetles.ts), ou null. Liga-se com `scarab`, também numa ilha já viva, e guarda-se com ela. */
  beetles: Beetles | null = null;
  /** Se um enxame pode viver de apanhar outros (ver webs.ts), ou null. Liga-se com `spin`, também numa ilha já viva, e guarda-se com ela. */
  webs: Webs | null = null;
  /** Quem mediu quer saber de cada dentada num enxame. */
  robbed: ((c: Creature, s: Swarm, eaten: number, sting: number) => void) | null = null;
  /** O mesmo para uma picada a quem rói as folhas de uma árvore. */
  pricked: ((c: Creature, t: Tree, s: Swarm, hurt: number) => void) | null = null;
  /** Quem mediu quer saber de cada alimento comido, de quanto deu e de quanto coube na barriga. */
  ate: ((i: number, gain: number, kept: number) => void) | null = null;
  /** A erva, ou null se não a há. Escolhe-se quando a ilha nasce, com `pasture`, e guarda-se com ela. */
  grass: Grass | null = null;
  /** O barulho que fazem e ouvem (ver noise.ts), ou null. Liga-se com `hark`, também numa ilha já viva. */
  noise: Noise | null = null;
  /** Se uma semente pega conforme a luz do sítio, e não conforme as árvores que há no mundo (ver clearing.ts). Liga-se com `clear`, também numa ilha já viva, e guarda-se com ela. */
  clearings = false;
  /** As árvores que crescem (ver sapling.ts), ou null. Liga-se com `raise`, também numa ilha já viva, e guarda-se com ela. */
  saplings: Saplings | null = null;
  /** Só para as experiências: cada árvore que nasce vive com a pressa de outra à sorte, e o gene dela não lhe faz nada. */
  hasteAstray = false;
  /** Quantas vezes houve árvores a mudar de tamanho. */
  sizesRev = 0;
  /** Muda quando nasce, morre ou cresce uma árvore. */
  get standRev(): number { return this.treesRev + this.sizesRev; }
  /** A fruta verde (ver unripe.ts), ou null. Liga-se com `toughen`, também numa ilha já viva, e guarda-se com ela. */
  unripe: Unripe | null = null;
  /** O parasita com duas casas (ver lodgers.ts), ou null. Liga-se com `lodge`, também numa ilha já viva, e guarda-se com ela. */
  lodgers: Lodgers | null = null;
  /** Se o ritmo do corpo se herda (ver pace.ts). Liga-se com `dawdle`, também numa ilha já viva, e guarda-se com ela. */
  paced = false;
  /** Se o gene do ritmo pode mudar, se não faz nada ao corpo, e quantas vezes o normal cresce a comida das plantas: a fruta, a erva e as algas. Para as experiências: não fazem parte do estado guardado. */
  paceMutates = false;
  paceNumb = false;
  /** As represas (ver dams.ts), ou null. Liga-se com `embank`, também numa ilha já viva, e guarda-se com ela. */
  dams: Dams | null = null;
  /** Se há ligações que podem ficar por fechar (ver tuning.ts), ou null. Liga-se com `attune`, também numa ilha já viva, e guarda-se com ela. */
  tuning: Tuning | null = null;
  /** Se se pode nascer por acabar, e ficar com as crias (ver raising.ts), ou null. Liga-se com `foster`, também numa ilha já viva, e guarda-se com ela. */
  raising: Raising | null = null;
  /** Se quanto um corpo dura se herda (ver lasting.ts), ou null. Liga-se com `outlast`, também numa ilha já viva, e guarda-se com ela. */
  lasting: Lasting | null = null;
  /** Se pode saber bem ter as crias perto (ver fondness.ts), ou null. Liga-se com `cherish`, também numa ilha já viva, e guarda-se com ela. */
  fondness: Fondness | null = null;
  /** Se um corpo pode passar do maior de sempre (ver giants.ts), ou null. Liga-se com `loom`, também numa ilha já viva, e guarda-se com ela. */
  giants: Giants | null = null;
  /** O raio do maior corpo vivo, para quem procura vizinhos saber até onde olhar. Nunca menos do que o maior de sempre. */
  private widest = LARGE;
  /** Se as crias aprendem com quem as gerou (ver parents.ts), ou null. Liga-se com `apprentice`, também numa ilha já viva, e guarda-se com ela. */
  upbringing: Parents | null = null;
  /** Se uma cria sem quem a gerou pode aprender com outros da família (ver kinfolk.ts), ou null. Liga-se com `adopt`, também numa ilha já viva, e guarda-se com ela. */
  kinfolk: Kinfolk | null = null;
  /** Se uma boca pode coar o plâncton (ver sieve.ts), ou null. Liga-se com `sift`, só onde há plâncton, também numa ilha já viva, e guarda-se com ela. */
  sieve: Sieve | null = null;
  /** Se se pode ficar preso ao fundo do mar baixo (ver anchor.ts), ou null. Liga-se com `moor`, também numa ilha já viva, e guarda-se com ela. */
  anchors: Anchors | null = null;
  /** As conchas que ficam no fundo e fazem pedra (ver reef.ts), ou null. Liga-se com `cement`, também numa ilha já viva, e guarda-se com ela. */
  reef: Reef | null = null;
  /** Os troncos das árvores que o mar tapou (ver sunken.ts), ou null. Liga-se com `founder`, também numa ilha já viva, e guarda-se com ela. */
  trunks: Sunken | null = null;
  /** Se a pele de quem nada seca fora de água (ver drying.ts), ou null. Só pesa onde há sede. Liga-se com `parch`, também numa ilha já viva, e guarda-se com ela. */
  drying: Drying | null = null;
  /** A partir daqui quem é feito para nadar perde mais água em terra. Não gasta a sorte da ilha. */
  curl(): void {
    if (!GLOBE) throw new Error('para o mundo dar a volta é preciso arrancar com VOLTA=1'); this.globe = true; const g = this.geo; if (!g) return;
    g.root = hem(g.root); if (g.next) { g.next = hem(g.next); if (g.waters) g.waters = basin(g.next, this.sea, this.rain, this.climate?.equator); } this.reland(hem(this.terrain.elevation));
  }
  /** Se quem sai por um lado entra pelo outro (ver round.ts). A conta vale para o processo inteiro; isto diz só que a borda já foi cosida, com `curl`, e guarda-se com a ilha. */
  globe = false;
  parch(): void { this.drying = { told: !!this.landBodied() }; }
  /** Uma espécie com corpo de terra, se já houver alguma: conta-se com quanto nada um crescido. */
  private landBodied(): [species: number, alive: number, swims: number] | null {
    const n = new Map<number, [number, number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0]; k[0]++; k[1] += this.moult ? swimsNow(c.genome[G.aqua]!, c.genome[G.morph]!, 1) : c.genome[G.aqua]!; n.set(c.species, k); }
    let best: [number, number, number] | null = null; for (const [id, [all, swim]] of n) if (all >= LANDED && swim / all <= LANDLY && (!best || all > best[1])) best = [id, all, swim / all]; return best;
  }
  /** É notícia a primeira espécie com corpo de terra. */
  private lookForLandBodies(d: Drying): void {
    if (d.told) return; const b = this.landBodied(); if (!b) return; d.told = true; this.emit('corpo de terra', { especie: this.species.get(b[0])!.name, vivos: b[1], nada: Math.round(b[2] * 100) });
  }
  /** Se entre as raízes das árvores do mar há abrigo (ver stilts.ts), ou null. Liga-se com `entangle`, também numa ilha já viva, e guarda-se com ela. */
  stilts: Stilts | null = null;
  /** Se se pode lembrar de quem deu (ver repay.ts), ou null. Liga-se com `reckonUp`, também numa ilha já viva, e guarda-se com ela. */
  repaying: Repaying | null = null;
  /** O que se sente dos conhecidos que passam, ou null (ver repay.ts). Liga-se com `recognise`, também numa ilha já viva. */
  faces: Faces | null = null;
  /** Se se repara em quem dá e em quem leva (ver fame.ts), ou null. Liga-se com `heed`, também numa ilha já viva, e guarda-se com ela. */
  fame: Fame | null = null;
  /** Se uma cria leva tempo a formar-se (ver nursery.ts), ou null. Liga-se com `gestate`, e os ovos com `layEggs`, também numa ilha já viva, e guarda-se com ela. */
  nursery: Nursery | null = null; private carried = new Map<number, Unborn>(); private eggAt = new Map<number, number>(); /** De quem é cada ovo. */ private layer = new Map<number, number>(); /** Em que toca está cada ovo que foi posto numa. */ private nests = new Map<number, number>();
  /** Se uns se podem atirar a quem morde os outros (ver defend.ts), ou null. Liga-se com `standUp`, também numa ilha já viva, e guarda-se com ela. */
  defending: Defending | null = null; private muggings: Mugging[] = [];
  /** Se cada um pode vigiar o que deixou no chão (ver ward.ts), ou null. Liga-se com `watchOver`, também numa ilha já viva, e guarda-se com ela. */
  ward: Ward | null = null;
  /** Se quem gerou pode sentir os seus e aquecer-lhes os ovos (ver tend.ts), ou null. Liga-se com `tendTo`, também numa ilha já viva, e guarda-se com ela. */
  /** Se se pode nascer para um meio e acabar noutro (ver moult.ts), ou null. Liga-se com `metamorphose`, também numa ilha já viva, e guarda-se com ela. */
  moult: Moult | null = null;
  /** Se se pode andar debaixo do chão (ver tunnels.ts), ou null. Só onde há tocas. Liga-se com `delve`. */
  tunnels: Tunnels | null = null;
  /** O fungo que passa de árvore em árvore (ver blight.ts), ou null e a praga é uma moeda ao ar. Liga-se com `rot`, também numa ilha já viva, e guarda-se com ela. */
  blight: Blight | null = null;
  /** Se os rios levam a fruta que lá cai (ver downstream.ts), ou null. Liga-se com `wash`, também numa ilha já viva, e guarda-se com ela. */
  downstream: Downstream | null = null;
  tending: Tending | null = null; private dears = new Map<number, Dear[]>(); private dearsAt = -1; /** De que pai é cada ovo. */ private sires = new Map<number, number>();
  /** Se se pode dormir fundo (ver torpor.ts), ou null. Liga-se com `numbDown`, também numa ilha já viva, e guarda-se com ela. */
  torpor: Torpor | null = null;
  /** Se quem rapa algas raspa também quem está preso à rocha (ver rasp.ts), ou null. Liga-se com `roughen`, também numa ilha já viva, e guarda-se com ela. */
  rasp: Rasp | null = null;
  /** Se uma boca que coa também engole quem lá cabe (ver gulp.ts), ou null. Liga-se com `gape`, também numa ilha já viva, e guarda-se com ela. */
  gulp: Gulp | null = null;
  /** Quem foi engolido neste instante, e por quem. Esvazia-se no mesmo instante: não se guarda. */
  private gulped = new Map<number, number>();
  /** Se se pode dar de comer a quem não é cria sua (ver share.ts), ou null. Liga-se com `divvy`, também numa ilha já viva, e guarda-se com ela. */
  sharing: Sharing | null = null;
  /** Se uma ferida deita cheiro ao vento (ver gore.ts), ou null. Liga-se com `bleed`, também numa ilha já viva, e guarda-se com ela. */
  gore: Gore | null = null;
  /** O gás dos vulcões que aquece o mundo (ver gas.ts), ou null. Liga-se com `swelter`, também numa ilha já viva, e guarda-se com ela. */
  gas: Gas | null = null;
  /** Quantos sentidos de cada grupo há nesta ilha. */
  private kinds: number[] | null = null;
  private readonly hidden = new Float32Array(SLOTS);
  /** As mós de quem pasta (ver mills.ts), ou null. Liga-se com `grind`, também numa ilha já viva, e guarda-se com ela. */
  mills: Mills | null = null;
  /** Só para as experiências: o gene das mós herda-se, muda e custa o mesmo, mas a erva parece tão rija como sem elas. */
  millsNumb = false;
  harvest = 1;
  /** Só para as experiências: a dureza de cada fruta é a de outra árvore à sorte. O preço paga-o a dona. */
  unripeAstray = false;
  /** Só para experiências: as árvores têm o gene e pagam-no, mas a fruta verde abre-se à primeira. */
  unripeSoft = false;
  /** As árvores feitas que morrem à sombra (ver gloom.ts), ou null. Liga-se com `overshade`, também numa ilha já viva, e guarda-se com ela. */
  gloom: Gloom | null = null;
  /** Só para as experiências: quando a uma lhe acabam as reservas, morre outra ao acaso. */
  gloomAstray = false;
  /** As árvores de inverno (ver winter.ts), ou null. Liga-se com `overwinter`, também numa ilha já viva, e guarda-se com ela. */
  winter: Deciduous | null = null;
  /** Só para as experiências: cada árvore vive com a queda de outra, sempre a mesma. O gene herda-se e muda, mas não faz nada a quem o tem. */
  fallAstray = false;
  /** As pinhas que só o fogo abre (ver cones.ts), ou null. Liga-se com `seal`, também numa ilha já viva, e guarda-se com ela. */
  cones: Cones | null = null;
  /** Só para as experiências: cada árvore guarda sementes conforme a espera de outra, sempre a mesma. O gene herda-se e muda, mas não faz nada a quem o tem. */
  bideAstray = false;
  /** A rijeza da erva (ver tussock.ts), ou null. Liga-se com `bristle`, também numa ilha já viva, e guarda-se com ela. */
  tussock: Tussock | null = null;
  /** Só para as experiências: a rijeza herda-se, muda e custa o mesmo, mas não segura a erva nem a faz alimentar menos. */
  tussockNumb = false;
  /** O mangal (ver mangrove.ts), ou null. Liga-se com `silt`, também numa ilha já viva, e guarda-se com ela. */
  mangroves: Mangroves | null = null;
  /** A seiva doce (ver guards.ts), ou null. Liga-se com `seep`, também numa ilha já viva, e guarda-se com ela. */
  guards: Guards | null = null;
  /** Só para as experiências: o enxame gasta a picada na mesma, mas quem rói não a sente nem aprende nada com ela. */
  guardsNumb = false;
  private hives = new Map<number, Swarm>();
  /** O pólen (ver pollen.ts), ou null onde cada semente vem de uma árvore só. Liga-se com `pollinate`, também numa ilha já viva, e guarda-se com ela. */
  pollen: Pollen | null = null;
  /** Só para as experiências: escolhe-se o pai na mesma, com a mesma sorte, mas a semente leva os genes da mãe em vez dos dele. */
  pollenNumb = false;
  /** Onde há pólen, de quem é a semente de cada banana, e o que fica de cada árvore nas sementes dela. */
  private bred: (Bred | null)[] = []; private parents = new WeakMap<Tree, Parent>();
  /** Só para as experiências: o gene paga-se e não deixa pegar no mar. */
  mudNumb = false;
  /** As festas da fruta (ver feast.ts), ou null. Liga-se com `revel`, também numa ilha já viva, e guarda-se com ela. */
  feast: Feast | null = null;
  /** O fogo (ver fire.ts), ou null. Liga-se com `ignite`, também numa ilha já viva, e guarda-se com ela. */
  fire: Fire | null = null;
  /** Todos decidem primeiro e só depois agem (ver atonce.ts), ou null onde vivem à vez. Escolhe-se quando a ilha nasce, com `unison`, e guarda-se com ela. */
  atOnce: AtOnce | null = null; private going = stride();
  /** O que há para noticiar do que se decidiu, onde ninguém pode mexer no que é de todos enquanto os outros decidem. */
  private seen: { whiffs: Creature[]; bluffs: NonNullable<Display['tried']>[] } = { whiffs: [], bluffs: [] };
  /** Os gritos (ver shout.ts), ou null. Liga-se com `speak`, também numa ilha já viva. */
  shout: Shout | null = null;
  /** A fruta venenosa e o que cada um leva dela no corpo (ver poison.ts), ou null. Liga-se com `taint`, também numa ilha já viva, e guarda-se com ela. */
  poison: Poison | null = null;
  /** Se o gene do fígado pode mudar. Para as experiências: não faz parte do estado guardado. */
  liverMutates = false;
  /** O mato (ver brush.ts), ou null. Liga-se com `overgrow`, também numa ilha já viva, e guarda-se com ela. */
  brush: Brush | null = null;
  /** O estrume e o alimento do chão (ver dung.ts), ou null. Liga-se com `manure`, também numa ilha já viva, e guarda-se com ela. Só para as experiências, com `dungAstray` cada um larga onde está outro. */
  dung: Dung | null = null; private dungAstray = false;
  /** Só para as experiências: o mato é o mesmo mas não tapa a vista a ninguém. Não faz parte do estado guardado. */
  brushClear = false;
  /** Só para as experiências: quem come o mato ou o pisa ganha e gasta o mesmo, mas ele fica como estava. */
  brushIdle = false;
  /** Para as experiências: a mesma ilha, com a terra nua, e quem mediu quer saber de cada bocado de erva. Não fazem parte do estado guardado. */
  bare = false;
  munched: ((c: Creature, gain: number) => void) | null = null;
  /** O mais que cada casa pode ter de erva. Só depende da terra e das árvores: não se guarda. */
  private caps: Float32Array = new Float32Array(0);
  private capsKey = ''; private wiped = '';
  /** As folhas que se comem, ou null onde são só enfeite. Escolhe-se quando a ilha nasce, com `leaf`, e guarda-se com ela. */
  leaves: Leafage | null = null;
  /** Se o gene do pescoço pode mudar, e se ficar sem folhas não custa nada às árvores. Para as experiências: não fazem parte do estado guardado. */
  neckMutates = false;
  leavesFree = false;
  /** De que árvore é a copa por cima de cada casa. Só depende das árvores: não se guarda. */
  /** As árvores disputam a luz, e a fruta gela (ver light.ts), ou null. Escolhe-se quando a ilha nasce, com `crowd`, e guarda-se com ela. */
  thicket: Thicket | null = null;
  /** Só para as experiências: a sombra de cada árvore cai noutra ao acaso, e não na vizinha. */
  shadeAstray = false;
  /** Frutos que gelaram desde que o programa abriu. Só para as experiências. */
  frozen = 0;
  /** A luz que chega a cada árvore. Só se refaz quando nasce ou morre alguma. */
  private dappled: Float64Array = new Float64Array(0); private litRev = -1;
  private shades: (Tree | undefined)[] = []; private shadesRev = -1;
  /** Se há carapaças e dentes. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  armour = false;
  /** Se esses dois genes podem mudar, e se não servem para nada nem custam nada. Separados para as experiências; não fazem parte do estado guardado. */
  armourMutates = false;
  armourNumb = false;
  /** Há quantos dias se vê uma espécie com cada um deles, e se já foi notícia. */
  arms: Arms = noArms();
  /** Se há várias maneiras de morder e de resistir. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  attacks = false;
  /** Se esses genes podem mudar, e se não servem para nada nem custam nada. Separados para as experiências; não fazem parte do estado guardado. */
  attacksMutate = false;
  attacksNumb = false;
  foes: Foes = noFoes();
  /** Se o cérebro cresce e encolhe. Escolhe-se quando a ilha nasce, antes de haver bichos, e guarda-se com ela. */
  minds = false;
  /** O próximo número de origem de um neurónio. */
  nextPiece = BORN + 1;
  /** Se podem nascer neurónios a mais e a menos, e com que genoma pensa cada um em vez do seu. Para as experiências: não fazem parte do estado guardado. */
  mindsMutate = false;
  express: ((c: Creature) => Genome) | null = null;
  /** Se há rios e lagos, e sede. Escolhe-se quando a ilha nasce, com `irrigate`, e guarda-se com ela. */
  rivers = false;
  /** Se o gene do cantil pode mudar, e se ninguém tem sede e o cantil não serve nem custa nada. Para as experiências: não fazem parte do estado guardado. */
  flaskMutates = false;
  thirstNumb = false;
  /** Por onde corre a água e o que dela há nesta estação. Vem do terreno, do mar, da chuva e do tempo que faz: não se guarda. */
  /** A água doce desta estação sem as represas. */
  private plain: Fresh | null = null;
  waters: Waters | null = null;
  /** O que muda na terra, ou null se o relevo é sempre o mesmo. Escolhe-se quando a ilha nasce, com `mould`, e guarda-se com ela. */
  geo: Geography | null = null;
  /** Se nascem serras e o mar sobe e desce com os séculos (ver crust.ts), e se há marés todos os dias (ver ebb.ts). */
  crust = false; ebb = false;
  /** Quantas marcas de REMAINS a terra já passou para baixo (ver crust.ts), ou null se ainda não se viu. Só onde o mar sobe e desce. */
  remains: number | null = null;
  /** Se o chão está partido em placas, que dizem onde nascem as serras e os vulcões (ver plates.ts). Escolhe-se quando o mundo nasce, antes das serras e dos vulcões, e guarda-se com ele. */
  plates = false;
  /** Se o mundo nasceu só mar e ainda não tem terra nenhuma que se veja. */
  sunken = OPEN;
  /** Se em cima das serras faz mais frio (ver `thinner`). Escolhe-se quando a ilha nasce, com `summits`, e guarda-se com ela. */
  peaks = false;
  /** A lua, que faz umas marés maiores do que outras, e as poças que elas deixam (ver moon.ts), ou null. Precisa das marés. Liga-se com `wax`, também num mundo já vivo, e guarda-se com ele. */
  moon: Moon | null = null;
  private brimAt = -1; private brimBy = 0;
  /** Até onde chega a água a quem lá anda, neste instante. */
  private get brim(): number { if (!this.ebb) return this.sea; if (this.brimAt !== this.tick) { this.brimAt = this.tick; this.brimBy = this.sea + swell(this.tick, !!this.moon); } return this.brimBy; }
  /** Se a maré está agora por cima desta casa. */
  covered(i: number): boolean { return this.terrain.elevation[i]! <= this.brim; }
  /** Se há água do mar nesta casa agora: a maré, ou uma poça que ela deixou. */
  awash(i: number): boolean { return this.covered(i) || this.pooled(i); }
  /** Se esta casa é uma cova da praia com água, esteja ou não a maré por cima. */
  pooled(i: number): boolean { return !!this.moon && !this.moon.hollow && this.moon.deep[i]! > 0; }
  landRev = 0;
  now: Fresh | null = null;
  riversRev = 0;
  private basinSea = NaN;
  /** Água doce mais próxima que o bicho que está a sentir tem à vista: perto, lado e frente. */
  scent: [near: number, side: number, ahead: number] = [0, 0, 0];
  /** Mortos de sede neste instante. */
  private parched = new Set<number>();
  /** Os pares de espécies que se têm visto, ou null onde não há encontros. Escolhe-se quando a ilha nasce, com `acquaint`, e guarda-se com ela. */
  encounters: Map<string, Pair> | null = null;
  /** O que se sente em vez da opinião verdadeira, e quem mediu quer saber de cada dentada e de cada vizinho visto. Para as experiências: não fazem parte do estado guardado. */
  regard: ((c: Creature, family: number) => number) | null = null;
  bitten: ((c: Creature, by: Creature) => void) | null = null;
  met: ((c: Creature, o: Creature | null) => void) | null = null;
  /** Os pares de espécies que têm crias lado a lado, ou null onde ninguém escolhe. Escolhe-se quando a ilha nasce, com `choose`, e guarda-se com ela. */
  courtship: Map<string, Couple> | null = null;
  /** Se os genes da escolha podem mudar, se não servem para nada, e quem mediu quer saber de cada cria e do par que a teve. Para as experiências: não fazem parte do estado guardado. */
  courtMutates = false;
  courtNumb = false;
  wed: ((c: Creature, mate: Creature | null) => void) | null = null;
  /** A caça em companhia, ou null onde cada um está por si. Escolhe-se quando a ilha nasce, com `band`, e guarda-se com ela. */
  company: Company | null = null;
  /** Para que lado se sente um companheiro, em vez do verdadeiro, e quem mediu quer saber de cada morte por dentada. Para as experiências: não fazem parte do estado guardado. */
  misled: ((c: Creature, mate: Creature, side: number) => number) | null = null;
  felled: ((c: Creature, who: number[]) => void) | null = null;
  /** O companheiro a morder mais próximo que o bicho que está a sentir tem à vista: perto e lado. */
  call: [near: number, side: number] = [0, 0];
  /** Quem anda a morder neste instante, por cor, e as caçadas de vários que se veem. Só dependem do resto: não se guardam. */
  private biters: Creature[][] = Array.from({ length: FAMILIES }, () => []);
  hunts = new Map<number, Hunt>();
  /** O que se come de noite, ou null onde todos os olhos são de dia. Escolhe-se quando a ilha nasce, com `darken`, e guarda-se com ela. */
  nights: Nights | null = null;
  /** Se o gene pode mudar, e se nem ele, nem o brilho, nem o descanso fazem nada. Para as experiências: não fazem parte do estado guardado. */
  nightMutates = false;
  nightNumb = false;
  /** Quem brilha, em quadrados de `LIT` células de lado: só com esta regra, e só quando está escuro. */
  private lit: number[][] = Array.from({ length: LW * LH }, () => []);
  /** O fundo do mar, ou null se não há lá nada. Escolhe-se quando a ilha nasce, com `deepen`, e guarda-se com ela. */
  depths: Depths | null = null;
  /** Se o gene do mergulho pode mudar, e quem mediu quer saber do que cada um tira dos cardumes. Para as experiências: não fazem parte do estado guardado. */
  diveMutates = false;
  netted: ((c: Creature, gain: number) => void) | null = null;
  /** O cardume mais próximo que serve ao bicho que está a sentir: perto e lado. */
  glint: [near: number, side: number] = [0, 0];
  /** As raízes e as tocas, ou null se não as há. Escolhe-se quando a ilha nasce, com `burrow`, e guarda-se com ela. */
  burrows: Burrows | null = null;
  /** Se o gene pode mudar, e se uma toca é só um buraco no chão, que não esconde ninguém nem tapa a vista a quem lá está. Para as experiências: não fazem parte do estado guardado. */
  digMutates = false;
  holesNumb = false;
  /** A toca mais próxima do bicho que está a sentir: perto e lado. */
  mouth: [near: number, side: number] = [0, 0];
  /** As tocas pela casa em que estão, e o mais que cada casa pode ter de raízes. Vêm do resto: não se guardam. */
  private holeAt = new Map<number, Hole>(); private rootCap: Float32Array = new Float32Array(0); private rootKey = '';
  /** O cheiro que cada cor deixa na terra, ou null se não se cheira nada. Escolhe-se quando a ilha nasce, com `mark`, e guarda-se com ela. */
  marks: Marks | null = null;
  /** Se cada um cheira outro sítio qualquer em vez daquele onde está. Para as experiências: não faz parte do estado guardado. */
  astray = false;
  /** O que cheira ao bicho que está a sentir: aos seus e aos outros. */
  whiff: [own: number, others: number] = [0, 0];
  /** Os pedaços com terra e, nas experiências, o sítio que se cheira em vez de cada um. Vêm do resto: não se guardam. */
  private ashore: Uint8Array = new Uint8Array(0); private ashoreKey = ''; private swapped: Uint16Array = new Uint16Array(0); private swappedOn = -1;
  /** O vulcão no mar e a ilha que ele faz, ou null. Escolhe-se quando a ilha nasce, com `kindle`, e guarda-se com ela. */
  volcano: Volcano | null = null;
  /** Os vulcões que nascem, dormem e morrem (ver craters.ts), ou null. Liga-se com `crack`, também numa ilha já viva, e guarda-se com ela. */
  craters: Craters | null = null;
  /** Os terramotos (ver quakes.ts), ou null. Precisa das placas. Liga-se com `tremble`, também num mundo já vivo, e guarda-se com ele. */
  quakes: Quakes | null = null;
  /** O ar que há na água (ver seaair.ts), ou null. Precisa de vulcões e das algas do mar baixo. Liga-se com `aerate`, também num mundo já vivo, e guarda-se com ele. */
  seaAir: SeaAir | null = null;
  /** Os sais do mar, só onde as algas precisam deles. */
  salts: Salts | null = null;
  /** As linhagens das ervas e das algas, só onde o gelo as mata. */
  strains: Strains | null = null;
  /** A parte da luz que a cinza deixa passar, e o que ela arrefece. Só dependem do instante e das cinzas que houve. */
  private dim = 1; private chill = 0;
  /** Mortos pela lava neste instante, e a terra que não é a do vulcão. */
  private burnt = new Set<number>(); private mainland: number[] = []; private mainlandRev = -1;
  /** As carraças, ou null se não as há. Escolhe-se quando a ilha nasce, com `infest`, e guarda-se com ela. */
  cleaning: Cleaning | null = null;
  /**
   * Para as experiências, e não fazem parte do estado guardado: a carga que cada um continuaria a pagar se nunca o limpassem, que faz com que ser limpo não
   * sirva de nada; e quem mediu quer saber de cada limpeza, e de cada instante em que um bicho está encostado a outro.
   */
  stuck: Map<number, number> | null = null;
  tidied: ((c: Creature, host: Creature, gain: number) => void) | null = null;
  touched: ((c: Creature, o: Creature) => void) | null = null;
  /** O vizinho mais próximo que via o último bicho que sentiu. */
  private beside: Creature | null = null;
  /** Os sentidos a mais desta ilha (ver extra.ts), e os mesmos num número. Vêm das regras. */
  private extra: Extra[] = [];
  extras = 0;
  /** Se as bananeiras têm ADN. Quem abre a ilha é que decide, antes de o tempo andar; o interruptor não faz parte do estado guardado. */
  flora = false;
  /** Que genes têm as bananeiras. Pertence à ilha: escolhe-se quando nasce e guarda-se com ela. */
  floraVersion: FloraVersion = 1;
  /** Só para experiências: um clima que as árvores não sentem, para o gene mudar só por acaso. */
  numbTrees = false;
  private sorts: Sort[] = SORTS.map(() => ({ years: 0, told: false }));
  /** O acerto do gene do clima, que só muda com as árvores e com o tempo. */
  private evened = { key: '', by: 1 };
  /** Só para experiências: quantas vezes o normal há secas (1 ou 2), e se a semente que um bicho espalha é de um fruto ao acaso em vez do que ele comeu. */
  droughts = 1;
  randomSeeds = false;
  /** Quantas árvores nasceram de fruta comida, de fruta esquecida no chão, de sementes leves, de fruta enterrada e de pinhas. Só para medir. */
  sown = { eaten: 0, forgotten: 0, blown: 0, stored: 0, freed: 0 };
  /** Destas, as que pegaram dentro do mar. */
  sownAtSea = { eaten: 0, forgotten: 0, blown: 0, stored: 0, freed: 0 };
  /** Conta a árvore que acabou de nascer. */
  private sowed(way: keyof World['sown']): void { this.sown[way]++; const t = this.trees[this.trees.length - 1]!; if (this.terrain.elevation[tileAt(t.x, t.y)]! <= this.sea) this.sownAtSea[way]++; }
  /** Nenhuma árvore deita sementes ao vento. Para as experiências: não faz parte do estado guardado. */
  heavy = false;
  private floraRng: Rng;
  private told: [number, number, number] | null = null;
  private toldAt = 0;
  /**
   * Um lado frio e um quente, ou um equador, ou null se a ilha é toda igual. No frio um corpo pequeno gasta mais, no quente gasta mais um
   * grande, até `force` da despesa de base nas pontas. Pertence à ilha: escolhe-se quando nasce e guarda-se com ela.
   */
  climate: Climate | null = null;
  /** Só para experiências: quanto mudam o corpo e o cérebro das crias, quando não é o gene a dizê-lo. Não se guarda. */
  fixedSteps: [body?: number | undefined, brain?: number | undefined] = [];
  /** O desvio da era em que se está. Só depende do instante: não se guarda. */
  drift = 0;
  /** Onde vivia cada espécie no último auge das eras, ou null. Só se observa: nada no mundo olha para isto. */
  trail: Trail | null = null;
  /** Se nenhuma cópia é perfeita: por muito que o gene da mutação desça, as crias saem sempre um pouco diferentes. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  slips = false;
  /** Se um corpo grande paga o seu peso. Escolhe-se quando a ilha nasce, antes de haver bichos, e guarda-se com ela. */
  weight = false;
  /** Se a água segura o peso dos grandes que nadam bem, ou null. Só faz diferença com `weight`. Escolhe-se quando a ilha nasce, com `float`, e guarda-se com ela. */
  buoy: Buoy | null = null;
  /** Se ninguém volta do mar: um modo de vida que se perde só volta se alguém o inventar outra vez. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  alone = false;
  /** Se quem está feito para o mar bebe dele (ver `brackish` em thirst.ts). Escolhe-se quando a ilha nasce e guarda-se com ela. */
  salty = false;
  /** Se o corpo se faz do que se come (ver flesh.ts). Escolhe-se quando a ilha nasce, com `thrift`, e guarda-se com ela. */
  flesh = false;
  /** Quem voa pesca no mar e é levado pelo vento (ver seabirds.ts), ou null. Escolhe-se quando a ilha nasce, com `skim`, e guarda-se com ela. */
  seabirds: Seabirds | null = null;
  /** Se se nasce pequeno e se cresce com o que se come (ver childhood.ts). Precisa de `flesh`. Escolhe-se quando a ilha nasce, com `rear`, e guarda-se com ela. */
  childhood = false;
  /** Se nem toda a comida serve para fazer crias (ver quality.ts). Escolhe-se quando a ilha nasce, com `nourish`, e guarda-se com ela. */
  quality = false;
  /** Se toda a comida enche a reserva por igual, e quem mediu quer saber do que cada um comeu e do que cada cria custou. Para as experiências: não fazem parte do estado guardado. */
  evenFare = false;
  /** Avisa de cada morte, para quem as conta cá fora. */ passed: ((c: Creature, cause: Cause) => void) | null = null;
  dined: ((c: Creature, gain: number, fare: Fare, raw: number) => void) | null = null;
  /** Se o cheiro da comida diz de onde vem e as árvores têm o gene do perfume (ver perfume.ts). Escolhe-se quando a ilha nasce, com `scented`, e guarda-se com ela. */
  perfume = false;
  /** Se os dois sentidos que dizem para onde fica a fruta têm o sinal trocado ao acaso. Para as experiências: não faz parte do estado guardado. */
  mazed = false;
  /** Quanto cheira aqui a comida que serve ao bicho que está a sentir, e se isso sobe ou desce. */
  whiffed: [now: number, rising: number] = [0, 0];
  /** Se o que se come tem de caber na barriga e demora a digerir (ver stomach.ts). Escolhe-se quando a ilha nasce, com `satiate`, e guarda-se com ela. */
  stomach = false;
  /** Se o gene da barriga pode mudar, e se toda a comida enche e demora por igual. Para as experiências: não fazem parte do estado guardado. */
  gutMutates = false;
  evenGut = false;
  private juice: [number, number, number] = [0, 0, 0];
  /** Se cada corpo tem a sua temperatura, e se morre de frio e de calor (ver warmth.ts). Escolhe-se quando a ilha nasce, com `warm`, e guarda-se com ela. */
  warmth = false;
  /** Se o gene do pelo pode mudar, e se os vizinhos não aquecem ninguém. Para as experiências: não fazem parte do estado guardado. */
  furMutates = false;
  aloof = false;
  /** Mortos de frio, de calor, do veneno que comeram e do chão que tremeu, neste instante. */
  private exposed = new Map<number, 'frio' | 'calor' | 'fogo' | 'veneno' | 'terramoto' | 'ar'>();
  /** O que a época e a hora juntam à temperatura. Só muda com o instante. */
  private airOn = -1; private airNow = 0; private sunNow = 0;
  /** Se quem nasce do nada tem sempre o mesmo corpo (ver origin.ts), ou null. Escolhe-se quando a ilha nasce, com `level`, e guarda-se com ela. */
  origin: Origin | null = null;
  /** O mar onde a vida começa (ver brine.ts), ou null. Escolhe-se quando a ilha nasce, com `spring`, e guarda-se com ela. */
  brine: Brine | null = null;
  /** As fontes de onde vem a vida (ver springs.ts), ou null se ela nasce por toda a costa. Precisa de `brine`. Escolhe-se quando a ilha nasce, com `well`, e guarda-se com ela. */
  springs: Springs | null = null;
  /** O verde rasteiro e o solo de uma terra que começou nua (ver verdure.ts), ou null. Precisa de `springs`. Escolhe-se quando a ilha nasce, com `strip`, e guarda-se com ela. */
  verdure: Verdure | null = null;
  /** O que a terra renderia se já tivesse o solo todo, a humidade de cada casa, e se a semente que está a pegar veio do mar. Não se guardam. */
  private rich: Float32Array = new Float32Array(0); private damp: Float32Array = new Float32Array(0); private dampKey = ''; private adriftSeed = false;
  /** Se quem está quieto se confunde com o chão, e quem se mostra parece maior (ver disguise.ts). Escolhe-se quando a ilha nasce, com `blend`, e guarda-se com ela. */
  guise = false;
  /** As jubas, onde há quem pareça maior do que é (ver display.ts), ou null. Escolhe-se quando a ilha nasce, com `flaunt`, e guarda-se com ela. */
  display: Display | null = null;
  /** Se o gene da juba pode mudar, e se ninguém a vê: paga-se o mesmo, mas todos veem o tamanho verdadeiro. Para as experiências: não fazem parte do estado guardado. */
  maneMutates = false;
  displayUnseen = false;
  /** Os sabores e os paladares (ver flavours.ts), ou null. Escolhe-se quando a ilha nasce, com `savour`, e guarda-se com ela. */
  flavours: Flavours | null = null;
  /** Se o gene do paladar pode mudar, e se cada fruta vale como se tivesse o sabor de outra árvore à sorte. Para as experiências: não fazem parte do estado guardado. */
  palateMutates = false;
  flavoursAstray = false;
  /** Vê cada fruta comida: quem, o sabor verdadeiro dela, quanto aproveitou, a energia que lhe deu e a que daria sem a regra. Só para as experiências. */
  relished: ((c: Creature, flavour: number, worth: number, got: number, plain: number) => void) | null = null;
  /** A forma do corpo (ver shape.ts), ou null. Liga-se com `sculpt`, também numa ilha já viva, e guarda-se com ela. */
  shape: Figure | null = null;
  /** Só para as experiências, e não se guarda: cada um herda e mostra a sua forma, mas mexe-se e arrefece com a de outro. */
  shapeAstray = false;
  /** O cheiro a folha roída (ver outcry.ts), ou null. Escolhe-se quando a ilha nasce, com `cryOut`, e guarda-se com ela. */
  outcry: Outcry | null = null;
  /** Se ele sai de outra árvore à sorte. Só para as experiências: não faz parte do estado guardado. */
  outcryAstray = false;
  /** As emboscadas, onde se morde de dentro de uma toca (ver ambush.ts), ou null. Escolhe-se quando a ilha nasce, com `lurk`, e guarda-se com ela. */
  ambush: Ambush | null = null;
  /** Se as dentadas dadas de dentro de uma toca não fazem mal. Só para as experiências: não faz parte do estado guardado. */
  ambushNumb = false;
  /** O sono, nas ilhas em que é preciso dormir (ver sleep.ts), ou null. */
  sleep: Sleep | null = null;
  /** Só para experiências: cada um sente o cansaço de outro. */ sleepAstray = false;
  /** Só para as experiências: a cor que esconde em cada chão é a de outro. */
  guiseAstray = false;
  /** As dificuldades que ainda não chegaram (ver dawn.ts), ou null. Guarda-se com a ilha. */
  dawn: Dawn | null = null;
  /** Se o gene das patas pode mudar, e se não serve para nada e todos andam como se não o tivessem. Para as experiências: não fazem parte do estado guardado. */
  legsMutate = false;
  legsNumb = false;
  /** O mar baixo, uma marca por casa, e as casas dele encostadas a terra. Vêm da terra e do mar: não se guardam. */
  private rocks: Uint8Array = new Uint8Array(0); private rocksKey = -1; private rocksReef = 0;
  private shoals: Uint8Array = new Uint8Array(0); private coast: number[] = []; private shoalsKey = '';
  /** As sementes que andam em barrigas, pela ordem em que foram comidas, ou null se caem logo. Escolhe-se quando a ilha nasce, com `swallow`, e guarda-se com ela. */
  seeds: Seed[] | null = null;
  /** A fruta enterrada, ou null onde ninguém a guarda. Escolhe-se quando a ilha nasce, com `hoard`, e guarda-se com ela. */
  larder: Larder | null = null;
  /** Se o gene pode mudar, e se quem enterra se esquece logo: não sente onde está nem o encontra melhor do que os outros. Para as experiências: não fazem parte do estado guardado. */
  hoardMutates = false;
  forgetful = false;
  /** O fruto enterrado mais próximo dos que são do bicho que está a sentir: perto e lado. */
  cache: [near: number, side: number] = [0, 0];
  private shelves = new Shelves([]);
  /** Os cheiros que o vento leva, ou null onde não há vento. Escolhe-se quando a ilha nasce, com `gale`, e guarda-se com ela. */
  air: Air | null = null;
  /** Se cada um aprende com o que lhe acontece. Escolhe-se quando a ilha nasce, com `teach`, e guarda-se com ela. */
  lessons = false;
  /** Se a cada pensamento com prémio ou dor se atira uma moeda para saber se vale ao contrário. Para as experiências: não faz parte do estado guardado. */
  muddled = false;
  /** Se o nariz se engana no lado de onde vem o vento. Para as experiências: não faz parte do estado guardado. */
  noseless = false;
  /** O que traz o vento ao bicho que está a sentir: quanta fruta, de que lado, quanta carne, de que lado. */
  waftage: [fruit: number, side: number, meat: number, side: number, hunters: number, side: number] = [0, 0, 0, 0, 0, 0];
  private windNow: Wind = { angle: 0, force: 0 }; private windOn = -1;
  /** Quanto o norte é mais chuvoso do que o sul, ou 0 se chove por igual. Escolhe-se quando a ilha nasce e guarda-se com ela. */
  rain = 0;
  /** O mar que sobe e desce, ou null se está parado. Escolhe-se quando a ilha nasce, porque decide o terreno, e guarda-se com ela. */
  tide: Tide | null = null;
  /** Nível do mar neste instante: só é terra o que estiver acima. */
  sea = SEA;
  /** Quem conta como família para o sentido `bicho: parente`. Sem isto, toda a espécie conta por igual; não faz parte do estado guardado. */
  kin: ((c: Creature, o: Creature) => boolean) | null = null;
  /** Desligada só em experiências; não faz parte do estado guardado. */
  spontaneous = true;
  nextId = 1;
  nextSpecies = 1;
  everBorn = 0;
  maxGen = 0;
  year = emptyYear();
  records = { age: YEAR * 0.8, kids: 8, kills: 4, population: 150 };
  /** Acontecimentos deste tick; quem corre o mundo esvazia a lista. */
  events: WorldEvent[] = [];

  nf = 0;
  fx = new Float32Array(MAX_FOOD);
  fy = new Float32Array(MAX_FOOD);
  fk = new Uint8Array(MAX_FOOD);
  fb = new Float64Array(MAX_FOOD);
  fv = new Float32Array(MAX_FOOD);
  /** Cor de cada banana, onde a fruta engana. */
  ft = new Uint8Array(MAX_FOOD);
  /** O morto de que veio cada pedaço de carne, onde se caça em companhia e enquanto é de quem ajudou. */
  fd = new Float64Array(MAX_FOOD);
  /** O ovo que cada pedaço de comida é, onde há ovos, ou 0. */
  fe = new Float64Array(MAX_FOOD);
  /** A larva que está em cada pedaço de carne: 0 se nenhuma, ou 1 mais o que ela mexe. Só onde há o parasita de duas casas. */
  fw = new Float64Array(MAX_FOOD);
  /** A altura da mãe de cada banana, onde se comem as folhas. */
  fh = new Float64Array(MAX_FOOD);
  /** Só onde se disputa a luz: a densidade da copa da mãe de cada banana. */
  fc = new Float64Array(MAX_FOOD);
  /** A parte de cada alimento que ainda ninguém comeu: só muda onde há barriga. */
  fl = new Float32Array(MAX_FOOD).fill(1);
  /** Quantos genes tem cada banana, e todos eles seguidos. */
  ng = genesOf(1);
  fg = new Float64Array(MAX_FOOD * this.ng).fill(0.5);
  private fHead = new Int32Array(GW * GH);
  private fNext = new Int32Array(MAX_FOOD);
  private cHead = new Int32Array(GW * GH);
  private cNext = new Int32Array(MAX_CREATURES + 64);
  /** Os enxames por célula. Só se mexem uma vez por ronda, por isso não se arruma a cada instante. */
  private bHead = new Int32Array(GW * GH).fill(-1);
  private bNext = new Int32Array(MAX_SWARMS);
  private inp = new Float64Array(NI);

  constructor(seed: number, populate = true, flora: boolean | FloraVersion = false, tide: boolean | Tide = false) {
    this.seed = seed | 0;
    if (tide === true) ({ tide: this.tide, terrain: this.terrain } = makeTide(this.seed));
    else { this.tide = tide ? { ...tide } : null; this.terrain = makeTerrain(tide ? tide.ground : this.seed); }
    this.isles = islesOf(this.seed);
    this.rng = new Rng(this.seed);
    this.floraRng = new Rng(this.seed ^ 0x3f84d5b5);
    this.flora = !!flora; if (flora === 2) this.secondFlora();
    if (!populate) return;
    for (let i = 0; i < START_TREES; i++) this.sproutAnywhere();
    for (let i = 0; i < 400; i++) this.stepPlants(3);
  }

  // ---------- tempo e clima ----------
  get season(): number { return Math.floor(this.tick / SEASON) % 4; }
  /** 0 à meia-noite, 1 ao meio-dia. */
  get light(): number { if (this.litAt !== this.tick) { this.litAt = this.tick; this.litBy = clamp(0.5 - 0.75 * Math.cos((this.tick % DAY) / DAY * 2 * Math.PI) + 0.15, 0, 1) * this.dim; } return this.litBy; }
  /** A luz só muda com o instante, e há centenas de olhos a perguntar por ela. */
  private litAt = -1; private litBy = 0;
  /** Crescimento das plantas: pico no verão, mínimo no inverno. */
  get growth(): number {
    const base = 0.95 + 0.4 * Math.sin((this.tick / YEAR - 0.125) * 2 * Math.PI);
    return base * (this.weather === 'seca' ? 0.45 : this.weather === 'abundância' ? 1.5 : 1) * this.dim;
  }
  /** Um degrau do mar. O que fica debaixo de água perde-se: a bananeira morre e a fruta vai com a corrente. Os bichos que se arranjem. */
  private turnEra(period: number): void { this.drift = driftAt(period, this.tick); const era = dawn(period, this.tick); if (era) this.emit('era', { tipo: era, ...(this.climate!.equator && { equador: 1 }) }); if (this.climate!.equator && peaks(period, this.tick / SEASON)) this.lookBehind(this.climate!.equator); }
  /** No auge de uma era: vê quem foi atrás da sua faixa desde o auge anterior, e recomeça a contar daqui. */
  private lookBehind(equator: number): void {
    const { trail } = this, heat = (x: number, y: number) => this.heat(x, y), s = trail && follower(shifts(trail, this.creatures, heat, this.drift, equator)), pc = (v: number) => Math.round(v * 100), heir = s && this.species.get(s.heir)!;
    if (s && heir) this.emit('atrás da faixa', { id: heir.id, nome: s.name, outra: heir.id !== s.id ? 1 : 0, hoje: heir.recognised && heir.id !== s.id ? heir.name : null, total: s.n, de: pc(s.from), para: pc(s.to), faixaDe: pc(s.bandFrom), faixaPara: pc(s.bandTo), andado: pc(s.walked), ha: this.tick - trail!.since });
    this.trail = { since: this.tick, drift: this.drift, was: herds(this.creatures, heat, (c) => c.species).flatMap((h) => { const k = this.species.get(h.id)!; return k.recognised ? [{ ...h, name: k.name }] : []; }) };
    for (const c of this.creatures) { c.anchor = latitude(c.y); c.stock = c.species; }
  }
  private moveSea(tide: Tide): void {
    const sea = seaAt(tide, this.tick); if (sea === this.sea) return;
    const e = this.terrain.elevation, drowned = (x: number, y: number) => e[tileAt(x, y)]! <= sea, up = sea > this.sea;
    this.sea = sea; Object.assign(this.terrain, shore(e, sea));
    if (up) {
      const n = this.trees.length; this.sinkTrees(drowned);
      this.trees = this.trees.filter((t) => !drowned(t.x, t.y) || this.steeped(tileAt(t.x, t.y), t.genes)); if (this.trees.length < n) this.treesRev++;
      for (let i = 0; i < this.nf; i++) if (this.fk[i] === BANANA && drowned(this.fx[i]!, this.fy[i]!) && !this.afloatAt(i)) this.fk[i] = 0; this.washOut(drowned);
      if (this.wings) this.shed();
    }
    if (tide.split === null) return;
    if (tide.since === null && sea >= tide.split) { tide.since = this.tick; this.emit('partida', {}); }
    else if (tide.since !== null && sea < tide.split) { this.emit('junta', { ha: this.tick - tide.since }); tide.since = null; }
  }
  private emit(type: string, data: WorldEvent['data'] = {}): void { this.events.push({ tick: this.tick, type, data }); }

  // ---------- plantas ----------
  private secondFlora(): void { this.floraVersion = 2; this.ng = genesOf(2); this.fg = new Float64Array(MAX_FOOD * this.ng).fill(0.5); }
  /** Quanto muda o ritmo de uma árvore com o clima do sítio e a época do ano; só na segunda versão da flora. */
  private place(dry: boolean): (t: Tree) => number {
    const felt = !!this.climate && !this.numbTrees, drift = this.drift, key = `${felt} ${dry} ${this.treesRev}${drift ? ` ${drift}` : ''}${this.soilDay}${this.peaks ? ` a${this.landRev}` : ''}`, phase = phaseOf(this.tick), equator = this.climate?.equator, warmth = (t: { x: number; y: number }) => this.peaks ? (this.heat(t.x, t.y) + 1) / 2 : drift || equator ? (heatAt(t.x, t.y, drift, equator) + 1) / 2 : t.x / W;
    if (this.evened.key !== key) this.evened = { key, by: felt ? share(this.trees, (i) => { const t = this.trees[i]!; return (0.35 + this.bed(t.x, t.y, t.genes)) * yieldOf(t.genes!, dry); }, warmth) : 1 };
    const { by } = this.evened;
    return (t) => (felt ? by * suits(t.genes![F.clime]!, warmth(t)) : 1) * inSeason(t.genes![F.epoch]!, phase);
  }
  /** Dá aos cérebros os sentidos que as regras desta ilha pedem. Chama-se ao ligar uma dessas regras, antes de haver bichos. */
  private wake(): void {
    this.extra = EXTRA.filter((e) => e.on(this)); this.extras = 0; EXTRA.forEach((e, k) => { if (e.on(this)) this.extras += 2 ** k; });
    this.inp = new Float64Array(NI + this.extra.length); this.kinds = null;
  }
  /** Nascem os rios, e com eles a sede. As árvores que estavam dentro de água nascem noutro sítio. Chama-se depois de escolher a chuva. */
  irrigate(): void {
    this.rivers = this.flaskMutates = true; this.wake(); this.flood();
    const n = this.trees.length; this.trees = this.trees.filter((t) => !this.now!.fresh[tileAt(t.x, t.y)]); for (let k = this.trees.length; k < n; k++) this.sproutAnywhere();
    this.treesRev++;
  }
  /** A partir daqui cada bicho lembra-se de quem o mordeu, e nota o que os outros fazem. */
  acquaint(): void { this.encounters = new Map(); this.wake(); }
  /** A partir daqui sente-se quem da mesma cor anda a morder, e a carne é primeiro de quem ajudou. */
  band(): void { this.company = noCompany(); this.wake(); }
  /** Procura, entre os da mesma cor que andam a morder alguém que não este, o mais próximo que ele vê. */
  private heedCall(c: Creature, range: number, cos: number, sin: number): void {
    let best = range * range, mate: Creature | null = null; this.call[0] = this.call[1] = 0;
    for (const o of this.biters[familyOf(c.genome[G.hue]!)]!) {
      const dx = across(o.x - c.x), dy = o.y - c.y, d = dx * dx + dy * dy;
      if (o === c || o.health <= 0 || o.hid && o.hid !== c.hid && this.tick >= o.bared || o.prey === c.id || d >= best || (dx * cos + dy * sin) < c.cosFov * Math.sqrt(d) && d > 400) continue;
      best = d; mate = o;
    }
    if (!mate) return;
    const d = Math.sqrt(best) + 1e-6, side = ((mate.y - c.y) * cos - across(mate.x - c.x) * sin) / d; this.call[0] = 1 - d / range; this.call[1] = this.misled ? this.misled(c, mate, side) : side;
  }
  /** Toma nota de uma dentada de `c` em `o`. Quando são vários a morder e a presa está em perigo, a caçada passa a ver-se. */
  private join(c: Creature, o: Creature): void {
    c.prey = o.id; c.bit = this.tick; noteBite(o.bites, c.id, this.tick);
    if (o.bites.length > 1 && o.health < PERIL) this.hunts.set(o.id, { id: o.id, x: o.x, y: o.y, r: o.r, tick: this.tick, who: o.bites.map((b) => b[0]) });
  }
  /** Se este pedaço de carne ainda é de outros: de quem mordeu o morto nos últimos momentos dele. Um enxame é o bicho 0. */
  private claimed(i: number, id: number): boolean { return !!this.fd[i] && this.company!.claims.some((x) => x[0] === this.fd[i] && !x[2].includes(id)); }
  /** Morreu alguém: quem o mordeu nos últimos momentos come primeiro, e conta-se se foram vários a matá-lo. */
  private shareOut(k: Company, c: Creature, killed: boolean): void {
    const who = lately(c.bites, this.tick); if (who.length) k.claims.push([c.id, this.tick, who]); if (!killed) return;
    k.kills[who.length > 1 ? 1 : 0]++; this.felled?.(c, who); if (who.length < 2) return;
    const last = this.byId.get(c.attacker); if (last) last.shared++; if (k.told || this.tick < YEAR) return;
    const all = who.map((id) => this.byId.get(id)), kinds = [...new Set(all.map((o) => o?.species ?? 0))].map((id) => this.species.get(id));
    if (!all.every((o) => o && c.r >= GIANT * o.r) || !kinds.every((s) => s?.recognised)) return;
    k.told = true; this.emit('caçada', { id: all[0]!.id, quantos: who.length, a: kinds[0]!.name, b: kinds[1]?.name ?? null, outras: Math.max(0, kinds.length - 2), presa: this.species.get(c.species)!.name });
  }
  /** A partir daqui cada bicho pode ser exigente com quem tem crias. */
  choose(): void { this.courtship = new Map(); this.courtMutates = true; }
  /** A partir daqui podem nascer bichos com olhos de noite, e quem brilha dá nas vistas. */
  darken(): void { this.nights = noNights(); this.nightMutates = true; }
  /** Que parte da sua vista tem agora. */
  sight(c: Creature): number { const { light } = this; return this.nights && !this.nightNumb ? eye(c.genome[G.night]!, lamp(c.out[4]!, light)) : 0.45 + 0.55 * light; }
  /** Uma vez por dia. A primeira espécie que vive sobretudo de noite é notícia uma só vez, e só se durar um ano. */
  private lookForOwls(v: Nights): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (nocturnal(c.hours)) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, k = 0;
    for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= OWLS && m * 2 > s.count && m > k) { best = s; k = m; } }
    v.days = Math.max(0, v.days + (best ? 1 : -1)); if (!best || v.days < OWL_DAYS) return;
    v.told = true; this.emit('noturnos', { id: best.id, nome: best.name, tem: k, total: best.count, olhos: Math.round(this.portrait(best.id).night! * 100) });
  }
  private refuses(c: Creature, o: Creature): boolean { return c.genome[G.choosy]! > 0 && impression(this.seed, c.id, o.id) < doubt(c.genome, o.genome[G.hue]!); }
  /** O primeiro dos que estão encostados com quem pode ter crias, se os dois se agradarem. */
  private woo(c: Creature, near: Creature[]): Creature | null {
    for (const o of near) {
      const no = this.refuses(c, o) ? c : this.refuses(o, c) ? o : null, other = no === c ? o : c;
      // Uma recusa já vista não se volta a mostrar, e poupa-se a conta da distância.
      if (o.health <= 0 || no?.court?.id === other.id && !no.court.ok || distance(c.genome, o.genome) >= LIMIT) continue;
      if (no) no.court = { id: other.id, tick: this.tick, ok: false }; else { c.court = { id: o.id, tick: this.tick, ok: true }; return o; }
    }
    return null;
  }
  /** Conta, a cada cria, as espécies com nome que estavam encostadas a quem a teve. */
  private sideBySide(all: Map<string, Couple>, c: Creature, mate: Creature | null, near: Creature[]): void {
    if (near.length && this.species.get(c.species)!.recognised) for (const id of new Set(near.map((o) => o.species))) {
      if (id === c.species || !this.species.get(id)?.recognised) continue;
      const k = `${Math.min(id, c.species)}-${Math.max(id, c.species)}`; let p = all.get(k); if (!p) all.set(k, p = { met: 0, kids: 0, had: false }); p.met++; if (mate?.species === id) p.kids++;
    }
  }
  /** Uma vez por ano: que espécies tinham crias em comum e deixaram de as ter, continuando lado a lado? */
  private lookForSplits(all: Map<string, Couple>): void {
    for (const [k, p] of all) {
      const [a, b] = k.split('-').map((id) => this.species.get(+id)), met = p.met; if (!a || !b) { all.delete(k); continue; }
      if (parted(p)) this.emit('separam-se', { id: a.id, a: a.name, b: b.name, vezes: met }); if (!p.had) all.delete(k);
    }
  }
  /** Nasce a erva, já crescida. Chama-se antes de haver bichos. */
  pasture(bare = false): void { this.bare = bare; this.grass = { lawn: this.lawnCaps().slice(), year: [0, 0], last: null, days: 0, told: false }; if (bare) this.grass.lawn.fill(0); this.wake(); }
  /** O mais que cada casa pode ter agora. */
  lawnCaps(): Float32Array {
    const key = `${this.standRev} ${this.landRev} ${this.riversRev} ${this.sea}${this.soilDay}`; if (key === this.capsKey) return this.caps;
    this.capsKey = key; const { elevation, fertility } = this.terrain; return this.caps = this.bySoil(caps(elevation, fertility, this.sea, this.now?.fresh, this.trees));
  }
  /** Em cada instante cresce uma parte das casas. Onde a terra passou a ser água, deixa de haver erva logo. */
  private sprawl(g: Grass): void {
    const cap = this.lawnCaps(), { lawn } = g, pace = GROW * this.growth * this.harvest, force = this.climate?.force ?? 0, equator = this.climate?.equator; if (this.wiped !== this.capsKey) { this.wiped = this.capsKey; for (let i = 0; i < cap.length; i++) if (!cap[i]) lawn[i] = 0; }
    const t = this.tussock; for (let i = this.tick % SWEEP; i < cap.length; i += SWEEP) if (cap[i]) {
      const here = pace * vigour(i, this.rain, force, this.drift, equator) * (this.dung ? lush(this.dung.chem[i]!) : 1); if (t) this.seedIn(t, lawn, i, here);
      const s = this.strains; if (s) { const left = survives(this.frostAt(i, false), s.hardy[i]!); if (left < 1) { lawn[i] = lawn[i]! * left < WISP ? 0 : lawn[i]! * left; continue; } this.settles(s, lawn, i, here, false); }
      lawn[i] = regrow(lawn[i]!, cap[i]!, (t ? here * hurry(t.tough[i]!) : here) * (s ? 1 - COLD_COST * s.hardy[i]! : 1));
    }
  }
  /** A partir daqui a erva tem um gene, a rijeza, que começa a zero em todo o lado. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  bristle(numb = false): void { if (!this.grass) throw new Error('para a erva ser rija é preciso que haja erva'); this.tussock = tussock(this.grass.lawn.length); this.tussockNumb = numb; }
  /** Uma casa que cresce pode ficar com a erva de uma das do lado, e com o gene dela. */
  private seedIn(t: Tussock, lawn: Float32Array, i: number, pace: number): void {
    const luck = (what: number) => fate(this.seed, i, this.tick, 0x52000000 + what); if (luck(0) >= taken(lawn[i]!, pace)) return;
    const from = donor(lawn, t.tough, i, luck(1)); if (from >= 0) t.tough[i] = altered(t.tough[from]!, luck(2), luck(3));
  }
  /** A erva que um corpo arranca aqui num instante. */
  private mouthful(c: Creature, i: number, slow: number): number { const n = pluck(c.r, this.grass!.lawn[i]!, slow); return this.tussock && !this.tussockNumb ? n * torn(this.felt(c, i)) : n; }
  /** Quanto é rija a erva daqui para a boca deste. */
  private felt(c: Creature, i: number): number { const v = this.tussock!.tough[i]!; return this.mills ? v * c.gritty : v; }
  /** Quanto alimenta a este a erva daqui, em vezes a de sempre. */
  private fodderAt(c: Creature, i: number): number { return this.tussock && !this.tussockNumb ? feeds(this.felt(c, i)) : 1; }
  /** A partir daqui os bichos têm o gene das mós, que começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  grind(numb = false): void { if (!this.tussock) throw new Error('para haver mós é preciso que a erva possa ser rija'); this.mills = { told: false }; this.millsNumb = numb; for (const c of this.creatures) this.derive(c); }
  /** A partir daqui os bichos têm o gene da obra, que começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  embank(adrift = false): void { if (!this.rivers) throw new Error('para haver represas é preciso que haja rios'); this.dams = new Dams(this.terrain.elevation.length, adrift); this.flood(); }
  /** De vez em quando a água das represas sobe ou desce. As árvores que ficam dentro dela morrem, e o que estava enterrado perde-se. As tocas e a erva veem-no nas contas delas. */
  private dammed(d: Dams): void {
    if (!d.settle(this.waters!)) return; this.now = d.over(this.plain!, this.waters!, this.terrain.elevation, this.sea); this.riversRev++; const under = (x: number, y: number) => d.of.has(tileAt(x, y));
    if (this.trees.some((t) => under(t.x, t.y))) { this.trees = this.trees.filter((t) => !under(t.x, t.y)); this.treesRev++; if (this.wings) this.shed(); } this.washOut(under);
    if (d.told) return; for (const [at, all] of d.pools) if (all.length >= NOTABLE) { d.told = true; this.emit('represa', { onde: this.whereabouts(...this.middleOf(at)), casas: all.length }); return; }
  }
  /** No fim do ano. A primeira espécie com mós é notícia, uma vez. */
  private lookForMolars(m: Mills): void {
    if (m.told) return; const n = new Map<number, [sum: number, all: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0]; k[0] += c.genome[G.mill]!; k[1]++; n.set(c.species, k); }
    let best: Species | null = null, top = GROUND; for (const [id, [sum, all]] of n) { const s = this.species.get(id)!; if (s.recognised && all >= MOLARS && sum / all >= top) { best = s; top = sum / all; } } if (!best) return;
    m.told = true; this.emit('mós', { id: best.id, nome: best.name, total: n.get(best.id)![1], gene: Math.round(top * 100), sente: Math.round(gritty(top) * 100), rija: Math.round(toughness(this.grass!.lawn, this.tussock!.tough) * 100) });
  }
  /** No fim do ano. O primeiro pedaço de terra onde a erva se fez rija é notícia. */
  private lookForCoarse(t: Tussock): void {
    if (t.told) return; const { lawn } = this.grass!, across = Math.ceil(TW / PLOT), cap = this.lawnCaps(), all = plots(lawn, cap); let best = -1, top = COARSE;
    plots(lawn.map((v, i) => v * t.tough[i]!), cap).forEach((v, p) => { const n = all[p]! > 0.02 ? v / all[p]! : 0; if (n >= top) { top = n; best = p; } }); if (best < 0) return;
    t.told = true; this.emit('rijeza', { onde: this.whereabouts((best % across + 0.5) * PLOT * TILE, (Math.floor(best / across) + 0.5) * PLOT * TILE), rija: Math.round(top * 100), pe: Math.round(all[best]! * 100) });
  }
  /** A partir daqui há mato: uns pés soltos, que demoram anos a fechar. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. Só para as experiências, com `clear` não tapa a vista. */
  overgrow(clear = false): void {
    const rng = new Rng(this.seed ^ 0x2b7d13c5), cap = this.brushCaps(); this.brushClear = clear;
    this.brush = { wood: cap.map((v) => v && rng.chance(0.12) ? v * 0.1 * rng.next() : 0), year: [0, 0, 0], last: null, seen: plots(cap, cap).map(() => 0), told: [-BRUSH_QUIET, -BRUSH_QUIET] };
  }
  /** A partir daqui comer gasta o chão, e os dejetos devolvem-lhe o que ele perdeu, noutro sítio. */
  manure(astray = false): void { this.dung = noDung(this.terrain.elevation.length); this.dungAstray = astray; }
  /** Quanto mais depressa crescem as plantas nesta casa por causa do estrume. */
  dunged(i: number): number { return this.dung ? lush(this.dung.chem[i]!) : 1; }
  /** Onde cai o que este bicho larga: onde ele está, a não ser numa experiência. Aí é onde está outro, sempre o mesmo enquanto forem os mesmos vivos. */
  private squat(c: Creature): number { const o = this.dungAstray && this.creatures.length ? this.creatures[(Math.imul(c.id ^ this.seed, 0x9e3779b1) >>> 0) % this.creatures.length]! : c; return tileAt(lon(o.x, 0, W - 1), clamp(o.y, 0, H - 1)); }
  private void(c: Creature, d: Dung, part?: number): void { const i = this.squat(c); dropDung(d, c.id, i, this.terrain.elevation[i]! <= this.sea || !!this.now?.fresh[i], part); }
  /** No fim do ano. O primeiro pedaço de terra que ficou bem mais rico do que era é notícia. */
  private lookForGarden(d: Dung): void {
    if (d.told) return; const { elevation: e } = this.terrain, across = Math.ceil(TW / PLOT); let best = -1, top = GARDEN;
    plots(d.chem, Float32Array.from(e, (v) => v > this.sea ? 1 : 0)).forEach((v, p) => { if (v >= top) { top = v; best = p; } }); if (best < 0) return;
    d.told = true; const [taken, back, , sea] = d.year; this.emit('estrume', { onde: this.whereabouts((best % across + 0.5) * PLOT * TILE, (Math.floor(best / across) + 0.5) * PLOT * TILE), vezes: Math.round(top * 100), mar: Math.round(100 * sea / Math.max(1e-9, taken + sea)), volta: Math.round(100 * back / Math.max(1e-9, taken + sea)) });
  }
  /** O mais mato que cada casa pode ter agora, já com a sombra das copas. */
  brushCaps(): Float32Array {
    const { elevation, fertility } = this.terrain, cap = this.bySoil(brushRoom(elevation, fertility, this.sea, this.now?.fresh)), over = this.canopy();
    for (let i = 0; i < cap.length; i++) { const t = over[i]; if (t && cap[i]) cap[i]! *= 1 - UMBRA * Math.min(1, (this.leaves ? t.leaves! : 1) * (this.thicket ? catches(t.crown!) : 1)); } return cap;
  }
  /** Quão molhado está o mato de uma casa, de 0 a 1. Hoje só conta para crescer. */
  brushDamp(i: number): number { return moist(this.rain ? 1 - drought((Math.floor(i / TW) + 0.5) * TILE, this.climate?.equator) : 0.5, this.dampNow()[i]!, this.weather === 'seca'); }
  /** O mato cresce, espalha-se, e mirra onde já não cabe. Onde a terra passou a ser água, desaparece. */
  private thickenAll(b: Brush): void {
    const cap = this.brushCaps(), was = b.wood, now = new Float32Array(was.length), over = this.canopy(), pace = BRUSH_GROW * this.growth, force = this.climate?.force ?? 0, equator = this.climate?.equator;
    for (let i = 0; i < now.length; i++) {
      if (!cap[i]) continue; const beside = ((was[westOf(i)] ?? 0) + (was[eastOf(i)] ?? 0) + (was[i - TW] ?? 0) + (was[i + TW] ?? 0)) / 4, v = was[i]!;
      now[i] = thicken(v, beside, cap[i]!, pace * this.brushDamp(i) * vigour(i, 0, force, this.drift, equator)); if (now[i]! < v && over[i]) b.year[2] += v - now[i]!;
    }
    b.wood = now;
  }
  /** Um corpo a andar no mato: o que é pesado parte-o. */
  private tread(c: Creature, b: Brush, walked: number): void { const i = tileAt(c.x, c.y), broke = crushed(c.r, b.wood[i]!, walked); if (broke > 0 && !this.brushIdle) { if (this.atOnce) this.atOnce.owe(b.wood, i, broke); else b.wood[i]! -= broke; b.year[1] += broke; } }
  /** Um instante de cabeça baixa: com a erva, ou sem ela, vão também uns rebentos. Devolve o que ganhou. */
  private nipShoots(c: Creature, b: Brush, force: number, diet: number, saved: number): number {
    const i = this.under(c, b.wood), v = b.wood[i]!; if (v <= 0 || force >= 1) return 0;
    let took = nip(c.r, v, (1 - force) * c.tempo); took *= this.fits(c, took * WOODY, GREENS); const gain = Math.min(this.spare(c), took * chew(c.r, diet) * (1 - CHEW * c.teeth));
    if (!this.brushIdle) { if (this.atOnce) this.atOnce.owe(b.wood, i, took); else b.wood[i] = v - took; b.year[0] += took; } this.bank(c, gain, saved); this.fed(c, gain, GREENS, took * WOODY); return gain;
  }
  /** Uma vez por ano: algum pedaço de terra que esteve fechado anos seguidos ficou aberto, ou o contrário? Conta-se o que se viu, e não porquê. */
  private lookAtBrush(b: Brush): void {
    const year = Math.floor(this.tick / YEAR), across = Math.ceil(TW / PLOT); plots(b.wood, this.brushCaps()).forEach((v, p) => {
      const was = b.seen[p]!, { seen, turned } = watch(was, v), k = turned === 'abriu' ? 0 : 1; b.seen[p] = seen; if (!turned || year - b.told[k] < BRUSH_QUIET) return;
      b.told[k] = year; this.emit('mato', { lado: turned, anos: Math.abs(was), agora: Math.round(v * 100), onde: this.whereabouts(...this.middleOf((Math.floor(p / across) * PLOT + PLOT / 2) * TW + p % across * PLOT + PLOT / 2)) });
    });
  }
  /** Quanta da terra onde pode haver mato está tapada, em centésimos, ou null onde não o há. */
  brushCover(): number | null { if (!this.brush) return null; let a = 0, n = 0; const { land } = this.terrain; for (const i of land) { n++; a += this.brush.wood[i]!; } return n ? Math.round(a / n * 100) : 0; }
  /** A partir daqui comem-se as folhas, as árvores têm altura, e as crias podem nascer com mais pescoço. Traz o ADN das árvores. */
  leaf(): void {
    const rng = new Rng(this.seed ^ 0x7c4a1d93); this.flora = this.neckMutates = true; this.leaves = { rng: rng.s, year: [0, 0], last: null, days: 0, told: false };
    for (const t of this.trees) { t.tall = 0.5; t.leaves = 1; } this.fh.fill(0.5, 0, this.nf);
  }
  /** A partir daqui as árvores disputam a luz e a fruta gela. Traz o que lhe fizer falta: o clima, o vento e o ADN das árvores com clima e época. */
  crowd(astray = false): void {
    this.climate ??= { force: CLIMATE, years: 0, told: false }; if (!this.air) this.gale(); this.shadeAstray = astray;
    if (!this.flora || this.floraVersion !== 2) { this.flora = true; this.secondFlora(); for (const t of this.trees) t.genes = wildFlora(this.floraRng, this.ng); }
    const rng = new Rng(this.seed ^ 0x51b6e0c7); this.thicket = { rng: rng.s, par: 1, told: false };
    for (const t of this.trees) { t.tall ??= 0.5; t.crown = 0.5; } if (!this.leaves) this.fh.fill(0.5, 0, this.nf); this.fc.fill(0.5, 0, this.nf); this.litRev = -1;
    // As contas fazem-se com a ilha a nascer, com as árvores todas a meio: em média, cada uma dá a fruta de sempre.
    const lit = this.sunlit(); let all = 0, left = 0; this.trees.forEach((t, i) => { const w = 0.35 + this.bed(t.x, t.y, t.genes); all += w; left += w * spend(t.tall!, t.crown!, lit[i]!, false).left; });
    this.thicket.par = left > 0 ? CROWDED * left / all : 1;
  }
  private sunlit(): Float64Array { if (this.litRev !== this.standRev) { this.litRev = this.standRev; this.dappled = lightOn(this.trees, this.shadeAstray); } return this.dappled; }
  /** As contas da árvore `i`, onde se disputa a luz: a parte que lhe chega, em que a gasta e quanta fruta dá, em vezes a de sempre. */
  ledger(i: number): (Spent & { light: number; fruit: number; seeds: number }) | null {
    const t = this.trees[i], k = this.thicket; if (!k || !t) return null; const light = this.sunlit()[i]!, s = this.spent(t, light, this.weather === 'seca'), part = lightSeeds((t.genes ?? MEAN)[F.pulp]!);
    if (t.full) return { ...s, light, fruit: 0, seeds: 0 }; // o que lhe sobra vai para crescer
    return { ...s, light, fruit: s.left / k.par * (1 - part), seeds: s.left * part };
  }
  /** Em que gasta esta árvore a luz que lhe chega. A folha gelada aproveita menos. */
  private spent(t: Tree, light: number, dry: boolean): Spent { return spend(t.tall!, t.crown!, t.cold ? light * works(t.cold) : light, dry, t.full ? hungers(this.hasteOf(t)) : 1); }
  /** De noite, onde gela, estraga-se parte da fruta: a da copa e a do chão. */
  private freeze(): void {
    const air = hourly(this.tick); for (let i = 0; i < this.nf; i++) {
      if (this.fk[i] !== BANANA) continue; const p = frosted(PLACE * this.bitter(this.fx[i]!, this.fy[i]!) + air, this.fg[i * this.ng + F.husk]!);
      if (p > 0 && this.rng.chance(NIP * p)) { this.fk[i] = 0; this.frozen++; }
    }
  }
  /** A altura ou a copa que uma árvore passa às filhas, e que é a que terá quando for grande. */
  private inherits(t: Tree, of: 'tall' | 'crown'): number { return t.full ? t.full[of === 'tall' ? 0 : 1] : of === 'crown' ? t.whole ?? t.crown! : t.tall!; }
  /** A copa que esta árvore dá às filhas, ou nada onde não há copas. */
  private canopyOf(t: Tree): number | undefined { return t.whole ?? t.crown; }
  /** A altura de uma filha de `mother`, ou de uma árvore qualquer. */
  private grown(l: Pick<Leafage, 'rng'>, mother?: number, of: 'tall' | 'crown' = 'tall'): number { const rng = new Rng(l.rng), v = taller(mother ?? (this.trees.length ? this.inherits(rng.pick(this.trees), of) : 0.5), rng); l.rng = rng.s; return v; }
  /** De quem é a copa por cima de cada casa: a árvore mais próxima, se lá chegar. */
  private canopy(): (Tree | undefined)[] {
    if (this.shadesRev === this.treesRev) return this.shades; this.shadesRev = this.treesRev;
    const all = this.shades = new Array<Tree | undefined>(this.terrain.elevation.length), away = new Map<number, number>(), n = Math.ceil(UNDER / TILE);
    for (const t of this.trees) for (let y = Math.floor(t.y / TILE) - n; y <= Math.floor(t.y / TILE) + n; y++) for (let x = Math.floor(t.x / TILE) - n; x <= Math.floor(t.x / TILE) + n; x++) {
      const d = Math.hypot(across((x + 0.5) * TILE - t.x), (y + 0.5) * TILE - t.y), i = y * TW + column(x); if (!GLOBE && (x < 0 || x >= TW) || y < 0 || i >= all.length || d >= (away.get(i) ?? UNDER)) continue;
      away.set(i, d); all[i] = t;
    }
    return all;
  }
  /** As folhas voltam a crescer ao ritmo da erva, com a estação, o tempo e o sítio. */
  private flush(): void {
    const pace = GROW * this.growth * this.harvest, force = this.climate?.force ?? 0, equator = this.climate?.equator; for (const t of this.trees) if (t.leaves! < 1) t.leaves = regrow(t.leaves!, 1, pace * vigour(tileAt(t.x, t.y), this.rain, force, this.drift, equator));
  }
  /** Um instante a comer das folhas. Diz se comeu: se a erva debaixo dos pés lhe der mais, ou não chegar cá acima, não. */
  private browse(c: Creature, l: Leafage, force: number, diet: number, saved: number): boolean {
    const i = tileAt(c.x, c.y), t = force < 1 ? this.canopy()[i] : undefined; if (!t) return false;
    const slow = (1 - force) * c.tempo, thick = this.thicket ? foliage(t.crown!) : 1, took = browse(c.r, t.leaves! * thick, slow, c.stature, t.tall!); if (took <= 0 || this.grass && this.mouthful(c, i, slow) >= took) return false;
    const fits = this.fits(c, took * WHOLE, GREENS), ate = took * fits, gain = Math.min(this.spare(c), ate * digest(c.r, diet) * (1 - CHEW * c.teeth));
    if (this.atOnce) this.atOnce.owe(t, 'leaves', ate / (FOLIAGE * thick)); else t.leaves! -= ate / (FOLIAGE * thick); if (this.outcry) { gnawed(t, ate, t.genes![F.outcry]!); if (!this.outcry.told && t.cry) this.outcry.bit.set(c.id, [c.id, this.tick, t.x, t.y]); } if (this.guards) this.disturb(c, t, this.guards); this.bank(c, gain, saved); c.browsed = this.tick; c.fodder[0] += gain; l.year[0] += gain; if (this.brine) c.basket[0] += gain; this.fed(c, gain, GREENS, ate * WHOLE); return true;
  }
  /** Um instante de cabeça baixa. */
  private graze(c: Creature, g: Grass, force: number, diet: number, /** o que estava a poupar por descansar: quem pasta não descansa */ saved: number): void {
    const i = this.under(c, g.lawn), v = g.lawn[i]!; if (v <= 0 || force >= 1) return;
    let took = this.mouthful(c, i, (1 - force) * c.tempo); took *= this.fits(c, took * WHOLE, GREENS); const gain = Math.min(this.spare(c), took * digest(c.r, diet) * (1 - CHEW * c.teeth) * this.fodderAt(c, i));
    if (this.atOnce) this.atOnce.owe(g.lawn, i, took); else g.lawn[i] = v - took; this.bank(c, gain, saved); c.grazed = this.tick; c.menu[0] += gain; g.year[0] += gain; this.fed(c, gain, GREENS, took * WHOLE); this.munched?.(c, gain);
  }
  /** A partir daqui há carraças. Só para as experiências, `numb` faz com que quem é limpo não ganhe nada com isso. */
  infest(numb = false): void { this.cleaning = noCleaning(); this.stuck = numb ? new Map() : null; this.wake(); }
  /** As carraças que lhe pesam: são as que tem, a não ser numa experiência. */
  itch(c: Creature): number { return this.stuck?.get(c.id) ?? c.mites; }
  /** Um instante de carraças: juntam-se, caem, e o corpo paga. No ar não se apanha nenhuma. */
  private infested(c: Creature, touching: number, air: boolean, wet: boolean, upkeep: number): void {
    const place = wet ? SEA_LICE : BARE + this.terrain.fertility[tileAt(c.x, c.y)]! + (this.dung ? foul(this.dung.fresh[tileAt(c.x, c.y)]!) : 0), grow = (m: number) => air ? 0 : gathers(m, place, touching), was = this.itch(c), more = grow(was);
    c.energy -= toll(c.r, upkeep, was, more); c.mites += grow(c.mites) - DROP * c.mites; if (this.stuck) this.stuck.set(c.id, was + more - DROP * was);
  }
  /** Um instante a limpar outro. O que ganha é o que as carraças já tinham tirado ao outro. */
  private groom(c: Creature, o: Creature, k: Cleaning, /** o que ainda estava a poupar por descansar */ saved: number): void {
    const gain = Math.min(this.space(c, PROTEIN), picks(c.r, o.r, o.mites) * c.tempo); if (gain <= 0) return;
    if (this.stuck && !this.stuck.has(o.id)) this.stuck.set(o.id, o.mites);
    if (this.atOnce) this.atOnce.owe(o, 'mites', gain / (BLOOD * skin(o.r))); else o.mites = Math.max(0, o.mites - gain / (BLOOD * skin(o.r))); this.bank(c, gain, saved); c.gleaned[0] += gain; k.year[1] += gain; if (familyOf(c.genome[G.hue]!) !== familyOf(o.genome[G.hue]!)) k.year[0] += gain;
    this.fed(c, gain, PROTEIN); c.picking = this.tick; o.groomed = [c.id, this.tick]; this.tidied?.(c, o, gain);
  }
  /** Quem o limpou no último dia, se ainda viver. */
  private groomer(c: Creature): { id: number; name: string } | null { const o = c.groomed && this.tick - c.groomed[1] < DAY && this.byId.get(c.groomed[0]); return o ? { id: o.id, name: o.name ?? personName(o.id) } : null; }
  /** Uma vez por dia. A primeira espécie com nome que tira das carraças uma boa parte do que come é notícia uma só vez, e só se durar um ano. */
  private lookForCleaners(k: Cleaning): void {
    const n = new Map<number, Part>(); for (const c of this.creatures) { const p = n.get(c.species) ?? [0, 0]; p[0] += c.gleaned[0]; p[1] += c.gleaned[1]; n.set(c.species, p); }
    let best: Species | null = null, part = 0; for (const [id, p] of n) { const s = this.species.get(id)!, v = shareIn(p) ?? 0; if (s.recognised && s.count >= CLEANERS && v >= LIVING && v > part) { best = s; part = v; } }
    k.days = Math.max(0, k.days + (best ? 1 : -1)); if (!best || k.days < CLEANER_DAYS) return;
    k.told = true; this.emit('limpadores', { id: best.id, nome: best.name, parte: Math.round(part * 100), total: best.count });
  }
  /** Comeu: `gain` é o que esta boca tira da comida. É por aqui que passa tudo o que se come. */
  private fed(c: Creature, gain: number, fare: Fare, /** a energia que a comida tinha: é ela que ocupa lugar */ raw = gain): void { this.dined?.(c, gain, fare, raw); if (this.salts && fare === GREENS && this.inSea(tileAt(lon(c.x, 0, W - 1), clamp(c.y, 0, H - 1)))) this.salts.eaten(c.id, raw); if (this.dung) { const i = tileAt(lon(c.x, 0, W - 1), clamp(c.y, 0, H - 1)), wet = this.terrain.elevation[i]! <= this.sea; if (wet || fare !== PROTEIN) swallowDung(this.dung, c.id, i, raw, wet); } if (this.lodgers && fare !== PROTEIN) this.lodgers.swallow(c.id, tileAt(lon(c.x, 0, W - 1), clamp(c.y, 0, H - 1)), raw, this.tick, fate(this.seed, c.id, this.tick, 0x40000000)); if (this.stomach) this.stow(c, gain, fare, raw); else this.absorb(c, gain, fare); if (this.larder && this.season === 3) c.winter[1] += gain; if (c.lore) c.lore.joy += gain / c.emax; if (c.tuned) c.tuned.joy += gain / c.emax; if (this.brine) c.basket[1] += gain; if (this.cleaning) { c.gleaned[1] += gain; this.cleaning.year[2] += gain; } if (this.burrows) { c.tubers[1] += gain; this.burrows.dug[1] += gain; } if (this.nights) { const v = this.nights.year; c.hours[1] += gain; v[1] += gain; if (isNight(this.tick)) { c.hours[0] += gain; v[0] += gain; } } if (this.depths) { c.haul[1] += gain; this.depths.year[1] += gain; } if (this.leaves) { c.fodder[1] += gain; this.leaves.year[1] += gain; } if (!this.grass) return; c.menu[1] += gain; this.grass.year[1] += gain; }
  /** O corpo recebeu energia de comida: na boca, ou só depois de digerida, onde há barriga. */
  private absorb(c: Creature, gain: number, fare: Fare): void { if (this.quality) c.stuff = Math.min(HOLDS * c.emax, c.stuff + gain * matter(fare, this.evenFare)); if (this.flesh) c.grown! += gain; if (c.made !== undefined) this.build(c, gain); if (c.stage < GROWN) this.fillOut(c); }
  /** A partir daqui há barriga. Só para as experiências, com `even` toda a comida enche e demora o mesmo. */
  satiate(even = false): void { this.stomach = this.gutMutates = true; this.evenGut = even; this.wake(); }
  private stow(c: Creature, gain: number, fare: Fare, raw: number): void { const d = digestion(fare, this.evenGut); c.belly.room[fare] += raw * d.bulk; c.belly.food[fare] += gain * keeps(d, c.genome[G.gut]!); }
  /** Um instante de digestão. */
  digest(c: Creature): void {
    const { juice } = this, all = digestInto(c.belly, c.holds, c.emax - c.energy, this.evenGut, juice, c.tempo); if (all <= 0) return;
    c.energy = Math.min(c.emax, c.energy + all); for (const k of [SUGAR, GREENS, PROTEIN] as const) if (juice[k]) this.absorb(c, juice[k], k);
  }
  /** Se ainda come: onde há barriga, enquanto lá couber; nas outras ilhas, enquanto lhe faltar energia. */
  private hungry(c: Creature): boolean { return this.stomach ? filled(c.belly) < c.holds * 0.97 : c.energy < c.emax * 0.97; }
  /** Quanta energia desta comida ainda aceita. */
  private space(c: Creature, fare: Fare): number { return this.stomach ? Math.max(0, c.holds - filled(c.belly)) / digestion(fare, this.evenGut).bulk : c.emax - c.energy; }
  /** Que parte de uma comida com esta energia lhe cabe na barriga. */
  private fits(c: Creature, raw: number, fare: Fare): number { return this.stomach && raw > 0 ? Math.min(1, this.space(c, fare) / raw) : 1; }
  /** O mais que pode ganhar já: onde há barriga o limite é ela, e não as reservas. */
  private spare(c: Creature): number { return this.stomach ? Infinity : c.emax - c.energy; }
  /** Junta às reservas o que comeu, menos o que `saved` já lhe tinha poupado. Onde há barriga, o que comeu vem depois. */
  private bank(c: Creature, gain: number, saved: number): void { c.energy += (this.stomach ? 0 : gain) - Math.min(gain, saved); }
  /** A partir daqui há raízes para desenterrar, e quem escava deixa tocas. Só para as experiências, `numb` faz delas buracos que não escondem ninguém. */
  burrow(numb = false): void { this.burrows = { roots: this.rootCaps().slice(), work: new Map(), holes: [], next: 1, news: OLD, slept: [0, 0], dug: [0, 0], last: null }; this.digMutates = true; this.holesNumb = numb; this.wake(); }
  private rootCaps(): Float32Array {
    const key = `${this.landRev} ${this.riversRev} ${this.sea}${this.soilDay}`; if (key === this.rootKey) return this.rootCap;
    this.rootKey = key; const { elevation, fertility } = this.terrain; return this.rootCap = this.bySoil(rootCaps(elevation, fertility, this.sea, this.now?.fresh));
  }
  /** Em cada instante crescem as raízes de uma parte das casas. Uma vez por volta vê-se que tocas se encheram de água ou ficaram vazias tempo de mais. */
  private underground(b: Burrows): void {
    const cap = this.rootCaps(), force = this.climate?.force ?? 0, equator = this.climate?.equator; for (let i = this.tick % SWEEP; i < cap.length; i += SWEEP) b.roots[i] = cap[i] ? regrow(b.roots[i]!, cap[i]!, SPROUTS * vigour(i, this.rain, force, this.drift, equator)) : 0;
    if (this.tick % SWEEP === 0 && b.holes.some((h) => !cap[h.at] || !h.n && this.tick - h.used > CAVES_IN)) {
      const gone = new Set<number>(); b.holes = b.holes.filter((h) => { const stays = cap[h.at]! > 0 && (h.n > 0 || this.tick - h.used <= CAVES_IN); if (!stays) { gone.add(h.id); this.holeAt.delete(h.at); } return stays; });
      for (const c of this.creatures) if (gone.has(c.den)) { c.den = c.hid = 0; c.bared = 0; }
    }
    if (this.tick % DAY) return;
    for (const c of this.creatures) { if (this.tick - c.born >= DAY) { b.slept[1]++; if (c.nap >= NAP) b.slept[0]++; } c.nap = 0; }
    for (const [at, v] of b.work) if (v < 1 || !cap[at]) b.work.delete(at); else b.work.set(at, v * SETTLES);
    const h = b.holes.find((x) => this.tick - x.born >= b.news * YEAR); if (h) { this.emit('toca antiga', { anos: b.news, onde: this.whereabouts(h.x, h.y), dentro: h.n }); b.news *= 2; }
  }
  private leaveHole(c: Creature): void { const h = this.burrows!.holes.find((x) => x.id === c.den); if (h) h.n--; c.den = c.hid = 0; c.bared = 0; if (this.ambush) c.ready = this.tick + COVER; }
  private enterHole(c: Creature, h: Hole): void { h.n++; h.used = this.tick; c.den = h.id; c.hid = this.holesNumb ? 0 : h.id; if (this.ambush) c.ready = this.tick + COVER; }
  /** A toca em cima da qual está. Nunca há duas tão perto. */
  private holeBy(c: Creature): Hole | null {
    const at = tileAt(c.x, c.y); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const h = this.holeAt.get(nextTo(at, dx, dy)); if (h && across(h.x - c.x) ** 2 + (h.y - c.y) ** 2 <= MOUTH ** 2) return h; } return null;
  }
  /** Quem está parado em cima de uma toca, cabe e tem lugar, entra. Sai quem trepar até deixar de estar em cima dela. */
  private nestle(c: Creature, force: number, s?: Stride): void {
    if (c.hid === BELOW) { if (stays(c.genome[G.mole]!, force) && this.rootCaps()[tileAt(c.x, c.y)]) { if (force > STILL) return; } else { c.hid = 0; c.bared = 0; if (this.ambush) c.ready = this.tick + COVER; return; } }
    if (!c.den && (c.r > FITS && !this.burrows!.wide || force > STILL)) return; const h = this.holeBy(c); if (!c.den && h && c.r > fitOf(h)) return;
    if (c.den && h?.id !== c.den) { this.leaveHole(c); if (this.tunnels && !this.holesNumb && stays(c.genome[G.mole]!, force) && this.rootCaps()[tileAt(c.x, c.y)]) { c.hid = BELOW; return; } } if (!h) return;
    if (!c.den && this.atOnce && s) { this.atOnce.enter(c, s, h, MOUTH); return; } this.moveIn(c, h);
  }
  /** Fica com um lugar na toca, se ainda o houver ou se já for seu. */
  moveIn(c: Creature, h: Hole): void { if (!c.den && h.n < ROOM) this.enterHole(c, h); if (c.den) { h.used = this.tick; c.nap++; } }
  /** Um instante a escavar: come as raízes que houver, se tiver fome, e abre a toca aos poucos. */
  private dig(c: Creature, b: Burrows, force: number, diet: number, /** o que ainda estava a poupar por descansar: quem escava não descansa */ saved: number): void {
    const at = tileAt(c.x, c.y), effort = digs(c.claws, force) * c.tempo; if (effort <= 0 || !this.rootCap[at]) return;
    const from = c.den || c.hid === BELOW ? gallery(b.roots, at) : at, v = b.roots[from]!; c.spade = this.tick;
    if (v > 0 && this.hungry(c)) {
      let took = unearth(c.r, v, effort); took *= this.fits(c, took * STARCH, GREENS); const gain = Math.min(this.spare(c), took * STARCH * (1 - 0.95 * diet * diet) * (1 - CHEW * c.teeth));
      if (this.atOnce) this.atOnce.owe(b.roots, from, took); else b.roots[from] = v - took; const t = c.hid === BELOW ? this.canopy()[from] : null; if (t) { t.owes ??= 0; if (this.atOnce) this.atOnce.owe(t, 'owes', -took * GNAWS); else t.owes += took * GNAWS; } this.bank(c, gain, saved); c.tubers[0] += gain; b.dug[0] += gain; this.fed(c, gain, GREENS, took * STARCH);
    }
    const old = this.holeAt.get(at); if (old) { if (b.wide && c.r > fitOf(old)) { const more = (b.work.get(at) ?? 0) + effort; if (more < widening(fitOf(old), c.r)) b.work.set(at, more); else { b.work.delete(at); this.enlarge(b, old, c); } } return; }
    if (b.holes.length >= MOST) return; const { x, y } = middle(at), done = (b.work.get(at) ?? 0) + effort;
    const need = b.wide && c.r > FITS ? widening(0, c.r) : WORK; if (done < need || b.holes.some((h) => across(h.x - x) ** 2 + (h.y - y) ** 2 < APART ** 2)) { b.work.set(at, Math.min(need, done)); return; }
    const h: Hole = { id: b.next++, at, x, y, born: this.tick, used: this.tick, n: 0 }; b.holes.push(h); this.holeAt.set(at, h); b.work.delete(at); if (b.wide && c.r > FITS) this.enlarge(b, h, c);
  }
  /** A partir daqui cada um cava à sua medida. As tocas que já há ficam como estão, até alguém as alargar. */
  widenHoles(): void { if (!this.burrows) throw new Error('para haver tocas largas é preciso que haja tocas'); this.burrows.wide = { told: false }; }
  /** O raio de quem chega ao que está dentro desta toca. */
  private roomOf(den: number): number { const h = this.burrows?.wide && this.burrows.holes.find((x) => x.id === den); return h ? fitOf(h) : FITS; }
  private enlarge(b: Burrows, h: Hole, c: Creature): void {
    h.fit = c.r; if (b.wide!.told || c.r < GRAND) return; b.wide!.told = true; this.emit('toca larga', { x: Math.round(h.x), y: Math.round(h.y), id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)?.name ?? '', onde: this.whereabouts(h.x, h.y), dentro: h.n, carne: c.genome[G.diet]! > 0.45 ? 1 : 0 });
  }
  /** Sente a toca mais próxima à distância da vista. Dentro de uma, é essa. */
  private nose(c: Creature, range: number, cos: number, sin: number, b: Burrows): void {
    let best = range * range, at: Hole | null = null; this.mouth[0] = this.mouth[1] = 0;
    for (let i = 0; i < b.holes.length; i++) { const h = b.holes[i]!, dx = across(h.x - c.x); if (dx > range || dx < -range) continue; const dy = h.y - c.y, d = dx * dx + dy * dy; if (d < best) { best = d; at = h; } }
    if (at) { const d = Math.sqrt(best) + 1e-6; this.mouth[0] = 1 - d / range; this.mouth[1] = ((at.y - c.y) * cos - across(at.x - c.x) * sin) / d; }
  }
  /** A partir daqui quem está numa toca pode morder quem passa, e a ilha tem de ter tocas. Só para as experiências, com `numb` essas dentadas não fazem mal. */
  lurk(numb = false): void { if (!this.burrows) this.burrow(); this.ambush = { told: false }; this.ambushNumb = numb; }
  /** `c` mordeu de dentro da toca quem anda cá fora: denuncia-se, e se foi de surpresa começa uma emboscada. Diz quantas dentadas vale esta. */
  private pounce(c: Creature, o: Creature): number {
    const first = surprises(c, o, this.tick); this.reveal(c, o, first); return this.ambushNumb ? 0 : first ? SURPRISE : 1;
  }
  private reveal(c: Creature, o: Creature, first: boolean): void { if (first) c.toll = [o.id, 0]; c.bared = c.ready = this.tick + COVER; }
  /** O que lhe tirou de dentro da toca. Se a presa morreu e foi mesmo disso, e não de feridas que já trazia, a primeira vez é notícia. */
  private tally(c: Creature, o: Creature, harm: number): void {
    if (c.toll[0] !== o.id) return; c.toll[1] += harm; const a = this.ambush!; if (a.told || o.health > 0 || c.toll[1] < TOLL || family(c, o)) return;
    a.told = true; const name = (x: Creature) => x.name ?? personName(x.id), kind = (x: Creature) => this.species.get(x.species)!.name;
    this.emit('emboscada', { id: c.id, nome: name(c), especie: kind(c), presa: name(o), outra: kind(o), onde: this.whereabouts(c.x, c.y), maior: o.r > c.r ? 1 : 0 });
  }
  /** A partir daqui cada bicho deixa o seu cheiro na terra. Só para as experiências, `astray` faz cada um cheirar outro sítio. */
  mark(astray = false): void { this.marks = noMarks(); this.astray = astray; this.wake(); }
  /** Os pedaços com terra seca. */
  dryLand(): Uint8Array {
    const key = `${this.landRev} ${this.riversRev} ${this.sea}`; if (key === this.ashoreKey) return this.ashore;
    this.ashoreKey = key; return this.ashore = dryPatches(this.terrain.elevation, this.sea, this.now?.fresh);
  }
  /** Onde não fica cheiro nenhum. */
  private soaked(x: number, y: number): boolean { const i = tileAt(x, y); return this.terrain.elevation[i]! <= this.sea || !!this.now?.fresh[i]; }
  /** O cheiro vai-se, e cada um deixa mais um pouco onde está: quem voa não deixa, e quem está numa toca deixa-o à boca dela. */
  private waft(m: Marks): void {
    const dry = this.dryLand(); wane(m.scent, dry, this.rain, this.weather, this.tick, this.climate?.equator);
    for (const c of this.creatures) { const { x, y } = c.den && this.burrows!.holes.find((h) => h.id === c.den) || c; if (!(this.wings && this.aloft(c)) && !this.soaked(x, y)) scentOf(m.scent, patchAt(x, y), familyOf(c.genome[G.hue]!), c.r); }
    if (this.tick % DAY || this.tick < YEAR) return; const { own, land } = realms(m.scent, dry);
    own.forEach((n, f) => { if (n) { m.held[f] = Math.max(m.held[f]!, n); return; } const had = m.held[f]! / land; m.held[f] = 0; if (had >= REALM) this.emit('sem terra', { cor: f, tinha: Math.round(had * 100), vivos: this.creatures.filter((c) => familyOf(c.genome[G.hue]!) === f).length }); });
  }
  private nosed(c: Creature, m: Marks): { wet: boolean; mine: number; own: number; top: number | null; share: number } {
    const p = patchAt(c.x, c.y), mine = familyOf(c.genome[G.hue]!), o = owner(m.scent, p); return { wet: this.soaked(c.x, c.y), mine, own: m.scent[p * FAMILIES + mine]! / (allAt(m.scent, p) || 1), top: o?.family ?? null, share: o?.share ?? 0 };
  }
  private sniff(c: Creature, m: Marks): void {
    this.whiff[0] = this.whiff[1] = 0; if (this.soaked(c.x, c.y)) return; let p = patchAt(c.x, c.y);
    if (this.astray) { const day = Math.floor(this.tick / DAY); if (day !== this.swappedOn) { this.swappedOn = day; this.swapped = elsewhere(m.scent, this.seed, day); } p = this.swapped[p]!; }
    const own = m.scent[p * FAMILIES + familyOf(c.genome[G.hue]!)]!; this.whiff[0] = felt(own); this.whiff[1] = felt(allAt(m.scent, p) - own);
  }
  /** Que parte da terra cheira sobretudo a uma só cor, em centésimos, ou null onde não se cheira nada. */
  singleScent(): number | null { if (!this.marks) return null; const { single, land } = realms(this.marks.scent, this.dryLand()); return land ? Math.round(single / land * 100) : 0; }
  /** Até onde vê agora, já com o mato em que está metido. Quem voa anda por cima dele. */
  sees(c: Creature, far = this.senses(c)): number { return this.brush && !this.brushClear && !(this.wings && this.aloft(c)) ? through(far, this.brush.wood[tileAt(c.x, c.y)]!) : far; }
  /** Até onde chegam os sentidos, sem contar com o mato. De dentro de uma toca vê-se pouco. */
  senses(c: Creature): number { const far = c.range * this.sight(c); return c.hid ? Math.min(PEEK, far) : far; }
  /** A partir daqui há cardumes no mar fundo. Só para as experiências, `barren` deixa-o vazio. */
  deepen(barren = false): void {
    const rng = new Rng(this.seed ^ 0x5f356495), shoals = barren ? [] : wildShoals(deepTiles(this.terrain.elevation, this.sea), rng);
    this.depths = { rng: rng.s, shoals, year: [0, 0], last: null, days: 0, told: false }; this.diveMutates = true; this.wake();
  }
  /** O plâncton de cada casa de mar, de 0 a 1, ou null. Só onde os cardumes são vivos (ver fish.ts). */
  soup: Float32Array | null = null;
  /** A partir daqui os cardumes são vivos: comem plâncton, passam fome, dividem-se e herdam. Num mundo a nascer há só um. Os que já houver ficam onde estão, e passam a ter de comer. Têm o dado do fundo do mar. */
  school(): void {
    if (!this.brine) throw new Error('os cardumes vivos precisam das algas do mar'); if (!this.depths) this.deepen(); const d = this.depths!, next = d.shoals.reduce((a, s) => Math.max(a, s.id), 0) + 1;
    d.fish = { next, told: [] }; this.rocksKey = -1; this.soup = this.terrain.elevation.map((v) => v <= this.sea ? AT_FIRST : 0); const rng = new Rng(d.rng);
    if (this.tick && d.shoals.length) d.shoals = d.shoals.map((s) => { const k: Living = { ...newcomer(s.id, s.x, s.y, s.a), top: Math.min(PARTS * 0.9, s.top + s.low) }; settle(k); return k; });
    else { const on = this.shoalNow(), i = rng.pick(this.terrain.shallow.filter((k) => on[k])); d.shoals = [newcomer(d.fish.next++, (i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, rng.next() * 6.2832)]; }
    d.rng = rng.s;
  }
  /** A partir daqui cada um herda quanto a boca coa a água. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  sift(): void { if (!this.soup) throw new Error('para coar a água é preciso que haja plâncton'); this.sieve = { told: false }; }
  /** Um instante a coar a água por onde nada. Diz o que ganhou. */
  private filter(c: Creature, soup: Float32Array, swim: number, saved: number): number {
    const held = this.moored(c); let i = this.under(c, soup);
    // A quem está preso, a água que lhe passa pela boca vem de um sítio qualquer à volta.
    if (held) { const a = fate(this.seed, c.id, this.tick, 0x10000000) * 6.2832, d = FROM * Math.sqrt(fate(this.seed, c.id, this.tick, 0x18000000)), k = tileAt(lon(c.x + Math.cos(a) * d, 0, W - 1), clamp(c.y + Math.sin(a) * d, 0, H - 1)); if (this.inSea(k)) i = k; }
    const p = soup[i]!; if (p <= 0 || !this.inSea(i)) return 0;
    let part = strainOut(c.r, held ? STREAM : Math.abs(c.v), c.genome[G.sieve]!, p); part *= this.fits(c, worth(part), GREENS); const raw = worth(part), gain = Math.min(this.spare(c), part * SOUP / THIN * yields(swim, c.genome[G.diet]!));
    if (this.atOnce) this.atOnce.owe(soup, i, part); else soup[i] = p - part; this.bank(c, gain, saved); this.fed(c, gain, GREENS, raw); return gain;
  }
  /** A partir daqui cada um herda quanto se prende ao fundo do mar baixo. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  moor(): void { this.anchors = { told: false }; }
  /** Se está agora preso ao fundo. */
  moored(c: Creature): boolean { return !!this.anchors && c.genome[G.anchor]! > 0 && !c.hid && !c.under && !(this.wings && this.aloft(c)) && Math.max(0, c.out[0]!) < c.genome[G.anchor]! * (this.reef && this.rocksNow()[tileAt(c.x, c.y)] ? GRIP : 1) && this.inSea(tileAt(c.x, c.y)) && !this.isDeep(c.x, c.y); }
  /** A partir daqui as conchas de quem vive preso ficam no fundo e fazem pedra. Não gasta a sorte da ilha. */
  founder(): void { this.trunks = new Sunken(); }
  /** A partir daqui quem é pequeno pode esconder-se entre as raízes do mangal. Não gasta a sorte da ilha. */
  entangle(): void { if (!this.mangroves) this.silt(); this.stilts = { told: false }; }
  /** As árvores que têm raízes ao alcance de cada casa do mar. Só se refaz quando nasce ou morre uma. Não se guarda. */
  private rooting: { rev: number; at: Map<number, Tree[]> } | null = null;
  /** Se este sítio está entre as raízes de uma árvore que vive dentro do mar. */
  amongRoots(x: number, y: number): boolean {
    if (!this.stilts) return false; const e = this.terrain.elevation;
    if (this.rooting?.rev !== this.treesRev) {
      const at = new Map<number, Tree[]>(); for (const t of this.trees) { if (e[tileAt(t.x, t.y)]! > this.sea) continue; const seen = new Set<number>(); for (let dy = -ROOTS_TO; dy <= ROOTS_TO; dy += ROOTS_TO / 2) for (let dx = -ROOTS_TO; dx <= ROOTS_TO; dx += ROOTS_TO / 2) seen.add(tileAt(lon(t.x + dx, 0, W - 1), clamp(t.y + dy, 0, H - 1))); for (const i of seen) { const all = at.get(i); if (all) all.push(t); else at.set(i, [t]); } }
      this.rooting = { rev: this.treesRev, at };
    }
    return !!this.rooting.at.get(tileAt(x, y))?.some((t) => !t.full && among(across(t.x - x), t.y - y, t.size ?? 1) && e[tileAt(t.x, t.y)]! <= this.sea);
  }
  /** É notícia a primeira vez que as crias param entre as raízes bem mais do que os crescidos. */
  private lookForCradle(s: Stilts): void {
    if (s.told) return; const young: [number, number] = [0, 0], grown: [number, number] = [0, 0]; for (const c of this.creatures) { if (!this.inSea(tileAt(c.x, c.y))) continue; const k = c.stage < GROWN ? young : grown; k[1]++; if (this.amongRoots(c.x, c.y)) k[0]++; }
    if (!cradled(young, grown)) return; s.told = true; this.emit('berçário', { crias: young[0], todas: young[1], adultos: Math.round(grown[0] / grown[1] * 100) });
  }
  /** O que o mar tapou entre estas árvores fica no fundo. É notícia a primeira vez que tapa uma floresta. */
  private sinkTrees(under: (x: number, y: number) => boolean): void {
    const v = this.trunks; if (!v) return; const lost = this.trees.filter((t) => under(t.x, t.y) && !this.steeped(tileAt(t.x, t.y), t.genes)); for (const t of lost) v.sink(tileAt(t.x, t.y), t.tall ?? 0.5, t.size ?? 1);
    if (v.told || lost.length < FOREST) return; v.told = true; const near = (a: Tree): number => lost.filter((t) => Math.hypot(across(t.x - a.x), t.y - a.y) < 12 * TILE).length, at = lost.map((t) => [near(t), t] as const).reduce((a, b) => b[0] > a[0] ? b : a)[1];
    this.emit('floresta afogada', { x: Math.round(at.x), y: Math.round(at.y), onde: this.whereabouts(at.x, at.y), arvores: lost.length });
  }
  cement(): void { if (!this.anchors) throw new Error('para haver recifes é preciso que haja quem se prenda ao fundo'); this.reef = new Reef(); }
  /** A partir daqui a pedra de conchas cresce para cima. Só onde a terra muda. Não gasta a sorte da ilha. */
  reach(): void { if (!this.reef) throw new Error('para um recife subir é preciso que haja recifes'); if (!this.geo) this.mould(); this.reef.growth = { up: new Map(), top: false, land: false }; }
  /** Uma vez por estação, depois de a terra mudar: são notícia o primeiro recife que chega à tona e a primeira terra que um fez. */
  private lookForAtoll(v: Reef): void {
    const g = v.growth!, [top, land] = v.heights(this.terrain.elevation, this.sea), tell = (type: string, all: number[]): void => { const i = all[0]!, [x, y] = this.middleOf(i); this.emit(type, { x: Math.round(x), y: Math.round(y), onde: this.whereabouts(x, y), casas: all.length }); };
    if (!g.top && top.length) { g.top = true; tell('recife à tona', top); } if (!g.land && land.length) { g.land = true; tell('terra viva', land); }
    if (g.ring || seasonOf(this.tick) % 4 || top.length + land.length < LAGOON) return; const ours = new Set([...top, ...land]), lake = lagoonOf(this.terrain.elevation, this.sea, TW, (i) => ours.has(i), (i) => ours.has(i)); if (!lake) return; g.ring = true;
    const [x, y] = this.middleOf(lake.at); this.emit('lagoa', { x: Math.round(x), y: Math.round(y), onde: this.whereabouts(x, y), casas: lake.size, parte: Math.round(lake.rim * 100) });
  }
  /** A concha que cada um fez neste bocado, e uma vez por dia o que o mar desfez. É notícia o primeiro recife a sério. */
  private accrete(v: Reef): void {
    for (const c of this.creatures) if (this.moored(c)) v.lay(tileAt(c.x, c.y), c.r, LAYS / YEAR);
    if (this.tick % DAY) return; v.wear(DAY / YEAR); if (v.told || v.shells.size < REEF_BIG) return; const [at, n] = v.best(TW); if (n < REEF_BIG) return; v.told = true;
    const x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE, by = new Map<number, number>(); for (const c of this.creatures) if (Math.hypot(across(c.x - x), c.y - y) < (REEF_NEAR + 1) * TILE && this.moored(c)) by.set(c.species, (by.get(c.species) ?? 0) + 1);
    const top = [...by].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]; this.emit('recife', { casas: n, x: Math.round(x), y: Math.round(y), onde: this.whereabouts(x, y), ...(top && { id: top[0], nome: this.species.get(top[0])!.name }) });
  }
  /** A parte de `o` a que `c` chega: quem é pequeno e está entre as pedras do fundo do mar escapa às bocas grandes. */
  private cranny(o: Creature, c: Creature): number { return (this.reef && this.rocksNow()[tileAt(o.x, o.y)] || this.trunks?.stands(tileAt(o.x, o.y)) || this.stilts && this.amongRoots(o.x, o.y)) && this.inSea(tileAt(o.x, o.y)) && !(this.wings && this.aloft(o)) ? reaches(o.r, c.r) : 1; }
  /** Uma vez por dia. É notícia uma só vez, na primeira espécie em que mais de metade está presa ao mesmo tempo. */
  private lookForBed(v: Anchors): void {
    const n = new Map<number, [all: number, held: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0]; k[0]++; if (this.moored(c)) k[1]++; n.set(c.species, k); }
    for (const [id, [all, held]] of n) { const s = this.species.get(id)!; if (!s.recognised || all < BED || held * 2 <= all) continue; v.told = true; const k = this.creatures.filter((c) => c.species === id); this.emit('presos', { id, nome: s.name, total: all, presos: held, ...(this.sieve && k.reduce((a, c) => a + c.genome[G.sieve]!, 0) >= SIFTS * all && { coam: 1 }) }); return; }
  }
  /** A partir daqui quem rapa algas raspa também quem está agarrado à rocha. Não gasta a sorte da ilha. */
  roughen(): void { if (!this.anchors) throw new Error('para raspar alguém da rocha é preciso que haja quem se prenda ao fundo'); this.rasp = { told: false }; }
  /** Um instante de bocas a rapar por cima de quem está preso. Faz primeiro as contas todas, para não depender de quem foi primeiro. */
  private scour(v: Rasp): void {
    const seen: [c: Creature, o: Creature, n: number][] = [];
    for (const o of this.creatures) {
      if (o.health <= 0 || !this.moored(o)) continue;
      const far = o.r + this.widest, x0 = fromColumn(Math.floor((o.x - far) / CELL)), x1 = toColumn(Math.floor((o.x + far) / CELL), GW - 1), y0 = Math.max(0, Math.floor((o.y - far) / CELL)), y1 = Math.min(GH - 1, Math.floor((o.y + far) / CELL));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) for (let i = this.cHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.cNext[i]!) {
        const c = this.creatures[i]!; if (!c || c === o || c.health <= 0 || c.scraped !== this.tick || c.hid !== o.hid || c.under !== o.under || across(o.x - c.x) ** 2 + (o.y - c.y) ** 2 > (OVER * (c.r + o.r)) ** 2) continue;
        const n = rasps(c.r, c.tempo, pierce(o.shell, c.teeth) * this.cranny(o, c)); if (n > 0) seen.push([c, o, n]);
      }
    }
    for (const [c, o, n] of seen) {
      if (o.health <= 0 || c.health <= 0) continue; const took = Math.min(n, Math.max(0, o.energy)), diet = c.genome[G.diet]!, ate = took * this.fits(c, took, PROTEIN), gain = Math.min(this.spare(c), ate * (0.05 + 0.95 * diet ** 0.7));
      o.energy -= took; o.health -= n / o.emax; o.attacker = c.id; if (o.asleep) o.asleep = false; this.bank(c, gain, 0); this.fed(c, gain, PROTEIN, ate);
      if (o.health > 0 && o.energy > 0) continue; o.health = Math.min(0, o.health); c.kills++;
      if (!v.told) { v.told = true; this.emit('raspar', { id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)?.name ?? '', presa: this.species.get(o.species)?.name ?? '', ...(o.parent === c.id && { cria: 1 }) }); }
    }
  }
  /** A partir daqui uma boca que coa engole inteiro quem for muito mais pequeno do que ela. Não gasta a sorte da ilha. */
  gape(): void { if (!this.sieve) throw new Error('para engolir inteiro é preciso que haja bocas que coem'); this.gulp = { told: false }; }
  /** Um instante de bocas abertas. Vê primeiro quem pode engolir quem, e só depois decide, do mais perto para o mais longe, para não depender de quem foi primeiro. */
  private engulf(v: Gulp): void {
    const seen: [d: number, by: Creature, o: Creature][] = [];
    for (const c of this.creatures) {
      const gene = c.genome[G.sieve]!; if (gene <= 0 || c.health <= 0 || c.asleep || c.hid || Math.abs(c.v) < UNDERWAY || !fitsIn(c.r, gene, 2) || this.wings && this.aloft(c) || !this.inSea(tileAt(c.x, c.y)) || !this.hungry(c)) continue;
      const far = c.r * 1.5, x0 = fromColumn(Math.floor((c.x - far) / CELL)), x1 = toColumn(Math.floor((c.x + far) / CELL), GW - 1), y0 = Math.max(0, Math.floor((c.y - far) / CELL)), y1 = Math.min(GH - 1, Math.floor((c.y + far) / CELL));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) for (let i = this.cHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.cNext[i]!) {
        const o = this.creatures[i]!; if (o === c || o.health <= 0 || o.hid || o.under !== c.under || !fitsIn(c.r, gene, o.r) || this.wings && this.aloft(o)) continue;
        const dx = across(o.x - c.x), dy = o.y - c.y, d = Math.sqrt(dx * dx + dy * dy); if (d > c.r + o.r || dx * Math.cos(c.a) + dy * Math.sin(c.a) < AHEAD * d || !this.inSea(tileAt(o.x, o.y)) || fate(this.seed, c.id, this.tick, o.id) >= CAUGHT * this.cranny(o, c)) continue;
        seen.push([d, c, o]);
      }
    }
    seen.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id || a[2].id - b[2].id); const full = new Set<number>();
    for (const [, c, o] of seen) {
      if (full.has(c.id) || c.health <= 0 || o.health <= 0) continue; full.add(c.id); o.health = 0; o.attacker = c.id; c.kills++; this.gulped.set(o.id, c.id);
      if (!v.told) { v.told = true; this.emit('engolir', { id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)?.name ?? '', presa: this.species.get(o.species)?.name ?? '', vezes: Math.round(c.r / o.r * 10) / 10, ...(o.parent === c.id && { cria: 1 }) }); }
    }
  }
  /** Uma vez por dia. É notícia uma só vez, na primeira espécie com nome em que a boca de coar já se vê. */
  private lookForSieve(v: Sieve): void {
    const n = new Map<number, [all: number, sum: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0]; k[0]++; k[1] += c.genome[G.sieve]!; n.set(c.species, k); }
    for (const [id, [all, sum]] of n) { const s = this.species.get(id)!; if (!s.recognised || all < SIFTERS || sum < SIFTS * all) continue; v.told = true; this.emit('coar', { id, nome: s.name, total: all, gene: Math.round(sum / all * 100) }); return; }
  }
  /** Em cada instante cresce o plâncton de uma parte do mar, com o sol da estação e os sais que há. */
  private bloom(soup: Float32Array): void {
    const e = this.terrain.elevation, pace = QUICK * FILM * (0.6 + 0.4 * this.growth), salts = this.salts;
    for (let i = this.tick % SWEEP; i < soup.length; i += SWEEP) {
      const v = soup[i]!; if (e[i]! > this.sea) { if (v) soup[i] = 0; continue; } const now = soup[i] = regrow(v, 1, salts ? pace * salted(salts.water[i]!) : pace);
      if (salts) { if (now > v) salts.spend(i, (now - v) * SOUP); else salts.back(i, (v - now) * SOUP); }
    }
  }
  /** Notícia, uma vez por cada uma: os cardumes passaram a fugir, a apertar-se ou a descer. */
  private lookForSchooling(d: Depths): void {
    if (d.shoals.filter(isLiving).length < SCHOOLS) return; for (const [k, how] of [[FISH.flee, 'foge'], [FISH.tight, 'junto'], [FISH.deep, 'fundo']] as const) if (!d.fish!.told.includes(how) && meanFish(d.shoals, k) >= SHOWS) { d.fish!.told.push(how); this.emit('cardume', { como: how, quantos: d.shoals.length }); }
  }
  private isDeep(x: number, y: number): boolean { return deepAt(this.terrain.elevation[tileAt(x, y)]!, this.sea); }
  /** De vinte em vinte instantes os cardumes andam com a corrente e crescem. No fundo não há inverno nem seca. */
  private adriftShoal(s: Shoal, d: Depths, rng: Rng): void { const at = this.isles[isleAt(this.isles, s.x, s.y)] ?? { x: W / 2, y: H / 2 }; drift(s, d.shoals, rng, at.x, at.y, (x, y) => this.isDeep(x, y)); }
  private flow(d: Depths): void {
    if (d.fish) {
      const rng = new Rng(d.rng), e = this.terrain.elevation, on = this.tick % DAY || d.shoals.filter(isLiving).length >= STRAYS ? null : this.shoalNow();
      shoaling(d, d.fish, { tick: this.tick, beat: BEAT, soup: this.soup!, rock: this.rocksNow(), back: this.salts ? (i, n) => this.salts!.back(i, n) : null, wet: (i) => e[i]! <= this.sea, shore: on ? this.terrain.shallow.filter((i) => on[i]) : [], due: this.tick % DAY === 0 }, rng); d.rng = rng.s;
      if (this.tick % DAY === 0) this.lookForSchooling(d); return;
    }
    const rng = new Rng(d.rng); for (const s of d.shoals) { this.adriftShoal(s, d, rng); s.top = breed(s.top, TOP, BREED); s.low = breed(s.low, LOW, BREED); }
    d.rng = rng.s;
  }
  private spot(c: Creature, range: number, cos: number, sin: number, d: Depths): void {
    let best = range * range, at: Shoal | null = null; this.glint[0] = this.glint[1] = 0;
    for (let i = 0; i < d.shoals.length; i++) { const s = d.shoals[i]!, dx = across(s.x - c.x); if (dx > range || dx < -range) continue; const dy = s.y - c.y, far = dx * dx + dy * dy; if (far < best && (this.loose(c, s) >= WORTH || c.dive > 0 && s.low >= WORTH)) { best = far; at = s; } }
    if (at) { const far = Math.sqrt(best) + 1e-6; this.glint[0] = 1 - far / range; this.glint[1] = ((at.y - c.y) * cos - across(at.x - c.x) * sin) / far; }
  }
  /** A partir daqui a água segura o peso. */
  float(): void { this.buoy = { days: 0, told: false }; }
  /** A partir daqui, um corpo só deixa a carne que o que comeu deu para fazer. */
  thrift(): void { this.flesh = true; }
  /** A partir daqui uma cria também se faz de matéria, e a fruta traz pouca. Só para as experiências, com `even` toda a comida traz a mesma. */
  nourish(even = false): void { this.quality = true; this.evenFare = even; }
  /** O calor que faz agora neste sítio, de −1 a 1. */
  /** O mesmo, sem fundo: onde já fazia o maior frio, a cinza ainda arrefece mais. */
  private bitter(x: number, y: number): number { return this.chill ? Math.min(this.heat(x, y), heatAt(x, y, this.drift + this.chill, this.climate?.equator) - (this.peaks ? thinner(this.terrain.elevation[tileAt(x, y)]!) : 0) - this.chill) : this.heat(x, y); }
  heat(x: number, y: number): number { const h = heatAt(x, y, this.drift, this.climate?.equator); return this.peaks ? Math.max(-1, h - thinner(this.terrain.elevation[tileAt(x, y)]!)) : h; }
  /** A partir daqui faz mais frio em cima das serras. Precisa de um clima. */
  summits(): void { this.climate ??= { force: CLIMATE, years: 0, told: false }; this.peaks = true; }
  /** A partir daqui o meio do mapa é quente e as pontas norte e sul são frias, em vez do oeste e do leste. Chama-se antes dos rios e da luz. */
  tropics(): void { this.climate = { ...(this.climate ?? { force: CLIMATE, years: 0, told: false }), equator: stretch(this.terrain.land.length ? this.terrain.land : Array.from({ length: TW * H / TILE }, (_, i) => i)) }; }
  /** A partir daqui sente-se o frio e o calor, e morre-se deles. Sem um lado frio e um quente não havia regra, por isso traz o clima se faltar. Só para as experiências, com `aloof` os vizinhos não aquecem ninguém. */
  warm(aloof = false): void { this.climate ??= { force: CLIMATE, years: 0, told: false }; this.warmth = this.furMutates = true; this.aloof = aloof; this.wake(); }
  /** A temperatura que faz onde este bicho está, já com o abrigo da toca, da água ou da sombra, e sem os vizinhos. Quem voa anda por cima das copas. */
  outside(c: Creature, wet: boolean, air: boolean): number {
    if (this.airOn !== this.tick) { this.airOn = this.tick; this.airNow = hourly(this.tick); this.sunNow = sun(this.tick); }
    const out = PLACE * this.bitter(c.x, c.y) + this.airNow; if (c.den) return out * (1 - DEN); const felt = wet ? out * (1 - WATER) : out;
    if (air || out <= 0 || !this.sunNow) return felt; const t = this.canopy()[tileAt(c.x, c.y)]; return t ? shaded(felt, (this.leaves ? t.leaves! : 1) * (this.thicket ? catches(t.crown!) : 1), this.sunNow) : felt;
  }
  /** Um instante de frio ou de calor. Diz se morreu. */
  private weathered(c: Creature, outside: number, force: number): boolean {
    c.temp = warmed(c.temp, outside, holds(c.r, c.genome[G.fur]!) * c.build.keep, force, c.tempo, retains(c.r, c.genome[G.fur]!) * c.build.keep); const off = strain(c.temp); if (!off) return false;
    c.health -= Math.abs(off) * CHILL * this.beats(c); if (c.health > 0) return false; this.exposed.set(c.id, off < 0 ? 'frio' : 'calor'); return true;
  }
  /** Para a ficha: a temperatura do corpo, a de fora, para onde vai se ficar aqui parado, e o pelo. */
  private feverish(c: Creature): { temp: number; outside: number; to: number; fur: number } {
    let n = 0; if (!this.aloof) for (const o of this.creatures) if (o !== c && o.hid === c.hid && across(o.x - c.x) ** 2 + (o.y - c.y) ** 2 <= CLOSE * CLOSE) n++;
    const air = this.outside(c, this.bathing(c), !!this.wings && this.aloft(c)), fur = c.genome[G.fur]!; return { temp: c.temp, outside: air, to: settles(huddled(air, n), retains(c.r, fur) * c.build.keep, 0, c.tempo), fur };
  }
  /** A partir daqui, quem voa pesca no mar e o vento leva-o. Sem asas, cardumes ou vento não havia regra, por isso traz os que faltarem. */
  skim(): void { if (!this.wings) this.wings = this.wingsMutate = true; if (!this.depths) this.deepen(); if (!this.air) this.gale(); this.seabirds = { days: 0, told: false }; }
  /** Quem está no ar por cima de um cardume apanha de raspão um pouco do que anda à superfície, e continua no ar. */
  private swoop(c: Creature, d: Depths, saved: number): void {
    if (!this.hungry(c)) return; const at = this.schoolAt(c, d); if (!at) return;
    const gain = Math.min(this.space(c, PROTEIN), snatch(c.r, this.loose(c, at)) * (1 - SWOOP) * c.tempo * hits(at, this.coverAt(at))); if (isLiving(at)) this.nipped(at, c); if (this.atOnce) this.atOnce.owe(at, 'top', gain / (1 - SWOOP)); else at.top -= gain / (1 - SWOOP);
    this.bank(c, gain, saved); c.haul[0] += gain; c.caught += gain; c.swooped = this.tick; d.year[0] += gain; this.fed(c, gain, PROTEIN); this.netted?.(c, gain);
  }
  /** Uma vez por dia. A primeira espécie que vive sobretudo do que apanha no mar a voar é notícia uma só vez, e só se durar um ano. */
  private lookForColony(b: Seabirds): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (seafarer([c.caught, c.haul[1]])) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, k = 0;
    for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && m >= COLONY && m * 2 > s.count && m > k) { best = s; k = m; } }
    b.days = Math.max(0, b.days + (best ? 1 : -1)); if (!best || b.days < COLONY_DAYS) return;
    b.told = true; this.emit('aves do mar', { id: best.id, nome: best.name, vivem: k, total: best.count });
  }
  /** A partir daqui nasce-se pequeno e cresce-se com o que se come. Traz os corpos feitos do que se come. Chama-se antes de haver bichos. */
  rear(): void { if (this.raising) throw new Error('aqui já cada um nasce mais ou menos por acabar'); this.flesh = this.childhood = true; }
  /** A partir daqui cada um herda quanto do corpo lhe falta ao nascer, e quanto fica com as crias. Começam os dois a zero. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  foster(astray = false): void { if (this.childhood) throw new Error('aqui já todos nascem pequenos'); const had = this.extras; this.raising = new Raising(astray); this.wake(); this.adjust(had); }
  /** A partir daqui ninguém nasce de uma mãe já com o corpo todo. Quem já cá está fica como está. Traz os genes de `foster`, se ainda não os houver, e também não gasta a sorte da ilha. */
  belittle(): void { if (!this.raising) this.foster(); this.raising!.small = true; }
  /** A partir daqui uma cria com fome deixa de crescer: o que come vai para as reservas até haver que chegue. Quem já está feito não muda. */
  thrive(): void { if (!this.raising) throw new Error('para se crescer é preciso que se nasça por acabar'); this.raising.thrives = true; }
  /** A partir daqui cada um herda quanto o corpo se repara, e com isso quanto pode viver e quanto gasta. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  outlast(astray = false): void { this.lasting = new Lasting(astray); }
  /** A partir daqui cada um herda quantas vezes o corpo é maior do que o de sempre. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  loom(): void { this.giants = { days: 0, told: false }; }
  /** A partir daqui cada um herda quanto dá a quem está encostado a ele, e o quão parecido esse tem de ser. Começam a zero em todos. Têm dado próprio, por isso ligá-los não gasta a sorte da ilha. */
  divvy(): void { this.sharing = { told: false }; }
  /** A partir daqui cada um herda quanto conta o que os outros lhe devolvem. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  reckonUp(): void { if (!this.sharing) throw new Error('para se lembrar de quem deu é preciso que se possa repartir'); this.repaying = { told: false }; }
  /** A partir daqui quem se lembra de alguém reconhece-o quando ele está perto. */
  recognise(): void { if (!this.repaying) throw new Error('para reconhecer alguém é preciso que se possa lembrar de quem deu'); const had = this.extras; this.repaying.faces = true; this.faces = new Faces(); this.wake(); this.adjust(had); }
  /** A partir daqui cada um herda quanto conta o que vê os outros fazerem uns aos outros. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  heed(): void { if (!this.sharing) throw new Error('para haver fama é preciso que se possa repartir'); this.fame = { told: false }; }
  /** A partir daqui cada um herda quanto se atira a quem morde quem está ao lado. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  standUp(): void { if (!this.sharing) throw new Error('para defender é preciso que se possa repartir'); this.defending = noDefending(); }
  /** Depois de todos morderem. Contam-se primeiro os golpes todos e só depois se sentem, para ninguém bater primeiro por vir primeiro na lista. */
  private rally(v: Defending): void {
    const hits: [by: Creature, to: Creature, harm: number, on: Creature][] = [], back: [Creature, Creature, number][] = [], seen = new Set<string>();
    for (const [c, o] of this.muggings) {
      if (c.health <= 0) continue; const far = c.r + this.widest + LUNGE, x0 = fromColumn(Math.floor((c.x - far) / CELL)), x1 = toColumn(Math.floor((c.x + far) / CELL), GW - 1), y0 = Math.max(0, Math.floor((c.y - far) / CELL)), y1 = Math.min(GH - 1, Math.floor((c.y + far) / CELL));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) for (let i = this.cHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.cNext[i]!) {
        const w = this.creatures[i]!; if (!w || w === c || w === o || w.health <= 0 || w.asleep || w.genome[G.defend]! <= 0 || w.hid !== c.hid || w.under !== c.under || across(w.x - c.x) ** 2 + (w.y - c.y) ** 2 > (w.r + c.r + LUNGE) ** 2 || this.wings && this.aloft(w) !== this.aloft(c) || !gives(w.genome, o.genome)) continue;
        // Um golpe por instante em cada atacante, morda ele quantos morder.
        const key = `${w.id} ${c.id}`; if (seen.has(key)) continue; seen.add(key); const gene = w.genome[G.defend]!; hits.push([w, c, clout(gene, w.r, c.r) * pierce(c.shell, w.teeth), o]); back.push([c, w, BACK * clout(gene, c.r, w.r) * pierce(w.shell, c.teeth)]); w.energy -= EFFORT * gene * w.emax;
      }
    }
    this.muggings.length = 0; v.blows += hits.length; const down = new Set<Creature>();
    for (const [w, c, harm, o] of hits) {
      const was = c.health; c.health -= harm; c.attacker = w.id; if (was <= 0 || c.health > 0 || down.has(c)) continue; down.add(c); v.felled++;
      if (!v.told) { v.told = true; const s = this.species.get(w.species)?.name ?? '', t = this.species.get(o.species)?.name ?? ''; this.emit('defender', { x: Math.round(c.x), y: Math.round(c.y), id: w.id, nome: w.name ?? personName(w.id), especie: s, mordido: o.name ?? personName(o.id), ...(s !== t && { outra: t }), atacante: this.species.get(c.species)?.name ?? '', eram: hits.filter((h) => h[1] === c).length, ...(o.parent === w.id ? { cria: 1 } : w.parent && w.parent === o.parent && { irmaos: 1 }), ...(o.health <= 0 && { tarde: 1 }) }); }
    }
    for (const [c, w, harm] of back) { w.health -= harm; w.attacker = c.id; }
  }
  /** A partir daqui cada um herda quanto vigia o que deixou no chão. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  watchOver(): void { if (!this.sharing || !this.larder && !this.nursery?.eggs) throw new Error('para vigiar é preciso que se possa repartir, e que haja despensa ou ovos'); this.ward = noWard(); }
  /** O que cada um dos que vigiam tem no chão. */
  private belongings(): Map<Creature, Left[]> {
    const all = new Map<Creature, Left[]>(), put = (c: Creature, l: Left) => { const had = all.get(c); if (had) had.push(l); else all.set(c, [l]); };
    if (this.larder) for (const c of this.creatures) if (c.genome[G.ward]! > 0) for (const b of this.shelves.mine(c.id)) put(c, { x: b.x, y: b.y, egg: false });
    if (this.nursery?.eggs) for (let i = 0; i < this.nf; i++) { if (!this.fe[i] || !this.fk[i]) continue; for (const id of [this.layer.get(this.fe[i]!), this.sires.get(this.fe[i]!)]) { const c = this.byId.get(id ?? 0); if (c && c.genome[G.ward]! > 0) put(c, { x: this.fx[i]!, y: this.fy[i]!, egg: true }); } }
    return all;
  }
  /** Contam-se primeiro os golpes todos e só depois se sentem. Em cada ronda, um dono bate uma vez em cada estranho. */
  private keepOff(v: Ward): void {
    const own = this.belongings(), hits: [w: Creature, c: Creature, harm: number, back: number, what: Left][] = [];
    for (const [w, left] of own) {
      if (w.health <= 0 || w.asleep || w.hid) continue; const gene = w.genome[G.ward]!, far = w.r + this.widest + LUNGE, met = new Set<Creature>();
      const x0 = fromColumn(Math.floor((w.x - far) / CELL)), x1 = toColumn(Math.floor((w.x + far) / CELL), GW - 1), y0 = Math.max(0, Math.floor((w.y - far) / CELL)), y1 = Math.min(GH - 1, Math.floor((w.y + far) / CELL));
      for (const what of left) {
        if (across(what.x - w.x) ** 2 + (what.y - w.y) ** 2 > (far + this.widest + BESIDE) ** 2) continue;
        for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) for (let i = this.cHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.cNext[i]!) {
          const c = this.creatures[i]!; if (!c || c === w || c.health <= 0 || met.has(c) || c.hid || c.under !== w.under || across(w.x - c.x) ** 2 + (w.y - c.y) ** 2 > (w.r + c.r + LUNGE) ** 2 || across(what.x - c.x) ** 2 + (what.y - c.y) ** 2 > (c.r + BESIDE) ** 2 || this.wings && this.aloft(w) !== this.aloft(c) || w.genome[G.own]! > 0 && gives(w.genome, c.genome)) continue;
          met.add(c); hits.push([w, c, HARDER * clout(gene, w.r, c.r) * pierce(c.shell, w.teeth), HARDER * BACK * clout(gene, c.r, w.r) * pierce(w.shell, c.teeth), what]); w.energy -= HARDER * EFFORT * gene * w.emax;
        }
      }
    }
    v.blows += hits.length; for (const [w, c, harm, back, what] of hits) {
      if (c.health > 0 && c.health <= harm) v.felled++; c.health -= harm; c.attacker = w.id; w.health -= back; if (back > 0 && !w.attacker) w.attacker = c.id;
      if (!v.told && !v.seen) v.seen = { by: w.id, to: c.id, at: this.tick, x: what.x, y: what.y, egg: what.egg, had: own.get(w)!.length };
    }
    const s = v.seen; if (!s || v.told || this.tick - s.at < AFTERWARDS) return; v.seen = null; const w = this.byId.get(s.by), c = this.byId.get(s.to);
    if (!w || !c || w.health <= 0 || c.health <= 0 || (own.get(w)?.length ?? 0) < s.had || !own.get(w)!.some((l) => l.egg === s.egg && Math.hypot(across(l.x - s.x), l.y - s.y) < 1) || Math.hypot(across(c.x - s.x), c.y - s.y) < AWAY) return; v.told = true;
    const a = this.species.get(w.species)?.name ?? '', b = this.species.get(c.species)?.name ?? ''; this.emit('vigiar', { x: Math.round(s.x), y: Math.round(s.y), id: w.id, nome: w.name ?? personName(w.id), especie: a, outro: c.name ?? personName(c.id), ...(a !== b && { outra: b }), ovo: s.egg ? 1 : 0, tinha: s.had });
  }
  /** A partir daqui cada um herda quanto sente os seus ovos e as suas crias, e os aquece. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  tendTo(): void { if (!this.raising) throw new Error('para zelar pelas crias é preciso que se possa nascer por acabar'); this.tending = noTending(); }
  /** A partir daqui o pai também conta. As crias e os ovos que já há continuam só com mãe. */
  pairUp(): void { if (!this.tending) throw new Error('para o pai contar é preciso que se possa zelar'); this.tending.pair = { told: false }; }
  /** O ovo ou a cria mais próxima deste. Quem são os de cada um conta-se uma vez por instante, e só entre quem tem o gene. */
  dearest(c: Creature): Dear | null {
    if (this.dearsAt !== this.tick) {
      this.dearsAt = this.tick; this.dears.clear(); const put = (id: number, d: Dear) => { const p = this.byId.get(id); if (!p || p.genome[G.tend]! <= 0) return; const l = this.dears.get(id); if (l) l.push(d); else this.dears.set(id, [d]); };
      for (const k of this.creatures) if (k.parent && k.health > 0 && this.suckles(k)) { put(k.parent, k); if (k.sire) put(k.sire, k); }
      if (this.nursery?.eggs) for (let i = 0; i < this.nf; i++) if (this.fe[i] && this.fk[i]) { const d = { x: this.fx[i]!, y: this.fy[i]! }; put(this.layer.get(this.fe[i]!) ?? 0, d); put(this.sires.get(this.fe[i]!) ?? 0, d); }
    }
    let best = Infinity, at: Dear | null = null; for (const d of this.dears.get(c.id) ?? []) { const q = across(d.x - c.x) ** 2 + (d.y - c.y) ** 2; if (q < best) { best = q; at = d; } } return at;
  }
  /** Quanto calor dá a este ovo quem o fez, se lhe estiver encostado. Tira-lhe a energia que isso custa. */
  private brood(t: Tending, x: Unborn, px: number, py: number, who = x.mother): number {
    const c = this.byId.get(who), gene = c?.genome[G.tend] ?? 0; if (!c || gene <= 0 || c.health <= 0 || c.hid !== (x.den ?? 0) || this.wings && this.aloft(c) || across(c.x - px) ** 2 + (c.y - py) ** 2 > (c.r + LAP) ** 2) return 0;
    x.due -= Math.round(TURNS * HASTE * gene); x.sat = (x.sat ?? 0) + TURNS; t.sat += TURNS; c.energy -= BODILY * gene * x.whole * TURNS / DAY; return GLOW * gene;
  }
  /** A partir daqui cada um herda para que lado o corpo muda ao crescer: da água para terra, ou ao contrário. Começa a zero em todos. Tem dado próprio. */
  /** A partir daqui quem tem o gene pode seguir por baixo do chão. */
  delve(): void { if (!this.burrows) throw new Error('para andar debaixo do chão é preciso que haja tocas'); this.tunnels = { told: false }; }
  /** A partir daqui o fungo das bananeiras chega a uma só, e passa às que se parecem com ela. */
  /** A partir daqui a fruta que cai num rio desce com ele até ao mar. */
  wash(): void { if (!this.rivers || !this.mangroves) throw new Error('para a fruta descer até ao mar é preciso haver rios, e que ela lá boie'); this.downstream = noDownstream(); }
  rot(): void { if (!this.flora) throw new Error('o fungo conhece as árvores pela cor: é preciso que elas tenham genes'); this.blight = new Blight(this.seed); }
  /** Um dia de fungo, e o que dele é notícia: quando já levou muitas, e quando se acaba. */
  private rotting(b: Blight): void {
    if (b.now === null) return; const { over, changed } = b.day(this.trees, this.tick, F.hue); if (changed) this.treesRev++;
    const o = over ?? b.now!; if (over && !o.told) { this.emit('fungo que não pegou', { mortas: o.dead, restam: this.trees.length, onde: this.whereabouts(o.ax, o.ay), x: Math.round(o.ax), y: Math.round(o.ay) }); return; }
    if (o.told ? !over : o.dead < ROTTED) return; o.told = true;
    let x = 0, y = 0; for (const t of this.trees) { const a = t.genes![F.hue]! * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); }
    this.emit('fungo', { fim: over ? 1 : 0, mortas: o.dead, restam: this.trees.length, anos: Math.round((this.tick - o.since) / YEAR * 10) / 10, iguais: Math.round(alike(o.x, o.y, o.dead) * 100), todas: Math.round(alike(x, y, this.trees.length) * 100), onde: this.whereabouts(o.ax, o.ay), x: Math.round(o.ax), y: Math.round(o.ay) });
  }
  /** Uma vez por dia, se há gente que chegue lá em baixo. */
  private lookBelow(t: Tunnels): void {
    const all = this.creatures.filter((c) => c.hid === BELOW && this.species.get(c.species)?.recognised); if (all.length < TOWN) return; t.told = true; const c = all[0]!; this.emit('túneis', { quantos: all.length, id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)!.name, onde: this.whereabouts(c.x, c.y) });
  }
  metamorphose(): void { this.moult = noMoult(); }
  /** Quanto este bicho nada agora. Só difere do gene onde o corpo pode mudar ao crescer. */
  aquaOf(c: Creature): number { const a = c.genome[G.aqua]!, m = this.moult ? c.genome[G.morph]! : 0; return m ? swimsNow(a, m, moulted(this.tick - c.born, c.tempo)) : a; }
  /** Quem está a mudar paga o corpo novo, e quem acabou de mudar de meio conta-se. */
  private change(m: Moult): void {
    for (const c of this.creatures) {
      const gene = c.genome[G.morph]!, age = this.tick - c.born; if (!gene || c.health <= 0) continue;
      const now = moulted(age, c.tempo), was = moulted(age - MOULTS, c.tempo); if (now === was) continue; c.energy -= REBUILD * Math.abs(gene) * c.emax * (now - was); if (now < 1) continue;
      const born = c.genome[G.aqua]!, end = swimsNow(born, gene, 1); if (born > SEAGOING === end > SEAGOING) continue; const sea = end > SEAGOING; if (sea) m.seaward++; else m.ashore++;
      if (!m.told[+sea]) { m.told[+sea] = true; this.emit('metamorfose', { x: Math.round(c.x), y: Math.round(c.y), id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)?.name ?? '', mar: sea ? 1 : 0 }); }
    }
  }
  /** A partir daqui uma cria leva tempo a formar-se. Quem já nasceu não muda. */
  gestate(): void { this.nursery = noNursery(); }
  /** A partir daqui cada um herda que parte desse tempo se passa num ovo, e quanto o ovo sabe esperar. Começam os dois a zero. Têm dado próprio, por isso ligá-los não gasta a sorte da ilha. */
  layEggs(): void { if (!this.nursery) throw new Error('para haver ovos é preciso que uma cria leve tempo a formar-se'); this.nursery.eggs = true; }
  /** Fica à espera de cria. A energia já saiu da mãe. */
  private conceive(v: Nursery, c: Creature, genome: Genome, energy: number, part: number, sire = 0): void {
    const t = term(part * whole(this.adult(genome)), whole(0.5), c.tempo), x: Unborn = { id: v.next++, mother: c.id, species: c.species, house: c.house, gen: c.gen, granny: c.parent, water: c.water, genome, energy, whole: energy, part, since: this.tick, out: this.tick + (v.eggs ? Math.round(t * (1 - c.genome[G.egg]!)) : t), due: this.tick + t, laid: false, ...(c.well && { well: c.well }), ...(this.trail && { roots: [c.anchor, c.stock] as [number, number] }), ...(sire && { sire }) };
    v.all.push(x); this.carried.set(c.id, x);
  }
  /** Quem morre com uma cria por nascer perde-a. O que lhe tinha dado fica no corpo. */
  private miscarry(c: Creature): number { const x = this.carried.get(c.id); if (!x) return 0; this.carried.delete(c.id); this.nursery!.all.splice(this.nursery!.all.indexOf(x), 1); return x.energy; }
  /** Sai da mãe, feita ou em ovo. Só com ela viva. */
  private birth(v: Nursery, c: Creature, x: Unborn): boolean {
    if (x.out < x.due) { const i = this.nf; this.addFood(MEAT, c.x + (fate(this.seed, x.id, 0, 0x0e66) - 0.5) * c.r, c.y + (fate(this.seed, x.id, 1, 0x0e66) - 0.5) * c.r, x.energy); if (this.nf === i) return false; this.fe[i] = x.id; this.layer.set(x.id, x.mother); if (x.sire) this.sires.set(x.id, x.sire); x.laid = true; v.count[1]++; if (c.hid) { x.den = c.hid; this.nests.set(x.id, c.hid); } }
    else { if (this.creatures.length >= MAX_CREATURES) return false; this.deliver(x, c, c.x + this.rng.range(-8, 8), c.y + this.rng.range(-8, 8)); v.count[0]++; }
    this.carried.delete(c.id); c.cooldown = Math.round(BIRTH_COOLDOWN / c.tempo); return true;
  }
  /** Nasce. Se quem o gerou já morreu, sabe-se na mesma de quem é. */
  private deliver(x: Unborn, mother: Creature | null, px: number, py: number): void {
    const kin = mother ?? { id: x.mother, species: x.species, house: x.house, gen: x.gen, parent: x.granny, water: x.water, well: x.well, ...(x.roots && { anchor: x.roots[0], stock: x.roots[1] }) } as Creature, kid = this.spawn(x.genome, px, py, kin, x.energy, undefined, x.part); if (x.sire) { kid.sire = x.sire; const f = this.byId.get(x.sire); if (f) f.kids++; } this.year.births++;
    if (mother) { mother.kids++; if (this.fondness && mother.genome[G.reopen]! > 0) mother.bore = this.tick; }
    const den = x.laid ? x.den : mother?.den, h = den ? this.burrows!.holes.find((o) => o.id === den) : null; if (h && h.n < ROOM && kid.r <= fitOf(h)) { kid.x = h.x; kid.y = h.y; this.enterHole(kid, h); } else if (den === BELOW || !x.laid && mother?.hid === BELOW) kid.hid = BELOW;
  }
  /** Um ovo numa toca só o vê e só o come quem lá estiver dentro, e quem está dentro não chega ao que está cá fora. */
  private outOfReach(c: Creature, i: number): boolean { return this.nests.size > 0 && c.hid !== (this.nests.get(this.fe[i]!) ?? 0); }
  /** Vê quem está pronto: o que sai da mãe, o que se abre, o que espera, e o que alguém comeu. */
  private incubate(v: Nursery): void {
    const { eggAt } = this; eggAt.clear(); if (v.eggs) for (let i = 0; i < this.nf; i++) if (this.fe[i] && this.fk[i]) eggAt.set(this.fe[i]!, i); const { growth } = this, gone = new Set<Unborn>();
    for (const x of [...v.all]) {
      if (!x.laid) { if (this.tick < x.out) continue; const c = this.byId.get(x.mother); if (!c || c.health <= 0) continue; if (this.birth(v, c, x) && !x.laid) gone.add(x); continue; }
      if (x.den && x.den !== BELOW && !this.burrows!.holes.some((h) => h.id === x.den)) { x.den = 0; this.nests.delete(x.id); }
      const i = eggAt.get(x.id); if (i === undefined || this.fl[i]! < 1) { if (i !== undefined) this.fe[i] = 0; gone.add(x); if (!x.burnt) v.count[3]++; continue; }
      const lap = this.tending ? this.brood(this.tending, x, this.fx[i]!, this.fy[i]!) + (x.sire ? this.brood(this.tending, x, this.fx[i]!, this.fy[i]!, x.sire) : 0) : 0; if (this.tick < x.due) continue;
      if (!thaws(x.genome[G.wait]!, growth + lap) || this.creatures.length >= MAX_CREATURES) { x.energy -= x.whole * IDLES * TURNS / DAY; this.fv[i] = x.energy; if (x.energy < YOLK * x.whole) { this.fe[i] = 0; this.fb[i] = this.tick; gone.add(x); v.count[4]++; } continue; }
      const px = this.fx[i]!, py = this.fy[i]!, held = this.tick - x.due, c = this.byId.get(x.mother) ?? null; this.fk[i] = 0; this.fe[i] = 0; this.deliver(x, c, px, py); gone.add(x); v.count[2]++;
      if (this.tending && x.sat) { this.tending.hatched++; if (!this.tending.told && x.sat >= SAT && c) { this.tending.told = true; this.emit('zelar', { x: Math.round(px), y: Math.round(py), id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(x.species)?.name ?? '', horas: Math.round(x.sat / DAY * 24), cria: personName(this.creatures.at(-1)!.id) }); } }
      if (!v.told.waited && held >= AGES) { v.told.waited = true; const k = this.creatures.at(-1)!; this.emit('ovo que esperou', { id: k.id, nome: personName(k.id), especie: this.species.get(k.species)!.name, dias: Math.round(held / DAY), viva: c ? 1 : 0, estacao: this.season }); }
    }
    if (!gone.size) return; v.all = v.all.filter((x) => !gone.has(x)); for (const x of gone) { this.layer.delete(x.id); this.sires.delete(x.id); this.nests.delete(x.id); }
    // Uma espécie que só já existia em ovos acaba com o último.
    for (const s of [...this.species.values()]) if (s.count === 0 && !v.all.some((x) => x.species === s.id)) { this.species.delete(s.id); if (s.recognised) this.emit('extinção', { id: s.id, nome: s.name, viveu: this.tick - s.born, pico: s.peak }); }
  }
  private expects(c: Creature, v: Nursery) { const x = this.carried.get(c.id); return { ready: x ? Math.min(1, (this.tick - x.since) / Math.max(1, x.due - x.since)) : null, ...(this.tending && { tend: c.genome[G.tend]! }), ...(v.eggs && { egg: c.genome[G.egg]!, wait: c.genome[G.wait]!, laid: v.all.filter((o) => o.laid && o.mother === c.id).length }) }; }
  /** Uma vez por dia. É notícia uma só vez, na primeira espécie em que mais de metade põe ovos. */
  private lookForEggs(v: Nursery): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (c.genome[G.egg]! >= OVIPAROUS) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    for (const [id, m] of n) { const s = this.species.get(id)!; if (!s.recognised || m < LAYERS || m * 2 <= s.count) continue; v.told.lays = true; this.emit('ovos', { id, nome: s.name, tem: m, total: s.count }); return; }
  }
  /** O número com que se sorteiam os genes de uma cria: o que ela vai ter, ou, onde leva tempo a formar-se, um que muda sempre que uma é gerada ou nasce. */
  private get lot(): number { return this.nursery ? 0x40000000 + this.nursery.next + this.nextId : this.nextId; }
  /** Quem está perto e acordado, e repara, fica a saber que este deu e que aquele levou. */
  private beSeen(c: Creature, o: Creature, n: number, got: number): void {
    const x0 = fromColumn(Math.floor((c.x - NEARBY) / CELL)), x1 = toColumn(Math.floor((c.x + NEARBY) / CELL), GW - 1), y0 = Math.max(0, Math.floor((c.y - NEARBY) / CELL)), y1 = Math.min(GH - 1, Math.floor((c.y + NEARBY) / CELL));
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) for (let i = this.cHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.cNext[i]!) {
      const w = this.creatures[i]!; if (w.genome[G.fame]! <= 0 || w === c || w === o || w.health <= 0 || w.asleep || w.hid !== c.hid || w.under !== c.under || across(w.x - c.x) ** 2 + (w.y - c.y) ** 2 > Math.min(NEARBY, this.sees(w)) ** 2) continue;
      const all = w.seen ??= []; witness(all, c.id, n, 0); witness(all, o.id, 0, got);
    }
  }
  /** É notícia uma só vez: alguém fechou a mão a quem nunca lhe tinha feito nada, só pelo que viu. */
  private snub(v: Fame, c: Creature, o: Creature): void {
    if (o.parent === c.id || c.parent === o.id || c.debts?.some((d) => d[0] === o.id)) return; v.told = true; const s = this.species.get(c.species)?.name ?? '', t = this.species.get(o.species)?.name ?? '';
    this.emit('fama', { id: c.id, nome: c.name ?? personName(c.id), outro: o.name ?? personName(o.id), especie: s, ...(c.parent && c.parent === o.parent ? { irmaos: 1 } : s !== t && { outra: t }), ...(o.made !== undefined && { cria: 1 }) });
  }
  /** O que cada um dos dois fica a lembrar do que passou agora. É notícia o primeiro par, sem ser quem gerou e a cria, em que cada um já deu ao outro. */
  private remember(r: Repaying, c: Creature, o: Creature, n: number, got: number): void {
    if (o.genome[G.repay]! > 0) note(o.debts ??= [], c.id, 0, got); if (c.genome[G.repay]! <= 0) return; const d = note(c.debts ??= [], o.id, n, 0);
    if (!r.told && d[1] >= FRIENDS * c.emax && d[2] >= FRIENDS * o.emax && o.parent !== c.id && c.parent !== o.id) { r.told = true; const s = this.species.get(c.species)?.name ?? '', t = this.species.get(o.species)?.name ?? ''; this.emit('retribuir', { id: c.id, nome: c.name ?? personName(c.id), outro: o.name ?? personName(o.id), especie: s, ...(c.parent && c.parent === o.parent ? { irmaos: 1 } : s !== t && { outra: t }) }); }
  }
  /** Uma ronda a repartir. Faz primeiro todas as contas e só depois passa a energia, para ninguém depender de quem foi primeiro. */
  private passAround(v: Sharing): void {
    const from: Creature[] = [], to: Creature[] = [], much: number[] = [];
    for (const c of this.creatures) {
      const gene = c.genome[G.share]!; if (gene <= 0 || c.health <= 0 || this.wings && this.aloft(c)) continue;
      const far = Math.max(36, c.r + this.widest + 3), x0 = fromColumn(Math.floor((c.x - far) / CELL)), x1 = toColumn(Math.floor((c.x + far) / CELL), GW - 1), y0 = Math.max(0, Math.floor((c.y - far) / CELL)), y1 = Math.min(GH - 1, Math.floor((c.y + far) / CELL));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) for (let i = this.cHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.cNext[i]!) {
        const o = this.creatures[i]!; if (o === c || o.health <= 0 || o.hid !== c.hid || o.under !== c.under || across(o.x - c.x) ** 2 + (o.y - c.y) ** 2 > (c.r + o.r + 3) ** 2 || this.wings && this.aloft(o)) continue;
        const n = trickle(gene, c.energy, c.emax, o.energy, o.emax) * (c.debts ? trusts(c.genome[G.repay]!, c.debts.find((d) => d[0] === o.id), c.emax) : 1), known = this.fame && c.seen ? esteem(c.genome[G.fame]!, c.seen, o.id, c.emax) : 1; if (n > 0 && gives(c.genome, o.genome)) { if (known < SNUB && !this.fame!.told) this.snub(this.fame!, c, o); if (known <= 0) continue; from.push(c); to.push(o); much.push(n * known); }
      }
    }
    // Tenha quantos tiver à volta, numa ronda ninguém dá mais de um quarto do que tem.
    const owed = new Map<Creature, number>(); from.forEach((c, i) => owed.set(c, (owed.get(c) ?? 0) + much[i]!));
    from.forEach((c, i) => {
      const o = to[i]!, n = much[i]! * Math.min(1, 0.25 * c.energy / owed.get(c)!), low = o.energy < STARVING * o.emax; if (!(n > 0)) return; const got = Math.min(n * REACHES, Math.max(0, o.emax - o.energy));
      c.energy -= n; o.energy += got; (c.alms ??= [0, 0])[0] += n; (o.alms ??= [0, 0])[1] += got; if (this.repaying) this.remember(this.repaying, c, o, n, got); if (this.fame) this.beSeen(c, o, n, got);
      if (!v.told && low && o.alms![1] >= SAVED * o.emax && o.parent !== c.id && c.parent !== o.id) { v.told = true; this.emit('repartir', { id: o.id, nome: o.name ?? personName(o.id), de: c.name ?? personName(c.id), especie: this.species.get(o.species)?.name ?? '', ...(c.parent && c.parent === o.parent ? { irmaos: 1 } : c.species !== o.species && { outra: this.species.get(c.species)?.name ?? '' }) }); }
    });
  }
  /** O tamanho que este corpo tem em adulto: 0 é um raio de 4, 1 um de 14, e um gigante passa daí. */
  adult(g: Genome): number { return this.giants ? adultOf(g[G.size]!, g[G.giant]!) : g[G.size]!; }
  /** Uma vez por dia. É notícia uma só vez, na primeira espécie em que mais de metade fica maior do que qualquer corpo de antes. Só se durar. */
  private lookForGiants(v: Giants): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (this.adult(c.genome) > 1) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, m = 0; for (const [id, k] of n) { const s = this.species.get(id)!; if (s.recognised && k >= CLAN && k * 2 > s.count && k > m) { best = s; m = k; } }
    v.days = Math.max(0, v.days + (best ? 1 : -1)); if (!best || v.days < CLAN_DAYS) return; v.told = true;
    const kin = this.creatures.filter((c) => c.species === best!.id); this.emit('gigantes', { id: best.id, nome: best.name, tem: m, total: best.count, peso: Math.round(kin.reduce((t, c) => t + ((4 + 10 * this.adult(c.genome)) / LARGE) ** 3, 0) / kin.length * 10) / 10 });
  }
  /** A casa onde este pasta. Um corpo maior do que os de sempre tapa várias, e baixa a cabeça onde houver mais; os outros comem a que têm debaixo dos pés. */
  private under(c: Creature, heap: Float32Array): number {
    let best = tileAt(c.x, c.y); if (c.r <= LARGE) return best;
    const n = Math.floor(c.r / TILE), x0 = Math.floor(c.x / TILE), y0 = Math.floor(c.y / TILE);
    for (let y = Math.max(0, y0 - n); y <= Math.min(TH - 1, y0 + n); y++) for (let x = fromColumn(x0 - n); x <= toColumn(x0 + n, TW - 1); x++) if ((x - x0) ** 2 + (y - y0) ** 2 <= n * n && heap[y * TW + column(x)]! > heap[best]!) best = y * TW + column(x);
    return best;
  }
  /** Uma vez por dia. É notícia uma só vez, na primeira espécie que dura muito mais do que as outras do seu tamanho. Só se se mantiver. */
  private lookForLasting(l: Lasting): void {
    const best = l.longest(this); l.days = Math.max(0, l.days + (best ? 1 : -1)); if (!best || l.days < LASTING_DAYS) return; l.told = true;
    const years = (v: number) => Math.round(v / YEAR * 10) / 10; this.emit('duram', { id: best.species, nome: this.species.get(best.species)!.name, tem: best.long, total: best.total, anos: years(best.lives), outros: years(best.others) });
  }
  /** Uma parte do que recebeu vira corpo, e sai das reservas. Quando já não falta nada, deixa de haver conta. */
  private build(c: Creature, gain: number): void {
    const full = whole(this.adult(c.genome)), part = Math.max(0, Math.min(builds(this.raising!.thrives, c.energy / c.emax) * gain, full - c.made!, c.energy)); c.energy -= part; c.made! += part; if (c.made! >= full - 1e-9) delete c.made;
  }
  /** Em que degrau está o corpo. */
  private stageNow(c: Creature): number { const size = this.adult(c.genome); return this.childhood ? stageOf(size, c.grown!) : c.made === undefined ? GROWN : stageAt(c.made / whole(size)); }
  /** Quanto dá às crias, de 0 a 1. */
  private tends(p: Creature): number { return Math.max(this.care ? p.genome[G.care]! : 0, this.raising ? p.genome[G.stay]! : 0); }
  /** Uma vez por dia. É notícia, uma vez cada, a primeira espécie em que mais de metade nasce por acabar, e a primeira em que mais de metade fica com as crias. Só se durar. */
  private lookForBrood(r: Raising): void {
    for (const k of [0, 1] as const) {
      if (r.told[k]) continue; const n = new Map<number, number>(); for (const c of this.creatures) if (k ? c.genome[G.stay]! >= STAYS : c.genome[G.undone]! >= UNDONE) n.set(c.species, (n.get(c.species) ?? 0) + 1);
      let best: Species | null = null, m = 0; for (const [id, v] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= NURSERY && v * 2 > s.count && v > m) { best = s; m = v; } }
      r.days[k] = Math.max(0, r.days[k] + (best ? 1 : -1)); if (!best || r.days[k] < NURSERY_DAYS) continue; r.told[k] = true;
      const kin = this.creatures.filter((c) => c.species === best!.id && c.genome[G.undone]! >= UNDONE), flesh = kin.reduce((a, c) => a + r.born(c.genome[G.undone]!), 0) / kin.length;
      this.emit(k ? 'ficam' : 'por acabar', { id: best.id, nome: best.name, tem: m, total: best.count, ...(!k && { carne: Math.round(100 * flesh), ...(r.small && { pequenos: 1 }) }) });
    }
  }
  /** Recebeu alguma coisa: se já chega para subir um degrau, o corpo muda. */
  private fillOut(c: Creature): void { if (this.stageNow(c) !== c.stage) this.derive(c); }
  /** A partir daqui, quem nasce do nada tem o corpo dos primeiros. */
  level(): void { this.origin = { told: false }; }
  blend(astray = false): void { this.guise = true; this.guiseAstray = astray; }
  /** A partir daqui as crias podem nascer com juba, e quem a eriça parece maior. Só para as experiências, com `unseen` ninguém a vê. */
  flaunt(unseen = false): void { this.display = { told: false, tried: null }; this.maneMutates = true; this.displayUnseen = unseen; }
  /** O raio que os outros lhe veem. Onde há jubas é o gene que diz quanto se pode crescer à vista, e a crista igual para todos do disfarce deixa de contar. */
  looming(o: Creature): number { return this.display ? this.displayUnseen ? o.r : appears(o.r, o.genome[G.mane]!, o.out[4]!) : this.guise ? looks(o.r, o.out[4]!) : o.r; }
  /**
   * `c` acabou de pensar, com `inp`. Se se está a desviar de um mais pequeno que lhe parece maior do que ele próprio, pensa-se outra vez com o tamanho
   * verdadeiro: se assim não se desviava, foi por causa da juba, e daqui a um segundo vê-se se se afastou. Só observa, e só até à primeira notícia.
   */
  private lookForBluff(c: Creature, d: Display, inp: Float64Array, out = c.out): void {
    const o = this.beside; if (!o || o.r >= c.r || this.looming(o) <= c.r || family(c, o)) return;
    const a = new Float32Array(NO), b = new Float32Array(NO), real = inp.slice(), alone = inp.slice(), side = inp[12]!, ahead = inp[13]!;
    alone.fill(0, 11, this.breath || this.sleep ? 16 : 17); this.extra.forEach((e, j) => { if (e.other) alone[NI + j] = 0; }); think(c.mind, alone, b);
    const toward = (v: Float32Array) => (v[1]! - b[1]!) * side + (Math.max(0, v[0]!) - Math.max(0, b[0]!)) * ahead; if (toward(out) > -SWAYED) return;
    real[14] = clamp((o.r - c.r) / 6, -1, 1); think(c.mind, real, a); if (toward(a) < 0) return;
    const tried = { by: o.id, from: c.id, at: this.tick, x: c.x, y: c.y, ox: o.x, oy: o.y, swell: swollen(o.genome[G.mane]!, o.out[4]!) }; if (this.atOnce) this.seen.bluffs.push(tried); else d.tried = tried;
  }
  private settleBluff(d: Display): void {
    const t = d.tried!, o = this.byId.get(t.by), c = this.byId.get(t.from); d.tried = null; if (!o || !c || o.attacker === c.id || !fledBy(t, c.x, c.y, c.r)) return;
    d.told = true; const name = (x: Creature) => x.name ?? personName(x.id), kind = (x: Creature) => this.species.get(x.species)!.name;
    this.emit('pareceu maior', { id: o.id, nome: name(o), especie: kind(o), outro: name(c), outra: kind(c), cresceu: Math.round(t.swell * 100), menor: Math.max(1, Math.round((1 - o.r / c.r) * 100)) });
  }
  /** A que parte da distância se vê este bicho, de 1, que é como sempre, para baixo. */
  veiled(c: Creature): number {
    if (c.still < 0.02) return 1; const i = tileAt(c.x, c.y), k = groundOf(this.terrain.elevation[i]!, this.terrain.fertility[i]!, this.sea); return seenFrom(blends(c.genome[G.hue]!, this.guiseAstray ? (k + 1) % 3 : k), c.still, c.out[4]!);
  }
  /** Estas dificuldades ficam para mais tarde. Chama-se em vez de as ligar. */
  delay(rules: readonly Hardship[]): void { const next = LATER.filter((r) => rules.includes(r)); this.dawn = next.length ? { next, last: 0 } : null; }
  /** Dá aos vivos os sentidos que chegaram agora, e refaz-lhes o corpo. `had` são os que havia. Entram sem ligação nenhuma: pensa-se o mesmo que ontem. Quem fundou a espécie muda com ela, para se poderem comparar. */
  private adjust(had: number): void {
    const done = new Map<Genome, Genome>(), fitted = (g: Genome) => { let v = done.get(g); if (!v) done.set(g, v = fit(g, this.extras)); return v; };
    if (this.extras !== had) { for (const s of this.species.values()) s.founder = fitted(s.founder); for (const x of this.nursery?.all ?? []) x.genome = fitted(x.genome); if (this.brine?.eve) this.brine.eve = fitted(this.brine.eve); for (const x of this.springs?.wells ?? []) if (x.eve) x.eve = fitted(x.eve); }
    for (const c of this.creatures) { if (this.extras !== had) { c.genome = fitted(c.genome); c.lore = null; if (c.tuned) c.tuned = refit(c.tuned, c.genome, this.extra); } this.derive(c); }
  }
  /** A partir daqui quem se mexe ouve-se. Com `astray`, só para experiências, cada um ouve o que se ouve ao pé de outro. */
  hark(astray = false): void { const had = this.extras; this.noise = new Noise(astray); this.wake(); this.adjust(had); }
  /** A partir daqui a saída «brilhar», quando fica abaixo de zero, é um grito. Com `astray`, só para experiências, cada um ouve o que se ouve ao pé de outro. */
  /** A partir daqui caem raios e o mato pode arder. Traz o mato, se ainda não o houver. As árvores com clima e época ganham o gene da cortiça, a zero. Só para as experiências, com `astray` a cortiça que as protege é a de outra. */
  ignite(astray = false): void {
    if (!this.brush) this.overgrow(); const had = this.extras; this.fire = new Fire(this.seed, astray); this.wake(); this.adjust(had);
    if (this.floraVersion === 2 && this.flora) { this.widen(F.cork + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes); }
  }
  /** A partir daqui uma árvore pode guardar fruta e largá-la toda depois de um tempo mau, com um gene que começa a zero em todas. Pede a segunda flora. Só para as experiências, com `astray` cada uma a larga noutra altura. */
  revel(astray = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('as festas da fruta pedem árvores com clima e época');
    this.widen(F.feast + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes); this.feast = new Feast(astray);
  }
  /** A partir daqui a fruta verde pode ser dura, com um gene das árvores que começa a zero em todas. Pede a segunda flora. */
  toughen(astray = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('a fruta verde dura pede árvores com clima e época');
    this.widen(F.green + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes); this.unripe = green(); this.unripeAstray = astray;
  }
  /** A partir daqui o limite das árvores é o sítio onde a semente cai. */
  clear(): void { this.clearings = true; }
  /** A partir daqui as árvores nascem rasteiras e crescem com a luz que apanham. As que já cá estão contam como grandes. Traz a luz e as clareiras a uma ilha que nasce agora. Só para as experiências, com `astray` cada uma vive com a pressa de outra. */
  raise(astray = false): void {
    if (!this.thicket) { if (this.tick) throw new Error('para as árvores crescerem é preciso que disputem a luz'); this.crowd(); }
    if (!this.clearings) this.clear(); const old = this.ng; this.widen(F.haste + 1);
    for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    if (old <= F.haste) for (let i = 0; i < this.nf; i++) this.fg[i * this.ng + F.haste] = EVEN; this.saplings = nursery(); this.hasteAstray = astray;
  }
  /** A partir daqui uma árvore feita morre se passar demasiado tempo sem luz que lhe chegue. Traz a disputa da luz a uma ilha que nasce agora. */
  overshade(astray = false): void {
    if (!this.thicket) { if (this.tick) throw new Error('para se morrer à sombra é preciso que as árvores disputem a luz'); this.crowd(); }
    this.gloom = gloom(); this.gloomAstray = astray;
  }
  /** Uma vez por dia. A luz é a mesma para todas neste instante: a que morre hoje ainda faz sombra até amanhã. */
  private starveInShade(g: Gloom): void {
    const lit = this.sunlit(), dry = this.weather === 'seca', all = this.trees, n = all.length;
    for (let i = 0; i < n; i++) {
      const t = all[i]!; if (t.full || t.dies < this.tick) continue; const short = this.spent(t, lit[i]!, dry).left <= 0; if (!short && !t.dark) continue;
      t.dark = drained(t.dark ?? 0, short ? this.awake(t) : 1, short); if (!t.dark) { delete t.dark; continue; }
      if (t.dark <= STORES * (this.saplings ? lives(this.hasteOf(t)) : 1)) continue;
      delete t.dark; const gone = this.gloomAstray ? all[lot(this.seed, this.tick, t.x, t.y, n)]! : t; gone.dies = this.tick - 1; g.year++;
    }
    if (!g.told && g.year >= MANY) { g.told = true; this.emit('sombra', { quantas: g.year, total: n }); }
  }
  /** A partir daqui há árvores que podem pegar no mar baixo, com um gene que começa a zero em todas, e a fruta que lá cai fica a boiar. Pede a segunda flora. */
  silt(numb = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('o mangal pede árvores com clima e época');
    const old = this.ng; this.widen(F.mud + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    if (old <= F.haste) for (let i = 0; i < this.nf; i++) this.fg[i * this.ng + F.haste] = EVEN; this.mangroves = mangroves(); this.mudNumb = numb;
  }
  /** A partir daqui uma árvore pode dar néctar fora das flores, com um gene que começa a zero em todas, e quem lhe rói as folhas pode ser picado pelos enxames que lá comem. Pede a segunda flora, e traz os insetos e as folhas. */
  seep(numb = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('a seiva doce pede árvores com clima e época');
    if (!this.insects) this.hive(); if (!this.leaves) this.leaf();
    const old = this.ng; this.widen(F.sap + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    if (old <= F.haste) for (let i = 0; i < this.nf; i++) this.fg[i * this.ng + F.haste] = EVEN; this.guards = guards(); this.guardsNumb = numb; this.indexBugs();
  }
  /** `c` está a roer as folhas de `t`: as operárias que lá andam podem picá-lo. A sorte sai do bicho e da data, e não gasta a da ilha. */
  private disturb(c: Creature, t: Tree, k: Guards): void {
    k.year[1]++; if (!t.crew) return;
    for (const [id, n] of t.crew) {
      const s = this.hives.get(id); if (!s || s.size <= 0 || !s.genes[BUG.sting] || fate(this.seed, c.id, this.tick, -7 - id) >= stung(n)) continue;
      const hurt = jab(s), cost = loses(s); k.year[2]++; if (this.atOnce) this.atOnce.owe(s, 'size', cost); else s.size = Math.max(0, s.size - cost);
      if (!this.guardsNumb) { c.energy -= hurt; heed(c.hunch, familyOf(s.genes[BUG.colour]!), -hurt); s.hit = { id: c.id, tick: this.tick }; }
      this.pricked?.(c, t, s, hurt);
      if (!k.told && !this.guardsNumb && t.genes![F.sap]! >= SWEET) { k.told = true; this.emit('seiva', { id: c.id, nome: this.species.get(c.species)!.name, gene: Math.round(t.genes![F.sap]! * 100), operarias: Math.round(crewOf(t)), onde: this.whereabouts(t.x, t.y), x: Math.round(t.x), y: Math.round(t.y) }); }
    }
  }
  /** Se a fruta `i` está em água baixa, onde bóia. */
  afloatAt(i: number): boolean { const e = this.terrain.elevation[tileAt(this.fx[i]!, this.fy[i]!)]!; return !!this.mangroves && e <= this.sea && e > this.sea - SHOALS; }
  /** Se esta casa é mar, e uma árvore com estes genes lá aguenta. */
  private steeped(i: number, genes?: Flora): boolean {
    const depth = this.sea - this.terrain.elevation[i]!; return !!this.mangroves && !this.mudNumb && depth >= 0 && !this.now?.fresh[i] && stands(genes?.[F.mud] ?? 0, depth);
  }
  /** O que rende o chão a uma semente desta mãe, ou a uma árvore que já lá está. */
  private bed(x: number, y: number, genes?: Flora): number { const i = tileAt(x, y); return this.mangroves && this.terrain.elevation[i]! <= this.sea ? this.steeped(i, genes) ? MUD : 0 : this.terrain.fertility[i]!; }
  /** Uma vez por dia: se já há bastantes árvores com as raízes no mar, é notícia uma vez. */
  private lookForGrove(m: Mangroves): void {
    if (m.told) return; const wet = this.trees.filter((t) => !t.full && this.terrain.elevation[tileAt(t.x, t.y)]! <= this.sea); if (wet.length < GROVE) return;
    m.told = true; const near = (t: Tree) => wet.filter((o) => across(o.x - t.x) ** 2 + (o.y - t.y) ** 2 < 400 ** 2).length, mid = wet.reduce((a, t) => near(t) > near(a) ? t : a, wet[0]!); this.emit('mangal', { quantas: wet.length, total: this.trees.length, onde: this.whereabouts(mid.x, mid.y), x: Math.round(mid.x), y: Math.round(mid.y) });
  }
  /** Quem come a fruta leva a semente e larga-a a nadar. Uma vez por ano vê-se de que espécie foram as barrigas que plantaram a floresta do mar. */
  private lookForGardeners(m: Mangroves): void {
    const year = Math.floor(this.tick / YEAR), g = gardeners(m, year), kind = g && this.species.get(g[0]); m.sowers?.clear(); if (!g || !kind?.recognised) return;
    this.emit('jardineiros', { id: kind.id, especie: kind.name, plantaram: g[1], todas: g[2], ...(m.gardener && { outra: 1 }) }); m.gardener = [g[0], year];
  }
  /** A pressa com que esta árvore vive. */
  private hasteOf(t: Tree): number { return (this.hasteAstray ? t.lent : undefined) ?? t.genes![F.haste]!; }
  /** Uma árvore acabada de nascer passa a rasteira, e vive os anos da madeira que tem. */
  private seedling(t: Tree, s: Saplings): void {
    if (this.hasteAstray && this.trees.length) t.lent = this.trees[lot(this.seed, this.tick, t.x, t.y, this.trees.length)]!.genes![F.haste]!;
    t.dies = this.tick + (t.dies - this.tick) * lives(this.hasteOf(t)); t.full = [t.tall!, t.crown!]; t.size = TINY; t.dark = 0; t.tall! *= TINY; t.crown! *= TINY; s.year[0]++;
  }
  /** As que ainda não são grandes crescem com o que lhes sobra. A luz é a mesma para todas neste instante: nenhuma cresce antes das outras. */
  private climb(s: Saplings): void {
    const lit = this.sunlit(), dry = this.weather === 'seca', days = EACH / DAY; let moved = false;
    for (let i = 0; i < this.trees.length; i++) {
      const t = this.trees[i]!; if (!t.full || t.dies < this.tick) continue; const [tall, crown] = t.full, haste = this.hasteOf(t), b = this.spent(t, lit[i]!, dry);
      if (b.left <= 0) { t.dark! += days * this.awake(t); if (t.dark! > waits(haste)) { t.dies = this.tick - 1; s.year[2]++; } continue; }
      const goal = spend(tall, crown, 1, false); t.dark = Math.max(0, t.dark! - days); moved = true;
      t.size = Math.min(1, t.size! + days * this.growth * (t.spare ?? 1) * climbs(haste, b.left, goal.trunk + goal.crown) * (this.leaves ? bears(0.5, this.leavesFree ? 1 : t.leaves!) : 1));
      if (t.size < 1) { t.tall = tall * t.size; this.dress(t, crown * t.size); } else { t.tall = tall; delete t.full; delete t.size; delete t.dark; this.dress(t, crown); s.year[1]++; }
    }
    if (moved) this.sizesRev++;
  }
  /**
   * A partir daqui o frio chega às folhas de todas as árvores, e há um gene, que começa a zero em todas, para as largar antes disso. Pede a segunda flora, e traz a
   * disputa da luz a uma ilha que nasce agora. Só para as experiências, com `astray` cada uma vive com a queda de outra.
   */
  overwinter(astray = false): void {
    if (!this.thicket) { if (this.tick) throw new Error('para haver árvores de inverno é preciso que disputem a luz'); this.crowd(); }
    const old = this.ng; this.widen(F.fall + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    if (old <= F.haste) for (let i = 0; i < this.nf; i++) this.fg[i * this.ng + F.haste] = EVEN; this.winter = { told: false }; this.fallAstray = astray; if (astray) this.lendFalls();
  }
  /** Só para as experiências: dá a cada árvore de agora a queda de outra. */
  private lendFalls(): void { for (const t of this.trees) this.lendFall(t); }
  private lendFall(t: Tree): void { if (this.trees.length) t.lentFall = this.trees[lot(this.seed ^ 0x1f7a3d, this.tick, t.x, t.y, this.trees.length)]!.genes![F.fall]!; }
  /** A queda com que esta árvore vive. */
  private fallOf(t: Tree): number { return (this.fallAstray ? t.lentFall : undefined) ?? t.genes![F.fall]!; }
  /** Que parte da copa tem agora. Uma árvore despida dorme: se a luz não lhe chega, gasta das reservas tanto menos quanto mais despida está. */
  private awake(t: Tree): number { return this.winter && t.bare ? leafed(this.fallOf(t), t.bare) : 1; }
  /** Dá-lhe a copa que tem agora, das folhas que teria se não lhe faltasse nenhuma. */
  private dress(t: Tree, whole: number): void { const on = this.awake(t); t.crown = whole * on; if (on < 1) t.whole = whole; else delete t.whole; }
  /**
   * A partir daqui uma árvore pode fechar parte das sementes em pinhas, que só o fogo abre, com um gene que começa a zero em todas. Pede a segunda flora, e traz o fogo.
   * Só para as experiências, com `astray` cada uma guarda conforme a espera de outra.
   */
  seal(astray = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('as pinhas pedem árvores com clima e época');
    if (!this.fire) this.ignite(); const old = this.ng; this.widen(F.bide + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    if (old <= F.haste) for (let i = 0; i < this.nf; i++) this.fg[i * this.ng + F.haste] = EVEN; this.cones = noCones(new Rng(this.seed ^ 0x2d1f6b83).s); this.bideAstray = astray; if (astray) this.lendBides();
  }
  /** Só para as experiências: dá a cada árvore de agora a espera de outra. */
  private lendBides(): void { for (const t of this.trees) this.lendBide(t); }
  private lendBide(t: Tree): void { if (this.trees.length) t.lentBide = this.trees[lot(this.seed ^ 0x3b9ac1, this.tick, t.x, t.y, this.trees.length)]!.genes![F.bide]!; }
  /** Esta árvore ia dar um fruto ou uma semente leve. Se fica numa pinha, devolve true. Quem não tem o gene não gasta sorte nenhuma. */
  private seals(t: Tree, k: Cones): boolean {
    const gene = (this.bideAstray ? t.lentBide : undefined) ?? t.genes![F.bide]!; if (!gene) return false; const rng = new Rng(k.rng), keep = rng.chance(gene); k.rng = rng.s; if (!keep) return false;
    shut(t.cones ??= [], this.tick, this.sire(t)?.pa); k.year[0]++; return true;
  }
  /** O fogo que começou em `since` chegou a esta árvore, e as pinhas dela abrem. */
  unseal(t: Tree, since: number): void {
    const k = this.cones; if (!k || !t.cones) return; const all = alive(t.cones, this.tick); delete t.cones; if (all.length) k.fallen.push({ ma: this.parentOf(t), due: this.tick + ASHEN, since, cones: all });
  }
  /** Caem as sementes das pinhas que já abriram há tempo que chegue, e uma vez por estação morrem as que esperaram de mais. */
  private strew(k: Cones): void {
    if (this.tick % SEASON === 0) for (const t of this.trees) if (t.cones) { const left = alive(t.cones, this.tick); k.year[1] += held(t.cones) - held(left); if (left.length) t.cones = left; else delete t.cones; }
    while (k.fallen.length && k.fallen[0]!.due <= this.tick) {
      const { ma, since, cones } = k.fallen.shift()!, pulp = ma.genes[F.pulp]!, rng = new Rng(k.rng), light = !this.air?.hunt || this.heavy ? 0 : (this.thicket ? lightSeeds : airborne)(pulp);
      for (const c of cones) for (let n = 0; n < c.n; n++) {
        // Cada uma vale o que valia: uma semente leve como as que vão no vento, e a de um fruto como a de um que ninguém comeu.
        k.year[2]++; const worth = rng.chance(light) ? TAKES : (this.air ? SETS : 0.012) * pulpOf(pulp), a = rng.next() * 6.2832, d = 10 + 45 * rng.next(), far = this.air ? this.wind.force * FLIGHT * (1 - pulp) * rng.next() : 0;
        const x = ma.x + Math.cos(a) * d + Math.cos(this.wind.angle) * far, y = ma.y + Math.sin(a) * d + Math.sin(this.wind.angle) * far, luck = rng.next(); if (off(x) || y < 0 || y >= H) continue;
        const seed = this.pollen ? this.cross(ma.genes, ma.tall, ma.crown, { ma, pa: c.pa ?? null }, c.at ?? 0, ma.x, ma.y) : [ma.genes, ma.tall, ma.crown] as [Flora?, number?, number?];
        if (luck < worth / this.crop * this.bed(x, y, seed[0]) && this.sprout(x, y, ...seed)) this.risen(k, since, x, y);
      }
      k.rng = rng.s;
    }
  }
  /** Pegou uma semente que estava numa pinha. A primeira vez que são bastantes do mesmo fogo é notícia. */
  private risen(k: Cones, since: number, x: number, y: number): void {
    this.trees[this.trees.length - 1]!.risen = this.tick; this.sowed('freed'); k.year[3]++; if (this.volcano) this.rooted(x, y, 'fogo');
    if (k.flush?.since !== since) k.flush = { since, born: 0 }; k.flush!.born++; if (k.told || k.flush!.born < FLUSH) return;
    k.told = true; this.emit('pinhas', { quantas: k.flush!.born, onde: this.whereabouts(x, y), x: Math.round(x), y: Math.round(y) });
  }
  /** Quatro vezes por dia: onde gela as copas caem e queimam-se, onde deixou de gelar rebentam, e paga-se a folha nova com o que sobra da luz. */
  private bite(): void {
    const lit = this.sunlit(), dry = this.weather === 'seca', days = EACH / DAY, air = seasonal(this.tick); let moved = false;
    for (let i = 0; i < this.trees.length; i++) {
      const t = this.trees[i]!, cold = chill(this.bitter(t.x, t.y), air); if (!cold && !t.bare && !t.cold && t.spare === undefined) continue;
      // O que lhe sobrou neste quarto de dia é com a copa e o frio que tinha.
      const income = this.spent(t, lit[i]!, dry).left * this.growth * days, whole = t.whole ?? t.crown!, was = t.whole ? t.crown! / t.whole : 1; t.bare = turned(t.bare ?? 0, cold, days); const now = this.awake(t);
      if (whole && Math.abs(now - was) > 1e-9) { this.dress(t, whole); moved = true; if (this.leaves && now > was) t.leaves = (t.leaves! * was + now - was) / now; }
      const bill = (t.bill ?? 0) + owed(whole, was, now, cold, days), paid = Math.min(bill, income); if (bill > paid) t.bill = bill - paid; else delete t.bill;
      if (paid) t.spare = 1 - paid / income; else if (bill) t.spare = 0; else delete t.spare; if (cold) t.cold = cold; else delete t.cold; if (!t.bare) delete t.bare;
    }
    if (moved) this.sizesRev++;
  }
  /** Uma vez por dia: a primeira vez que há bastantes árvores despidas pelo frio é notícia. */
  private lookForBare(w: Deciduous): void {
    const all = this.trees.filter((t) => t.bare && this.awake(t) < 0.5); if (all.length < BAREST) return; w.told = true;
    const near = (t: Tree) => all.filter((o) => across(o.x - t.x) ** 2 + (o.y - t.y) ** 2 < 400 ** 2).length, mid = all.reduce((a, t) => near(t) > near(a) ? t : a, all[0]!); this.emit('inverno', { quantas: all.length, total: this.trees.length, onde: this.whereabouts(mid.x, mid.y), x: Math.round(mid.x), y: Math.round(mid.y) });
  }
  /** Quanto custa abrir a banana `i` agora. */
  private stiff(i: number): number {
    if (this.unripeSoft) return 1;
    return opensGreen(this.unripeAstray && this.trees.length ? this.trees[lot(this.seed, this.fb[i]!, this.fx[i]!, this.fy[i]!, this.trees.length)]!.genes![F.green]! : this.fg[i * this.ng + F.green]!, this.ripeness(i));
  }
  /** A partir daqui há um parasita que vive em dois bichos: num primeiro, e em quem o comer. Chega em ovos, com o gene a zero. */
  lodge(idle = false): void { this.lodgers = new Lodgers(this.seed, idle); this.bringEggs(this.lodgers); }
  /** A partir daqui o ritmo do corpo herda-se. Começa a zero em todos, por isso ligá-lo não muda ninguém. Só para as experiências, com `numb` o gene existe e não faz nada. */
  dawdle(numb = false): void { this.paced = this.paceMutates = true; this.paceNumb = numb; for (const c of this.creatures) this.derive(c); }
  /** Caem ovos onde andam bichos. */
  private bringEggs(l: Lodgers): void { const all = this.creatures; if (all.length) l.scatter(Array.from({ length: COME }, () => { const c = l.rng.pick(all); return tileAt(c.x, c.y); }), this.tick); }
  private hostLodgers(l: Lodgers): void {
    l.step(this.tick, (id) => { const c = this.byId.get(id)!; return tileAt(c.x, c.y); }); if (this.tick % DAY) return;
    if (l.gone && l.rng.chance(RETURNS)) this.bringEggs(l); if (!l.told && l.larvae.size >= LODGED && l.mean() >= MEDDLER) this.lookForMeddler(l);
  }
  /** É notícia uma só vez: o parasita já altera a sério os bichos em que vive. */
  private lookForMeddler(l: Lodgers): void {
    const most = (ids: Iterable<number>): Species | null => { const n = new Map<number, number>(); let best = 0, top: Species | null = null; for (const id of ids) { const s = this.species.get(this.byId.get(id)!.species)!, k = (n.get(s.id) ?? 0) + 1; n.set(s.id, k); if (k > best) { best = k; top = s; } } return top; };
    const first = most(l.larvae.keys()), then = most(l.worms.keys()); if (!first || !then) return; l.told = true;
    this.emit('hóspedes', { bichos: l.larvae.size, mexe: Math.round(l.mean() * 100), em: first.name, para: then.name });
  }
  /** O que leva de hóspedes, e o que lhe fazem. */
  private lodging(c: Creature, l: Lodgers) { return { larva: l.larvae.get(c.id) ?? null, worms: l.worms.get(c.id)?.length ?? 0, flesh: l.flesh(c.id), keep: l.toll(c.id) }; }
  /** Acabou uma estação. Se foi de festa e saiu muita fruta guardada, é notícia. */
  private endFeast(f: Feast, harsh: boolean): void {
    if (this.trees.length && f.given >= PLENTY * this.trees.length && this.tick - f.told >= FEAST_QUIET * YEAR) { f.told = this.tick; this.emit('festa', { frutos: f.given, arvores: this.trees.length, guardam: Math.round(100 * this.trees.reduce((s, t) => s + t.genes![F.feast]!, 0) / this.trees.length) }); }
    f.turn(Math.floor(this.tick / SEASON), harsh);
  }
  /** Este bicho morreu queimado. */
  scorched(c: Creature): void { this.exposed.set(c.id, 'fogo'); }
  /** A fruta caída nestas casas ardeu. A que ainda está na árvore também, e os ovos que não estejam numa toca. Diz quantos ovos. */
  scorchFruit(tiles: ReadonlySet<number>): number {
    let eggs = 0;
    for (let i = 0; i < this.nf; i++) {
      const egg = this.fe[i]!; if (!this.fk[i] || this.fk[i] !== BANANA && !egg || !tiles.has(tileAt(this.fx[i]!, this.fy[i]!))) continue;
      if (egg) { const x = this.nursery?.all.find((o) => o.id === egg); if (!x || x.den) continue; x.burnt = true; eggs++; } this.fk[i] = 0;
    }
    return eggs;
  }
  /** Apagou-se um fogo que merece notícia. */
  burnedDown(b: Blaze): void { this.emit('fogo', { casas: b.size, onde: this.whereabouts((b.at % TW + 0.5) * TILE, (Math.floor(b.at / TW) + 0.5) * TILE), arvores: b.trees, mortos: b.dead, ...(b.eggs && { ovos: b.eggs }), horas: Math.max(1, Math.round((this.tick - b.since) / (DAY / 24))), tempo: this.weather }); }
  speak(astray = false): void { const had = this.extras; this.shout = new Shout(astray); this.wake(); this.adjust(had); }
  /** A partir daqui todos decidem ao mesmo tempo, e só depois agem. */
  unison(): void { this.atOnce = new AtOnce(); }
  /** Uma vez por ano. Se já há vida que chegue e passou tempo desde a última, chega mais uma, e quem está vivo fica com ela. */
  private harden(d: Dawn): void {
    const year = Math.floor(this.tick / YEAR); if (year - d.last < PAUSE || this.creatures.length < CROWD) return;
    const rule = d.next.shift()!; d.last = year; const had = this.extras; if (rule === 'estomago') this.satiate(); else if (rule === 'calor') this.warm(); else this.nourish();
    this.adjust(had);
    this.emit('dificuldade', { qual: rule, vivos: this.creatures.length, faltam: d.next.length }); if (!d.next.length) this.dawn = null;
  }
  /** A partir daqui a vida começa no mar, com um só antepassado. Traz o corpo igual para todos. Chama-se antes de haver bichos. Com `bare`, ele não tem cérebro. */
  spring(bare = false): void {
    this.level(); this.legsMutate = true; this.brine = { eve: null, kin: 0, left: 0, tries: 0, algae: new Float32Array(this.terrain.elevation.length), told: { land: false, fruit: false, back: false }, days: 0, ...(bare && { bare: true as const }) };
    this.brine.algae.set(this.shoalNow());
  }
  /** As rochas do fundo, uma marca por casa. Só há onde os cardumes são vivos, e refazem-se quando a terra muda. */
  rocksNow(): Uint8Array { if (this.rocksKey !== this.landRev || this.reef && this.rocksReef !== this.reef.rev) { this.rocksKey = this.landRev; this.rocksReef = this.reef?.rev ?? 0; this.rocks = this.depths?.fish ? rocksOf(this.terrain.elevation, this.terrain.shallow) : new Uint8Array(this.terrain.elevation.length); for (const i of this.reefNow()) this.rocks[i] = 1; } return this.rocks; }
  /** As casas em que a pedra é de conchas. */
  reefNow(): number[] { return this.reef ? this.reef.stone() : []; }
  /** O que este corpo pode apanhar da camada de cima de um cardume. O que está nas fendas não conta. */
  private loose(c: Creature, s: Shoal): number { return isLiving(s) ? outside(s.top, !!this.rocksNow()[tileAt(s.x, s.y)], c.r) : s.top; }
  /** O mar baixo de agora, uma marca por casa. */
  shoalNow(): Uint8Array {
    const key = `${this.landRev} ${this.sea}`; if (key === this.shoalsKey) return this.shoals;
    this.shoalsKey = key; const { shallow, elevation } = this.terrain; this.shoals = new Uint8Array(elevation.length); for (const i of shallow) if (elevation[i]! <= this.sea) this.shoals[i] = 1; this.coast = coastOf(shallow, elevation, this.sea); return this.shoals;
  }
  /** Em cada instante crescem as algas de uma parte das casas. No mar não há seca, e o inverno conta menos. Com uma lua, uma poça com água é mar baixo, e quando seca as algas dela morrem. */
  private bloomSea(b: Brine): void {
    const on = this.shoalNow(), pace = FILM * (0.6 + 0.4 * this.growth); for (let i = this.tick % SWEEP; i < on.length; i += SWEEP) { if (on[i] || this.pooled(i)) this.sprouting(b.algae, i, pace); else this.bared(b.algae, i); }
  }
  /** Com fontes, as algas não nascem do nada: só ganha as primeiras uma casa ao lado de outra que já as tenha, ou aonde a corrente leve um pedaço. Os lagos também contam, para as algas soltas. */
  private creepSea(b: Brine, f: Springs): void {
    const on = this.shoalNow(), fresh = this.now?.fresh, pace = FILM * (0.6 + 0.4 * this.growth), { algae } = b, rng = new Rng(f.rng), wet = (i: number) => on[i] || fresh?.[i] === 2 || this.pooled(i);
    for (let i = this.tick % SWEEP; i < on.length; i += SWEEP) {
      if (!wet(i)) { this.bared(algae, i); continue; } if (algae[i]) { this.sprouting(algae, i, pace); continue; }
      const n = beside(algae, i, THICK); if (n && rng.chance(CREEPS * n)) { if (this.strains) { if (this.frostAt(i, true) > 0) continue; const j = neighbour(algae, i, fate(this.seed, i, this.tick, 0x6e17)); if (j >= 0) this.strains.settle(i, j, true, (k) => fate(this.seed, i, this.tick, 0x6e20 + k)); } algae[i] = SPECK; }
    }
    if (this.tick % DAY === 0) for (let n = 0; n < 40 * DAILY_RAFTS; n++) {
      // A maior parte dos pedaços perde-se: cai em terra, no mar fundo ou onde já as há.
      const from = rng.int(on.length), a = rng.next() * 6.2832, d = rng.range(2, AFAR), x = Math.round(from % TW + Math.cos(a) * d), y = Math.round(Math.floor(from / TW) + Math.sin(a) * d), i = y * TW + column(x);
      if (algae[from]! > THICK && rng.chance(1 / 40 * on.length / Math.max(1, this.terrain.shallow.length)) && (GLOBE || x >= 0 && x < TW) && y >= 0 && i < on.length && wet(i) && !algae[i]) algae[i] = SPECK;
    }
    f.rng = rng.s;
  }

  /** Se nesta casa há água do mar. */
  private inSea(i: number): boolean { return this.terrain.elevation[i]! <= this.sea; }
  /** As algas de uma casa crescem. Onde precisam de sais, conforme os que há, e gastam-nos. */
  private sprouting(algae: Float32Array, i: number, pace: number): void {
    if (this.depths?.fish && this.rocksNow()[i]) pace *= REEF_SHADE;
    const v = algae[i]!, salts = this.salts, s = this.strains;
    if (s) {
      const left = survives(this.frostAt(i, true), s.hardy[i]!); if (left < 1) { const now = algae[i] = v * left < WISP ? 0 : v * left; salts?.back(i, (v - now) * THIN); return; }
      this.settles(s, algae, i, pace, true); pace *= basks(glimmer(this.terrain.elevation[i]!, this.sea), s.dim[i]!) * (1 - COLD_COST * s.hardy[i]!);
    }
    if (!salts) { algae[i] = regrow(v, 1, pace); return; }
    const now = algae[i] = regrow(v, 1, pace * (s ? sips(salts.water[i]!, s.lean[i]!) : salted(salts.water[i]!))); if (now > v) salts.spend(i, (now - v) * THIN); else salts.back(i, (v - now) * THIN);
  }
  /** O frio que faz numa casa além do ponto em que gela, na média do dia. */
  private frostAt(i: number, sea: boolean): number { return Math.max(0, GELID - (PLACE * this.bitter((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) + seasonal(this.tick)) * (sea ? MILD : 1)); }
  /** Às vezes a casa fica com a linhagem de uma do lado. */
  private settles(s: Strains, much: Float32Array, i: number, pace: number, sea: boolean): void {
    if (fate(this.seed, i, this.tick, 0x6e10) >= taken(much[i]!, pace)) return; const j = neighbour(much, i, fate(this.seed, i, this.tick, 0x6e17)); if (j >= 0) s.settle(i, j, sea, (k) => fate(this.seed, i, this.tick, 0x6e20 + k));
  }
  /** A partir daqui o gelo mata a erva e as algas, e cada casa tem uma linhagem que se adapta. */
  frost(): void { if (!this.climate) throw new Error('o gelo precisa de sítios frios e quentes'); this.strains = new Strains(this.terrain.elevation.length); }
  /** Notícia, uma vez para a erva e outra para as algas: onde gela, a maior parte já aguenta. */
  private lookForHardy(s: Strains): void {
    for (const [what, much, sea] of [['erva', this.grass?.lawn, false], ['algas', this.brine?.algae, true]] as const) {
      if (!much || s.told.includes(what)) continue; let n = 0, all = 0, sum = 0; for (let i = 0; i < much.length; i++) if (much[i]! > WISP && this.frostAt(i, sea) > 0) { n++; all += much[i]!; sum += much[i]! * s.hardy[i]!; }
      if (n >= COLD_PATCH && sum >= all * TOUGHENED) { s.told.push(what); this.emit('do frio', { quem: what, casas: n }); }
    }
  }
  /** Ficou em seco: as algas morrem ali, e o que tinham fica no sítio até a água voltar. */
  private bared(algae: Float32Array, i: number): void { if (this.salts && algae[i]) this.salts.back(i, algae[i]! * THIN); algae[i] = 0; }
  /** A partir daqui as algas precisam dos sais da água. Só o sol continua a entrar de graça. */
  brew(): void { if (!this.brine) throw new Error('os sais precisam das algas do mar'); this.salts = new Salts(this.terrain.elevation.length); }
  /** Um instante de sais: a corrente mistura-os, e cada um larga parte dos que traz. */
  private salting(s: Salts): void {
    if (this.tick % STIRS === 0) s.stir((i) => this.inSea(i));
    for (const c of this.creatures) if ((this.tick + c.id) % DUNG_ROUND === 0) { const i = this.squat(c); s.drop(c.id, i, this.inSea(i)); }
  }
  /** Um instante a rapar algas. Diz o que ganhou. */
  private nibble(c: Creature, b: Brine, force: number, swim: number, diet: number, saved: number): number {
    const i = this.under(c, b.algae), v = b.algae[i]!; if (v <= 0 || force >= 1 || !this.shoalNow()[i] && !this.pooled(i)) return 0;
    let took = scrape(c.r, v, (1 - force) * c.tempo); if (this.sieve) took *= 1 - BLUNT * c.genome[G.sieve]!; took *= this.fits(c, took * THIN, GREENS); const gain = Math.min(this.spare(c), took * yields(swim, diet));
    if (this.atOnce) this.atOnce.owe(b.algae, i, took); else b.algae[i] = v - took; this.bank(c, gain, saved); c.scraped = this.tick; this.fed(c, gain, GREENS, took * THIN); return gain;
  }
  /** Nasce mais uma cópia do antepassado, junto à costa. Só há outro antepassado quando já não vive ninguém. */
  private hatch(b: Brine): void {
    if (!b.left) {
      if (this.creatures.length) return; const g = randomGenome(this.rng, this.minds); g.set(SWIMMER);
      b.eve = fit(g, this.extras, this.extras ? new Rng(Math.imul(this.seed ^ 0x1b873593, 31) + this.nextId) : undefined); if (b.bare) b.eve = unwired(b.eve); b.kin = 0; b.left = COPIES; b.tries++;
    }
    if (!this.rng.chance(HATCH)) return; this.shoalNow(); const t = this.rng.pick(this.coast.length ? this.coast : this.terrain.shallow), g = mutate(b.eve!, this.rng); b.left--;
    if (this.extras) mutateExtras(g, new Rng(Math.imul(this.seed ^ 0x3c6ef372, 31) + this.nextId));
    const c = this.spawn(g, (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 70, { species: b.kin }); if (!this.species.has(b.kin)) b.kin = c.species;
    this.year.spontaneous++;
  }
  /** A partir daqui a vida vem de poucas fontes, e o mar baixo começa quase todo vazio. Precisa de `spring`. Ninguém volta de jangada. Chama-se antes de haver bichos. */
  well(): void {
    if (!this.brine) throw new Error('as fontes precisam de que a vida comece no mar'); this.alone = true;
    const f = this.springs = makeSprings(this.seed, this.terrain.shallow, this.terrain.elevation, this.isles); garden(f, this.brine.algae, this.shoalNow());
    for (let i = 0; i < this.nf; i++) if (this.fk[i] === ALGA && !this.brine.algae[tileAt(this.fx[i]!, this.fy[i]!)]) this.fk[i] = 0;
    this.emit('fontes', { quantas: f.wells.length, nomes: f.wells.map((x) => x.name).join('|'), onde: f.wells.map((x) => this.whereabouts(...this.middleOf(x.at))).join('|') });
  }
  private middleOf(i: number): [number, number] { return [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE]; }
  /** Um antepassado novo para esta fonte. */
  private beget(x: Well, k: number): void {
    const g = randomGenome(this.rng, this.minds); g.set(SWIMMER); x.eve = fit(g, this.extras, this.extras ? new Rng(Math.imul(this.seed ^ 0x1b873593, 31) + this.nextId + k * 7919) : undefined); if (this.brine!.bare) x.eve = unwired(x.eve);
    x.kin = 0; x.left = BROOD; x.tries++; x.alive = x.peak = 0; x.since = this.tick;
  }
  /** Um instante das fontes: nasce uma cópia aqui ou ali, sempre perto da fonte, e a água quente solta algumas algas. */
  private gush(f: Springs, b: Brine): void {
    const on = this.shoalNow(); f.wells.forEach((x, k) => {
      if (this.rng.chance(SPILLS)) { const t = this.rng.pick(around(x.at, HATCHES)); if (on[t]) this.addFood(ALGA, (t % TW + this.rng.next()) * TILE, (Math.floor(t / TW) + this.rng.next()) * TILE); }
      if (!x.tries) this.beget(x, k); if (!x.left || !this.rng.chance(HATCH)) return;
      const near = around(x.at, HATCHES), shoal = near.filter((i) => on[i]); if (!shoal.length) return; x.left--;
      const t = this.rng.pick(shoal), g = mutate(x.eve!, this.rng); if (this.extras) mutateExtras(g, new Rng(Math.imul(this.seed ^ 0x3c6ef372, 31) + this.nextId));
      const c = this.spawn(g, ...this.middleOf(t), null, 70, { species: x.kin, well: k + 1 }); if (!this.species.has(x.kin)) x.kin = c.species; this.year.spontaneous++; b.tries = Math.max(b.tries, x.tries);
    });
  }
  /** Uma vez por dia. Conta a gente de cada fonte, diz quando duas linhas se encontram, quando uma acaba e quando só resta uma, e vê se alguma fonte pode tentar outra vez. */
  private lookAtLines(f: Springs): void {
    const n = f.wells.map(() => 0); for (const c of this.creatures) if (c.well) n[c.well - 1]!++;
    if (!this.creatures.length && f.wells.every((x) => !x.left) && settled(f, this.tick)) { f.since = this.tick; f.met = []; f.one = false; this.emit('recomeço', { quantas: f.wells.length }); }
    const late = settled(f, this.tick), ended: Well[] = [];
    f.wells.forEach((x, k) => {
      const had = x.alive; x.alive = n[k]!; x.peak = Math.max(x.peak, x.alive); if (x.alive || x.left) return;
      if (x.since >= 0 && (had || x.tries)) { if (x.peak >= KNOWN) ended.push(x); else x.since = -1; }
      // Só tenta outra vez nos primeiros anos, onde não vive ninguém, e num mundo ainda com pouca vida.
      if (late || !this.spontaneous || this.creatures.length >= FULL) return; const [a, b] = this.middleOf(x.at), r = (LIVES * TILE) ** 2; if (this.creatures.some((c) => across(c.x - a) ** 2 + (c.y - b) ** 2 < r)) return;
      if (!ended.includes(x)) this.beget(x, k);
    });
    const living = f.wells.filter((x) => x.alive);
    for (const x of ended) { this.emit('linha acaba', { fonte: x.name, ha: this.tick - x.since, pico: x.peak, restam: living.length }); x.since = -1; }
    for (const [p, [a, b]] of meetings(this.creatures)) if (!f.met.includes(p)) {
      f.met.push(p); this.emit('linhas encontram-se', { id: a.id, a: a.name ?? personName(a.id), b: b.name ?? personName(b.id), fonteA: f.wells[a.well - 1]!.name, fonteB: f.wells[b.well - 1]!.name, primeira: f.met.length === 1 ? 1 : 0, onde: this.whereabouts(a.x, a.y) });
    }
    if (f.one || !late || living.length !== 1 || f.wells.some((x) => x.left) || this.creatures.some((c) => !c.well)) return;
    f.one = true; this.emit('só uma linha', { fonte: living[0]!.name, vivos: living[0]!.alive, de: f.wells.length, ha: this.tick - f.since });
  }
  /** A partir daqui a terra está nua: nem árvore, nem erva, nem raiz. Precisa de `well`. Chama-se no fim, antes de haver bichos. */
  strip(): void {
    if (!this.springs) throw new Error('a terra nua precisa das fontes'); const n = this.terrain.elevation.length;
    this.trees = []; this.treesRev++; for (let i = 0; i < this.nf; i++) if (this.fk[i] !== ALGA) this.fk[i] = 0; if (this.insects) { this.insects.swarms = []; this.indexBugs(); }
    this.verdure = { film: new Float32Array(n), soil: new Float32Array(n), rng: new Rng(this.seed ^ 0x2d51a7f3).s, told: { green: false, tree: false, half: false } }; this.rich = this.terrain.fertility; this.feedSoil();
  }
  /** A partir daqui todas as árvores descendem de uma planta rasteira e sem fruto, em vez de chegarem já feitas (ver `HERB`). Precisa de `strip`, da luz e do vento. Chama-se com a terra ainda sem árvores. */
  pioneer(): void {
    if (!this.verdure || !this.thicket || !this.air || !this.flora) throw new Error('a primeira planta precisa de terra nua, de luz e de vento');
    if (this.trees.length) throw new Error('a primeira planta tem de ser a primeira'); this.verdure.first = { trunk: false, fruit: false }; this.thicket.told = true;
  }
  /** Uma vez por dia: as primeiras com tronco e as primeiras com fruta são notícia, uma só vez cada. */
  private lookForTrunks(f: NonNullable<Verdure['first']>): void {
    for (const [key, is] of [['trunk', (t: Tree) => t.tall! >= TRUNKED], ['fruit', (t: Tree) => lightSeeds((t.genes ?? MEAN)[F.pulp]!) < 0.5]] as const) {
      if (f[key]) continue; const some = this.trees.filter(is); if (some.length < SEVERAL) continue;
      f[key] = true; this.emit(key === 'trunk' ? 'primeiros troncos' : 'primeira fruta', { quantas: some.length, total: this.trees.length, onde: this.whereabouts(some[0]!.x, some[0]!.y), ha: this.tick });
    }
  }
  /** O dia do solo, para as contas que se guardam até ele mudar. O solo só muda à meia-noite. */
  private get soilDay(): string { return this.verdure ? ` ${Math.floor(this.tick / DAY)}` : ''; }
  /** A terra rende o que o solo deixar. Guarda-se à parte o que renderia com ele todo. */
  private enrich(): void { this.rich = this.terrain.fertility; this.feedSoil(); }
  private feedSoil(): void { const { soil } = this.verdure!; this.terrain.fertility = Float32Array.from(this.rich, (v, i) => v * yielding(soil[i]!)); if (this.grass) for (let i = 0; i < soil.length; i++) if (!yielding(soil[i]!)) this.grass.lawn[i] = 0; if (this.burrows) for (let i = 0; i < soil.length; i++) if (!yielding(soil[i]!)) this.burrows.roots[i] = 0; }
  private bySoil(cap: Float32Array): Float32Array { const soil = this.verdure?.soil; if (soil) for (let i = 0; i < cap.length; i++) cap[i]! *= yielding(soil[i]!); return cap; }
  /** Uma vez por dia o verde faz mais um pouco de solo, e às vezes o mar traz uma semente. */
  private ripen(v: Verdure): void {
    if (v.first) this.lookForTrunks(v.first); const { elevation: e, land } = this.terrain, { film, soil } = v, rng = new Rng(v.rng); let green = 0;
    for (let i = 0; i < soil.length; i++) { if (e[i]! <= this.sea) { soil[i] = film[i] = 0; continue; } if (film[i]) { soil[i]! += MAKES * film[i]! * (1 - soil[i]!); green++; } } this.feedSoil();
    if (!v.told.half && land.length && green * 2 >= land.length) { v.told.half = true; this.emit('meio verde', { ha: this.tick }); }
    if (this.trees.length < MIN_TREES) for (let n = 0; n < AREA; n++) {
      if (!rng.chance(DRIFTWOOD)) continue; let at = -1; for (let k = 0; k < 60 && at < 0; k++) { const i = rng.pick(land); if (byTheSea(e, i, this.sea)) at = i; }
      this.adriftSeed = true; if (at >= 0 && rng.chance(this.terrain.fertility[at]!)) this.sprout((at % TW + rng.next()) * TILE, (Math.floor(at / TW) + rng.next()) * TILE); this.adriftSeed = false;
    }
    v.rng = rng.s;
  }
  /** O que cada casa renderia com o solo todo. */
  get bounty(): Float32Array { return this.verdure ? this.rich : this.terrain.fertility; }
  private dampNow(): Float32Array { const key = `${this.landRev} ${this.riversRev} ${this.sea}`; if (key !== this.dampKey) { this.dampKey = key; this.damp = dampness(this.terrain.elevation, this.sea, this.now?.fresh); } return this.damp; }
  /** Em cada instante cresce o verde de uma parte das casas, e passa às do lado. Onde já há erva fica-lhe pouco lugar. */
  private spreadGreen(v: Verdure): void {
    const damp = this.dampNow(), { film } = v, algae = this.brine!.algae, lawn = this.grass?.lawn, force = this.climate?.force ?? 0, ashore = this.tick >= SEAFIRST * YEAR, rng = new Rng(v.rng);
    for (let i = this.tick % SWEEP; i < film.length; i += SWEEP) {
      const wet = damp[i]!; if (!wet) { film[i] = 0; continue; } const lives = wet * vigour(i, this.rain, force, this.drift);
      if (film[i]) { const cap = Math.max(0.1, (0.4 + 0.6 * wet) * (1 - (lawn?.[i] ?? 0))); film[i] = Math.max(0.01, regrow(film[i]!, cap, MOSSES * this.growth * (0.3 + 0.7 * lives))); continue; }
      const n = beside(film, i, LUSH), shore = !n && ashore && wet > 0.9 && beside(algae, i, THICK); if (!(n ? rng.chance(WALKS * n * lives) : shore && rng.chance(LANDS * shore))) continue;
      film[i] = SPORE; if (!v.told.green) { v.told.green = true; this.emit('primeiro verde', { onde: this.whereabouts(...this.middleOf(i)), ha: this.tick }); }
    }
    v.rng = rng.s;
  }
  /** Um instante a rapar o verde do chão. Diz se tirou dali mais do que tiraria da erva ou das folhas, e então comeu. */
  private scrub(c: Creature, v: Verdure, force: number, diet: number, saved: number): boolean {
    const i = this.under(c, v.film), had = v.film[i]!; if (had <= 0.02 || force >= 1) return false; const slow = (1 - force) * c.tempo; let took = scrape(c.r, had, slow); const worth = took * MOSS * yields(1, diet) / THIN;
    if (this.grass && this.mouthful(c, i, slow) * digest(c.r, diet) * this.fodderAt(c, i) > worth || this.leaves && this.canopy()[i]) return false;
    took *= this.fits(c, took * MOSS, GREENS); const gain = Math.min(this.spare(c), took * MOSS * yields(1, diet) / THIN); if (this.atOnce) this.atOnce.owe(v.film, i, took); else v.film[i] = had - took; this.bank(c, gain, saved); c.scraped = this.tick; this.fed(c, gain, GREENS, took * MOSS); return true;
  }
  /** Que parte dos bichos está em terra firme agora, em centésimos, ou null onde a vida não começou no mar. */
  onLand(): number | null { return this.brine && this.creatures.length ? Math.round(this.creatures.filter((c) => !this.bathing(c)).length / this.creatures.length * 100) : null; }
  /** Uma vez por dia. A primeira espécie que vive em terra, a primeira que lá vive das árvores, e a primeira que voltou ao mar são notícia, uma vez cada, e só se durarem um ano. */
  private lookAshore(b: Brine): void {
    const n = new Map<number, [all: number, dry: number, legs: number, fruit: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0, 0, 0]; k[0]++; if (!this.bathing(c)) k[1]++; k[2] += c.genome[G.legs]!; if (orchard(c.basket)) k[3]++; n.set(c.species, k); }
    let best: Species | null = null, most: [number, number, number, number] = [0, 0, 0, 0];
    for (const [id, k] of n) {
      const s = this.species.get(id)!, [all, dry, sum, fruit] = k, legs = sum / all; if (!s.recognised || all < BAND) continue; const tell = { id, nome: s.name, total: all, patas: Math.round(legs * 100) };
      s.ashore = Math.min(ASHORE_DAYS, Math.max(0, (s.ashore ?? 0) + (dry * 2 > all ? 1 : -1)));
      if (s.ashore >= ASHORE_DAYS && dry * 2 > all) { s.landed = Math.max(s.landed ?? 0, legs); if (!b.told.land) { b.told.land = true; this.emit('terra firme', { ...tell, em: dry }); } if (fruit * 2 > all && fruit > most[3]) { best = s; most = k; } }
      const back = (s.landed ?? 0) >= LEGGED && dry * 2 < all && legs <= SHRUNK * s.landed!; if (back || s.back) s.back = Math.max(0, (s.back ?? 0) + (back ? 1 : -1));
      if (back && s.back! >= ASHORE_DAYS && !b.told.back) { b.told.back = true; this.emit('de volta ao mar', { ...tell, em: all - dry, antes: Math.round(s.landed! * 100) }); }
    }
    if (b.told.fruit) return; b.days = Math.max(0, b.days + (best ? 1 : -1)); if (!best || b.days < ASHORE_DAYS) return;
    b.told.fruit = true; this.emit('das árvores', { id: best.id, nome: best.name, comem: most[3], total: most[0] });
  }
  /** Uma vez por dia. A primeira espécie que já não é como os primeiros eram é notícia uma só vez. Quem veio de outra ilha não conta. */
  private lookForApart(o: Origin): void {
    const n = new Map<number, [all: number, swim: number, large: number, meat: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0, 0, 0], g = c.genome; k[0]++; k[1] += g[G.aqua]!; k[2] += this.adult(g); k[3] += g[G.diet]!; n.set(c.species, k); }
    for (const [id, [all, swim, large, meat]] of n) {
      const s = this.species.get(id)!; if (!s.recognised || s.foreign || all < RECOGNISED_AT) continue;
      const how = { nada: !this.brine && swim > UNLIKE.swim * all ? 1 : 0, grande: large > UNLIKE.large * all ? 1 : 0, carne: meat > UNLIKE.meat * all ? 1 : 0 }; if (!how.nada && !how.grande && !how.carne) continue;
      o.told = true; this.emit('já diferentes', { id, nome: s.name, vivos: all, ...how, ...(this.brine && { mar: 1 }) }); return;
    }
  }
  /** A partir daqui as sementes viajam com quem as comeu. */
  swallow(): void { this.seeds = []; }
  /** A partir daqui pode guardar-se fruta debaixo da terra. Só para as experiências, com `forgetful` quem a enterra não sabe dela mais do que os outros. */
  hoard(forgetful = false): void { this.larder = noLarder(); this.shelves = new Shelves([]); this.hoardMutates = true; this.forgetful = forgetful; this.wake(); }
  /** Quantos frutos este bicho tem enterrados, e à espera. */
  stored(id: number): number { return this.shelves.mine(id).length; }
  private hoarded(c: Creature): { gene: number; n: number; far: number | null; busy: boolean } { const l = this.shelves.mine(c.id); return { gene: c.genome[G.hoard]!, n: l.length, far: l.length ? Math.round(Math.min(...l.map((b) => Math.hypot(across(b.x - c.x), b.y - c.y)))) : null, busy: this.tick < c.busy }; }
  /** Se está saciado que chegue para enterrar a próxima fruta madura em que tocar. */
  private content(c: Creature): boolean { return c.genome[G.hoard]! > 0 && (this.stomach ? filled(c.belly) > c.holds * contentAt(c.genome[G.hoard]!) : c.energy > c.emax * contentAt(c.genome[G.hoard]!)) && this.larder!.all.length < BURIED && this.stored(c.id) < RECALLS && !this.soaked(c.x, c.y); }
  /** Enterra a banana `i` onde ela está. */
  private hide(c: Creature, i: number, l: Larder): void {
    const b: Buried = { x: this.fx[i]!, y: this.fy[i]!, by: c.id, at: this.tick, age: this.tick - this.fb[i]!, ...(this.flora && { genes: this.fruitGenes(i) }), ...(this.taste && { tint: this.ft[i]! as Tint }), ...((this.leaves || this.thicket) && { tall: this.fh[i]! }), ...(this.thicket && { crown: this.fc[i]! }), ...(this.pollen && this.bred[i] && { bred: this.bred[i]! }) };
    this.fk[i] = 0; l.all.push(b); this.shelves.add(b); l.year[0]++; c.energy -= LABOUR * (c.r / 9) ** 1.5; c.busy = this.tick + Math.ceil(SPELL / c.tempo);
  }
  /** O fruto enterrado a que chega: um dos seus, ou o de outro se estiver mesmo em cima dele. */
  private buriedBy(c: Creature): Buried | undefined {
    const away = (b: Buried) => across(b.x - c.x) ** 2 + (b.y - c.y) ** 2, reach = this.forgetful ? SMELT : c.r + KNOWS; let at = this.shelves.mine(c.id).find((b) => away(b) <= reach * reach);
    for (let y = -1; y <= 1 && !at; y += 2) for (let x = -1; x <= 1 && !at; x += 2) { const px = lon(c.x + x * SMELT, -W, 2 * W), py = c.y + y * SMELT; if (!off(px) && py >= 0 && py < H) at = this.shelves.here(cellAt(px, py)).find((b) => away(b) <= SMELT * SMELT); }
    return at;
  }
  /** Com fome e de boca aberta, desenterra e come o primeiro fruto a que chegar: um dos seus, ou o de outro se estiver mesmo em cima dele. */
  private unearthFruit(c: Creature, l: Larder): void {
    const at = this.buriedBy(c);
    if (!at || this.flora && !this.floraRng.chance(opens(at.genes![F.husk]!, this.adult(c.genome)))) return;
    const i = this.nf; this.addFood(BANANA, at.x, at.y, 0, this.tick - at.age, at.genes, at.tint, at.tall); if (this.nf === i) return; if (this.pollen) this.bred[i] = at.bred ?? null;
    l.all.splice(l.all.indexOf(at), 1); this.shelves.drop(at); const own = at.by === c.id; l.year[own ? 1 : 2]++; const gain = this.eat(c, i, false); if (own && this.season === 3) c.winter[0] += gain;
  }
  /** O que passou do tempo acaba: às vezes rebenta, e nasce uma árvore onde alguém guardou comida. */
  private spoil(l: Larder): void {
    let n = 0; while (n < l.all.length && this.tick - l.all[n]!.at > KEEPS) n++; if (!n) return;
    for (const b of l.all.splice(0, n)) {
      this.shelves.drop(b); if (!this.rng.chance(REBORN * this.terrain.fertility[tileAt(b.x, b.y)]!) || !this.sprout(b.x, b.y, ...this.cross(b.genes, b.tall, b.crown, b.bred, b.at, b.x, b.y))) continue;
      l.year[3]++; this.sowed('stored'); if (this.volcano) this.rooted(b.x, b.y, 'despensa');
    }
  }
  /** Perde-se o que estava enterrado onde agora há mar, ou lava. */
  private washOut(gone: (x: number, y: number) => boolean): void { const l = this.larder; if (!l) return; l.all = l.all.filter((b) => { const lost = gone(b.x, b.y); if (lost) this.shelves.drop(b); return !lost; }); }
  /** Lembra-se do mais próximo dos seus. */
  private recall(c: Creature, cos: number, sin: number): void {
    this.cache[0] = this.cache[1] = 0; if (this.forgetful) return; let best = Infinity, at: Buried | null = null;
    for (const b of this.shelves.mine(c.id)) { const d = across(b.x - c.x) ** 2 + (b.y - c.y) ** 2; if (d < best) { best = d; at = b; } }
    if (at) { const d = Math.sqrt(best) + 1e-6; this.cache[0] = recalled(d); this.cache[1] = ((at.y - c.y) * cos - across(at.x - c.x) * sin) / d; }
  }
  /** No fim de cada inverno. A primeira espécie com nome que tirou do que guardou uma boa parte do que comeu é notícia uma só vez. */
  private lookForKeepers(l: Larder): void {
    const n = new Map<number, Winter>(); for (const c of this.creatures) { const p = n.get(c.species) ?? [0, 0]; p[0] += c.winter[0]; p[1] += c.winter[1]; n.set(c.species, p); c.winter = [0, 0]; } if (l.told) return;
    let best: Species | null = null, part = 0; for (const [id, p] of n) { const s = this.species.get(id)!, v = shareIn(p) ?? 0; if (s.recognised && s.count >= KEEPERS && v >= PROVIDENT && v > part) { best = s; part = v; } }
    if (best) { l.told = true; this.emit('despensa', { id: best.id, nome: best.name, parte: Math.round(part * 100), total: best.count }); }
  }
  /**
   * A partir daqui o cheiro da fruta e da carne diz de onde vem, e as árvores ganham o gene do perfume, a zero. Pede a segunda flora, e traz com ela o vento
   * e as sementes na barriga. Só para as experiências, com `mazed` quem cheira não sabe para que lado fica a fruta.
   */
  scented(mazed = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('o perfume pede árvores com clima e época');
    this.widen(F.perfume + 1); this.perfume = true; this.mazed = mazed; for (const t of this.trees) t.genes = [...t.genes!, ...(t.genes!.length < this.ng ? [0] : [])];
    this.seeds ??= []; this.gale(this.noseless);
  }
  /**
   * A partir daqui a fruta tem sabores e os bichos paladares. Pede a segunda flora. Quem já cá está começa com o sabor ou o paladar da sua cor, para que os
   * parentes comecem iguais. Só para as experiências, com `astray` cada fruta vale como se tivesse o sabor de outra árvore à sorte.
   */
  savour(astray = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('os sabores pedem árvores com clima e época');
    const old = this.ng; this.widen(F.flavour + 1); const late = (g: Flora): Flora => [...g.slice(0, F.perfume), g[F.perfume] ?? 0, g[F.hue]!, ...g.slice(F.outcry)];
    for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = late(x.genes); this.reparent(late);
    for (let i = 0; i < this.nf; i++) { if (old <= F.perfume) this.fg[i * this.ng + F.perfume] = 0; this.fg[i * this.ng + F.flavour] = this.fg[i * this.ng + F.hue]!; }
    for (const c of this.creatures) c.genome[G.palate] = c.genome[G.hue]!; this.flavours = noFlavours(); this.palateMutates = true; this.flavoursAstray = astray;
  }
  /**
   * A partir daqui as árvores a que roem as folhas podem largar um cheiro, com um gene que começa a zero em todas. Pede a segunda flora, e traz com ela as
   * folhas que se comem e o vento. Só para as experiências, com `astray` o cheiro sai de outra árvore à sorte.
   */
  cryOut(astray = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('o cheiro a folha roída pede árvores com clima e época');
    if (!this.leaves) this.leaf(); this.widen(F.outcry + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    this.outcry = quiet(); this.outcryAstray = astray; if (!this.air) this.gale();
  }
  /**
   * A partir daqui a fruta pode ser venenosa, e quem a come fica com o veneno no corpo por algum tempo. O gene das árvores e o dos bichos começam a zero em
   * todos. Pede a segunda flora. Só para as experiências, com `astray` cada fruta tem o veneno de outra árvore à sorte.
   */
  taint(astray = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('a fruta venenosa pede árvores com clima e época');
    const had = this.extras; this.widen(F.poison + 1); for (const x of [...this.trees, ...(this.seeds ?? []), ...(this.larder?.all ?? [])]) if (x.genes) x.genes = this.padded(x.genes);
    this.poison = new Poison(astray); this.liverMutates = true; this.wake(); this.adjust(had);
  }
  /** O veneno que vai em `part` de uma banana ou de um pedaço de carne. */
  private toxin(i: number, part: number): number {
    const k = this.fk[i]!, own = this.fg[i * this.ng + F.poison]!; if (k === MEAT) return own * part; if (k !== BANANA) return 0;
    return (this.poison!.astray && this.trees.length ? this.trees[lot(this.seed, this.fb[i]!, this.fx[i]!, this.fy[i]!, this.trees.length)]!.genes![F.poison]! : own) * this.pulp(i) * part;
  }
  /** Comeu `part` do que havia no alimento `i`, que lhe rendeu `meal`: leva o veneno que lá ia, e fica com uma opinião da cor. */
  private ingest(c: Creature, p: Poison, i: number, part: number, meal: number): void {
    const n = this.toxin(i, part), family = familyOf(this.fg[i * this.ng + F.hue]!), harm = costs(n, c.r, c.genome[G.liver]!);
    if (this.fk[i] === BANANA) { p.take(c.id, n); p.learn(c.id, family, tasteOf(meal, harm), part); } else if (n > 0) { p.take(c.id, n, true); if (this.encounters) bruise(c.memory, family, harm); }
  }
  /** O que tem no corpo faz-lhe mal, e vai-se desfazendo. Diz se morreu disso. A primeira vez que um caçador morre do que as presas traziam é notícia. */
  private queasy(c: Creature, p: Poison): boolean {
    const l = p.loads.get(c.id); if (!l) return false; const [n, flesh] = l; c.health -= p.wear(c.id, c.r, c.genome[G.liver]!); if (c.health > 0) return false; this.exposed.set(c.id, 'veneno');
    if (!p.told && wayOf(c.genome) === 0 && c.kills > 0 && flesh >= MOSTLY * n) { p.told = true; this.emit('veneno guardado', { id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)!.name, presa: l[2], parte: Math.round(flesh / n * 100), presas: c.kills, onde: this.whereabouts(c.x, c.y) }); }
    return true;
  }
  /** Os genes de uma árvore com os lugares que lhe faltam a zero. */
  private padded(g: Flora): Flora { return g.length < this.ng ? [...g, ...Array.from({ length: this.ng - g.length }, (_, k) => k + g.length === F.haste ? EVEN : 0)] : g; }
  /** `c` mordeu `o`, que perdeu esta parte da saúde: leva na boca parte do veneno que ele tinha, e fica a pensar pior daquela cor. */
  private lick(c: Creature, o: Creature, p: Poison, lost: number): void {
    const n = p.sip(o.id, lost); if (!n) return; p.take(c.id, n, true, this.species.get(o.species)!.name); if (this.encounters) bruise(c.memory, familyOf(o.genome[G.hue]!), costs(n, c.r, c.genome[G.liver]!));
  }
  private sickly(c: Creature, p: Poison) { const l = p.loads.get(c.id), liver = c.genome[G.liver]!; return { liver, keep: LIVER_KEEP * liver, load: l?.[0] ?? 0, day: l ? hurts(l[0], c.r, liver) * DAY : 0, flesh: l ? l[1] / l[0] : 0, views: Array.from({ length: FAMILIES }, (_, i) => p.view(c.id, i)) }; }
  /** Os genes que só guardam lugar, porque a ilha não tem a regra deles. */
  private get asleep(): number[] { return [...(this.perfume ? [] : [F.perfume]), ...(this.flavours ? [] : [F.flavour]), ...(this.outcry ? [] : [F.outcry]), ...(this.fire ? [] : [F.cork]), ...(this.poison ? [] : [F.poison]), ...(this.feast ? [] : [F.feast]), ...(this.unripe ? [] : [F.green]), ...(this.saplings ? [] : [F.haste]), ...(this.mangroves ? [] : [F.mud]), ...(this.guards ? [] : [F.sap]), ...(this.winter ? [] : [F.fall]), ...(this.cones ? [] : [F.bide])]; }
  /** Um caçador que cheira folha roída e não vê ninguém: guarda-se onde foi, até haver uma primeira notícia. */
  private noteWhiff(c: Creature, k: Outcry): void {
    if (!this.waftage[0] || this.beside || wayOf(c.genome) !== 0) return; if (this.atOnce) this.seen.whiffs.push(c); else this.smelt(c, k);
  }
  private smelt(c: Creature, k: Outcry): void {
    const was = k.smelt.get(c.id); if (!was || this.tick - was[1] > FRESH) k.smelt.set(c.id, [c.id, this.tick, c.x, c.y]);
  }
  /** O que há para contar da primeira vez que um caçador chega assim a quem roeu. */
  private lookForRescue(c: Creature, o: Creature, k: Outcry): void {
    if (o.health > 0 || family(c, o) || !ledTo(k, c, o.id, this.tick)) return; k.told = true; k.smelt.clear(); k.bit.clear();
    const name = (x: Creature) => x.name ?? personName(x.id), kind = (x: Creature) => this.species.get(x.species)!.name; this.emit('socorro', { id: c.id, nome: name(c), especie: kind(c), presa: name(o), outra: kind(o), onde: this.whereabouts(c.x, c.y) });
  }
  /** O sabor que conta na banana `i`: o seu, a não ser numa experiência. Aí é o de uma árvore qualquer, sempre a mesma para a mesma fruta, e não gasta a sorte da ilha. */
  private flavourAt(i: number): number {
    if (!this.flavoursAstray || !this.trees.length) return this.fg[i * this.ng + F.flavour]!;
    let h = Math.imul(this.fb[i]! ^ this.seed, 0x9e3779b1) ^ Math.imul(Math.round(this.fx[i]! * 64), 0x85ebca6b) ^ Math.imul(Math.round(this.fy[i]! * 64), 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 13, 0x297a2d39);
    return this.trees[((h ^ h >>> 16) >>> 0) % this.trees.length]!.genes![F.flavour]!;
  }
  /** Quantas vezes o normal vale para este bicho a banana `i`. */
  private relish(c: Creature, i: number, f: Flavours): number { return match(gap(this.flavourAt(i), c.genome[G.palate]!)) / scaleOf(f.owed); }
  /** Uma vez por ano. Duas espécies com nome que comeram fruta de sabores diferentes, cada uma a do seu paladar, são notícia uma só vez. */
  private lookForTables(f: Flavours): void {
    const of = f.ate.filter((e) => { const s = this.species.get(e[0]); return s?.recognised && s.count >= TASTED.members; }).map((e) => ({ e, s: this.species.get(e[0])!, at: midFlavour(this.creatures.filter((c) => c.species === e[0]).map((c) => c.genome[G.palate]!)) })).sort((a, b) => b.s.count - a.s.count || a.s.id - b.s.id); f.ate = [];
    if (!f.told) for (let i = 0; i < of.length; i++) for (let j = i + 1; j < of.length; j++) {
      const a = of[i]!, b = of[j]!; if (!dining(a.e, a.at, b.e, b.at)) continue;
      f.told = true; this.emit('sabores', { id: a.s.id, nome: a.s.name, sabor: flavourName(a.at), frutos: a.e[1], outra: b.s.id, outro: b.s.name, saborOutro: flavourName(b.at), frutosOutro: b.e[1] }); return;
    }
  }
  /** Arranja lugar para mais genes em cada árvore e em cada banana. */
  /** Muda os genes de todos os pais e mães de que ainda há sementes. */
  private reparent(turn: (g: Flora) => Flora): void {
    const done = new Map<Parent, Parent>(), one = (p: Parent): Parent => { let q = done.get(p); if (!q) done.set(p, q = { ...p, genes: turn(p.genes) }); return q; };
    if (this.cones) { const all = (l: Cone[]) => { for (const c of l) if (c.pa) c.pa = one(c.pa); }; for (const t of this.trees) if (t.cones) all(t.cones); for (const f of this.cones.fallen) { f.ma = one(f.ma); all(f.cones); } }
    if (!this.pollen) return; const both = (b: Bred): Bred => ({ ma: one(b.ma), pa: b.pa && one(b.pa) });
    this.bred = this.bred.map((b) => b && both(b)); for (const b of this.larder?.all ?? []) if (b.bred) b.bred = both(b.bred);
  }
  private widen(to: number): void {
    const n = this.ng, old = this.fg; if (to <= n) return; this.ng = to; this.fg = new Float64Array(MAX_FOOD * this.ng);
    for (let i = 0; i < this.nf; i++) this.fg.set(old.subarray(i * n, (i + 1) * n), i * this.ng);
    this.reparent((g) => this.padded(g));
  }
  /** A partir daqui há vento. Só para as experiências, `noseless` troca o lado de onde se sente que ele vem. */
  gale(noseless = false): void { this.air = { ...(this.perfume ? { fruit: calm(SCENT), meat: calm(SCENT) } : stillAir()), hunt: stillAir().meat }; this.noseless = noseless; this.wake(); }
  /** A partir daqui aprende-se com o que acontece. Só para as experiências, com `muddled` o prémio e a dor valem ao contrário metade das vezes. */
  teach(muddled = false): void { this.lessons = this.learnMutates = true; this.muddled = muddled; }
  /** A partir daqui cada um herda que sentidos ficam por afinar em vida, e até que idade. Começam todos fechados. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  attune(stuck?: (id: number) => boolean): void { this.tuning = { told: false, days: 0, ...(stuck && { stuck }) }; }
  /** A partir daqui as ligações abertas de uma cria aproximam-se das de quem a gerou. Traz as ligações por fechar e as crias por acabar, se ainda não as houver, e não gasta a sorte da ilha. */
  apprentice(instead?: Parents['instead']): void { if (!this.raising) this.foster(); if (!this.tuning) this.attune(); this.upbringing = { told: false, ...(instead && { instead }) }; }
  /** A partir daqui cada um herda quanto lhe sabe bem ter perto uma cria sua, e quanto o cérebro lhe volta a abrir quando tem uma. Começam os dois a zero em todos. Traz as ligações por fechar e as crias por acabar, se ainda não as houver, e não gasta a sorte da ilha. */
  cherish(astray = false): void { if (!this.raising) this.foster(); if (!this.tuning) this.attune(); this.fondness = new Fondness(astray); }
  /** Uma vez por dia. É notícia uma só vez, quando mais de metade de uma espécie gosta de ter as crias perto, e só se durar. */
  private lookForFond(f: Fondness): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (c.genome[G.fond]! >= FOND) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, m = 0; for (const [id, v] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= FOND_CLAN && v * 2 > s.count && v > m) { best = s; m = v; } }
    f.days = Math.max(0, f.days + (best ? 1 : -1)); if (!best || f.days < FOND_DAYS) return; f.told = true;
    this.emit('gostam', { id: best.id, nome: best.name, tem: m, total: best.count, abertos: this.creatures.filter((c) => c.species === best.id && c.genome[G.fond]! >= FOND && openMinded(c.genome)).length });
  }
  /** A partir daqui cada um herda quanto se deixa aprender com um adulto da família que não o gerou. Começa a zero em todos. Traz a regra de aprender com quem nos gerou, se ainda não a houver, e não gasta a sorte da ilha. */
  adopt(): void { if (!this.upbringing) this.apprentice(); this.kinfolk = { told: false }; for (const c of this.creatures) { const g = this.byId.get(c.parent)?.parent; if (g) c.granny = g; } }
  /** A partir daqui as dentadas abrem feridas, e as feridas cheiram a carne. Traz o vento, se ainda não o houver, e não gasta a sorte da ilha. */
  bleed(): void { if (!this.air) this.gale(); this.gore = { told: false }; }
  /** A partir daqui o gás das erupções fica no ar e aquece o mundo. Traz os vulcões e o clima, se ainda não os houver, começa com o calor de sempre, e não gasta a sorte da ilha. */
  swelter(): void { if (!this.climate) this.tropics(); if (!this.craters) this.crack(); this.gas = new Gas(this.ashoreTiles()); this.shade(this.craters!); }
  private ashoreTiles(): number { let n = 0; for (const v of this.terrain.elevation) if (v > this.sea) n++; return n; }
  /** Uma dentada de `c` abriu `o` mais este tanto. A primeira vez que outro acaba o que um começou é notícia. */
  private open(c: Creature, o: Creature, harm: number, before: number): void {
    const g = this.gore!, was = o.gash ?? 0, first = this.byId.get(before); if (harm > 0) o.gash = Math.min(1, was + harm);
    if (g.told || o.health > 0 || was < DEEP || !first || first === c || first.species === c.species || this.tick < YEAR) return; const kind = (x: Creature) => this.species.get(x.species)?.name ?? '';
    g.told = true; this.emit('sangue', { id: o.id, nome: o.name ?? personName(o.id), especie: kind(o), feriu: kind(first), acabou: kind(c), quem: c.id });
  }
  /** A notícia da primeira cria a quem passou alguma coisa aprendida por alguém que não a gerou. */
  tellKin(c: Creature, by: Creature, tie: Tie): void { this.emit('família', { id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)?.name ?? '', de: by.name ?? personName(by.id), laco: tie, orfa: this.byId.has(c.parent) ? 0 : 1 }); }
  /** Uma vez por dia. É notícia uma só vez, no primeiro adulto a quem chegou um hábito de quem gerou quem o gerou, ou de antes, que não está nos genes dele. */
  private lookForHabit(by: Parents): void {
    for (const c of this.creatures) {
      if (this.suckles(c)) continue; const h = passed(c.tuned, c.genome); if (!h) continue; by.told = true;
      const s = this.species.get(c.species); this.emit('hábito', { id: c.id, especie: c.species, nome: s?.name ?? '', sentido: SENSES[h.sense]!, mudou: Math.round(100 * h.by) }); return;
    }
  }
  /** Quanto estão agora abertas as ligações que nasceram por fechar, de 1 a 0: pela idade ou, se for mais, por ter tido uma cria há pouco. */
  private unshut(c: Creature): number { const young = ajar(this.tick - c.born, shutAge(c.genome, c.life)); return this.fondness ? Math.max(young, this.fondness.again(this, c)) : young; }
  /** Para a ficha. Só olha. */
  private kinCard(c: Creature): { gene: number; orphan: boolean; from: { name: string; tie: Tie } | null; got: number } {
    const gene = c.genome[G.clan]!, kid = this.suckles(c), learns = kid && gene > 0 && !c.tuned?.shut && openMinded(c.genome) && ajar(this.tick - c.born, shutAge(c.genome, c.life)) > 0 && !parentNear(this, c), e = learns ? elder(this, c) : null;
    return { gene, orphan: kid && c.parent > 0 && !this.byId.has(c.parent), from: e && { name: e.by.name ?? personName(e.by.id), tie: e.tie }, got: c.lessons ?? 0 };
  }
  /** O que as ligações por fechar custam agora a este bicho. */
  private openness(c: Creature): number {
    if (!openMinded(c.genome)) return 0; const left = this.unshut(c);
    return left && left * openCost(c.genome, this.kinds ??= countSenses(this.extra), c.neurons);
  }
  /** Afina as ligações que ainda não fecharam. O que daqui sai só conta no pensamento seguinte. `hidden` é o que os neurónios responderam agora. */
  private hone(c: Creature, by: Tuning): void {
    if (c.tuned?.shut && !this.fondness || !openMinded(c.genome) || by.stuck?.(c.id)) return; const open = this.unshut(c);
    if (!open) { if (c.tuned && !c.tuned.shut) close(c.tuned); return; } if (c.tuned?.shut) reopen(c.tuned, c.genome, c.health);
    if (!c.tuned) { c.tuned = newTuned(c.genome, this.extra, c.health); c.mind = c.tuned.mind; } tune(c.tuned, c.genome, this.inp, this.hidden, c.health, open, this.fondness ? this.fondness.sweet(this, c) : 0);
  }
  /** Uma vez por dia. É notícia uma só vez, quando mais de metade de uma espécie nasce com ligações por fechar, e só se durar. */
  private lookForOpen(by: Tuning): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (OPENS.some((k) => c.genome[k]! >= OPENED)) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, k = 0; for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= OPEN_CLAN && m * 2 > s.count && m > k) { best = s; k = m; } }
    by.days = Math.max(0, by.days + (best ? 1 : -1)); if (!best || by.days < OPEN_DAYS) return; by.told = true;
    const kin = this.creatures.filter((c) => c.species === best!.id), wide = OPENS.map((g) => kin.filter((c) => c.genome[g]! >= OPENED).length), most = wide.indexOf(Math.max(...wide)), grown = kin.filter((c) => c.tuned?.shut);
    this.emit('afinar', { id: best.id, nome: best.name, tem: k, total: best.count, sentido: SENSES[most]!, ...(this.upbringing && { pais: 1 }), ...(grown.length && { feitos: grown.length, mudou: Math.round(100 * grown.reduce((a, c) => a + changed(c.tuned, c.genome), 0) / grown.length) }) });
  }
  /** O vento deste instante. Sai da semente e da data. */
  get wind(): Wind { if (this.windOn !== this.tick) { this.windOn = this.tick; this.windNow = windAt(this.seed, this.tick); } return this.windNow; }
  /** Aprende com o que se passou desde o último pensamento, e junta ao que o cérebro decidiu o que já sabia. */
  private reflect(c: Creature, out: Float32Array): void {
    const gene = c.genome[G.learn]!; if (gene < DULL) return; const l = c.lore ??= newLore(NI + this.extra.length, c.health);
    // A moeda sai do bicho e da data: quem a atira não gasta a sorte da ilha.
    learnFrom(l, c.health, gene, this.muddled && (Math.imul(c.id ^ this.tick * 7919, 0x9e3779b1) >>> 31) ? -1 : 1); apply(l, this.inp, out);
  }
  /** O ar anda um passo, e a fruta madura e a carne deitam-lhe mais um pouco de cheiro. */
  private stir(a: Air): void {
    const fine = this.perfume; if (fine) { a.fruit = carry(a.fruit, this.wind, SCENT); a.meat = carry(a.meat, this.wind, SCENT); } else { a.fruit = blow(a.fruit, this.wind); a.meat = blow(a.meat, this.wind); }
    if (a.hunt) { a.hunt = blow(a.hunt, this.wind); for (const c of this.creatures) a.hunt[airAt(c.x, c.y)]! += musk(c.genome[G.diet]!, c.r); }
    if (fine) for (let i = 0; i < this.nf; i++) { const k = this.fk[i]!; if (k === BANANA) a.fruit[spot(SCENT, this.fx[i]!, this.fy[i]!)]! += reek(k, this.ripeness(i)) * strength(this.fg[i * this.ng + F.perfume]!); else if (k === MEAT) a.meat[spot(SCENT, this.fx[i]!, this.fy[i]!)]! += reek(k, 1); }
    else for (let i = 0; i < this.nf; i++) { const k = this.fk[i]!; if (k === BANANA) a.fruit[airAt(this.fx[i]!, this.fy[i]!)]! += reek(k, this.ripeness(i)); else if (k === MEAT) a.meat[airAt(this.fx[i]!, this.fy[i]!)]! += reek(k, 1); }
    if (this.gore) this.reekOfBlood(a);
  }
  /** As feridas abertas cheiram a carne, e fecham um pouco. */
  private reekOfBlood(a: Air): void {
    for (const c of this.creatures) { if (!c.gash) continue; const n = bleeds(c.gash, c.r); if (this.perfume) a.meat[spot(SCENT, c.x, c.y)]! += n; else a.meat[airAt(c.x, c.y)]! += n; const left = closes(c.gash, c.tempo); if (left) c.gash = left; else delete c.gash; }
  }
  /** O cheiro que chega ao nariz, e o lado de onde sopra: positivo é o lado para onde vira a saída `virar` quando é positiva. */
  private scentOnWind(c: Creature, a: Air): void {
    const p = airAt(c.x, c.y), from = this.wind.angle + Math.PI + (this.noseless ? 2 * Math.PI * ((c.id * 0.618 + Math.floor(this.tick / DAY) * 0.381) % 1) : 0), side = Math.sin(from - c.a);
    let f: number, m: number; if (this.perfume) {
      const fruit = whiffAt(a.fruit, SCENT, c.x, c.y), meat = whiffAt(a.meat, SCENT, c.x, c.y), now = this.whiffed[0] = foodSmell(fruit, meat, c.genome[G.diet]!);
      f = smelt(fruit); m = smelt(meat); this.whiffed[1] = rising(now, c.aroma) * (this.mazed ? this.coin(c, 1) : 1);
    } else { f = sniffed(a.fruit[p]!); m = sniffed(a.meat[p]!); }
    if (this.outcry) f = smelt(whiffAt(this.outcry.air, CRY, c.x, c.y));
    this.waftage[0] = f; this.waftage[1] = f * side * (this.mazed ? this.coin(c, 2) : 1); this.waftage[2] = m; this.waftage[3] = m * side; if (a.hunt) { const h = sniffed(a.hunt[p]!); this.waftage[4] = h; this.waftage[5] = h * side; }
  }
  /** 1 ou −1, ao acaso para cada bicho e para cada pensamento. Sai do bicho e da data: não gasta a sorte da ilha. */
  private coin(c: Creature, which: number): number { return new Rng(Math.imul(c.id, 0x9e3779b1) ^ Math.imul(this.tick, 0x85ebca6b) ^ which).next() < 0.5 ? -1 : 1; }
  /** Uma árvore deita uma semente leve ao vento. */
  private cast(t: Tree): void {
    const bred = this.sire(t), far = this.wind.force * FLIGHT * (1 - (t.genes ?? MEAN)[F.pulp]!) * this.rng.next(), x = t.x + Math.cos(this.wind.angle) * far, y = t.y + Math.sin(this.wind.angle) * far; if (off(x) || y < 0 || y >= H) return;
    const seed = bred ? this.cross(t.genes, t.tall, this.canopyOf(t), bred, this.tick, t.x, t.y) : [t.genes, t.tall, this.canopyOf(t)] as [Flora?, number?, number?];
    if (this.rng.chance(TAKES / this.crop * this.bed(x, y, seed[0])) && this.sprout(x, y, ...seed)) { this.sowed('blown'); if (this.volcano) this.rooted(x, y, 'vento'); }
  }
  /** Uma semente esquecida que o vento leva: quanto menor o fruto de que veio, mais longe. */
  private adrift(i: number): void {
    const far = this.wind.force * FLIGHT * (1 - (this.flora ? this.fg[i * this.ng + F.pulp]! : 0.5)) * this.rng.next(), x = this.fx[i]! + Math.cos(this.wind.angle) * far, y = this.fy[i]! + Math.sin(this.wind.angle) * far; if (off(x) || y < 0 || y >= H) return;
    const mother = this.motherOf(i); if (this.rng.chance(this.bed(x, y, mother[0])) && this.sprout(x, y, ...mother)) { this.sowed('forgotten'); if (this.volcano) this.rooted(x, y, 'vento'); }
  }
  /** Larga as sementes que chegaram ao fim da viagem, ou todas as que este bicho leva, se morreu. */
  private drop(seeds: Seed[], dead?: Creature): void {
    if (!seeds.length) return; let k = 0;
    for (const s of seeds) { const now = dead ? dead.id === s.by : s.due <= this.tick, c = dead ?? this.byId.get(s.by); if (!now) seeds[k++] = s; else if (c) this.land(s, c); } seeds.length = k;
  }
  private land(s: Seed, c: Creature): void {
    const x = lon(c.x, 0, W - 1), y = clamp(c.y, 0, H - 1); if (this.rng.chance(dunged(this.bed(x, y, s.genes))) && this.sprout(x, y, s.genes, s.tall, s.crown, s.kin)) { this.sowed('eaten'); if (this.volcano) this.rooted(x, y, 'barriga', c); if (this.mangroves && this.terrain.elevation[tileAt(x, y)]! <= this.sea) { const by = this.mangroves.sowers ??= new Map<number, number>(); by.set(c.species, (by.get(c.species) ?? 0) + 1); } }
  }
  /** Se está dentro de água, doce ou salgada. */
  private bathing(c: Creature): boolean { const i = tileAt(c.x, c.y); return !(this.wings && this.aloft(c)) && (!!this.now?.fresh[i] || this.awash(i)); }
  /** Com a água a segurar o peso, o que gasta parado e a velocidade que tem, em vezes o de terra. */
  private borne(c: Creature, swim: number): [keep: number, pace: number] { const g = c.genome, s = c.size; return [bare(floating(s, swim), g) / bare(burden(s), g), gliding(s, swim) / nimble(s)]; }
  /** O mesmo para a ficha: o que gasta parado num dia, em parte das reservas cheias. */
  private afloat(c: Creature): { land: number; water: number; pace: number; wet: boolean } { const [keep, pace] = this.borne(c, this.swimming(c)), land = c.upkeep * DAY / c.emax; return { land, water: land * keep, pace, wet: this.bathing(c) }; }
  /** Uma vez por dia. A primeira espécie de bichos muito grandes que vive na água é notícia uma só vez, e só se durar um ano. */
  private lookForWhale(b: Buoy): void {
    const n = new Map<number, [wet: number, all: number, size: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0, 0]; if (this.bathing(c)) k[0]++; k[1]++; k[2] += this.adult(c.genome); n.set(c.species, k); }
    let best: Species | null = null, k = 0;
    for (const [id, [wet, all, size]] of n) { const s = this.species.get(id)!; if (s.recognised && all >= SCHOOLED && size > WHALE * all && wet * 2 > all && wet > k) { best = s; k = wet; } }
    b.days = Math.max(0, b.days + (best ? 1 : -1)); if (!best || b.days < WHALE_DAYS) return;
    b.told = true; this.emit('baleia', { id: best.id, nome: best.name, nadam: k, total: best.count, tamanho: Math.round(this.portrait(best.id).size * 100) });
  }
  /** A partir daqui a forma do corpo herda-se. Começam todos com a de sempre. Só para as experiências, com `astray` cada um vive com a física de outro. */
  sculpt(astray = false): void { this.shape = { days: 0, told: false }; this.shapeAstray = astray; for (const c of this.creatures) this.derive(c); }
  /** Uma vez por dia. A primeira espécie com uma forma bem diferente da de sempre é notícia uma só vez, e só se durar um ano. */
  private lookForFigure(f: Figure): void {
    const by = new Map<number, Creature[]>(); for (const c of this.creatures) { const l = by.get(c.species); if (l) l.push(c); else by.set(c.species, [c]); }
    let best: Species | null = null, look: Shape | null = null;
    for (const [id, l] of by) { const s = this.species.get(id)!; if (!s.recognised || l.length < SHAPED) continue; const m = meanShape(l); if (unlike(m) >= ODD && (!look || unlike(m) > unlike(look))) { best = s; look = m; } }
    f.days = Math.max(0, f.days + (best ? 1 : -1)); if (!best || f.days < ODD_DAYS) return;
    f.told = true; this.emit('silhueta', { id: best.id, nome: best.name, forma: describe(look!), total: best.count, nadam: by.get(best.id)!.filter((c) => this.bathing(c)).length });
  }
  /** As algas que há onde está o cardume. */
  private coverAt(s: Shoal): number { return this.brine?.algae[tileAt(s.x, s.y)] ?? 0; }
  private nipped(s: Living, c: Creature): void { s.bx = c.x; s.by = c.y; s.bt = this.tick; }
  /** O cardume em que está, a nadar ou por cima, se houver algum. */
  private schoolAt(c: Creature, d: Depths): Shoal | null {
    if (d.fish ? this.terrain.elevation[tileAt(lon(c.x, 0, W - 1), clamp(c.y, 0, H - 1))]! > this.sea : !this.isDeep(c.x, c.y)) return null; let at: Shoal | null = null, best = SCHOOL * SCHOOL;
    for (let i = 0; i < d.shoals.length; i++) { const s = d.shoals[i]!, dx = across(s.x - c.x); if (dx > SCHOOL || dx < -SCHOOL) continue; const far = dx * dx + (s.y - c.y) ** 2; if (far < best) { best = far; at = s; } }
    return at;
  }
  /** Come do cardume que tem por baixo, se estiver a nadar no fundo, e desce quando tem ar. Em baixo também apanha o que passa à superfície, por isso mergulhar um pouco nunca é pior do que nada. */
  private forage(c: Creature, d: Depths, swims: boolean, swim: number, /** o que estava a poupar por descansar: quem come não descansa */ saved: number): void {
    const at = swims && this.hungry(c) ? this.schoolAt(c, d) : null;
    c.under = !!at && c.dive > 0 && (c.under ? c.lung > 0 : c.lung >= 1 && at.low >= WORTH); c.lung = airAfter(c.lung, c.dive, c.under); if (!at) return;
    const miss = hits(at, this.coverAt(at)), top = swim * sip(c.r, this.loose(c, at)) * c.tempo * miss, low = c.under ? swim * sip(c.r, at.low) * c.tempo * miss : 0, gain = Math.min(this.space(c, PROTEIN), top + low), part = gain / (top + low || 1); if (isLiving(at)) this.nipped(at, c);
    if (this.atOnce) { this.atOnce.owe(at, 'top', top * part); this.atOnce.owe(at, 'low', low * part); } else { at.top -= top * part; at.low -= low * part; } this.bank(c, gain, saved); c.haul[0] += gain; d.year[0] += gain; this.fed(c, gain, PROTEIN); this.netted?.(c, gain);
  }
  /** Uma vez por dia. A primeira espécie que vive sobretudo do fundo é notícia uma só vez, e só se durar um ano. */
  private lookForPod(d: Depths): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (seafarer([c.haul[0] - c.caught, c.haul[1]])) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, k = 0;
    for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && m >= POD && m * 2 > s.count && m > k) { best = s; k = m; } }
    d.days = Math.max(0, d.days + (best ? 1 : -1)); if (!best || d.days < POD_DAYS) return;
    const all = this.creatures.filter((c) => c.species === best!.id);
    d.told = true; this.emit('mar adentro', { id: best.id, nome: best.name, vivem: k, total: best.count, mergulho: Math.round(all.reduce((a, c) => a + c.genome[G.dive]!, 0) / all.length * 100), ...(this.brine && { berco: 1 }) });
  }
  /** Uma vez por dia. A primeira espécie que vive sobretudo de erva é notícia uma só vez, e só se durar um ano. A que vive de folhas também. */
  private lookForHerd(g: { days: number; told: boolean }, leafy = false): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (grazer(leafy ? c.fodder : c.menu)) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, k = 0;
    for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && m >= HERD && m * 2 > s.count && m > k) { best = s; k = m; } }
    g.days = Math.max(0, g.days + (best ? 1 : -1)); if (!best || g.days < HERD_DAYS) return; const look = this.portrait(best.id);
    g.told = true; if (leafy) this.emit('folhagem', { id: best.id, nome: best.name, comem: k, total: best.count, pescoco: look.neck! }); else this.emit('manada', { id: best.id, nome: best.name, pastam: k, total: best.count, tamanho: look.size });
  }
  /** O que fica de um instante ao pé do vizinho mais próximo. Só se sente de dois em dois. */
  private mingle(c: Creature): void {
    const o = this.beside; this.met?.(c, o);
    if (o && this.tick - o.struck >= FIERCE && Math.hypot(across(o.x - c.x), o.y - c.y) < c.r + o.r + NEAR) linger(c.memory, familyOf(o.genome[G.hue]!), 2);
  }
  /**
   * O que um bicho está a fazer por causa do vizinho que vê: pensa-se com ele e sem ele, no mesmo instante. `toward` é positivo se se vira ou anda mais
   * para ele, e negativo se se desvia. Não muda o futuro. Quem chama já arrumou os bichos por casas.
   */
  sway(c: Creature): { o: Creature; toward: number } | null {
    const rng = this.rng, inp = new Float64Array(this.inp.length), beside = this.beside; this.rng = new Rng([...rng.s]); this.sense(c, inp); this.rng = rng; const o = this.beside; this.beside = beside; if (!o) return null;
    const a = new Float32Array(NO), b = new Float32Array(NO), side = inp[12]!, ahead = inp[13]!; think(c.mind, inp, a);
    inp.fill(0, 11, this.breath ? 16 : 17); this.extra.forEach((e, j) => { if (e.other) inp[NI + j] = 0; }); think(c.mind, inp, b);
    return { o, toward: (a[1]! - b[1]!) * side + (Math.max(0, a[0]!) - Math.max(0, b[0]!)) * ahead };
  }
  /** Todos os que neste momento se viram para um de outra espécie, ou se desviam dele. Só para mostrar. */
  swayed(): { c: Creature; o: Creature; toward: number }[] { this.index(); return this.creatures.flatMap((c) => { const s = this.sway(c); return s && s.o.species !== c.species && Math.abs(s.toward) >= SWAYED ? [{ c, ...s }] : []; }); }
  /** Quatro vezes por dia conta quem se desviou de quem, e uma vez por ano vê se duas espécies passaram a evitar-se, ou deixaram. */
  private lookForGrudges(all: Map<string, Pair>): void {
    for (const c of this.creatures) {
      const s = this.sway(c); if (!s || s.o.species === c.species) continue;
      const [a, b] = [Math.min(c.species, s.o.species), Math.max(c.species, s.o.species)], i = c.species === a ? 0 : 1; if (!this.species.get(a)!.recognised || !this.species.get(b)!.recognised) continue;
      let p = all.get(`${a}-${b}`); if (!p) all.set(`${a}-${b}`, p = { n: [0, 0], away: [0, 0], shy: false }); p.n[i]++; if (s.toward <= -SWAYED) p.away[i]++;
    }
    if (this.tick % YEAR) return;
    for (const [k, p] of all) {
      const [a, b] = k.split('-').map((id) => this.species.get(+id)), now = verdict(p); if (!a || !b) { all.delete(k); continue; }
      if (now !== null) { p.shy = now; this.emit(now ? 'evitam-se' : 'já não se evitam', { id: a.id, a: a.name, b: b.name }); }
      p.n = [0, 0]; p.away = [0, 0]; if (!p.shy) all.delete(k);
    }
  }
  /** A partir daqui a terra muda, e por isso traz os rios. Com o mar a subir e a descer não se junta: a ilha dele escolhe-se por um relevo que fica sempre igual. */
  mould(): void {
    if (this.tide) throw new Error('a terra que muda não se junta com o mar que sobe e desce'); if (!this.rivers) this.irrigate();
    const root = this.terrain.elevation; this.setRelief(root);
    this.geo = { root, beds: [], was: chart(this.waters!), since: seasonOf(this.tick), next: null, waters: null };
  }
  /** O chão parte-se em placas. Só antes de haver serras e vulcões: os que já houvesse estavam noutros sítios. */
  /** Uma vez por ano vê-se quanta terra há. É notícia quando passa uma das marcas, para baixo ou para cima. */
  private countLand(): void {
    const e = this.terrain.elevation; let dry = 0; for (let i = 0; i < e.length; i++) if (e[i]! > this.sea) dry++; const part = 100 * dry / e.length, was = this.remains, now = this.remains = sunkTo(part, was); if (was === null || now === was) return;
    const wet = this.trees.filter((t) => e[tileAt(t.x, t.y)]! <= this.sea).length; this.emit('terra que resta', { ...(now < was ? { sobe: 1 } : {}), marca: REMAINS[now < was ? now : now - 1]!, em_terra: this.creatures.filter((c) => e[tileAt(lon(c.x, 0, W - 1), clamp(c.y, 0, H - 1))]! > this.sea).length, bichos: this.creatures.length, arvores: this.trees.length, no_mar: wet });
  }
  shatter(): void { if (this.crust || this.craters) throw new Error('as placas escolhem-se antes das serras e dos vulcões'); this.plates = true; }
  /** A partir daqui nascem serras, e o mar sobe e desce com os séculos. Traz a terra que muda. Começa com o mar em cima. */
  rise(): void {
    if (!this.geo) this.mould(); this.crust = true; const up = lift(seasonOf(this.tick) * SEASON / YEAR), e = this.terrain.elevation.map((v) => Math.max(0, Math.min(1, v + up))); this.relay(e, basin(e, this.sea, this.rain)); this.geo!.was = chart(this.waters!);
    for (let k = this.trees.length; k < START_TREES; k++) this.sproutAnywhere();
  }
  /** A partir daqui é preciso dormir. */
  tuck(): void { this.sleep = noSleep(); }
  /** A partir daqui há marés todos os dias. */
  swash(): void { this.ebb = true; }
  /** A partir daqui há uma lua: marés vivas e marés mortas, e poças na praia. Não gasta a sorte do mundo. As covas começam vazias, e enche-as a água quando lá chegar. */
  wax(): void { if (!this.ebb) throw new Error('para haver marés vivas é preciso que haja marés'); this.moon = new Moon(); this.brimAt = -1; }
  /** A altura que cabe a cada sítio nesta estação. */
  private restingNow(g: Geography, year: number, /** um vulcão a crescer, com a altura toda */ whole?: Crater): Float32Array { let e = this.volcano ? resting(this.volcano, g.root) : g.root; if (this.craters) e = this.craters.resting(e, this.tick, whole); return this.crust ? uplifted(e, this.seed, year, this.plates) : e; }
  private setRelief(e: Float32Array): void {
    const { moist } = this.terrain; Object.assign(this.terrain, { elevation: e, fertility: Float32Array.from(e, (v, i) => v > this.sea ? this.richness(i, moist[i]!, v) : 0), ...shore(e, this.sea) }); if (this.verdure) this.enrich();
  }
  /** A rocha nova não tem a humidade da ilha: conta só a idade dela, à estação. A estação só muda para a terra com a geologia, dois instantes depois. */
  private richness(i: number, moist: number, v: number): number { const old = this.volcano?.laid.get(i), fresh = this.craters?.laid.get(i), laid = old === undefined ? fresh : fresh === undefined ? old : Math.max(old, fresh), q = laid === undefined ? richness(moist, v) : soil(seasonOf(this.tick - 2) - seasonOf(laid)); return this.craters ? this.craters.tilth(i, q) : q; }
  /**
   * A partir daqui há vulcões que nascem ao longo de umas linhas, dormem e morrem. Traz a terra que muda, e com ela os rios. Tem dado próprio, por isso ligá-lo não gasta a
   * sorte da ilha.
   */
  crack(): void { if (!this.geo) this.mould(); this.craters = new Craters(this.seed, this.tick, this.plates); }
  /** A partir daqui a terra treme nas bordas das placas. Traz a terra que muda, e com ela os rios. Tem dado próprio, por isso ligá-lo não gasta a sorte do mundo. */
  tremble(): void { if (!this.plates) throw new Error('para a terra tremer é preciso que haja placas'); if (!this.geo) this.mould(); this.quakes = new Quakes(this.seed); }
  /** A partir daqui a água tem ar, e pode ficar sem ele. A cinza que o tira vem dos vulcões, e as algas que lho dão são as do mar onde a vida começa. */
  aerate(): void {
    if (!this.craters) throw new Error('para a água ter ar é preciso que haja vulcões que nascem e morrem: é a cinza deles que a aduba'); if (!this.brine) throw new Error('para a água ter ar é preciso que a vida comece no mar: são as algas de lá que lho dão');
    const had = this.extras; this.seaAir = new SeaAir(); this.seaAir.fill(this); this.wake(); this.adjust(had);
  }
  /** Se está dentro da água do mar, com a maré como está agora. Rios e lagos não contam, nem quem vai pelo ar. */
  atSea(c: Creature): boolean { return this.bathing(c) && !this.now?.fresh[tileAt(c.x, c.y)]; }
  /** O que há para comer caído no mar, e a energia que ainda tem. */
  litter(each: (x: number, y: number, kind: number, energy: number) => void): void { for (let i = 0; i < this.nf; i++) if (this.fk[i] && this.terrain.elevation[tileAt(this.fx[i]!, this.fy[i]!)]! <= this.sea) each(this.fx[i]!, this.fy[i]!, this.fk[i]!, this.foodEnergy(i)); }
  /** O que um terramoto faz ao mundo. As tocas que desabam: quantas foram, e quem lá estava, que fica cá fora. */
  caveIn(falls: (h: Hole) => boolean): { holes: number; inside: Creature[] } {
    const b = this.burrows, gone = new Set<number>(), inside: Creature[] = []; if (!b) return { holes: 0, inside }; for (const h of b.holes) if (falls(h)) gone.add(h.id); if (!gone.size) return { holes: 0, inside };
    for (const c of this.creatures) if (c.den && gone.has(c.den)) { this.leaveHole(c); inside.push(c); }
    b.holes = b.holes.filter((h) => { if (gone.has(h.id)) this.holeAt.delete(h.at); return !gone.has(h.id); }); return { holes: gone.size, inside };
  }
  /** Tira esta saúde a um bicho. Diz se morreu disso. */
  bruise(c: Creature, harm: number, cause: 'terramoto' | 'ar' = 'terramoto'): boolean { if (c.health <= 0) return false; c.health -= harm; if (c.health > 0) return false; this.exposed.set(c.id, cause); return true; }
  /** Tombam as árvores das casas que `falls` disser, uma a uma. Diz quantas. */
  topple(falls: (i: number) => boolean): number { const n = this.trees.length; this.trees = this.trees.filter((t) => !falls(tileAt(t.x, t.y))); if (this.trees.length < n) { this.treesRev++; if (this.wings) this.shed(); } return n - this.trees.length; }
  /** Quem está nestas casas com os pés no chão ou na água. */
  standing(on: (i: number) => boolean): Creature[] { return this.creatures.filter((c) => c.health > 0 && on(tileAt(c.x, c.y)) && !(this.wings && this.aloft(c))); }
  tileOf(c: Creature): number { return tileAt(c.x, c.y); }
  /** Quanto sabe nadar, de 0 a 1. */
  swimming(c: Creature): number { return this.aquaOf(c) * (1 - SOAKED * c.wing); }
  /** A água leva um bicho para esta casa. */
  carry(c: Creature, to: number, u: number, v: number): void { c.x = (to % TW + u) * TILE; c.y = (Math.floor(to / TW) + v) * TILE; }
  /** Fica debaixo de terra o que está nestas casas: árvores, fruta caída, erva, mato e tocas. */
  smother(over: ReadonlySet<number>): void {
    const on = (x: number, y: number) => over.has(tileAt(x, y)); this.caveIn((h) => over.has(h.at)); this.topple((i) => over.has(i)); for (let i = 0; i < this.nf; i++) if (!this.hangs(i) && on(this.fx[i]!, this.fy[i]!)) this.fk[i] = 0; if (this.insects) for (const s of this.insects.swarms) if (on(s.x, s.y)) s.size = 0;
    for (const i of over) { if (this.grass) this.grass.lawn[i] = 0; if (this.brush) this.brush.wood[i] = 0; }
  }
  /** A água leva o que está caído nestas casas para onde `to` disser. Só fica no mar o que boiar. */
  rinse(wet: (i: number) => boolean, to: (i: number) => number): void {
    for (let i = 0; i < this.nf; i++) {
      if (!this.fk[i] || this.hangs(i)) continue; const at = tileAt(this.fx[i]!, this.fy[i]!); if (!wet(at)) continue; const j = to(at); if (j === at) continue;
      this.fx[i] = (j % TW + 0.5) * TILE; this.fy[i] = (Math.floor(j / TW) + 0.5) * TILE; if (this.terrain.elevation[j]! <= this.sea && (this.fk[i] !== BANANA || !this.afloatAt(i))) this.fk[i] = 0;
    }
  }
  /** Uma vez por dia e uma vez por estação: quanta cinza há no céu, e quanto frio ela faz. */
  private shade(c: Craters): void { this.dim = 1 - DARK * c.veil(this.tick); this.chill = this.climate ? c.chill(this.tick) : 0; this.drift = driftAt(this.climate?.eras, this.tick) - this.chill + (this.gas?.warm ?? 0); }
  /** O que os vulcões fazem à ilha (ver craters.ts). Uma notícia deles, com o sítio. */
  report(type: string, data: WorldEvent['data'], x?: number, y?: number): void { const at = x === undefined ? null : this.middleOf(y! * TW + x); this.emit(type, { ...data, ...(at && { onde: this.whereabouts(...at), x: Math.round(at[0]), y: Math.round(at[1]) }) }); }
  /** Quanto a crosta sobe ou desce esta casa, onde há serras. */
  crustLift(i: number): number { const { root } = this.geo!; return this.crust ? uplifted(root, this.seed, seasonOf(this.tick) * SEASON / YEAR, this.plates)[i]! - root[i]! : 0; }
  /** A altura que cabe a cada sítio agora, com este vulcão inteiro. */
  restingWith(v: Crater): Float32Array { return this.restingNow(this.geo!, seasonOf(this.tick) * SEASON / YEAR, v); }
  /** A terra ficou com este relevo: contam-se outra vez os rios. */
  reland(e: Float32Array): void { this.relay(e, basin(e, this.sea, this.rain, this.climate?.equator)); }
  /** Mudou só o fundo do mar, ou só o que a terra dá: os rios são os mesmos. */
  resilt(e: Float32Array): void { this.setRelief(e); this.landRev++; }
  /** Arde o que está nestas casas: árvores, fruta caída ou enterrada, e enxames. */
  raze(hot: ReadonlyMap<number, number>): void {
    const lit = (x: number, y: number) => hot.has(tileAt(x, y)), n = this.trees.length; this.trees = this.trees.filter((t) => !lit(t.x, t.y)); if (this.trees.length < n) { this.treesRev++; if (this.wings) this.shed(); }
    for (let i = 0; i < this.nf; i++) if (lit(this.fx[i]!, this.fy[i]!)) this.fk[i] = 0; this.washOut(lit); if (this.insects) for (const s of this.insects.swarms) if (lit(s.x, s.y)) s.size = 0;
    for (const i of hot.keys()) { if (this.grass) this.grass.lawn[i] = 0; if (this.brush) this.brush.wood[i] = 0; }
  }
  /** Onde o mato arde, a lava pega-lhe fogo à volta. */
  kindleFrom(lit: ReadonlySet<number>): void { if (this.fire) this.fire.touch(this, this.brush!, lit); }
  /** Morre quem está numa destas casas, a não ser que vá pelo ar. Diz quantos. */
  overrun(hot: ReadonlyMap<number, number>): number {
    let n = 0; for (const c of this.creatures) if (c.health > 0 && hot.has(tileAt(c.x, c.y)) && !(this.wings && this.aloft(c))) { c.health = 0; this.burnt.add(c.id); n++; } return n;
  }
  /** Uma estação de geologia, repartida por instantes seguidos: a água, as ondas e o fundo; por onde corre a água agora; a ilha muda; e por fim as notícias. */
  private reshape(g: Geography, stage: number): void {
    if (!stage) { const e = g.next = this.terrain.elevation.slice(); erode(e, this.waters!, this.sea); waves(e, this.waters!, this.sea); const year = seasonOf(this.tick) * SEASON / YEAR; heave(e, g.root, this.seed, year, this.restingNow(g, year));
      // O mar leva a ilha inteira de uma vez, sem esperar que o fundo empurre: a costa anda, e a forma fica.
      if (this.crust) { const up = lift(year) - lift(year - SEASON / YEAR); for (let i = 0; i < e.length; i++) e[i] = Math.max(0, Math.min(1, e[i]! + up)); }
      this.reef?.rise(e, this.sea, TW); return;
    }
    if (stage === 3) { this.lookForLand(g); if (this.reef?.growth) this.lookForAtoll(this.reef); if (this.crust && this.tick % YEAR < SEASON) this.countLand(); if (this.crust && this.tick % YEAR < SEASON) for (const n of uplifts(this.seed, Math.floor(this.tick / YEAR), this.plates)) this.emit(n.type, { x: Math.round(n.x), y: Math.round(n.y), onde: this.whereabouts(n.x, n.y) }); return; } if (!g.next) return; if (stage === 1) { g.waters = basin(g.next, this.sea, this.rain, this.climate?.equator); return; }
    const e = g.next, waters = g.waters!; g.beds = bedsAfter(g.beds, this.waters!, waters, seasonOf(this.tick)); g.next = g.waters = null; this.relay(e, waters);
  }
  /** A terra passa a ter este relevo, e tudo o que dele vem muda com ela. */
  private relay(e: Float32Array, waters: Waters): void {
    const under = (x: number, y: number) => e[tileAt(x, y)]! <= this.sea; this.setRelief(e); this.waters = waters; this.flood(); this.landRev++;
    // Quem fica debaixo de água, doce ou salgada: a árvore morre, e a fruta que cai ao mar vai com a corrente. Os bichos que se arranjem.
    this.sinkTrees(under); this.trees = this.trees.filter((t) => (!under(t.x, t.y) || this.steeped(tileAt(t.x, t.y), t.genes)) && !this.now!.fresh[tileAt(t.x, t.y)]); this.treesRev++;
    for (let i = 0; i < this.nf; i++) if (this.fk[i] === BANANA && under(this.fx[i]!, this.fy[i]!) && !this.afloatAt(i)) this.fk[i] = 0; this.washOut((x, y) => under(x, y) || !!this.now!.fresh[tileAt(x, y)]);
    if (this.wings) this.shed(); if (this.volcano) this.survey(this.volcano);
  }
  /** A partir daqui há um vulcão a dormir no mar. Traz a terra que muda, e com ela os rios. `first` diz quando acorda, só para os testes. */
  kindle(first?: number): void { if (!this.geo) this.mould(); this.volcano = makeVolcano(this.seed, this.geo!.root, first); }
  /** Se este sítio é terra que o vulcão fez. */
  newLand(x: number, y: number): boolean { const i = tileAt(x, y); return !!this.volcano?.laid.has(i) && this.terrain.elevation[i]! > this.sea; }
  /** A terra onde a ilha põe alguém vindo do nada ou de fora: nunca a do vulcão. */
  private ground(): number[] {
    if (!this.terrain.land.length) return this.terrain.shallow;
    const v = this.volcano?.land ? this.volcano.laid : null, k = this.craters?.laid; if (!v && !k?.size) return this.terrain.land;
    if (this.mainlandRev !== this.landRev) { this.mainlandRev = this.landRev; this.mainland = this.terrain.land.filter((i) => !v?.has(i) && !k?.has(i));
      // Num mundo que nasceu só com mar toda a terra é de vulcões, e não há outra.
      if (!this.mainland.length) this.mainland = this.terrain.land;
    } return this.mainland;
  }
  /** Um instante do vulcão. A dormir quase não custa nada. */
  private smoulder(v: Volcano): void {
    // Só mexe na terra a meio de um intervalo: nunca calha com a geologia da estação, que se refaz ao abrir uma ilha guardada.
    if (this.tick % PULSE === PULSE / 2) { if (!v.left && this.tick >= v.next) this.wakeUp(v); if (v.left) this.heap(v); } if (v.hot.size) this.scorch(v);
    if (v.land && !v.told.foot) this.lookForFoot(v); if (this.tick % DAY === 0) this.strand(v);
  }
  private wakeUp(v: Volcano): void {
    const rng = new Rng(v.rng); v.count++; v.reach = Math.min(v.most, v.reach + rng.range(...GROWS)); v.pulses = v.left = Math.round(rng.range(...LASTS) * DAY / PULSE); v.burnt = 0;
    const n = STREAMS[0] + rng.int(STREAMS[1] - STREAMS[0] + 1), from = rng.next(); v.streams = Array.from({ length: n }, (_, k) => 6.2832 * (from + (k * 2 % n + rng.range(-0.25, 0.25)) / n)); v.rng = rng.s;
    this.emit('erupção', { vez: v.count, nome: v.name, ilha: v.told.land ? 1 : 0, ha: v.quiet < 0 ? 0 : this.tick - v.quiet, onde: this.whereabouts((v.x + 0.5) * TILE, (v.y + 0.5) * TILE), ...(this.craters && { outros: 1 }) });
  }
  /** A terra sobe um pouco, e a lava corre mais um bocado. Na última vez a boca abate, e fica a cratera. */
  private heap(v: Volcano): void {
    const e = this.terrain.elevation.slice(), last = v.left === 1, done = (v.pulses - v.left) / v.pulses * v.streams.length, now = Math.floor(done), hot = [...mouth(v), ...flow(v, v.streams[now]!, Math.min(1, (done - now) * 1.6 + 0.3))];
    for (const i of footprint(v)) {
      const was = e[i]!, to = cone(v, i, v.reach, false); if (to > was) e[i] = was + (to - was) / v.left; if (last && hollow(v) && inPit(v, i)) e[i] = cone(v, i, v.reach, true);
      if (e[i]! > this.sea && was <= this.sea) v.laid.set(i, this.tick);
    }
    for (const i of hot) { v.hot.set(i, this.tick + COOLS); if (e[i]! > this.sea) v.laid.set(i, this.tick); if (this.verdure) this.verdure.film[i] = this.verdure.soil[i] = 0; }
    const lit = (x: number, y: number) => v.hot.has(tileAt(x, y));
    this.trees = this.trees.filter((t) => !lit(t.x, t.y)); for (let i = 0; i < this.nf; i++) if (lit(this.fx[i]!, this.fy[i]!)) this.fk[i] = 0; this.washOut(lit); if (this.insects) for (const s of this.insects.swarms) if (lit(s.x, s.y)) s.size = 0;
    v.left--; this.relay(e, basin(e, this.sea, this.rain, this.climate?.equator)); if (!last) return;
    const rng = new Rng(v.rng); v.quiet = this.tick; v.next = this.tick + Math.round(rng.range(...SLEEP) * YEAR); v.rng = rng.s; v.streams = [];
    this.emit('vulcão calado', { nome: v.name, casas: v.land, mortos: v.burnt, vez: v.count, ...(this.craters && { outros: 1 }) });
  }
  /** Morre quem está numa casa a arder, a não ser que vá pelo ar. */
  private scorch(v: Volcano): void {
    for (const [i, until] of v.hot) if (until <= this.tick) v.hot.delete(i);
    for (const c of this.creatures) if (c.health > 0 && v.hot.has(tileAt(c.x, c.y)) && !(this.wings && this.aloft(c))) { c.health = 0; this.burnt.add(c.id); v.burnt++; }
  }
  /** Conta a terra nova depois de o relevo mudar: nasceu uma ilha, ou o mar levou-a? */
  private survey(v: Volcano): void {
    const e = this.terrain.elevation; v.land = 0; for (const i of v.laid.keys()) if (e[i]! > this.sea + 0.01) v.land++;
    if (!v.told.land && v.land >= ISLET) { v.told.land = true; v.since = this.tick; this.emit('ilha nova', { nome: v.name, vez: v.count, outra: v.told.again ? 1 : 0 }); }
    else if (v.told.land && v.land < GONE && !v.left) { v.told.land = false; v.told.again = true; this.emit('ilha levada', { nome: v.name, durou: this.tick - v.since }); }
  }
  /** Enquanto ninguém lá chegou, vê-se por onde anda cada um, para se saber como veio o primeiro. */
  private lookForFoot(v: Volcano): void {
    const e = this.terrain.elevation; for (const c of this.creatures) {
      const i = tileAt(c.x, c.y), dry = e[i]! > this.sea, was = v.way.get(c.id) ?? 0; if (c.health <= 0) continue; if (this.wings && this.aloft(c)) { if (!dry) v.way.set(c.id, 3); continue; }
      if (!dry) { v.way.set(c.id, Math.max(was === 3 ? 0 : was, this.isDeep(c.x, c.y) ? 2 : 1)); continue; } if (!v.laid.has(i)) { v.way.delete(c.id); continue; } if (!v.told.land) continue;
      v.told.foot = true; v.way.clear();
      this.emit('primeiro pé', { id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)!.name, como: was === 3 ? 'voar' : was === 2 || this.aquaOf(c) > 0.6 ? 'nadar' : was === 1 ? 'vau' : 'nascer', ilha: v.name, ha: this.tick - v.since }); return;
    }
  }
  /** Uma vez por dia, enquanto lá não houver nenhuma árvore: às vezes o mar traz um fruto. */
  private strand(v: Volcano): void {
    for (const id of v.way.keys()) if (!this.byId.has(id)) v.way.delete(id); if (v.kinds.length) v.kinds = v.kinds.filter((id) => this.species.has(id));
    if (v.left || v.land < ISLET) return; const rng = new Rng(v.rng), comes = rng.chance(WASHED), at = rng.pick([...v.laid.keys()]), x = (at % TW + rng.next()) * TILE, y = (Math.floor(at / TW) + rng.next()) * TILE, takes = rng.chance(this.terrain.fertility[at]!); v.rng = rng.s;
    this.adriftSeed = true; if (comes && takes && !this.trees.some((t) => this.newLand(t.x, t.y)) && this.sprout(x, y)) this.rooted(x, y, 'mar'); this.adriftSeed = false;
  }
  /** Nasceu uma árvore: é a primeira da ilha nova? */
  private rooted(x: number, y: number, how: string, by?: Creature): void {
    const v = this.volcano; if (!v?.told.land || v.told.plant || !this.newLand(x, y)) return; v.told.plant = true;
    this.emit('primeira planta', { ilha: v.name, como: how, ha: this.tick - v.since, ...(by && { id: by.id, nome: by.name ?? personName(by.id), especie: this.species.get(by.species)!.name }) });
  }
  /** Nasceu alguém, já com espécie: foi na ilha nova? */
  private cradle(v: Volcano, c: Creature, parent: Creature | null): void {
    const way = parent && v.way.get(parent.id), s = this.species.get(c.species)!; if (way) v.way.set(c.id, way);
    if (parent && this.newLand(c.x, c.y)) {
      v.natives.add(c.id); if (s.founder === c.genome && !v.told.kind) v.kinds.push(s.id);
      if (v.told.land && !v.told.birth) { v.told.birth = true; this.emit('primeira cria', { id: c.id, nome: personName(c.id), especie: s.name, mae: parent.name ?? personName(parent.id), ilha: v.name, ha: this.tick - v.since }); }
    }
    if (!v.told.kind && s.recognised && v.kinds.includes(s.id)) { v.told.kind = true; v.kinds = []; this.emit('espécie de lá', { id: s.id, nome: s.name, pai: this.species.get(s.parent)?.name ?? null, ilha: v.name, ha: this.tick - v.since }); }
  }
  /** Quantos vivem agora na ilha nova, e quantos deles lá nasceram; null onde não há vulcão. */
  settlers(): { here: number; born: number } | null {
    const v = this.volcano; if (!v) return null; let here = 0, born = 0; for (const c of this.creatures) if (this.newLand(c.x, c.y)) { here++; if (v.natives.has(c.id)) born++; } return { here, born };
  }
  /** De cinco em cinco anos: o que mudou na terra que se note. */
  private lookForLand(g: Geography): void {
    // Num mundo que nasceu só mar, a primeira terra é notícia uma vez.
    if (this.sunken && this.terrain.land.length >= FIRST_LAND) { this.sunken = false; const i = this.terrain.elevation.reduce((b, v, k, e) => v > e[b]! ? k : b, 0), fire = this.craters?.laid.has(i) ? 1 : 0; this.emit('primeira terra', { ha: this.tick, fogo: fire, casas: this.terrain.land.length, onde: this.whereabouts((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE), x: Math.round((i % TW + 0.5) * TILE), y: Math.round((Math.floor(i / TW) + 0.5) * TILE) }); }
    const season = seasonOf(this.tick); if (season - g.since < NEWS_YEARS * 4) return; const now = chart(this.waters!); for (const n of newsBetween(g.was, now)) this.emit(n.type, { onde: this.whereabouts((n.at % TW + 0.5) * TILE, (Math.floor(n.at / TW) + 0.5) * TILE), casas: n.size, perto: n.near ? 1 : 0, mar: n.sea ? 1 : 0 });
    g.was = now; g.since = season;
  }
  /** Uma vez por estação: quanta água há em cada rio. */
  private flood(): void {
    const e = this.terrain.elevation; if (!this.waters || this.basinSea !== this.sea) { this.waters = basin(e, this.sea, this.rain, this.climate?.equator); this.basinSea = this.sea; }
    this.now = this.plain = freshNow(this.waters, e, this.sea, flowing(this.season, this.weather)); if (this.dams) this.now = this.dams.over(this.plain, this.waters, e, this.sea); this.riversRev++;
  }
  /** Gasta água, ou bebe, e perde saúde quem não a tem. Diz se morreu. */
  private drink(c: Creature, force: number, air: boolean, salt: number): boolean {
    if (!air && this.now!.bank[tileAt(c.x, c.y)]) { c.water = Math.min(1, c.water + DRINK / c.flask * c.tempo); return false; }
    if (this.salty && c.water < brackish(salt)) { c.water = Math.min(brackish(salt), c.water + DRINK / c.flask * c.tempo); return false; }
    const skin = this.drying && !air && !salt && !this.awash(tileAt(c.x, c.y)) ? parches(this.aquaOf(c)) : 1;
    c.water = Math.max(0, c.water - LOSS * skin * (1 - salt) / c.flask * (1 + (this.season === 1 ? SUMMER : 0) + (this.climate ? HOT * Math.max(0, this.heat(c.x, c.y)) : 0) + RUN * force * force) * c.tempo * this.beats(c));
    if (c.water > 0 || (c.health -= PARCH) > 0) return false;
    this.parched.add(c.id); return true;
  }
  private smell(c: Creature, range: number, cos: number, sin: number): void {
    const s = this.scent, t = this.now!.near[tileAt(c.x, c.y)]!; s[0] = s[1] = s[2] = 0; if (t < 0) return;
    const dx = across((t % TW + 0.5) * TILE - c.x), dy = (Math.floor(t / TW) + 0.5) * TILE - c.y, d = Math.hypot(dx, dy) + 1e-6; if (d >= range) return;
    s[0] = 1 - d / range; s[1] = (dy * cos - dx * sin) / d; s[2] = (dx * cos + dy * sin) / d;
  }
  /** A partir daqui a fruta engana. A que já está no chão tem a cor da árvore mais próxima. */
  deceive(): void {
    const rng = new Rng(this.seed ^ 0x71c9a3e5), good = rng.int(2) as Tint; this.taste = { rng: rng.s, good, since: this.tick, next: this.tick + spell(rng) }; this.learnMutates = true;
    for (const t of this.trees) t.tint = rng.int(2) as Tint;
    for (let i = 0; i < this.nf; i++) { let near = Infinity; for (const t of this.trees) { const d = across(t.x - this.fx[i]!) ** 2 + (t.y - this.fy[i]!) ** 2; if (d < near) { near = d; this.ft[i] = t.tint!; } } }
  }
  /** As cores trocam. A fruta que já está no chão troca também. */
  private turnTaste(t: Taste): void {
    const was = t.good, ha = this.tick - t.since, rng = new Rng(t.rng);
    t.good = 1 - was as Tint; t.since = this.tick; t.next = this.tick + spell(rng); t.rng = rng.s;
    this.emit('troca', { boa: t.good, ha });
  }
  /** A partir daqui há insetos. */
  hive(): void {
    const rng = new Rng(this.seed ^ 0x2b7e1516), b: Insects = this.insects = { rng: rng.s, next: 1, swarms: [], quiet: [], hushed: -HUSH_EVERY, liars: false };
    for (let i = 0; i < FOUNDERS; i++) {
      const g = wildBug(rng), t = this.trees.length ? rng.pick(this.trees) : null, at = t ? { x: t.x + rng.range(-60, 60), y: t.y + rng.range(-60, 60) } : this.anyLand(rng);
      this.settle(b, at.x, at.y, rng.range(ARRIVES, SPLIT * 0.75), JAR * g[BUG.hoard]! / 2, g);
    }
    b.rng = rng.s; this.indexBugs();
  }
  /** A partir daqui um enxame pode herdar jeito para o estrume. Começa a zero em todos, e os dados são à parte: ligá-lo não gasta a sorte da ilha. */
  scarab(): void { if (!this.insects || !this.dung) throw new Error('para haver escaravelhos é preciso que haja enxames e estrume'); this.beetles = noBeetles(); }
  /** A partir daqui um enxame pode herdar jeito para fiar. Começa a zero em todos, e os dados são à parte: ligá-lo não gasta a sorte da ilha. */
  spin(): void { if (!this.insects) throw new Error('para haver teias é preciso que haja enxames'); this.webs = noWebs(); }
  /** O jeito que passa à metade que sai do ninho, um pouco para mais ou para menos. */
  private craft(was: number | undefined, id: number, salt: number): number { return Math.max(0, Math.min(1, (was ?? 0) + (fate(this.seed, id, 0, salt) + fate(this.seed, id, 1, salt) - 1) * 2 * DRIFTS)); }
  /** Uma vez por dia. É notícia uma só vez, quando já há uns quantos a viver sobretudo da teia. */
  private lookForWebs(v: Webs): void {
    const all = this.insects!.swarms.filter((s) => (s.web ?? 0) >= SPINS); if (all.length < SPINNERS) return; v.told = true; const s = all.reduce((a, b) => b.size > a.size ? b : a);
    this.emit('teias', { x: Math.round(s.x), y: Math.round(s.y), onde: this.whereabouts(s.x, s.y), enxames: all.length });
  }
  /** Uma vez por dia. É notícia uma só vez, quando já há uns quantos a viver sobretudo disto. */
  private lookForBeetles(v: Beetles): void {
    const all = this.insects!.swarms.filter((s) => (s.roll ?? 0) >= TRADE); if (all.length < GUILD) return; v.told = true; const s = all.reduce((a, b) => b.size > a.size ? b : a);
    this.emit('escaravelhos', { x: Math.round(s.x), y: Math.round(s.y), onde: this.whereabouts(s.x, s.y), enxames: all.length });
  }
  /** Um sítio qualquer em terra. Num mundo que ainda não a tem, no mar baixo. */
  private anyLand(rng: Rng): { x: number; y: number } { const { land, shallow } = this.terrain, t = rng.pick(land.length ? land : shallow); return { x: (t % TW + rng.next()) * TILE, y: (Math.floor(t / TW) + rng.next()) * TILE }; }
  private dry(x: number, y: number): boolean { return x > 2 && y > 2 && x < W - 2 && y < H - 2 && this.terrain.elevation[tileAt(x, y)]! > this.sea; }
  private settle(b: Insects, x: number, y: number, size: number, honey: number, genes: BugGenes): void { b.swarms.push({ id: b.next++, x: lon(x, 2, W - 2), y: clamp(y, 2, H - 2), size, honey, genes, born: this.tick }); }
  private indexBugs(): void {
    this.bHead.fill(-1); if (this.guards) { this.hives.clear(); for (const s of this.insects!.swarms) this.hives.set(s.id, s); }
    this.insects!.swarms.forEach((s, i) => { const k = Math.floor(s.y / CELL) * GW + Math.floor(s.x / CELL); this.bNext[i] = this.bHead[k]!; this.bHead[k] = i; });
  }
  /** Uma ronda: os enxames repartem as flores, comem os restos, gastam, guardam, dividem-se ou acabam. */
  private stepBugs(b: Insects): void {
    const rng = new Rng(b.rng), { trees } = this, open = bloom(this.growth), cold = this.weather === 'rigor' ? 1.25 : 1;
    // Quanto enxame há à volta de cada árvore. A sua flor reparte-se por eles, e a parte que é visitada dá mais fruta.
    const served = new Float64Array(trees.length), who: number[] = [], where: number[] = [];
    b.swarms.forEach((s, i) => {
      const power = nectarOf(s) * s.size; if (power < 0.5) return;
      for (let k = 0; k < trees.length; k++) { const t = trees[k]!, dx = across(t.x - s.x), dy = t.y - s.y; if (dx * dx + dy * dy < NECTAR_REACH * NECTAR_REACH) { served[k]! += power; who.push(i); where.push(k); } }
    });
    const flower = trees.map((t, k) => { t.bees = Math.round(served[k]! / (served[k]! + HALF) * 1000) / 1000; return NECTAR * open * (0.35 + this.bed(t.x, t.y, t.genes)) / (served[k]! + HALF); });
    const income = new Float64Array(b.swarms.length);
    for (let n = 0; n < who.length; n++) { const s = b.swarms[who[n]!]!; income[who[n]!]! += flower[where[n]!]! * nectarOf(s) * s.size; }
    // A seiva bebe-se pelas mesmas contas da flor, e a árvore fica a dever em fruta a energia que lhe levaram.
    const k = this.guards, sap = k && trees.map((t, i) => { const v = t.full || !served[i] ? 0 : drip(t.genes![F.sap]!, t.owes ?? 0, this.bed(t.x, t.y, t.genes), served[i]!), drunk = v * served[i]!; if (drunk) { t.owes = (t.owes ?? 0) + drunk / RIPE_WORTH; k.year[0] += drunk; } return v; });
    /** Por enxame: que parte das operárias sustenta cada unidade de energia que lá foram buscar. */ const feeds = k && new Float64Array(b.swarms.length), was = k && b.swarms, power = k && b.swarms.map((s) => nectarOf(s) * s.size);
    if (sap) for (let n = 0; n < who.length; n++) income[who[n]!]! += sap[where[n]!]! * power![who[n]!]!;
    const kept: Swarm[] = [], ready: Swarm[] = [], silk = this.webs && snare(this.webs, b.swarms);
    for (let i = 0; i < b.swarms.length; i++) {
      const s = b.swarms[i]!; if (s.size < LEAST) continue;
      const got = income[i]! + this.scavenge(s, rng) + (s.roll ? graze(this.beetles!, this.dung!, s, TW, TH, TILE) : 0) + (silk ? silk[i]! : 0), cost = spends(s, got, cold), net = got - cost, hoard = s.genes[BUG.hoard]!; if (feeds) feeds[i] = 1 / Math.max(got, swarmUpkeep(s) * ROUND * cold);
      if (net > 0) { const store = clamp(JAR * hoard - s.honey, 0, net * hoard); s.honey += store; s.size = Math.min(SPLIT * 1.5, s.size + net - store); }
      else { const jar = Math.min(s.honey, -net); s.honey -= jar; s.size += net + jar; }
      if (s.size < LEAST) continue;
      kept.push(s);
      // Quem não ganha para o que gasta procura outro sítio, a não ser que não haja flores em lado nenhum.
      if (net < 0 && ((s.roll ?? 0) >= TRADE || (s.web ?? 0) >= SPINS || !homely(s.genes, open)) || !this.dry(s.x, s.y)) { const a = rng.next() * 6.2832, x = s.x + Math.cos(a) * 30, y = s.y + Math.sin(a) * 30; if (this.dry(x, y) || !this.dry(s.x, s.y)) { s.x = lon(x, 2, W - 2); s.y = clamp(y, 2, H - 2); } }
      if (s.size >= SPLIT) ready.push(s);
    }
    for (const s of ready) {
      // Com a ilha cheia, a cria tira o ninho ao enxame mais fraco.
      if (kept.length >= MAX_SWARMS) { let k = 0; for (let i = 1; i < kept.length; i++) if (kept[i]!.size < kept[k]!.size) k = i; if (kept[k]!.size >= s.size / 2) break; kept.splice(k, 1); }
      let x = s.x, y = s.y; for (let k = 0; k < 6; k++) { const a = rng.next() * 6.2832, d = rng.range(60, 320); x = s.x + Math.cos(a) * d; y = s.y + Math.sin(a) * d; if (this.dry(x, y)) break; x = s.x; y = s.y; }
      s.size /= 2; s.honey /= 2;
      kept.push({ id: b.next++, x, y, size: s.size, honey: s.honey, genes: mutateBug(s.genes, rng), born: this.tick }); const child = kept.at(-1)!; if (this.beetles) { const n = this.craft(s.roll, child.id, 0x5ca7); if (n > 0) child.roll = n; } if (this.webs) { const n = this.craft(s.web, child.id, 0x7eb5); if (n > 0) child.web = n; }
    }
    b.swarms = kept;
    if (sap) {
      const crews = new Map<number, [number, number][]>(), alive = new Set(kept);
      for (let n = 0; n < who.length; n++) { const i = who[n]!, at = where[n]!, s = was![i]!, here = s.size * feeds![i]! * (flower[at]! + sap[at]!) * power![i]!; if (here < FEWEST || !alive.has(s)) continue; const c = crews.get(at), m: [number, number] = [s.id, Math.round(here * 100) / 100]; if (c) c.push(m); else crews.set(at, [m]); }
      trees.forEach((t, i) => { const c = crews.get(i); if (c) t.crew = c; else delete t.crew; });
    }
    if (b.swarms.length < MAX_SWARMS && !(this.verdure && !this.trees.length) && rng.chance(b.swarms.length < FEW ? RESCUE : BLOWN)) { const at = this.anyLand(rng); this.settle(b, at.x, at.y, ARRIVES, 0, wildBug(rng)); }
    b.rng = rng.s; this.indexBugs();
    for (const c of this.creatures) fade(c.hunch);
  }
  /** Fruta passada e carne à volta de um enxame. Come-se peça a peça, inteira: uma que seja maior do que a fome come-se só às vezes, para em média dar certo. */
  private scavenge(s: Swarm, rng: Rng): number {
    let left = APPETITE * scrapOf(s) * s.size, got = 0; if (left < 0.05) return 0;
    const cx = Math.floor(s.x / CELL), cy = Math.floor(s.y / CELL);
    for (let gy = Math.max(0, cy - 2); gy <= Math.min(GH - 1, cy + 2); gy++) for (let gx = fromColumn(cx - 2); gx <= toColumn(cx + 2, GW - 1); gx++) for (let i = this.fHead[gy * GW + gridColumn(gx)]!; i >= 0; i = this.fNext[i]!) {
      const kind = this.fk[i]!; if (kind !== MEAT && (kind !== BANANA || this.hangs(i) || this.ripeness(i) < STALE) || across(this.fx[i]! - s.x) ** 2 + (this.fy[i]! - s.y) ** 2 > SCRAP_REACH ** 2 || this.company && this.claimed(i, 0)) continue;
      const food = this.foodEnergy(i); if (food > left && !rng.chance(left / food)) return got;
      this.fk[i] = 0; got += food; left -= food; if (left <= 0) return got;
    }
    return got;
  }
  /** Uma dentada num enxame. Primeiro o mel, se o houver, depois as operárias. A picada é a mesma para todos os corpos. */
  private rob(c: Creature, s: Swarm): void {
    const honey = s.honey > 0.01, want = honey ? Math.min(GULP, s.honey) : Math.min(CRUMB, s.size - NEST), eat = this.stomach ? Math.min(want, this.space(c, honey ? SUGAR : PROTEIN)) : want, sting = STING * s.genes[BUG.sting]!;
    if (honey) s.honey -= eat; else s.size -= eat;
    // O mel é açúcar, como a fruta. As operárias são carne.
    this.fed(c, eat, honey ? SUGAR : PROTEIN);
    c.energy = (this.stomach ? c.energy : Math.min(c.emax, c.energy + eat)) - sting; heed(c.hunch, familyOf(s.genes[BUG.colour]!), eat - sting);
    s.hit = { id: c.id, tick: this.tick }; this.robbed?.(c, s, eat, sting);
  }
  private whereabouts(x: number, y: number): string { return this.isles.length > 1 ? `em ${this.isles[isleAt(this.isles, x, y)]!.name}` : `no ${[['noroeste', 'norte', 'nordeste'], ['sudoeste', 'sul', 'sudeste']][+(y > H / 2)]![Math.floor(x / W * 3)]!}`; }
  /** No fim de cada verão: que zonas com árvores ficaram sem ninguém para as polinizar? */
  private lookForHush(b: Insects): void {
    const cols = W / ZONE_W, zones = Array.from({ length: cols * H / ZONE_H }, () => ({ n: 0, bees: 0 }));
    for (const t of this.trees) { const z = zones[Math.floor(t.y / ZONE_H) * cols + Math.floor(t.x / ZONE_W)]!; z.n++; z.bees += t.bees ?? 0; }
    b.quiet = zones.map((z, i) => z.n >= ZONE_TREES && z.bees / z.n < HUSH ? (b.quiet[i] ?? 0) + 1 : 0);
    const i = b.quiet.indexOf(HUSH_SUMMERS), year = yearOf(this.tick); if (i < 0 || year - b.hushed < HUSH_EVERY) return;
    b.hushed = year; const x = (i % cols + 0.5) * ZONE_W, y = (Math.floor(i / cols) + 0.5) * ZONE_H;
    this.emit('silêncio', { onde: this.whereabouts(x, y), arvores: zones[i]!.n });
  }
  /** Os primeiros enxames inofensivos com a cor dos que picam. É notícia uma só vez. */
  private lookForLiars(b: Insects): void {
    const f = warnings(b.swarms), k = f.findIndex((x) => x.warns && x.harmless >= WARNS.liars); if (k < 0) return;
    b.liars = true; this.emit('mentirosos', { cor: colourName(k / FAMILIES), mentem: f[k]!.harmless, picam: f[k]!.armed });
  }
  /** Sem `tint`, é da cor boa: a fruta do Natal e a dos visitantes não faz mal a ninguém. */
  addFood(kind: number, x: number, y: number, value = 0, born = this.tick, genes?: Flora, tint: Tint = this.taste?.good ?? 0, tall?: number, crown?: number): void {
    if (this.nf >= MAX_FOOD) return;
    const i = this.nf++;
    this.fx[i] = lon(x, 1, W - 1); this.fy[i] = clamp(y, 1, H - 1);
    this.fk[i] = kind; this.fb[i] = born; this.fv[i] = value; this.ft[i] = tint; this.fd[i] = 0; this.fe[i] = 0; this.fw[i] = 0; this.fl[i] = 1; if (this.pollen) this.bred[i] = null;
    // Bananas sem mãe (as do Natal, as dos visitantes) são de uma árvore qualquer da ilha, para não puxarem os genes para lado nenhum.
    if (this.flora && kind === BANANA) this.fg.set(genes ?? this.anyTree(), i * this.ng);
    if (this.poison && kind !== BANANA) this.fg[i * this.ng + F.poison] = 0;
    const l = this.leaves ?? this.thicket; this.fh[i] = !l || kind !== BANANA ? 0 : tall ?? this.anyHeight(l);
    this.fc[i] = !this.thicket || kind !== BANANA ? 0 : crown ?? this.anyHeight(this.thicket, 'crown');
  }
  private anyTree(): Flora { return this.trees.length ? this.floraRng.pick(this.trees).genes ?? MEAN : this.wildTree(); }
  /** Genes ao acaso, menos o perfume e o cheiro a folha roída: esses começam a zero em todas. */
  private wildTree(): Flora { return this.padded(this.flavours ? [...wildFlora(this.floraRng, F.perfume), 0, Math.floor(this.floraRng.next() * 1000) / 1000] : wildFlora(this.floraRng, genesOf(this.floraVersion))); }
  private anyHeight(l: Pick<Leafage, 'rng'>, of: 'tall' | 'crown' = 'tall'): number { if (!this.trees.length) return 0.5; const rng = new Rng(l.rng), v = this.inherits(rng.pick(this.trees), of); l.rng = rng.s; return v; }
  private fruitGenes(i: number): Flora { return Array.from(this.fg.subarray(i * this.ng, (i + 1) * this.ng)); }
  /** O que a semente de uma banana comida passa à árvore que nascer: os genes e a forma da mãe. */
  private seedOf(i: number): [genes?: Flora, tall?: number, crown?: number, kin?: Kin] { return this.flora ? this.motherOf(this.randomSeeds ? this.anyFruit(i) : i) : []; }
  private motherOf(i: number): [genes?: Flora, tall?: number, crown?: number, kin?: Kin] {
    const genes = this.flora ? this.fruitGenes(i) : undefined, tall = this.leaves || this.thicket ? this.fh[i]! : undefined, crown = this.thicket ? this.fc[i]! : undefined;
    return this.pollen ? this.cross(genes, tall, crown, this.bred[i], this.fb[i]!, this.fx[i]!, this.fy[i]!) : [genes, tall, crown];
  }
  /** A partir daqui a semente de uma flor visitada pode ter dois pais: a árvore que a deu e outra de onde o enxame trouxe pólen. Pede a segunda flora, e traz os insetos. */
  pollinate(numb = false): void {
    if (!this.flora || this.floraVersion !== 2) throw new Error('o pólen pede árvores com clima e época');
    if (!this.insects) this.hive(); this.pollen = noPollen(new Rng(this.seed ^ 0x5be0cd19).s); this.pollenNumb = numb; this.bred = new Array<Bred | null>(this.nf).fill(null);
  }
  /** O que fica de `t` nas sementes dela. */
  private parentOf(t: Tree): Parent {
    const crown = this.canopyOf(t); let p = this.parents.get(t); if (!p || p.genes !== t.genes || p.tall !== t.tall || p.crown !== crown) this.parents.set(t, p = { x: t.x, y: t.y, genes: t.genes!, ...(t.tall !== undefined && { tall: t.tall }), ...(crown !== undefined && { crown }) }); return p;
  }
  /** De quem é a semente que `t` está a fazer agora. O dado é só desta regra, e atira-se sempre três vezes. */
  private sire(t: Tree): Bred | null {
    const k = this.pollen; if (!k) return null; const rng = new Rng(k.rng), visited = rng.next(), which = rng.next(), from = rng.next(), ma = this.parentOf(t); k.rng = rng.s; k.year[0]++;
    if (visited >= (t.bees ?? 0)) return { ma, pa: null }; k.year[1]++;
    const near = (a: { x: number; y: number }, b: Swarm) => across(a.x - b.x) ** 2 + (a.y - b.y) ** 2 < NECTAR_REACH * NECTAR_REACH, power = this.insects!.swarms.map((s) => { const p = near(t, s) ? nectarOf(s) * s.size : 0; return p < VISITS ? 0 : p; }), n = draw(power, which); if (n < 0) return { ma, pa: null };
    // O que este enxame bebe em cada árvore é a conta de `stepBugs`: a flor reparte-se por todos os que lá vão. E cada uma tem abertas as flores da fruta que dá agora.
    const s = this.insects!.swarms[n]!, open = this.place(this.weather === 'seca'), o = this.trees[draw(this.trees.map((o) => o.full || !near(o, s) ? 0 : (0.35 + this.bed(o.x, o.y, o.genes)) * (1 - (o.bees ?? 0)) * open(o)), from)];
    if (!o || o === t || asunder(t.genes!, o.genes!) > ALIKE) return { ma, pa: null }; k.year[2]++; return { ma, pa: this.pollenNumb ? ma : this.parentOf(o) };
  }
  /** Os genes da semente de um fruto: os da mãe, que são os do fruto, ou, se houve pai, cada um de um dos dois. A moeda sai do fruto e não gasta sorte nenhuma. */
  private cross(genes: Flora | undefined, tall: number | undefined, crown: number | undefined, bred: Bred | null | undefined, born: number, x: number, y: number): [genes?: Flora, tall?: number, crown?: number, kin?: Kin] {
    if (!bred) return [genes, tall, crown]; const { pa } = bred, kin = kinOf(bred); if (!pa) return [genes, tall, crown, kin];
    const coin = new Rng(lot(this.seed, born, x, y, 2 ** 32)), either = <T>(own: T, his: T | undefined): T => coin.next() < 0.5 && his !== undefined ? his : own;
    return [genes!.map((v, i) => either(v, pa.genes[i])), tall === undefined ? tall : either(tall, pa.tall), crown === undefined ? crown : either(crown, pa.crown), kin];
  }
  /** Um fruto ao acaso entre os que há na ilha, com o peso que a sua semente teria se fosse comido. */
  private anyFruit(eaten: number): number {
    const weight = (i: number) => this.fk[i] === BANANA ? this.ripeness(i) * this.pulp(i) : 0;
    let total = 0; for (let i = 0; i < this.nf; i++) total += weight(i);
    let left = this.floraRng.next() * total;
    for (let i = 0; i < this.nf; i++) if ((left -= weight(i)) < 0) return i;
    return eaten;
  }
  private sproutAnywhere(): void {
    for (let k = 0; k < 12; k++) {
      const t = this.rng.pick(this.ground());
      if (this.rng.chance(this.terrain.fertility[t]!) &&
        this.sprout((t % TW + this.rng.next()) * TILE, (Math.floor(t / TW) + this.rng.next()) * TILE)) return;
    }
  }
  /** Sem `mother`, uma ilha a nascer recebe genes ao acaso e uma já viva os de uma árvore qualquer. */
  sprout(x: number, y: number, mother?: Flora, tall?: number, crown?: number, kin?: Kin): boolean {
    if (GLOBE) x = lon(x, 0, W);
    const steeped = !!this.mangroves && this.steeped(tileAt(x, y), mother);
    if (this.trees.length >= (this.clearings ? BRIM : MAX_TREES) || !steeped && this.terrain.elevation[tileAt(x, y)]! <= this.sea || this.now?.fresh[tileAt(x, y)] || !steeped && ((this.volcano || this.craters) && !this.terrain.fertility[tileAt(x, y)] || this.verdure && this.verdure.soil[tileAt(x, y)]! < EARTHY)) return false;
    for (const t of this.trees) if (across(t.x - x) ** 2 + (t.y - y) ** 2 < 45 * 45) return false;
    // Onde as árvores crescem, a sombra já trava quem nasceu nela. Contá-la também aqui era contá-la duas vezes, e não havia viveiro debaixo da floresta.
    if (this.clearings && !this.saplings && !this.floraRng.chance(takes(lightAt(this.trees, x, y)))) return false;
    const first = !mother && !!this.verdure?.first && !this.trees.length; if (first) { tall = HERB.tall; crown = HERB.crown; }
    const tree: Tree = { x, y, dies: this.tick + YEAR * this.rng.range(3, 9) };
    if (this.flora) tree.genes = first ? herb(this.wildTree()) : this.tick || mother ? mutateFlora(mother ?? this.anyTree(), this.floraRng, this.asleep) : this.wildTree();
    if (this.taste) { const rng = new Rng(this.taste.rng); tree.tint = rng.int(2) as Tint; this.taste.rng = rng.s; }
    if (this.leaves) { tree.tall = this.grown(this.leaves, tall); tree.leaves = 1; }
    if (this.thicket) { if (!this.leaves) tree.tall = this.grown(this.thicket, tall); tree.crown = this.grown(this.thicket, crown, 'crown'); }
    if (this.saplings) this.seedling(tree, this.saplings);
    if (this.fallAstray) this.lendFall(tree); if (this.bideAstray) this.lendBide(tree);
    if (this.pollen) { this.pollen.year[3]++; if (kin) tree.kin = kin; if (kin?.length === 4) this.fathered(tree, this.pollen); }
    this.trees.push(tree); this.blight?.born(tree, this.tick, F.hue); if (steeped) this.mangroves!.year[0]++;
    this.treesRev++; if (this.verdure && !this.verdure.told.tree) { this.verdure.told.tree = true; this.emit('primeira árvore', { onde: this.whereabouts(x, y), mar: this.adriftSeed ? 1 : 0, ...(this.verdure.first && { rasteira: 1 }) }); }
    return true;
  }
  /** Nasceu uma árvore com pai. A primeira é notícia. */
  private fathered(t: Tree, k: Pollen): void {
    k.year[4]++; if (k.told || this.pollenNumb) return; k.told = true; const [mx, my, px, py] = t.kin as [number, number, number, number];
    this.emit('pólen', { onde: this.whereabouts(t.x, t.y), longe: Math.round(Math.hypot(across(mx - px), my - py)), x: Math.round(t.x), y: Math.round(t.y) });
  }
  /** Cai a fruta que ficou sem árvore. */
  private shed(): void {
    for (let i = 0; i < this.nf; i++) if (this.hangs(i) && !this.trees.some((t) => across(t.x - this.fx[i]!) ** 2 + (t.y - this.fy[i]!) ** 2 < (CROWN + 1) ** 2)) this.fb[i] = this.tick;
  }
  /** Se este alimento ainda está na copa. A data de nascimento de uma fruta presa é o dia em que cai. */
  hangs(i: number): boolean { return this.fb[i]! > this.tick; }
  /** Fruta que dá cada árvore, em vezes a de sempre. As sementes compensam: as árvores são as mesmas. */
  private get crop(): number { return this.harvest * (this.taste ? CROP : 1) * (this.grass ? FRUIT : 1) * (this.leaves ? LEAF_FRUIT : 1) * (this.burrows ? ROOTED : 1); }
  /** Nasce um fruto desta árvore, e cai ali perto ou fica pendurado. */
  private bear(t: Tree, mult: number): void {
    if (this.cones && this.seals(t, this.cones)) return; const { rng, terrain } = this;
    if (this.air?.hunt && !this.heavy && rng.chance((this.thicket ? lightSeeds : airborne)((t.genes ?? MEAN)[F.pulp]!))) { this.cast(t); return; }
    const a = rng.next() * 6.2832, d = 10 + 45 * rng.next();
    const x = t.x + Math.cos(a) * d, y = t.y + Math.sin(a) * d;
    const high = this.wings ? heightAt(d) : 0;
    const wet = terrain.elevation[tileAt(x, y)]! <= this.sea, floats = wet && !!this.mangroves && terrain.elevation[tileAt(x, y)]! > this.sea - SHOALS; if (floats) this.mangroves!.year[1]++;
    const n = this.nf, bred = this.sire(t); if (!wet || floats) this.addFood(BANANA, x, y, high, high ? this.tick + HANG : mult > 1 ? this.tick - rng.int(ROT_AT) : this.tick, t.genes ?? MEAN, t.tint, t.tall, this.canopyOf(t)); if (bred && this.nf > n) this.bred[n] = bred;
  }
  private stepPlants(mult = 1): void {
    const { rng, terrain } = this, g = this.growth * mult, dry = this.weather === 'seca', place = this.flora && this.floraVersion === 2 ? this.place(dry) : null;
    for (let i = 0; i < this.trees.length; i++) {
      const t = this.trees[i]!;
      if (t.dies < this.tick) { this.trees.splice(i--, 1); this.treesRev++; if (this.wings) this.shed(); continue; }
      if (t.full) continue;
      if (rng.chance(BANANA_RATE * g * this.crop * (0.35 + this.bed(t.x, t.y, t.genes)) * (this.insects ? pollen(t.bees) : 1) * (this.flora ? yieldOf(t.genes ?? MEAN, dry) : 1) * (place ? place(t) : 1) * (this.dung ? lush(this.dung.chem[tileAt(t.x, t.y)]!) : 1) * (this.leaves ? bears(this.thicket ? 0.5 : t.tall!, this.leavesFree ? 1 : t.leaves!) : 1) * (this.thicket ? this.spent(t, this.sunlit()[i]!, dry).left * (t.spare ?? 1) / this.thicket.par : 1) * (this.rain ? rainAt(this.rain, t.y, this.tick, (t.genes ?? MEAN)[F.root]!, this.climate?.equator) : 1))) {
        if (t.owes && pays(t, pulpOf((t.genes ?? MEAN)[F.pulp]!))) continue;
        if (this.feast && (this.feast.year[0]++, this.feast.keeps(t, t.genes![F.feast]!, this.tick, this.floraRng))) continue;
        this.bear(t, mult);
      }
      if (this.feast && t.saved && this.feast.opens(t, this.tick, this.floraRng)) this.bear(t, mult);
    }
    if (this.trees.length < MIN_TREES && !this.verdure && rng.chance(0.01)) this.sproutAnywhere();
    for (let n = 0; n < AREA; n++) if (terrain.shallow.length && rng.chance(ALGA_RATE * this.harvest * (0.6 + 0.4 * g))) {
      // Os lagos também têm algas, tantas por casa como o mar baixo. Não vêm a mais: são as mesmas, repartidas. Nos rios a água corre e não pegam.
      const ponds = this.now?.ponds, k = ponds?.length ? rng.int(terrain.shallow.length + ponds.length) : -1, t = k < 0 ? rng.pick(terrain.shallow) : terrain.shallow[k] ?? ponds![k - terrain.shallow.length]!;
      // Com fontes, só há algas soltas onde o mar já as tem.
      if (this.springs && !(rng.next() < this.brine!.algae[t]! * 2)) continue;
      // Um pedaço solto também se fez com sais. Onde faltam, larga-se menos vezes.
      if (this.strains && this.brine && this.inSea(t) && this.brine.algae[t]! < WISP) continue;
      if (this.salts && this.inSea(t)) { if (fate(this.seed, t, this.tick, 0x5a17) >= salted(this.salts.water[t]!)) continue; this.salts.spend(t, LOOSE); }
      this.addFood(ALGA, (t % TW + rng.next()) * TILE, (Math.floor(t / TW) + rng.next()) * TILE);
    }
  }
  /** 0 verde, 1 no ponto, 2 podre. */
  ripeness(i: number): number {
    const age = this.tick - this.fb[i]!;
    return age < RIPE_AT ? Math.max(0, age) / RIPE_AT : 1 + (age - RIPE_AT) / (this.fk[i] === BANANA ? this.rotAt(i) - RIPE_AT : ROT_AT - RIPE_AT);
  }
  /** Idade a que a banana `i` apodrece. */
  private rotAt(i: number): number { return this.flora ? RIPE_AT + (ROT_AT - RIPE_AT) * lasts(this.fg[i * this.ng + F.husk]!) : ROT_AT; }
  /** Tamanho da banana `i` em relação à normal. */
  pulp(i: number): number { return this.flora ? pulpOf(this.fg[i * this.ng + F.pulp]!) : 1; }
  private foodEnergy(i: number): number {
    const k = this.fk[i];
    if (k === ALGA) return LOOSE * this.fl[i]!;
    if (k === MEAT) return this.fv[i]! * this.fl[i]!;
    const r = this.ripeness(i);
    return (r < 1 ? 10 + 32 * r * r : 42 - 26 * (r - 1)) * this.pulp(i) * this.fl[i]!;
  }
  private ageFood(): void {
    let j = 0;
    for (let i = 0; i < this.nf; i++) {
      const k = this.fk[i]!;
      if (!k) continue;
      const age = this.tick - this.fb[i]!;
      if (age > (k === BANANA ? this.rotAt(i) : k === ALGA ? ALGA_LIFE : MEAT_LIFE) && !this.fe[i]) {
        if (k === ALGA && this.salts) { const t = tileAt(this.fx[i]!, this.fy[i]!); if (this.inSea(t)) this.salts.back(t, this.foodEnergy(i)); }
        // Uma banana esquecida pode tornar-se bananeira.
        if (k === BANANA && this.feast) this.feast.year[3]++;
        if (k === BANANA && this.air) { if (this.rng.chance(SETS * (1 / this.crop) * this.pulp(i))) this.adrift(i); }
        else if (k === BANANA && this.rng.chance(0.012 * (1 / this.crop) * this.pulp(i) * this.bed(this.fx[i]!, this.fy[i]!, this.flora ? this.motherOf(i)[0] : undefined)) && this.sprout(this.fx[i]!, this.fy[i]!, ...this.motherOf(i))) { this.sowed('forgotten'); if (this.volcano) this.rooted(this.fx[i]!, this.fy[i]!, 'chão'); }
        continue;
      }
      if (i !== j) { this.fx[j] = this.fx[i]!; this.fy[j] = this.fy[i]!; this.fk[j] = k; this.fb[j] = this.fb[i]!; this.fv[j] = this.fv[i]!; this.ft[j] = this.ft[i]!; this.fd[j] = this.fd[i]!; this.fe[j] = this.fe[i]!; this.fw[j] = this.fw[i]!; this.fh[j] = this.fh[i]!; this.fc[j] = this.fc[i]!; this.fl[j] = this.fl[i]!; if (this.flora) this.fg.copyWithin(j * this.ng, i * this.ng, (i + 1) * this.ng); if (this.pollen) this.bred[j] = this.bred[i]!; }
      j++;
    }
    this.nf = j; if (this.pollen) this.bred.length = j;
  }

  /** Uma vez por ano procura grupos de árvores separados por um vazio. É notícia quando duram dez anos seguidos. */
  private lookForSorts(): void {
    SORTS.forEach((gene, k) => {
      if (gene === F.clime && !this.climate) return;
      const split = splitOf(this.trees.map((t) => t.genes![gene]!), gene === F.epoch);
      if (!watchSort(this.sorts[k]!, split) || !split) return;
      const [a, b] = split.a.at < split.b.at ? [split.a, split.b] : [split.b, split.a];
      this.emit('tipos', { gene, nomeA: sortName(gene, a.at), a: a.at, quantasA: a.n, nomeB: sortName(gene, b.at), b: b.at, quantasB: b.n, ha: this.sorts[k]!.years });
    });
  }
  /** O primeiro ano em que pelo menos uma em cada cinco árvores quase não faz fruta, e deixa as sementes ao vento. */
  private lookForBarren(k: Thicket): void {
    const few = this.trees.filter((t) => fruitless(t.genes)), n = this.trees.length; if (n < MIN_TREES || few.length < n * RARE) return;
    const mean = (of: 'tall' | 'crown', l: Tree[]) => Math.round(l.reduce((s, t) => s + this.inherits(t, of), 0) / l.length * 100); k.told = true; this.emit('sem fruta', { quantas: few.length, total: n, altura: mean('tall', few), media: mean('tall', this.trees) });
  }
  /** Quando a média de um gene se afasta muito da última que foi notícia, e não antes de cinco anos, a crónica conta. */
  private lookAtTrees(): void {
    const now = meanFlora(this.trees);
    if (!this.told) { this.told = now; this.toldAt = this.tick; return; }
    if (this.tick - this.toldAt < 5 * YEAR || this.trees.length < MIN_TREES) return;
    const gaps = now.map((v, i) => Math.abs(v - this.told![i]!)), k = gaps.indexOf(Math.max(...gaps));
    if (gaps[k]! < 0.25) return;
    this.emit('bananeiras', { gene: k, antes: this.told[k]!, agora: now[k]!, ha: this.tick - this.toldAt });
    this.told = now; this.toldAt = this.tick;
  }

  // ---------- nascer e morrer ----------
  private derive(c: Creature): void {
    const g = c.genome; c.stage = this.stageNow(c);
    // Quem ainda cresce gasta, come e aguenta como um adulto do tamanho que tem agora. Só as pernas e as asas ficam para trás.
    const young = c.stage < GROWN, adult = this.adult(g), s = sizeAt(adult, c.stage); c.size = Math.max(0, s);
    c.r = 4 + 10 * s; if (c.r > this.widest) this.widest = c.r;
    c.emax = s > 1 ? 250 * heavier(s) : 60 + 190 * s;
    c.vmax = (0.7 + 2.3 * g[G.speed]!) * (this.weight ? nimble(s) : s > 1 ? 1.1 / over(s) : 0.9 + 0.2 * s);
    if (young) c.vmax *= strides(c.stage);
    c.range = 40 + 180 * g[G.vision]!;
    const half = 0.5 + 2.4 * g[G.fov]!;
    c.cosFov = Math.cos(half);
    c.life = YEAR * (adult > 1 ? 1.8 * slower(adult) : 1.1 + 0.7 * adult);
    // Um corpo grande e bons olhos pagam-se todos os dias.
    c.upkeep = bare(this.weight ? burden(s) : plain(s), g);
    // Quem vive de caçar passa muito tempo à espera, e gasta menos parado.
    c.upkeep *= 1 - 0.4 * g[G.diet]!;
    c.gait = gaitOf(this.breathEven ? MIDDLE : g[G.breath]!);
    c.wing = this.wings && !this.wingsNumb ? g[G.wings]! * (young ? feathers(c.stage) : 1) : 0; c.lift = liftOf(c.wing, c.r);
    c.neck = this.leaves ? g[G.neck]! : 0; c.stature = statureOf(c.size, c.neck); c.reach = reachOf(c.size, c.lift, c.neck);
    c.upkeep *= 1 + KEEP * c.wing; c.upkeep *= 1 + NECK_KEEP * c.neck;
    const armed = this.armour && !this.armourNumb; c.shell = armed ? g[G.shell]! : 0; c.teeth = armed ? g[G.teeth]! : 0;
    c.upkeep *= 1 + SHELL_KEEP * c.shell + TEETH_KEEP * c.teeth;
    c.holds = 1; if (this.stomach) { const gut = g[G.gut]!; c.holds = holdsOf(c.emax, gut); c.vmax *= 1 - GUT_SLOW * gut; c.upkeep *= 1 + GUT_KEEP * gut; }
    const thirsty = this.rivers && !this.thirstNumb; c.flask = 1 + (thirsty ? STORE * g[G.flask]! : 0); if (thirsty) c.upkeep *= 1 + STORE_KEEP * g[G.flask]!;
    c.kit = this.attacks && !this.attacksNumb ? kitOf(g) : PLAIN;
    c.upkeep *= 1 + kitKeep(c.kit);
    c.dive = this.depths ? g[G.dive]! : 0; c.upkeep *= 1 + DIVE_KEEP * c.dive; if (this.warmth) c.upkeep *= 1 + FUR_KEEP * g[G.fur]!; if (this.display) c.upkeep *= 1 + MANE_KEEP * g[G.mane]!; if (this.poison) c.upkeep *= 1 + LIVER_KEEP * g[G.liver]!; if (this.seaAir) c.upkeep *= 1 + BLOOD_KEEP * g[G.blood]!;
    c.gritty = 1; if (this.mills) { c.upkeep *= 1 + MILL_KEEP * g[G.mill]!; if (!this.millsNumb) c.gritty = gritty(g[G.mill]!); }
    if (this.raising) c.upkeep *= 1 + HEED * g[G.stay]!;
    c.tempo = this.paced && !this.paceNumb ? tempoOf(g) : 1; c.vmax *= c.tempo; c.upkeep *= c.tempo; c.life /= c.tempo;
    if (this.lasting) { const v = this.lasting.of(this, c); c.life *= lastsOf(v); c.upkeep *= keepOf(v); }
    if (this.fondness) c.upkeep *= 1 + DOTES * g[G.fond]!;
    c.claws = this.burrows ? g[G.dig]! : 0;
    c.legs = this.brine && !this.legsNumb ? g[G.legs]! : 0;
    c.build = !this.shape ? USUAL : buildOf(this.shapeAstray ? c.lent ??= lender(this.creatures, c.id, this.seed) ?? shapeOf(g) : shapeOf(g));
    c.neurons = neuronsOf(g); c.mind = c.tuned ? c.tuned.mind : this.express ? this.express(c) : g;
  }
  spawn(genome: Genome, x: number, y: number, parent: Creature | null, energy: number, /** de quem é parente, se não tem mãe */ kin: { species: number; well?: number } | null = parent, /** a parte do corpo com que nasce */ part = 1): Creature {
    genome = fit(genome, this.extras);
    const c: Creature = {
      id: this.nextId++, parent: parent?.id ?? 0, species: 0, gen: (parent?.gen ?? 0) + 1, born: this.tick,
      x: lon(x, 5, W - 5), y: clamp(y, 5, H - 5), a: this.rng.next() * 6.2832, v: 0,
      energy, health: 1, cooldown: MATURITY, kids: 0, kills: 0, eaten: 0, name: null,
      genome, out: new Float32Array(NO), attacker: 0, house: parent?.house ?? 0, plague: 0, key: 0, heals: 0, immuneKey: 0, immuneUntil: 0, gave: -1, got: -1, wind: 1, down: 0, wing: 0, lift: 0, reach: 0, likes: [0, 0], lore: null, tuned: null, hunch: new Array<number>(FAMILIES).fill(0), shell: 0, teeth: 0, /** com tanta sede como quem o gerou */ water: parent?.water ?? 1, flask: 1, kit: PLAIN, dose: 0, held: 0, memory: blank(), struck: -FIERCE, wait: 0, court: null, menu: [0, 0], grazed: -1, fodder: [0, 0], browsed: -1, neck: 0, stature: 0, prey: 0, bit: -BITING, bites: [], shared: 0, hours: [0, 0, 0, 0], dive: 0, lung: 1, under: false, haul: [0, 0], busy: 0, winter: [0, 0], stuff: 0, belly: emptyBelly(), holds: 1, tempo: 1, gritty: 1, /** com o calor de quem o gerou */ temp: parent?.temp ?? 0, anchor: parent?.anchor ?? latitude(clamp(y, 5, H - 5)), stock: parent?.stock ?? 0, still: 0, tired: 0, asleep: false, claws: 0, den: 0, nap: 0, tubers: [0, 0], hid: 0, spade: -1, bared: 0, ready: 0, toll: [0, 0], mites: 0, gleaned: [0, 0], picking: -1, groomed: null, legs: 0, build: USUAL, well: kin?.well ?? 0, basket: [0, 0], scraped: -1, caught: 0, aroma: -1, swooped: -1, r: 0, emax: 0, vmax: 0, range: 0, cosFov: 0, life: 0, upkeep: 0, gait: gaitOf(MIDDLE), neurons: 0, mind: genome, stage: GROWN, size: 0,
    };
    if (this.minds && !parent) this.nextPiece = Math.max(this.nextPiece, lastPiece(genome) + 1);
    // O que não lhe cabe nas reservas também conta para o corpo com que nasce.
    if (this.kinfolk && parent?.parent) c.granny = parent.parent;
    if (part < 1) c.made = part * whole(this.adult(genome));
    if (this.childhood) c.grown = energy; this.derive(c); c.cooldown = Math.round(MATURITY / c.tempo);
    c.energy = Math.min(energy, c.emax); if (this.flesh && !this.childhood) c.grown = c.energy;
    this.classify(c, kin);
    if (!parent) this.found(c);
    this.creatures.push(c);
    this.byId.set(c.id, c); if (this.volcano) this.cradle(this.volcano, c, parent);
    this.everBorn++;
    if (c.gen > this.maxGen) {
      this.maxGen = c.gen;
      if (c.gen % 100 === 0) this.emit('geração', { gen: c.gen, especie: this.species.get(c.species)!.name });
    }
    return c;
  }
  /** Nunca há duas espécies vivas com o mesmo nome. Se o género já gastou os epítetos que lhe servem, nasce outro género. */
  private newName(g: Genome, genus: string): string {
    const taken = new Set<string>(); for (const s of this.species.values()) taken.add(s.name);
    for (let k = 0; ; k++) {
      const name = `${genus} ${epithet(g, this.rng)}`;
      if (!taken.has(name)) return name;
      if (k % 6 === 5) genus = newGenus(this.rng);
    }
  }
  private classify(c: Creature, parent: { species: number } | null): void {
    const own = parent && this.species.get(parent.species);
    let home: Species | undefined;
    if (own) {
      if (distance(c.genome, own.founder) < SPECIES_THRESHOLD) home = own;
      else {
        let best = SPECIES_THRESHOLD;
        for (const s of this.species.values()) {
          if (s.parent !== own.id && own.parent !== s.id) continue;
          const d = distance(c.genome, s.founder);
          if (d < best) { best = d; home = s; }
        }
      }
    }
    if (!home) {
      const name = this.newName(c.genome, own && this.rng.chance(0.7) ? own.name.split(' ')[0]! : newGenus(this.rng));
      home = {
        id: this.nextSpecies++, parent: own?.id ?? 0, root: own ? (own.recognised ? own.id : own.root) : 0,
        name, born: this.tick, count: 0, peak: 0, recognised: false, founder: c.genome,
      };
      if (own?.caring) home.caring = true;
      if (own?.raft && !own.recognised) home.raft = true;
      if (own?.foreign) home.foreign = true;
      if (own?.landed) home.landed = own.landed;
      this.species.set(home.id, home);
    }
    c.species = home.id;
    home.count++;
    if (home.count > home.peak) home.peak = home.count;
    if (!home.recognised && home.count >= RECOGNISED_AT) {
      home.recognised = true;
      this.emit('espécie', {
        ...(this.sunken && { so_mar: 1 }),
        id: home.id, nome: home.name, pai: home.root, paiNome: this.species.get(home.root)?.name ?? null, nasceu: home.born,
        dieta: home.founder[G.diet]!, agua: home.founder[G.aqua]!, tamanho: home.founder[G.size]!, genoma: encodeGenome(home.founder), ...(home.root && this.species.has(home.root) && { antes: encodeGenome(this.species.get(home.root)!.founder) }), ...((this.grass || this.leaves) && { verde: 1 }), ...(home.raft && { mar: 1 }), ...(this.brine && !home.raft && !home.foreign && { berco: 1 }), ...(this.springs && c.well && { fonte: this.springs.wells[c.well - 1]!.name }), ...(this.brine && this.fruity(home.id) && { fruta: 1 }),
      });
    }
  }
  /** Nadar bem já não diz de que se vive: vê-se do que comeu até agora a maior parte deles. */
  private fruity(id: number): boolean { let all = 0, n = 0; for (const c of this.creatures) if (c.species === id && c.basket[1] > 0) { all++; if (orchard(c.basket)) n++; } return n * 2 > all; }
  private found(c: Creature): void { c.house = c.id; this.houses.set(c.id, { born: c.born, species: this.species.get(c.species)!.name }); }
  /** Quando todos descendem do mesmo antepassado, ele é a Eva da ilha. A contagem recomeça nos vivos de agora. */
  private lookForEve(): void {
    const first = this.creatures[0]?.house;
    if (first === undefined) return;
    for (const c of this.creatures) if (c.house !== first) return;
    const eve = this.houses.get(first);
    if (eve && this.creatures.length > 1) this.emit('eva', { id: first, nome: personName(first), especie: eve.species, ha: this.tick - eve.born, vivos: this.creatures.length });
    this.houses.clear();
    for (const c of this.creatures) this.found(c);
  }
  /** Efeito de resgate: um modo de vida ausente há um ano pode voltar do mar. Sem isto, uma extinção local era para sempre. */
  private storm(): void {
    const v = voyage(this.isles, this.terrain, this.creatures, this.rng); if (!v) return;
    const kinds = new Map<number, number>(); for (const c of v.crew) kinds.set(c.species, (kinds.get(c.species) ?? 0) + 1);
    const [most] = [...kinds].sort((a, b) => b[1] - a[1])[0]!, fresh = !this.creatures.some((c) => c.species === most && isleAt(this.isles, c.x, c.y) === v.to), first = v.crew.find((c) => c.species === most)!;
    for (const c of v.crew) { c.x = lon(v.x + this.rng.range(-40, 40), 2, W - 2); c.y = clamp(v.y + this.rng.range(-40, 40), 2, H - 2); }
    this.emit('travessia', { id: first.id, especie: this.species.get(most)!.name, conhecida: this.species.get(most)!.recognised ? 1 : 0, quantos: kinds.get(most)!, todos: v.crew.length, de: this.isles[v.from]!.name, para: this.isles[v.to]!.name, nova: fresh ? 1 : 0 });
  }
  /** Só na ilha de sempre, que não tem vizinhas de onde alguém possa vir. */
  private rafts(): void {
    const groups: Creature[][] = [[], [], []];
    for (const c of this.creatures) groups[wayOf(c.genome)]!.push(c);
    for (let k = 0; k < 3; k++) {
      const g = groups[k]!, way = this.ways[k];
      if (g.length >= 12) this.ways[k] = { genome: encodeGenome(this.rng.pick(g).genome), seen: this.tick };
      else if (way && g.length >= 3) way.seen = this.tick;
      else if (way && this.tick - way.seen > YEAR && this.creatures.length + 8 <= MAX_CREATURES) {
        way.seen = this.tick;
        const genome = decodeGenome(way.genome), t = this.rng.pick(this.terrain.shallow), x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE;
        const first = this.spawn(genome, x, y, null, 120);
        this.species.get(first.species)!.raft = true;
        for (let i = 1; i < 8; i++) this.spawn(this.child(genome, null), x + this.rng.range(-40, 40), y + this.rng.range(-40, 40), first, 120);
        this.emit('jangada', { id: first.id, modo: WAYS[k]!, especie: this.species.get(first.species)!.name });
      }
    }
  }
  /** Uma cria de `mother`. O cuidado, o fôlego, o aprender, as asas, a carapaça, os dentes, o cantil, os sentidos a mais, os ataques, a escolha de par, os olhos de noite, o pescoço, o mergulho, o escavar, o guardar, a barriga, o pelo, a juba, o paladar, a forma do corpo, o fígado, o ritmo, o durar, o gostar, o reabrir, o gigante, o da família, o coar, o repartir, o prender, o retribuir, o hibernar, a fama, o defender, o ovo, o esperar, o vigiar, o zelar, a muda e os neurónios a mais ou a menos sorteiam-se com dados próprios, tirados do número da cria. */
  private child(mother: Genome, mate: Genome | null): Genome {
    const bud = mate ? crossover(mother, mate, this.rng) : mother, least = this.slips ? Math.max(SLIP, bud[G.mutation]!) : undefined;
    const g = mutate(bud, this.rng, this.fixedSteps[0] ?? least, this.fixedSteps[1] ?? least);
    // Daqui para baixo, a mãe só diz quanto se muda: os genes à parte também não se copiam na perfeição.
    if (this.slips && mother[G.mutation]! < SLIP) { mother = mother.slice(); mother[G.mutation] = SLIP; }
    if (this.careMutates) inheritCare(g, mother, mate, new Rng(Math.imul(this.seed ^ 0x5bd1e995, 31) + this.lot));
    if (this.breathMutates) inherit(G.breath, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2c1b3c6d, 31) + this.lot));
    if (this.wingsMutate) inherit(G.wings, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x71a4e02f, 31) + this.lot));
    if (this.learnMutates) inherit(G.learn, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x1f83d9ab, 31) + this.lot));
    if (this.armourMutates) inherit(G.shell, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x3da7c51b, 31) + this.lot));
    if (this.armourMutates) inherit(G.teeth, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x49f06d87, 31) + this.lot));
    if (this.flaskMutates) inherit(G.flask, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x5be0cd19, 31) + this.lot));
    if (this.extras) mutateExtras(g, new Rng(Math.imul(this.seed ^ 0x3c6ef372, 31) + this.lot), this.fixedSteps[1] ?? mother[G.mutation]!);
    if (this.attacksMutate) { const rng = new Rng(Math.imul(this.seed ^ 0x6b05688c, 31) + this.lot); for (const k of KIT) inherit(k, g, mother, mate, rng); }
    if (this.courtMutates) { const rng = new Rng(Math.imul(this.seed ^ 0x1e3779c3, 31) + this.lot); for (const k of CHOICE) inherit(k, g, mother, mate, rng); }
    if (this.nightMutates) inherit(G.night, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2f8d6a43, 31) + this.lot));
    if (this.diveMutates) inherit(G.dive, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2545f491, 31) + this.lot));
    if (this.neckMutates) inherit(G.neck, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x5d3b91e7, 31) + this.lot));
    if (this.digMutates) inherit(G.dig, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x38d0c4f7, 31) + this.lot));
    if (this.legsMutate) inherit(G.legs, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x43b0c7a9, 31) + this.lot));
    if (this.hoardMutates) inherit(G.hoard, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x17c3a95d, 31) + this.lot));
    if (this.gutMutates) inherit(G.gut, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x62a9d9ed, 31) + this.lot));
    if (this.furMutates) inherit(G.fur, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x52a7f3b1, 31) + this.lot));
    if (this.maneMutates) inherit(G.mane, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x27d4eb2f, 31) + this.lot));
    if (this.palateMutates) inherit(G.palate, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x35a7bd19, 31) + this.lot));
    if (this.shape) { const rng = new Rng(Math.imul(this.seed ^ 0x59c2e7a5, 31) + this.lot); for (const k of SHAPE) inherit(k, g, mother, mate, rng); }
    if (this.liverMutates) inherit(G.liver, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x4e67c6a7, 31) + this.lot));
    if (this.paceMutates) inherit(G.pace, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2b7e1516, 31) + this.lot));
    if (this.mills) inherit(G.mill, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x71c94d2b, 31) + this.lot));
    if (this.tuning) { const rng = new Rng(Math.imul(this.seed ^ 0x4a7c15f3, 31) + this.lot); for (const k of OPENS) inherit(k, g, mother, mate, rng); inherit(G.shut, g, mother, mate, rng); }
    if (this.raising) { const rng = new Rng(Math.imul(this.seed ^ 0x64b1d0e3, 31) + this.lot); inherit(G.undone, g, mother, mate, rng); inherit(G.stay, g, mother, mate, rng); }
    if (this.dams) inherit(G.dam, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x1d8e4e27, 31) + this.lot));
    if (this.seaAir) inherit(G.blood, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x3f6a2c95, 31) + this.lot));
    if (this.lasting) inherit(G.last, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x7c15e2d9, 31) + this.lot));
    if (this.fondness) { const rng = new Rng(Math.imul(this.seed ^ 0x2e94d3a7, 31) + this.lot); inherit(G.fond, g, mother, mate, rng); inherit(G.reopen, g, mother, mate, rng); }
    if (this.sharing) { const dice = new Rng(Math.imul(this.seed ^ 0x6b41e8d9, 31) + this.lot); inherit(G.share, g, mother, mate, dice); inherit(G.own, g, mother, mate, dice); }
    if (this.torpor) inherit(G.torpor, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x51d7a94f, 31) + this.lot));
    if (this.defending) inherit(G.defend, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x19e4c3a7, 31) + this.lot));
    if (this.tunnels) inherit(G.mole, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x1b56c4f9, 0x9e3779b1) ^ Math.imul(this.nextId, 0x85ebca6b))); if (this.moult) inherit(G.morph, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x3a7c91e5, 31) + this.lot));
    if (this.tending) inherit(G.tend, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x5e81d3f7, 31) + this.lot));
    if (this.ward) inherit(G.ward, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2fa6c1b3, 31) + this.lot));
    if (this.nursery?.eggs) { const eggs = new Rng(Math.imul(this.seed ^ 0x4d27b1f9, 31) + this.nursery.next); inherit(G.egg, g, mother, mate, eggs); inherit(G.wait, g, mother, mate, eggs); }
    if (this.fame) inherit(G.fame, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x6b3e90d5, 31) + this.lot));
    if (this.repaying) inherit(G.repay, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2c9f6b13, 31) + this.lot));
    if (this.anchors) inherit(G.anchor, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x73a5c1e7, 31) + this.lot));
    if (this.sieve) inherit(G.sieve, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x2f6d9ac3, 31) + this.lot));
    if (this.kinfolk) inherit(G.clan, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x46c8e1b5, 31) + this.lot));
    if (this.giants) inherit(G.giant, g, mother, mate, new Rng(Math.imul(this.seed ^ 0x5b0d71c3, 31) + this.lot));
    return this.mindsMutate ? rewire(g, new Rng(Math.imul(this.seed ^ 0x6a09e667, 31) + this.lot), () => this.nextPiece++, !this.express) : g;
  }
  /** Quem gerou `c` dá-lhe de comer, se estiver perto, tiver o gene e menos fome do que a cria. */
  nurse(c: Creature): void {
    const one = this.nurses(c, this.byId.get(c.parent)); if (!c.sire) return; const two = this.nurses(c, this.byId.get(c.sire)), pair = this.tending?.pair; if (!one || !two || !pair || pair.told) return;
    pair.told = true; const m = this.byId.get(c.parent)!, f = this.byId.get(c.sire)!, name = (x: Creature) => x.name ?? personName(x.id); this.emit('casal', { x: Math.round(c.x), y: Math.round(c.y), id: c.id, nome: name(c), mae: name(m), pai: name(f), especie: this.species.get(c.species)?.name ?? '' });
  }
  /** Diz se lhe deu alguma coisa. */
  private nurses(c: Creature, p: Creature | undefined): boolean {
    if (!p || p.health <= 0 || !this.tends(p) || across(p.x - c.x) ** 2 + (p.y - c.y) ** 2 > Math.max(CARE_REACH, p.r + c.r + 6) ** 2) return false;
    const most = p.energy - c.energy / c.emax * p.emax, give = Math.min(CARE_RATE * this.tends(p) * p.tempo * hungrier(p.size), most);
    if (give <= 0) return false;
    if (this.atOnce) this.atOnce.drink(p, c, give, most); else this.feed(p, c, give); return true;
  }
  feed(p: Creature, c: Creature, give: number): void {
    const got = Math.min(c.emax - c.energy, give * CARE_KEPT); p.energy -= give; if (this.flesh) c.grown! += got; c.energy = Math.min(c.emax, c.energy + give * CARE_KEPT); if (c.made !== undefined) this.build(c, got); if (c.stage < GROWN) this.fillOut(c);
    p.gave = c.got = this.tick;
  }
  /** A primeira vez que mais de metade de uma espécie cuida das crias é notícia; nas espécies que dela descendem já não é. */
  private lookForCarers(): void {
    const n = new Map<number, number>();
    for (const c of this.creatures) if (c.genome[G.care]! >= CARING_AT) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    for (const [id, k] of n) {
      const s = this.species.get(id)!;
      if (s.caring || !s.recognised || s.count < RECOGNISED_AT || k * 2 <= s.count) continue;
      s.caring = true;
      this.emit('cuidado', { id, nome: s.name, cuidam: k, total: s.count });
    }
  }
  /** Se está no ar neste instante. Só depende do corpo e do que está a fazer: quem pode voar voa quando anda com força. */
  aloft(c: Creature): boolean { return c.lift >= 1 && this.tick >= c.down && c.out[0]! > PUSH && c.energy > FUEL * c.emax; }
  /** Uma vez por dia. É notícia uma só vez, quando um bando que voa mesmo dura um ano. */
  private lookForFlock(): void {
    const n = new Map<number, { can: number; up: number }>();
    for (const c of this.creatures) if (c.lift >= 1) { const o = n.get(c.species) ?? { can: 0, up: 0 }; o.can++; if (this.aloft(c)) o.up++; n.set(c.species, o); }
    let best: Species | null = null, can = 0;
    for (const [id, o] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= FLOCK && o.can * 2 > s.count && o.up >= SEEN && o.can > can) { best = s; can = o.can; } }
    this.flock.days = Math.max(0, this.flock.days + (best ? 1 : -1));
    if (!best || this.flock.days < FLOCK_DAYS) return;
    this.flock.told = true;
    this.emit('voo', { id: best.id, nome: best.name, voam: can, total: best.count });
  }
  /** Uma vez por dia. A primeira espécie com carapaça e a primeira com dentes são notícia, uma vez cada, e só se durarem um ano. */
  private lookForArms(): void {
    for (const side of ['shell', 'teeth'] as const) {
      const seen = this.arms[side]; if (seen.told) continue;
      const n = new Map<number, number>(); for (const c of this.creatures) if (has(c.genome, G[side])) n.set(c.species, (n.get(c.species) ?? 0) + 1);
      let best: Species | null = null, k = 0;
      for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= CLAD && m * 2 > s.count && m > k) { best = s; k = m; } }
      seen.days = Math.max(0, seen.days + (best ? 1 : -1));
      if (!best || seen.days < CLAD_DAYS) continue;
      seen.told = true;
      this.emit(side === 'shell' ? 'carapaça' : 'dentes', { id: best.id, nome: best.name, tem: k, total: best.count });
    }
  }
  /** Quando uma seca deixa sem água boa parte dos rios de sempre, é notícia. */
  private lookForDryBeds(): void {
    if (this.weather !== 'seca') return; const { dry, of } = driedUp(this.waters!, this.now!);
    if (of && dry >= PARCHED * of) this.emit('rios secos', { parte: Math.round(dry / of * 100) });
  }
  /** Uma vez por dia. A primeira espécie de caçadores venenosos é notícia uma só vez, e só se durar um ano. */
  private lookForVenom(): void {
    const n = new Map<number, number>(); for (const c of this.creatures) if (venomous(c.genome)) n.set(c.species, (n.get(c.species) ?? 0) + 1);
    let best: Species | null = null, k = 0;
    for (const [id, m] of n) { const s = this.species.get(id)!; if (s.recognised && s.count >= NEST_OF && m * 2 > s.count && m > k) { best = s; k = m; } }
    this.foes.days = Math.max(0, this.foes.days + (best ? 1 : -1));
    if (!best || this.foes.days < VENOM_DAYS) return;
    this.foes.told = true;
    this.emit('veneno', { id: best.id, nome: best.name, tem: k, total: best.count });
  }
  /** Uma vez por ano compara o tamanho dos dois lados. Só é notícia uma vez, e só depois de três anos seguidos com uma diferença grande. */
  private compareSides(k: Climate): void {
    const size = [0, 0], n = [0, 0];
    for (const c of this.creatures) { const s = k.equator ? [0, 2, 1][zoneOf(heatAt(c.x, c.y, 0, k.equator))]! : c.x < W / 3 ? 0 : c.x > W * 2 / 3 ? 1 : 2; if (s < 2) { size[s]! += c.genome[G.size]!; n[s]!++; } }
    const cold = size[0]! / n[0]!, hot = size[1]! / n[1]!;
    k.years = Math.min(...n) >= 15 && cold - hot > 0.2 ? k.years + 1 : 0;
    if (k.years < 3 || k.told) return;
    k.told = true;
    this.emit('adaptação', { frio: Math.round(cold * 100), quente: Math.round(hot * 100), ...(this.warmth && { corpo: 1 }), ...(k.equator && { equador: 1 }) });
  }
  private die(c: Creature, cause: Cause): void {
    this.year[cause] = (this.year[cause] ?? 0) + 1; this.passed?.(c, cause);
    if (c.plague) this.leave(c, cause === 'fome');
    if (c.den) this.leaveHole(c); if (this.dung) { this.void(c, this.dung, 1); this.dung.guts.delete(c.id); } if (this.salts) { const i = this.squat(c); this.salts.rest(c.id, i, this.inSea(i)); }
    if (this.company) this.shareOut(this.company, c, cause === 'predação');
    const venom = this.poison?.leave(c.id)?.[0] ?? 0;
    if (this.seeds) this.drop(this.seeds, c);
    const larva = this.lodgers?.leave(c.id), first = this.nf;
    this.byId.delete(c.id); this.stuck?.delete(c.id); if (this.volcano) this.volcano.natives.delete(c.id);
    const age = this.tick - c.born, s = this.species.get(c.species)!;
    const who = { id: c.id, nome: c.name ?? personName(c.id), especie: s.name };
    if (c.name) this.emit('morte', { ...who, causa: cause, idade: age, filhos: c.kids });
    if (age > this.records.age * 1.06) { this.records.age = age; this.emit('longevo', { ...who, idade: age, filhos: c.kids }); }
    if (c.kids > this.records.kids * 1.25) { this.records.kids = c.kids; this.emit('prolífico', { ...who, filhos: c.kids }); }
    if (c.kills > this.records.kills * 1.5) { this.records.kills = c.kills; this.emit('caçador', { ...who, presas: c.kills }); }
    if (--s.count === 0 && !this.nursery?.all.some((x) => x.species === s.id && x.laid)) {
      this.species.delete(s.id);
      if (s.recognised) this.emit('extinção', { id: s.id, nome: s.name, viveu: this.tick - s.born, pico: s.peak });
    }
    // Da lava não fica nada. Nos outros casos, o corpo volta à ilha como carne.
    const unborn = this.miscarry(c); if (cause === 'lava') return;
    let left = Math.min(c.made ?? Infinity, this.flesh ? bodyOf(this.adult(c.genome), c.grown!) : whole(this.adult(c.genome))) + Math.max(0, c.energy + unborn) * 0.5; const all = left;
    while (left > 4) {
      const v = Math.min(28, left);
      const n = this.nf; this.addFood(MEAT, c.x + this.rng.range(-c.r, c.r), c.y + this.rng.range(-c.r, c.r), v);
      if (this.company && c.bites.length && this.nf > n) this.fd[n] = c.id;
      if (venom && this.nf > n) { this.fg[n * this.ng + F.poison] = venom * v / all; this.fg[n * this.ng + F.hue] = c.genome[G.hue]!; }
      left -= v;
    }
    if (larva !== undefined) for (let i = first; i < this.nf; i++) this.fw[i] = 1 + larva;
    const by = this.gulped.get(c.id); if (by !== undefined) { this.gulped.delete(c.id); const o = this.byId.get(by); if (o) for (let i = first, n = this.nf; i < n; i++) if (this.fk[i] === MEAT) this.eat(o, i, false); }
  }

  // ---------- parasitas ----------
  /** De longe a longe um parasita salta para um bicho ao acaso, mas só pega onde há muitos parecidos com ele. */
  private spark(): void {
    if (this.creatures.length < SPARK_HOSTS || this.plagues.size >= MAX_PLAGUES || !this.rng.chance(SPARK)) return;
    const c = this.rng.pick(this.creatures);
    const key = c.genome[G.hue]!, way = wayOf(c.genome); let hosts = 0;
    for (const o of this.creatures) if (apart(key, o.genome[G.hue]!) < REACH && wayOf(o.genome) === way) hosts++;
    if (c.plague || hosts < SPARK_HOSTS) return;
    this.infect(c, this.strain(way, key, false), key);
  }
  private strain(way: number, key: number, sown: boolean): Plague {
    const p: Plague = { id: this.nextPlague++, born: this.tick, way, key, infected: 0, dead: 0, active: 0, peak: 0, known: false, sown };
    this.plagues.set(p.id, p);
    return p;
  }
  /** Um visitante larga uma doença: apanha o bicho mais próximo e até quatro parecidos à volta dele. Resulta mesmo com os parasitas desligados. */
  private sow(x: number, y: number): boolean {
    const away = (c: Creature) => Math.hypot(across(c.x - x), c.y - y);
    const near = this.creatures.filter((c) => !c.plague && away(c) < 160).sort((a, b) => away(a) - away(b) || a.id - b.id), first = near[0];
    if (!first || this.plagues.size >= MAX_PLAGUES) return false;
    const key = first.genome[G.hue]!, way = wayOf(first.genome), hit = near.filter((c) => c === first || wayOf(c.genome) === way && apart(key, c.genome[G.hue]!) < REACH / 2).slice(0, 5);
    const p = this.strain(way, key, true);
    this.emit('peste', { id: p.id, cor: colourName(key), modo: WAYS[way]!, doentes: hit.length, especie: this.species.get(first.species)!.name });
    for (const c of hit) this.infect(c, p, key);
    return true;
  }
  private infect(c: Creature, p: Plague, key: number): void {
    c.plague = p.id; c.key = key; c.heals = this.tick + ILLNESS;
    p.infected++;
    if (++p.active > p.peak) p.peak = p.active;
    if (p.known || p.active < OUTBREAK_AT) return;
    p.known = true;
    const by = new Map<number, number>();
    for (const o of this.creatures) if (o.plague === p.id) by.set(o.species, (by.get(o.species) ?? 0) + 1);
    const [top] = [...by].sort((a, b) => b[1] - a[1])[0]!;
    this.emit('epidemia', { id: p.id, modo: WAYS[p.way]!, cor: colourName(p.key), doentes: p.active, especie: this.species.get(top)!.name, ha: this.tick - p.born });
  }
  /** `from` está doente e tocou em `to`. Só gasta acaso quando o contágio é possível. */
  expose(from: Creature, to: Creature): void {
    const near = 1 - apart(from.key, to.genome[G.hue]!) / REACH;
    if (near <= 0 || this.tick < to.immuneUntil && apart(from.key, to.immuneKey) < DEFENCE) return;
    const p = this.plagues.get(from.plague)!;
    if (wayOf(to.genome) !== p.way || !this.rng.chance(CATCH * near)) return;
    this.infect(to, p, this.rng.chance(DRIFT_CHANCE) ? wrap(from.key + this.rng.gauss() * DRIFT) : from.key);
  }
  private leave(c: Creature, dead: boolean): void {
    const p = this.plagues.get(c.plague)!;
    c.plague = 0;
    if (dead) p.dead++;
    if (--p.active) return;
    this.plagues.delete(p.id);
    // Quem largou a doença quer saber como acabou, mesmo que tenha sido pequena.
    if (p.known || p.sown) this.emit('fim-epidemia', { id: p.id, modo: WAYS[p.way]!, cor: colourName(p.key), infetados: p.infected, mortos: p.dead, pico: p.peak, durou: this.tick - p.born });
  }

  // ---------- sentidos ----------
  private index(): void {
    this.fHead.fill(-1); this.cHead.fill(-1); this.widest = LARGE;
    for (let i = 0; i < this.nf; i++) {
      const k = Math.floor(this.fy[i]! / CELL) * GW + Math.floor(this.fx[i]! / CELL);
      this.fNext[i] = this.fHead[k]!; this.fHead[k] = i;
    }
    for (let i = 0; i < this.creatures.length; i++) {
      const c = this.creatures[i]!, k = Math.floor(c.y / CELL) * GW + Math.floor(c.x / CELL);
      this.cNext[i] = this.cHead[k]!; this.cHead[k] = i; if (c.r > this.widest) this.widest = c.r;
    }
    if (this.company) { for (const b of this.biters) b.length = 0; for (const c of this.creatures) if (this.tick - c.bit <= BITING) this.biters[familyOf(c.genome[G.hue]!)]!.push(c); }
    if (this.noise) this.noise.gather(this); if (this.shout) this.shout.gather(this);
    if (!this.nights || this.nightNumb) return;
    for (const v of this.lit) v.length = 0;
    if (this.light < 1) this.creatures.forEach((c, i) => { if (c.out[4]! > 0) this.lit[Math.floor(c.y / LIT) * LW + Math.floor(c.x / LIT)]!.push(i); });
  }
  /** Preenche `inp` com o que o bicho percebe. Procura em anéis e pára cedo. */
  sense(c: Creature, inp: Float64Array): void {
    const open = this.senses(c), range = this.sees(c, open), veil = this.brush && !this.brushClear ? this.brush.wood : null, cx = Math.floor(c.x / CELL), cy = Math.floor(c.y / CELL);
    const cos = Math.cos(c.a), sin = Math.sin(c.a);
    let bp = range * range, bm = bp, bc = bp, ip = -1, im = -1, ic = -1, ib = -1;
    const swarms = this.insects?.swarms;
    const rings = Math.ceil(range / CELL);
    for (let ring = 0; ring <= rings; ring++) {
      const reach = Math.max(0, ring - 1) * CELL, reach2 = reach * reach;
      if (bp < reach2 && bm < reach2 && bc < reach2) break;
      for (let gy = cy - ring; gy <= cy + ring; gy++) {
        if (gy < 0 || gy >= GH) continue;
        const step = gy === cy - ring || gy === cy + ring ? 1 : Math.max(1, ring * 2);
        for (let gx = cx - ring; gx <= cx + ring; gx += step) {
          if (!GLOBE && (gx < 0 || gx >= GW)) continue;
          const k = gy * GW + gridColumn(gx);
          for (let i = this.fHead[k]!; i >= 0; i = this.fNext[i]!) {
            if (!this.fk[i] || this.nests.size && this.fe[i] && (this.nests.get(this.fe[i]!) ?? c.hid) !== c.hid) continue;
            // Só se dá pela fruta da copa a que se chega: senão, os outros ficavam parados debaixo dela.
            if (this.wings && this.hangs(i) && c.reach < this.fv[i]!) continue;
            const dx = across(this.fx[i]! - c.x), dy = this.fy[i]! - c.y, d = dx * dx + dy * dy;
            const meat = this.fk[i] === MEAT;
            if (d >= (meat ? bm : bp) || (dx * cos + dy * sin) < c.cosFov * Math.sqrt(d) && d > 400) continue;
            if (veil && d > through(open, veil[tileAt(this.fx[i]!, this.fy[i]!)]!) ** 2 && !(this.wings && this.hangs(i))) continue;
            if (meat) { bm = d; im = i; } else { bp = d; ip = i; ib = -1; }
          }
          if (swarms) for (let i = this.bHead[k]!; i >= 0; i = this.bNext[i]!) {
            const s = swarms[i]!, dx = across(s.x - c.x), dy = s.y - c.y, d = dx * dx + dy * dy;
            if (!edible(s) || d * FAINT >= bp || (dx * cos + dy * sin) < c.cosFov * Math.sqrt(d) && d > 400) continue;
            if (veil && d * FAINT > through(open, veil[tileAt(s.x, s.y)]!) ** 2) continue;
            bp = d * FAINT; ib = i; ip = -1;
          }
          for (let i = this.cHead[k]!; i >= 0; i = this.cNext[i]!) {
            const o = this.creatures[i]!;
            if (o === c || o.health <= 0 || o.hid && o.hid !== c.hid && this.tick >= o.bared) continue;
            const dx = across(o.x - c.x), dy = o.y - c.y, d = dx * dx + dy * dy;
            if (d >= bc || (dx * cos + dy * sin) < c.cosFov * Math.sqrt(d) && d > 400) continue;
            if (veil && d > through(open, veil[tileAt(o.x, o.y)]!) ** 2 && !(this.wings && this.aloft(o))) continue;
            if (this.guise && o.still >= 0.02 && d > (range * this.veiled(o)) ** 2) continue;
            bc = d; ic = i;
          }
        }
      }
    }
    // Quem brilha no escuro vê-se de mais longe, e parece mais perto do que está: ganha o que parecer mais próximo.
    // Só se procura até onde alguém ainda possa ganhar, com uma folga para quem andou desde que se arrumou `lit`.
    let far = 1; if (this.nights && !this.nightNumb && this.light < 1) {
      const R = Math.min(range, Math.sqrt(bc) + 10) * (1 + SHINE), x1 = toColumn(Math.floor((c.x + R) / LIT), LW - 1), y1 = Math.min(LH - 1, Math.floor((c.y + R) / LIT)), { light } = this;
      for (let gy = Math.max(0, Math.floor((c.y - R) / LIT)); gy <= y1; gy++) for (let gx = fromColumn(Math.floor((c.x - R) / LIT)); gx <= x1; gx++) for (const i of this.lit[gy * LW + (gx + LW) % LW]!) {
        const o = this.creatures[i]!; if (o === c || o.health <= 0 || o.hid && o.hid !== c.hid && this.tick >= o.bared) continue;
        const dx = across(o.x - c.x), dy = o.y - c.y, d = dx * dx + dy * dy; if (d >= bc * (1 + SHINE) ** 2) continue;
        const k = shine(o.out[4]!, light), near = d / (k * k);
        if (near >= bc || (dx * cos + dy * sin) < c.cosFov * Math.sqrt(d) && d > 400) continue;
        if (veil && near > through(open, veil[tileAt(o.x, o.y)]!) ** 2 && !(this.wings && this.aloft(o))) continue;
        bc = near; ic = i; far = k;
      }
    }
    inp.fill(0);
    inp[0] = 1; inp[1] = c.energy / c.emax; inp[2] = c.health; inp[3] = this.light;
    const put = (o: number, d2: number, x: number, y: number, reach = range) => {
      const d = Math.sqrt(d2) + 1e-6, dx = across(x - c.x) / d, dy = (y - c.y) / d;
      inp[o] = 1 - d / reach; inp[o + 1] = dy * cos - dx * sin; inp[o + 2] = dx * cos + dy * sin;
    };
    if (ip >= 0) { put(4, bp, this.fx[ip]!, this.fy[ip]!); inp[7] = this.fk[ip] === ALGA ? -1 : this.flora ? this.foodEnergy(ip) * (this.flavours ? this.relish(c, ip, this.flavours) : 1) / 84 : this.ripeness(ip) / 2; }
    // Um enxame ocupa o lugar da planta mais próxima. Em vez da maturação sente-se −0,5, entre a alga e o fruto verde.
    if (ib >= 0) { put(4, bp / FAINT, swarms![ib]!.x, swarms![ib]!.y); inp[7] = -0.5; }
    if (im >= 0) put(8, bm, this.fx[im]!, this.fy[im]!);
    if (ic >= 0) {
      const o = this.creatures[ic]!;
      put(11, bc * far * far, o.x, o.y, range * far);
      inp[14] = clamp((this.looming(o) - c.r) / 6, -1, 1);
      inp[15] = o.species !== c.species ? 0 : !this.kin || this.kin(c, o) ? 1 : 0.5;
      inp[16] = Math.max(0, o.out[4]!);
    }
    // Onde correr cansa, sente-se o próprio cansaço em vez do brilho dos outros, que nunca quis dizer nada (ver docs/experiencias.md).
    if (this.breath) inp[16] = 1 - c.wind;
    // O sono sente-se no mesmo sítio, o que pesar mais.
    if (this.sleep) inp[16] = Math.max(this.breath ? 1 - c.wind : 0, (this.sleepAstray ? this.creatures[c.id % this.creatures.length]! : c).tired);
    inp[17] = this.awash(tileAt(c.x, c.y)) ? 1 : 0;
    inp[18] = this.awash(tileAt(c.x + cos * 50, c.y + sin * 50)) ? 1 : 0;
    inp[19] = c.out[5]!; inp[20] = c.out[6]!; inp[21] = this.atOnce ? fate(this.seed, c.id, this.tick, 0) * 2 - 1 : this.rng.range(-1, 1);
    // Onde a fruta engana, sente-se em vez do acaso a opinião que se tem da fruta mais próxima. A cor em si não se sente: quem não aprendeu não a distingue.
    if (this.taste) { const v = ip < 0 || this.fk[ip] !== BANANA ? null : c.likes[this.ft[ip]! as Tint]; inp[21] = v === null ? 0 : this.feel ? this.feel(c, v) : v; }
    // Onde há insetos, o mesmo sentido traz a opinião sobre a cor do enxame, quando é ele o mais próximo, e nada nos outros casos.
    if (ib >= 0) { const f = familyOf(swarms![ib]!.genes[BUG.colour]!); inp[21] = c.hunch[f]!; } else if (swarms && !this.taste) inp[21] = 0;
    if (this.rivers) this.smell(c, open, cos, sin);
    if (this.company) this.heedCall(c, open, cos, sin);
    if (this.depths) this.spot(c, range, cos, sin, this.depths);
    if (this.burrows) this.nose(c, c.range * this.sight(c), cos, sin, this.burrows);
    if (this.marks) this.sniff(c, this.marks);
    if (this.air) this.scentOnWind(c, this.air);
    if (this.larder) this.recall(c, cos, sin);
    if (this.poison) this.poison.opinion = ip >= 0 && this.fk[ip] === BANANA ? this.poison.view(c.id, familyOf(this.fg[ip * this.ng + F.hue]!)) : 0;
    if (this.noise) this.noise.listen(this, c); if (this.shout) this.shout.listen(this, c); if (this.raising) this.raising.feel(this, c); if (this.faces) this.faces.feel(this, c); if (this.fire) this.fire.feel(c, this.craters?.hot);
    this.beside = ic < 0 ? null : this.creatures[ic]!;
    for (let j = 0; j < this.extra.length; j++) inp[NI + j] = this.extra[j]!.feel(this, c, this.beside);
  }

  // ---------- um instante ----------
  step(): void {
    this.tick++;
    if (this.tick % SEASON === 0) { this.turnSeason(); if (this.tide) this.moveSea(this.tide); if (this.climate?.eras) this.turnEra(this.climate.eras); if (this.rivers) { this.flood(); this.lookForDryBeds(); } }
    if (this.gas && this.tick % SEASON === 0) { const how = this.gas.turn(this.tick, this.ashoreTiles()); if (how) this.emit('estufa', { como: how }); }
    if (this.craters && this.tick % DAY === 0) this.shade(this.craters);
    if (this.verdure && this.tick % DAY === 0) this.ripen(this.verdure);
    if (this.geo && this.tick % SEASON < STAGES) this.reshape(this.geo, this.tick % SEASON);
    if (this.dams && this.tick % DAM_LOOK === 0) this.dammed(this.dams);
    if (this.moult && this.tick % MOULTS === 0) this.change(this.moult);
    if (this.volcano) this.smoulder(this.volcano); if (this.craters) this.craters.step(this); if (this.quakes) this.quakes.step(this); if (this.seaAir) this.seaAir.step(this); if (this.moon) this.moon.step(this);
    if (this.tick % YEAR === SEASON * 3 + DAY) this.christmas();
    if (this.climate && this.tick % YEAR === 0) this.compareSides(this.climate);
    if (this.dawn && this.tick % YEAR === 0) this.harden(this.dawn);
    if (this.mangroves && this.tick % DAY === 0) this.lookForGrove(this.mangroves); if (this.gloom && this.tick % DAY === 0) this.starveInShade(this.gloom);
    if (this.tick % DAY === 0) { this.lookForEve(); if (this.spontaneous) { if (SIZE === 1) { if (!this.alone) this.rafts(); } else if (this.rng.chance(DAILY)) this.storm(); } if (this.parasites) this.spark(); if (this.tuning && !this.tuning.told) this.lookForOpen(this.tuning); if (this.raising) this.lookForBrood(this.raising); if (this.lasting && !this.lasting.told) this.lookForLasting(this.lasting); if (this.giants && !this.giants.told) this.lookForGiants(this.giants); if (this.sieve && !this.sieve.told) this.lookForSieve(this.sieve); if (this.anchors && !this.anchors.told) this.lookForBed(this.anchors); if (this.torpor && !this.torpor.told) this.lookForHuddle(this.torpor); if (this.fondness && !this.fondness.told) this.lookForFond(this.fondness); if (this.upbringing && !this.upbringing.told) this.lookForHabit(this.upbringing); if (this.care) this.lookForCarers(); if (this.wings && !this.flock.told) this.lookForFlock(); if (this.armour && !this.armourNumb) this.lookForArms(); if (this.attacks && !this.attacksNumb && !this.foes.told) this.lookForVenom(); if (this.grass && !this.grass.told) this.lookForHerd(this.grass); if (this.leaves && !this.leaves.told) this.lookForHerd(this.leaves, true); if (this.nights && !this.nightNumb && !this.nights.told) this.lookForOwls(this.nights); if (this.depths && !this.depths.told) this.lookForPod(this.depths); if (this.seabirds && !this.seabirds.told) this.lookForColony(this.seabirds); if (this.buoy && this.weight && !this.buoy.told) this.lookForWhale(this.buoy); if (this.shape && !this.shape.told) this.lookForFigure(this.shape); if (this.cleaning && !this.cleaning.told) this.lookForCleaners(this.cleaning); if (this.origin && !this.origin.told) this.lookForApart(this.origin); if (this.brine) this.lookAshore(this.brine); if (this.springs) this.lookAtLines(this.springs); }
    if (this.taste && this.tick >= this.taste.next) this.turnTaste(this.taste);
    if (this.winter && this.tick % EACH === 0) { this.bite(); if (!this.winter.told && this.tick % DAY === 0) this.lookForBare(this.winter); }
    if (this.saplings && this.tick % EACH === 0) this.climb(this.saplings);
    this.stepPlants(); if (this.soup) this.bloom(this.soup); if (this.salts) this.salting(this.salts); if (this.strains && this.tick % DAY === 0) this.lookForHardy(this.strains); if (this.lodgers) this.hostLodgers(this.lodgers); if (this.dung) { if (this.tick % DAY === 0) mend(this.dung); for (const c of this.creatures) if ((this.tick + c.id) % DUNG_ROUND === 0) this.void(c, this.dung); } if (this.brush && this.tick % BRUSH_ROUND === 0) this.thickenAll(this.brush); if (this.fire) this.fire.step(this, this.brush!); if (this.cones) this.strew(this.cones); if (this.thicket && this.tick % NIP === 0) this.freeze(); if (this.grass && !this.bare) this.sprawl(this.grass); if (this.depths && this.tick % BEAT === 0) this.flow(this.depths); if (this.leaves && this.tick % SWEEP === 0) this.flush(); if (this.burrows) this.underground(this.burrows); if (this.marks && this.tick % WAFT === 0) this.waft(this.marks); if (this.seeds) this.drop(this.seeds); if (this.air && this.tick % GUST === 0) this.stir(this.air); if (this.outcry && this.tick % GUST === 0) exhale(this.outcry, this.trees, this.wind, this.tick, this.seed, this.outcryAstray); if (this.brine) { if (this.springs) this.creepSea(this.brine, this.springs); else this.bloomSea(this.brine); } if (this.larder) this.spoil(this.larder); if (this.verdure) this.spreadGreen(this.verdure);
    // Geração espontânea: só enquanto a vida não se aguenta sozinha.
    if (this.brine) { if (this.spontaneous) { if (this.springs) this.gush(this.springs, this.brine); else this.hatch(this.brine); } }
    else if (this.spontaneous && this.creatures.length < 60 && this.rng.chance(0.08)) {
      const t = this.rng.pick(this.ground()), g = fit((this.origin ? firstGenome : randomGenome)(this.rng, this.minds), this.extras, this.extras ? new Rng(Math.imul(this.seed ^ 0x1b873593, 31) + this.nextId) : undefined);
      // O gosto de quem nasce do nada é ao acaso, como a cor. Onde todos começam iguais, o gosto também é o mesmo.
      if (this.courtship && !this.origin) g[G.fancy] = new Rng(Math.imul(this.seed ^ 0x4cf5ad43, 31) + this.nextId).next();
      if (this.flavours && !this.origin) g[G.palate] = new Rng(Math.imul(this.seed ^ 0x6e4a91c7, 31) + this.nextId).next();
      this.spawn(g, (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 70);
      this.year.spontaneous++;
    }
    this.index(); this.poison?.forget(this.tick);
    if (this.insects) { const b = this.insects; if (this.tick % ROUND === 0) this.stepBugs(b); if (this.tick % YEAR === SEASON * 2) this.lookForHush(b); if (!b.liars && this.tick % DAY === 0) this.lookForLiars(b); if (this.beetles && !this.beetles.told && this.tick % DAY === 0) this.lookForBeetles(this.beetles); if (this.webs && !this.webs.told && this.tick % DAY === 0) this.lookForWebs(this.webs); }
    if (this.company) this.settleUp(this.company);
    if (this.encounters && this.tick % LOOK === 0) this.lookForGrudges(this.encounters);
    if (this.courtship && this.tick % YEAR === 0) this.lookForSplits(this.courtship);
    if (this.encounters && this.tick % ROUND === 0) for (const c of this.creatures) fade(c.memory.views);
    if (this.display?.tried && this.tick - this.display.tried.at >= WAIT) this.settleBluff(this.display);
    if (this.upbringing && this.tick % LEARN_EACH === 0) teachKids(this, this.upbringing);
    if (this.gulp) this.engulf(this.gulp);
    if (this.reef && this.tick % LAYS === 0) this.accrete(this.reef);
    if (this.tunnels && !this.tunnels.told && this.tick % DAY === 0) this.lookBelow(this.tunnels);
    if (this.blight && this.tick % DAY === 0) this.rotting(this.blight);
    if (this.downstream && this.waters && this.now && this.tick % FLOW_EACH === 0) carryDown(this, this.downstream, this.waters.down, this.now.fresh);
    if (this.drying && this.tick % DAY === 0) this.lookForLandBodies(this.drying);
    if (this.stilts && this.tick % DAY === 0) this.lookForCradle(this.stilts);
    if (this.trunks && this.tick % DAY === 0) { const e = this.terrain.elevation; this.trunks.wear((i) => e[i]! <= this.sea, (i, much) => this.seaAir?.decay(i, much)); }
    if (this.sharing && this.tick % SHARE_EACH === 0) this.passAround(this.sharing);
    const n = this.creatures.length;
    if (this.atOnce) this.atOnce.instant(this); else for (let i = 0; i < n; i++) if (this.creatures[i]!.health > 0) this.live(this.creatures[i]!);
    if (this.nursery && this.tick % TURNS === 0) { this.incubate(this.nursery); if (this.nursery.eggs && !this.nursery.told.lays && this.tick % DAY === 0) this.lookForEggs(this.nursery); }
    if (this.defending && this.muggings.length) this.rally(this.defending);
    if (this.ward && this.tick % WATCHES === 0) this.keepOff(this.ward);
    if (this.rasp) this.scour(this.rasp);
    this.bury();
    this.ageFood();
    if (this.creatures.length > this.records.population * 1.2) {
      this.records.population = this.creatures.length;
      this.emit('população', { total: this.creatures.length });
    }
  }
  /** A carne guardada há tempo de mais passa a ser de todos, e as caçadas que acabaram deixam de se ver. */
  private settleUp(k: Company): void {
    while (k.claims.length && this.tick - k.claims[0]![1] > FIRST) k.claims.shift();
    for (const [id, h] of this.hunts) if (this.tick - h.tick > SHOWN) this.hunts.delete(id);
  }
  private bury(): void {
    let j = 0;
    for (const c of this.creatures) {
      const cause: Cause | null = c.health <= 0 ? this.burnt.has(c.id) ? 'lava' : this.parched.has(c.id) ? 'sede' : this.exposed.get(c.id) ?? 'predação' : c.energy <= 0 ? 'fome' : this.tick - c.born > c.life ? 'velhice' : null;
      if (cause) this.die(c, cause); else this.creatures[j++] = c;
    }
    this.creatures.length = j; this.parched.clear(); this.burnt.clear(); this.exposed.clear();
  }
  /** A partir daqui cada um herda quanto abranda o corpo quando adormece com fome. Começa a zero em todos. Tem dado próprio, por isso ligá-lo não gasta a sorte da ilha. */
  numbDown(): void { if (!this.sleep) throw new Error('para dormir fundo é preciso que se durma'); this.torpor = { told: false }; }
  /** A que ritmo trabalha agora este corpo: menos de 1 é dormir fundo. */
  private beats(c: Creature): number { return this.torpor && c.asleep ? pulse(c.genome[G.torpor]!, c.energy / c.emax) : 1; }
  /** Uma vez por dia. É notícia uma só vez, na primeira espécie em que muitos dormem fundo ao mesmo tempo. */
  private lookForHuddle(v: Torpor): void {
    const n = new Map<number, [all: number, deep: number]>(); for (const c of this.creatures) { const k = n.get(c.species) ?? [0, 0]; k[0]++; if (this.beats(c) < NUMB) k[1]++; n.set(c.species, k); }
    for (const [id, [all, deep]] of n) { const s = this.species.get(id)!; if (!s.recognised || all < HUDDLE || deep < DOZENS * all) continue; v.told = true; this.emit('hibernar', { id, nome: s.name, total: all, fundo: deep, estacao: this.season }); return; }
  }
  /** Um instante de sono ou de cansaço. Diz se está a dormir. */
  slumber(c: Creature, s: Sleep): boolean {
    s.year[3]++;
    if (c.asleep) { const slow = this.beats(c); c.tired -= slow / ASLEEP; if (c.tired <= RESTED) { c.tired = Math.max(0, c.tired); c.asleep = false; if (slow < 1) c.energy -= REWARM * c.genome[G.torpor]! * c.emax; } else s.year[2]++; return c.asleep; }
    c.tired = Math.min(1, c.tired + tires(c.out[0]!, c.neurons)); const fell = c.tired >= 1; if (!fell && (c.tired < DROWSY || c.out[0]! > 0.05 || this.wings && this.aloft(c))) return false;
    c.asleep = true; s.year[fell ? 1 : 0]++; return true;
  }
  /** Um instante de um bicho, do princípio ao fim. Onde todos decidem ao mesmo tempo é o atonce.ts que chama cada uma destas partes. */
  private live(c: Creature): void {
    const s = this.going;
    if (c.dose && this.sicken(c)) return; if (this.poison && this.queasy(c, this.poison)) return;
    if (this.stomach) this.digest(c);
    if ((this.care || this.raising) && this.suckles(c)) this.nurse(c);
    if (this.sleep && this.slumber(c, this.sleep)) c.out.fill(0);
    else if (this.thinks(c)) this.consider(c, c.out);
    if (this.move(c, s)) return;
    this.act(c, s); if (this.endure(c, s)) return; this.breed(c, s);
  }
  suckles(c: Creature): boolean { return this.tick - c.born < CARE_AGE / c.tempo || c.stage < GROWN; }
  /** Pensa-se um instante sim, outro não. */
  thinks(c: Creature): boolean { return (this.tick + c.id) % 2 === 0; }
  /** Sente e decide, e o que decidiu fica em `out`. Com `atOnce` só escreve no que é deste bicho: é isso que deixa que todos o façam ao mesmo tempo. */
  consider(c: Creature, out: Float32Array): void {
    this.sense(c, this.inp); think(c.mind, this.inp, out, this.tuning ? this.hidden : undefined); if (this.tuning) this.hone(c, this.tuning); if (this.display && !this.display.told && !this.display.tried) this.lookForBluff(c, this.display, this.inp, out); if (this.perfume) c.aroma = c.aroma < 0 ? this.whiffed[0] : c.aroma + MEMORY * (this.whiffed[0] - c.aroma); if (this.outcry && !this.outcry.told) this.noteWhiff(c, this.outcry); if (this.lessons) this.reflect(c, out); if (this.encounters) this.mingle(c);
  }
  /** Faz já as contas do instante que servem a todos. */
  foresee(): void { void this.light; void this.brim; void this.wind; }
  /** Toma nota do que há para noticiar. De vários que parecem maiores fica um, à sorte da data. */
  note(): void {
    const { whiffs, bluffs } = this.seen; if (this.outcry) for (const c of whiffs) this.smelt(c, this.outcry); whiffs.length = 0;
    if (this.display && bluffs.length) this.display.tried = bluffs[Math.floor(fate(this.seed, 0, this.tick, 1) * bluffs.length)]!; bluffs.length = 0;
  }
  /** Anda, gasta e bebe. Diz se morreu de sede. */
  move(c: Creature, s: Stride): boolean {
    const g = c.genome, out = c.out;
    s.x = c.x; s.y = c.y;
    c.a += out[1]! * 0.16 * (this.shape ? this.bathing(c) ? c.build.steer : c.build.turn : 1) * c.tempo;
    const air = this.wings && this.aloft(c), ford = !air && !!this.now?.fresh[tileAt(c.x, c.y)], wet = !air && !ford && this.awash(tileAt(c.x, c.y)), aqua = this.aquaOf(c), swim = aqua * (1 - SOAKED * c.wing);
    const medium = (air ? 1 : wet ? 0.25 + 0.75 * swim : ford ? Math.max(FORD, 0.25 + 0.75 * swim) : (1 - 0.55 * aqua) * (1 - CLUMSY * c.dive) * (1 - SLOWER * c.claws)) * (1 - HEAVY * c.shell) * (1 - HOLD * c.held) * (c.hid === BELOW ? CRAWL * c.claws : c.hid ? CLIMB : 1) * (this.brine && !air ? treads(c.legs, wet || ford) : 1) * (this.brush && !air && !c.hid ? wade(c.r, this.brush.wood[tileAt(c.x, c.y)]!) : 1) * (wet || ford ? c.build.glide : 1);
    if (c.held) c.held = c.held < TRACE ? 0 : c.held * LOOSEN;
    const force = Math.max(0, out[0]!); let pace = 1, { upkeep, vmax } = c;
    if (this.buoy && this.weight && (wet || ford) && c.size > 0.5) { const [keep, quick] = this.borne(c, swim); upkeep *= keep; vmax *= quick; }
    if (this.brine && !air && !wet && !ford) upkeep *= 1 + TOIL * (1 - c.legs);
    const held = this.moored(c); if (this.anchors && !air) vmax *= 1 - FOOT * g[G.anchor]!; if (this.repaying) upkeep *= 1 + RECALL * g[G.repay]!; if (this.fame) upkeep *= 1 + HEEDS * g[G.fame]!; if (this.tending) upkeep *= 1 + MINDFUL * Math.max(0, g[G.tend]!); if (held) upkeep *= 1 - EASE * g[G.anchor]! + (this.reef ? LIME : 0);
    if (this.sleep) { vmax *= unsteady(c.tired); if (c.asleep) upkeep *= SAVES; }
    if (this.breath) { pace = paceOf(c.gait, c.wind); c.wind = breathe(c.wind, force, c.gait.lasts, c.tempo); }
    const burying = !!this.larder && this.tick < c.busy; if (burying) pace *= SLOWED;
    c.v += (force * vmax * medium * pace - c.v) * 0.2; if (held) c.v = 0;
    let dx = Math.cos(c.a) * c.v, dy = Math.sin(c.a) * c.v; if (air && this.seabirds) { const { angle, force: gust } = this.wind; dx += Math.cos(angle) * gust * PUSHED; dy += Math.sin(angle) * gust * PUSHED; }
    c.x = lon(c.x + dx, 2, W - 2);
    c.y = clamp(c.y + dy, 2, H - 2);
    if (this.brush && !air && !c.hid) this.tread(c, this.brush, c.v);
    if (this.burrows) this.nestle(c, force, s);
    if (this.guise) c.still += SETTLE * ((!air && c.v < SLOW * vmax ? 1 : 0) - c.still);
    const mass = (c.r / 9) ** 1.5, effort = c.v / medium;
    // O que não é o corpo a marcar custa o mesmo a quem vive devagar: conta-se por `full`, o que gastaria ao ritmo de sempre.
    const full = upkeep / c.tempo;
    let cost = upkeep + 0.011 * mass * effort * effort * (this.sieve && wet ? 1 + DRAGS * g[G.sieve]! : 1) / c.tempo + 0.004 * Math.abs(out[1]!) * c.tempo + 0.003 * Math.max(0, out[4]!); if (this.shout) cost += HOARSENESS * full * voice(out[4]!);
    let saved = 0; if (this.nights) {
      c.hours[3] += c.v; if (isNight(this.tick)) c.hours[2] += c.v;
      // Parado e a ver mal, o corpo abranda.
      if (!this.nightNumb && !air) cost -= saved = upkeep * rest(force, this.sight(c));
    }
    if (c.hid === BELOW) cost += SPOIL * (c.r / 9) ** 2 * c.v; if (this.display) cost += BRISTLE * mass * g[G.mane]! * Math.max(0, out[4]!); else if (this.guise) cost += SHOWY * mass * Math.max(0, out[4]!);
    if (wet) cost += 0.03 * (1 - swim);
    if (air) cost += AIR * c.upkeep;
    if (this.weather === 'rigor' && !c.hid) cost *= 1.25;
    if (this.climate && !this.warmth) cost += upkeep * this.climate.force * this.heat(c.x, c.y) * (Math.min(1, c.size) * 2 - 1);
    if (this.taste) cost += LEARN_COST * g[G.learn]!; if (this.lessons) cost += LESSON_COST * g[G.learn]!; if (this.tuning) cost += this.openness(c);
    if (this.minds) cost += NEURON_COST * c.neurons;
    if (c.plague) {
      if (this.tick < c.heals) cost += full * DRAIN;
      else { c.immuneKey = c.key; c.immuneUntil = this.tick + IMMUNITY; this.leave(c, false); }
    }
    if (this.lodgers) cost += full * this.lodgers.toll(c.id);
    if (this.torpor) cost *= this.beats(c);
    c.energy -= cost;
    if (this.rivers && !this.thirstNumb && this.drink(c, force, air, wet ? aqua : 0)) return true;
    if (c.health < 1 && c.energy > 0.3 * c.emax && c.water > 0 && !(this.warmth && strain(c.temp))) { c.health = Math.min(1, c.health + 0.002 * c.tempo); c.energy -= 0.01 * c.tempo; }
    if (c.cooldown > 0) c.cooldown--;
    s.air = air; s.ford = ford; s.wet = wet; s.swim = swim; s.force = force; s.upkeep = upkeep; s.saved = saved; s.burying = burying; return false;
  }
  /** Come o que tem por baixo, e toca no que está ao alcance: comida, enxames e outros bichos. */
  act(c: Creature, s: Stride): void {
    const g = c.genome, out = c.out, { air, ford, wet, swim, force, burying } = s, aqua = this.aquaOf(c), mass = (c.r / 9) ** 1.5; let { saved } = s; s.sprung = false;
    const biting = out[2]! > 0.3, cropped = c.menu[0] + c.fodder[0], before = cropped + c.tubers[0] + c.haul[0];
    if (biting) c.energy -= 0.012 * mass * c.tempo;
    else if (this.brine && wet && !c.hid && this.hungry(c)) saved = Math.max(0, saved - this.nibble(c, this.brine, force, swim, g[G.diet]!, saved));
    else if (this.verdure && !wet && !ford && !air && !c.hid && this.hungry(c) && this.scrub(c, this.verdure, force, g[G.diet]!, saved)) saved = 0;
    else if ((this.grass || this.leaves) && !air && !c.hid && this.hungry(c) && !(this.leaves && this.browse(c, this.leaves, force, g[G.diet]!, saved)) && this.grass) this.graze(c, this.grass, force, g[G.diet]!, saved);
    if (this.sieve && !biting && wet && !c.hid && g[G.sieve]! > 0 && this.hungry(c)) saved = Math.max(0, saved - this.filter(c, this.soup!, swim, saved));
    if (this.brush && !biting && !wet && !ford && !air && !c.hid && this.hungry(c)) saved = Math.max(0, saved - this.nipShoots(c, this.brush, force, g[G.diet]!, Math.max(0, saved - (c.menu[0] + c.fodder[0] - cropped))));
    if (this.burrows && !biting && !air && c.claws > 0) this.dig(c, this.burrows, force, g[G.diet]!, Math.max(0, saved - (c.menu[0] + c.fodder[0] - cropped)));
    if (this.dams && !biting && !air && !c.hid && !c.asleep && !burying && this.now!.bank[tileAt(c.x, c.y)]) this.dams.lay(this, c, tileAt(c.x, c.y), Math.max(0, 1 - 2 * force), (i) => this.canopy()[i]);
    if (this.depths) this.forage(c, this.depths, wet, swim, c.grazed === this.tick || c.browsed === this.tick ? 0 : saved);
    if (air && this.seabirds) this.swoop(c, this.depths!, saved);
    // Até onde este corpo e o maior de todos se podem tocar. Sem gigantes são sempre os 36 de um vizinho que aquece.
    const far = Math.max(36, c.r + this.widest + 6), x0 = fromColumn(Math.floor((c.x - far) / CELL)), x1 = toColumn(Math.floor((c.x + far) / CELL), GW - 1);
    const y0 = Math.max(0, Math.floor((c.y - far) / CELL)), y1 = Math.min(GH - 1, Math.floor((c.y + far) / CELL));
    const diet = g[G.diet]!;
    // Onde se escolhe, quem quer uma cria olha para todos os que estão encostados. Nas outras ilhas fica com o primeiro da sua espécie.
    /* Quem vive devagar também leva a comida à boca mais devagar. */ const mouth = beats(c.tempo, this.tick + c.id);
    const near: Creature[] | null = this.courtship && !this.courtNumb && out[3]! > 0 && c.cooldown <= 0 && c.stage === GROWN ? [] : null;
    // Só procura carraças quem tem a boca entreaberta e fome. Limpa um de cada vez.
    let picky = !!this.cleaning && !biting && out[2]! > AJAR && !air && this.hungry(c), touching = 0;
    let mate: Creature | null = null, bugs = mouth && biting && !air && !c.hid && this.hungry(c) && this.insects?.swarms;
    // Quem está saciado e tem o gene enterra a fruta madura em que tocar; com fome e de boca aberta, procura a que estiver enterrada.
    let stores = !!this.larder && !burying && !air && !c.hid && this.content(c); if (this.larder && mouth && biting && !stores && !burying && !air && !c.hid && this.hungry(c)) { if (!this.atOnce) this.unearthFruit(c, this.larder); else { const at = this.buriedBy(c); if (at) this.atOnce.want(c, s, 'desenterrar', at, at.x, at.y, this.forgetful ? SMELT : c.r + KNOWS); } }
    // Os vizinhos chegados aquecem, mas só no frio.
    const outside = this.warmth ? this.outside(c, wet || ford, air) : 0, cold = outside < 0 && !this.aloof; let warmers = 0;
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      const k = gy * GW + gridColumn(gx);
      // Onde todos escolhem ao mesmo tempo, cada um vai à que tem mais perto da boca: se fossem todos à primeira da lista, dois com um monte de fruta à frente disputavam a mesma.
      let nearest = Infinity, pick = -1, keep = false, sits = false;
      if (mouth && (!c.hid || this.nests.size > 0) && !burying && (stores || this.hungry(c))) for (let i = this.fHead[k]!; i >= 0; i = this.fNext[i]!) {
        const kind = this.fk[i]!;
        if (!kind || across(this.fx[i]! - c.x) ** 2 + (this.fy[i]! - c.y) ** 2 > (c.r + 5) ** 2 || this.outOfReach(c, i)) continue;
        if (this.company && kind === MEAT && this.claimed(i, c.id)) continue; if (this.fe[i] && (this.layer.get(this.fe[i]!) === c.id || this.sires.get(this.fe[i]!) === c.id)) continue;
        const high = this.wings && this.hangs(i); if (high && c.reach < this.fv[i]!) continue;
        if (stores && !high && kind === BANANA && this.ripeness(i) >= RIPE && !this.soaked(this.fx[i]!, this.fy[i]!)) { if (this.atOnce) { const d = across(this.fx[i]! - c.x) ** 2 + (this.fy[i]! - c.y) ** 2; if (d < nearest) { nearest = d; pick = i; keep = true; } continue; } this.hide(c, i, this.larder!); stores = false; break; } if (stores && !this.hungry(c)) continue;
        if (this.flora && kind === BANANA) { const p = opens(this.fg[i * this.ng + F.husk]!, c.size); if (p < 1 && !(this.atOnce ? fate(this.seed, c.id, this.tick, i + 2) < p : this.floraRng.chance(p))) continue; if (this.unripe) { const q = this.stiff(i); if (q < 1 && !(this.atOnce ? fate(this.seed, c.id, this.tick, -i - 3) < q : this.floraRng.chance(q))) continue; } }
        if (this.atOnce) { const d = across(this.fx[i]! - c.x) ** 2 + (this.fy[i]! - c.y) ** 2; if (d < nearest) { nearest = d; pick = i; keep = false; sits = air && !high; } continue; }
        this.eat(c, i, air && !high);
        break;
      }
      if (pick >= 0) { this.atOnce!.want(c, s, keep ? 'enterrar' : 'comer', pick, this.fx[pick]!, this.fy[pick]!, c.r + 5, sits); if (keep) stores = false; }
      if (bugs) for (let i = this.bHead[k]!; i >= 0; i = this.bNext[i]!) { const b = bugs[i]!; if (!edible(b) || across(b.x - c.x) ** 2 + (b.y - c.y) ** 2 > (c.r + SPREAD) ** 2) continue; if (this.atOnce) this.atOnce.want(c, s, 'enxame', b, b.x, b.y, c.r + SPREAD); else this.rob(c, b); bugs = false; break; }
      for (let i = this.cHead[k]!; i >= 0; i = this.cNext[i]!) {
        const o = this.creatures[i]!;
        // De dentro de uma toca não se chega cá fora, e lá dentro só chega quem também coubesse.
        // Onde há emboscadas, quem está escondido de boca aberta morde quem passa, e quem se denunciou assim leva o troco. Mais nada passa a boca da toca.
        const apart = o.hid !== c.hid && (c.hid !== 0 || o.hid === BELOW || c.r > this.roomOf(o.hid));
        if (o === c || o.health <= 0 || apart && !(this.ambush && biting && (!o.hid || bared(o, this.tick)))) continue;
        const dx = across(o.x - c.x), dy = o.y - c.y, d = Math.sqrt(dx * dx + dy * dy);
        if (cold && d <= CLOSE && o.hid === c.hid) warmers++;
        if (d > c.r + o.r + 6) continue;
        if (!apart) {
          if (c.plague && !o.plague) { if (this.atOnce) this.atOnce.touch(c, s, o); else this.expose(c, o); }
          touching++; if (this.touched && d < c.r + o.r + 3) this.touched(c, o);
          if (o.stage < GROWN) { /* ainda não é par para ninguém */ } else if (near) near.push(o); else if (o.species === c.species && !mate) mate = o;
        }
        const flying = this.wings && this.aloft(o);
        if (biting && (air || !flying) && (c.under || !o.under) && d < c.r + o.r + 3 && dx * Math.cos(c.a) + dy * Math.sin(c.a) > 0.4 * d) {
          const inside = apart && c.hid !== 0, first = inside && !s.sprung && surprises(c, o, this.tick), worth = !inside ? 1 : this.atOnce ? this.ambushNumb ? 0 : first ? SURPRISE : 1 : this.pounce(c, o); if (first) s.sprung = true;
          // Morde melhor quem está no seu meio: a água é refúgio contra caçadores de terra, e vice-versa.
          const bite = 0.06 * (0.1 + 0.9 * diet) * (air ? AIR_BITE : wet ? 0.15 + 0.85 * swim : ford ? Math.max(FORD, 0.15 + 0.85 * swim) : 1 - 0.5 * aqua) * c.tempo * (this.mills ? dulled(g[G.mill]!) : 1), miss = (flying || o.out[0]! <= PUSH ? 1 : 1 - HOP * Math.min(1, o.lift)) * (1 + EXPOSED * o.neck) * worth * this.cranny(o, c), grip = bite * (c.r / o.r) ** 1.5 * miss * pierce(o.shell, c.teeth);
          if (this.atOnce) this.atOnce.bite(c, s, o, grip, bite * miss, inside, first, worth); else this.wound(c, o, grip, bite * miss, inside, first, worth);
        }
        if (picky && !flying && c.under === o.under && c.r <= SMALLER * o.r && d < c.r + o.r + 3 && o.mites > 0 && dx * Math.cos(c.a) + dy * Math.sin(c.a) > 0.4 * d) { picky = false; this.groom(c, o, this.cleaning!, Math.max(0, saved - (c.menu[0] + c.fodder[0] + c.tubers[0] + c.haul[0] - before))); }
      }
    }
    s.touching = touching; s.warmers = warmers; s.outside = outside; s.near = near; s.mate = mate;
  }
  /** O que o corpo aguenta: a falta de ar, as carraças, o frio e o calor. Diz se morreu. */
  endure(c: Creature, s: Stride): boolean {
    if (this.seaAir && s.wet && this.seaAir.choke(this, c, s.force)) return true;
    if (this.cleaning) this.infested(c, s.touching, s.air, s.wet || s.ford, s.upkeep / c.tempo);
    return this.warmth && this.weathered(c, huddled(s.outside, s.warmers), s.force);
  }
  /** Tem uma cria, se quiser e puder. */
  breed(c: Creature, s: Stride): void {
    const g = c.genome, out = c.out, { near } = s; let { mate } = s;
    const spare = 0.45 + 0.4 * g[G.invest]!;
    const give = c.energy * (0.25 + 0.35 * g[G.invest]!);
    if (out[3]! > 0 && c.cooldown <= 0 && c.stage === GROWN && !(this.nursery && this.carried.has(c.id)) && c.energy > c.emax * spare && this.creatures.length < MAX_CREATURES && (!this.quality || c.stuff >= give)) {
      if (near) {
        mate = this.woo(c, near); if (!mate && c.wait < PATIENCE * g[G.choosy]!) { c.wait++; return; }
        c.wait = 0; this.sideBySide(this.courtship!, c, mate, near);
      }
      this.wed?.(c, mate);
      const genome = this.child(g, mate && mate.genome), part = this.raising ? this.raising.born((this.raising.astray ? this.creatures[Math.floor(fate(this.seed, this.nextId, this.tick, 0x20000000) * this.creatures.length)]!.genome : genome)[G.undone]!) : 1;
      // Quem nasce com menos corpo custa menos a quem o faz, na mesma medida.
      const cost = give * part; c.energy -= cost; if (this.quality) c.stuff -= cost;
      if (this.nursery) { this.conceive(this.nursery, c, genome, cost * 0.9, part, this.tending?.pair && mate ? mate.id : 0); return; }
      c.cooldown = Math.round(BIRTH_COOLDOWN / c.tempo);
      c.kids++; if (this.fondness && g[G.reopen]! > 0) c.bore = this.tick;
      this.year.births++;
      const kid = this.spawn(genome, c.x + this.rng.range(-8, 8), c.y + this.rng.range(-8, 8), c, cost * 0.9, undefined, part), h = c.den ? this.burrows!.holes.find((x) => x.id === c.den) : null;
      if (this.tending?.pair && mate) { kid.sire = mate.id; mate.kids++; }
      // Quem nasce numa toca começa lá dentro, se ainda houver lugar.
      if (h && h.n < ROOM && kid.r <= fitOf(h)) { kid.x = h.x; kid.y = h.y; this.enterHole(kid, h); }
    }
  }
  /** Uma dentada de `c` em `o`, e o que vem com ela. Onde todos mordem ao mesmo tempo, a morte é de quem a acabou, e os outros também lá estavam. */
  wound(c: Creature, o: Creature, grip: number, even: number, inside: boolean, first: boolean, worth: number): void {
    if (this.atOnce) { if (o.health <= 0) { if (this.company) this.join(c, o); return; } if (inside) this.reveal(c, o, first); }
    // O veneno que entrou agora também conta como dor, embora só se sinta depois.
    const had = o.health - o.dose, whole = o.health, before = o.attacker; if (this.lodgers) grip *= this.lodgers.flesh(o.id);
    if (!worth) { /* só nas experiências: de dentro da toca não magoa */ } else if (this.attacks) this.strike(c, o, grip, even); else o.health -= grip;
    if (inside) this.tally(c, o, whole - Math.max(0, o.health)); if (this.poison) this.lick(c, o, this.poison, whole - Math.max(0, o.health));
    if (this.defending && c.id !== o.id) this.muggings.push([c, o]);
    o.attacker = c.id; if (this.gore) this.open(c, o, whole - Math.max(0, o.health), before); if (this.raising) this.raising.bitten(this, o, c); if (o.asleep) { o.asleep = false; o.out[0] = 1; } if (this.company) this.join(c, o);
    if (this.encounters) { c.struck = this.tick; bruise(o.memory, familyOf(c.genome[G.hue]!), had - (o.health - o.dose)); } if (this.encounters || this.marks || this.cleaning) this.bitten?.(o, c);
    if (o.health <= 0) c.kills++; if (this.outcry && !this.outcry.told) this.lookForRescue(c, o, this.outcry);
  }
  /** Se ainda pode levar o que queria: há quem fique cheio com o que apanhou um nada antes, e quem chegue quando já não há. */
  able(c: Creature, want: 'comer' | 'enterrar' | 'enxame' | 'desenterrar', what: number | Swarm | Buried): boolean {
    if (typeof what === 'number' && !this.fk[what] || this.tick < c.busy && want !== 'enterrar') return false;
    return want === 'enterrar' ? this.tick >= c.busy && this.larder!.all.length < BURIED : this.hungry(c) && (want !== 'enxame' || edible(what as Swarm));
  }
  /** Fica com o que queria, se ainda puder. */
  take(c: Creature, want: 'comer' | 'enterrar' | 'enxame' | 'desenterrar', what: number | Swarm | Buried, lands: boolean): void {
    if (!this.able(c, want, what)) return;
    if (want === 'comer') this.eat(c, what as number, lands); else if (want === 'enterrar') this.hide(c, what as number, this.larder!); else if (want === 'enxame') this.rob(c, what as Swarm); else this.unearthFruit(c, this.larder!);
  }

  /** Come o alimento `i`. `lands` diz se teve de pousar para o apanhar. Devolve a energia que ganhou. */
  eat(c: Creature, i: number, lands: boolean, /** a parte que lhe coube, se a repartiu com outros */ slice = 1): number {
    const g = c.genome, kind = this.fk[i]!, diet = g[G.diet]!, aqua = this.aquaOf(c);
    const f = kind === BANANA ? this.flavours : null, worth = f ? this.relish(c, i, f) : 1;
    const plain = kind === MEAT ? 0.05 + 0.95 * diet ** 0.7 : (1 - 0.95 * diet * diet) * (kind === ALGA ? 0.3 + 0.7 * aqua : 1) * (1 - CHEW * c.teeth), eff = plain * worth;
    const ill = !!this.taste && kind === BANANA && this.ft[i] !== this.taste.good;
    const fare: Fare = kind === MEAT ? PROTEIN : kind === ALGA ? GREENS : SUGAR, raw = this.foodEnergy(i), had = c.energy; let part = 1, got = 0;
    // Onde há barriga come-se só o que cabe. A fruta que faz mal sai logo, e não chega a ocupar lugar.
    if (this.stomach && !ill) { part = this.fits(c, raw, fare); got = raw * part * eff; } else { c.energy = Math.min(c.emax, c.energy + raw * eff * (ill ? -HARM : 1)); got = c.energy - had; }
    if (f && !ill) this.reckon(c, i, f, worth, got, this.stomach ? raw * part * plain : Math.min(c.emax - had, raw * plain));
    this.ate?.(i, raw * eff, got); if (!ill) { if (this.brine && kind === BANANA) c.basket[0] += got; this.fed(c, got, fare, raw * part); }
    if (this.taste && kind === BANANA) { learn(c.likes, this.ft[i]! as Tint, ill ? -1 : 1, g[G.learn]! * part); this.tasted?.(c, ill); }
    // Quem come fruta madura espalha sementes: a ilha precisa dos bichos.
    if (kind === BANANA && this.rng.chance(0.06 * (1 / this.crop) * this.ripeness(i) * this.pulp(i) * part * worth * slice)) {
      if (this.seeds) { const [genes, tall, crown, kin] = this.seedOf(i); let n = 0; for (const s of this.seeds) if (s.by === c.id) n++; if (n < BELLY) this.seeds.push({ by: c.id, due: this.tick + Math.round(this.rng.range(...GUT)), ...(genes && { genes }), ...(tall !== undefined && { tall }), ...(crown !== undefined && { crown }), ...(kin && { kin }) }); }
      // A semente cai longe da árvore-mãe.
      else { const a = this.rng.next() * 6.2832, d = this.rng.range(50, 260);
      const x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
      if (this.rng.chance(this.terrain.fertility[tileAt(x, y)]!) && this.sprout(lon(x, 0, W - 1), clamp(y, 0, H - 1), ...this.seedOf(i))) { this.sowed('eaten'); if (this.volcano) this.rooted(x, y, 'barriga', c); } }
    }
    if (this.mangroves && kind === BANANA && this.afloatAt(i)) this.mangroves.year[2]++;
    if (this.unripe && kind === BANANA) { this.unripe.year[0]++; this.unripe.year[1] += Math.min(1, this.ripeness(i)); }
    if (this.lodgers && kind === MEAT && this.fw[i] && this.tick - this.fb[i]! < STILL_ALIVE) this.lodgers.arrive(c.id, this.fw[i]! - 1, this.tick);
    if (this.poison) this.ingest(c, this.poison, i, part * this.fl[i]!, ill ? 0 : raw * part * eff);
    this.fl[i]! *= 1 - part; if (part === 1 || this.foodEnergy(i) < SCRAPS) { this.fk[i] = 0; c.eaten++; }
    // O que está no chão só se apanha pousando.
    if (lands) c.down = this.tick + GROUNDED;
    return ill ? 0 : got;
  }
  /** Acerta a conta dos sabores com o que esta fruta deu, `got`, e com o que daria sem a regra, `plain`. */
  private reckon(c: Creature, i: number, f: Flavours, worth: number, got: number, plain: number): void {
    f.owed += got - plain; const v = this.fg[i * this.ng + F.flavour]!, a = v * 2 * Math.PI; let e = f.ate.find((x) => x[0] === c.species); if (!e) f.ate.push(e = [c.species, 0, 0, 0]);
    e[1]++; e[2] += Math.cos(a); e[3] += Math.sin(a); this.relished?.(c, v, worth, got, plain);
  }
  /**
   * Uma dentada onde há vários ataques. `grip` é a de sempre, já com o tamanho e a carapaça, e `even` a que daria a um corpo igual e sem carapaça:
   * é dela que partem o aperto e o veneno, a que a carapaça não faz diferença. A morte reparte-se pelo que cada ataque fez nessa dentada.
   */
  private strike(c: Creature, o: Creature, grip: number, even: number): void {
    const [g, s, v] = c.kit.mouth, [skin, slip, antidote] = o.kit.body, size = c.r / o.r, held = grip * g * lets(skin); let crush = 0;
    // O laço de quem aperta pouco também se fecha todo, só que prende e magoa pouco: senão, um pouco não servia de nada.
    if (s) { const most = s * lets(slip) * Math.min(1, size); if (o.held < most) o.held += (most - o.held) * COIL; crush = even * CRUSH * s * lets(slip) * size ** 0.75 * Math.min(1, o.held / most); }
    if (v) o.dose += even * DOSE * v * lets(antidote);
    o.health -= held + crush; if (o.health <= 0) { const { kills } = this.foes, part = crush / (held + crush); kills[0] += 1 - part; kills[1] += part; }
  }
  /** O veneno que tem no corpo faz efeito. Se o matar, a presa é de quem o mordeu por último. */
  sicken(c: Creature): boolean {
    const harm = c.dose * SPREADS; c.dose = c.dose < TRACE ? 0 : c.dose - harm; c.health -= harm; if (c.health > 0) return false;
    this.foes.kills[2]++; const by = this.byId.get(c.attacker); if (by) by.kills++;
    return true;
  }

  /** Uma vez por ano, no meio do inverno, quem tem mais fome acorda rodeado de bananas maduras. */
  private christmas(): void {
    let c: Creature | null = null;
    for (const o of this.creatures) if (!c || o.energy / o.emax < c.energy / c.emax) c = o;
    if (!c) return;
    // Onde ainda não há árvores nem se sabe o que é uma banana.
    const kind = this.verdure && !this.trees.length ? ALGA : BANANA;
    for (let i = 0; i < 12; i++) this.addFood(kind, c.x + Math.cos(i / 12 * 6.2832) * 24, c.y + Math.sin(i / 12 * 6.2832) * 24, 0, this.tick - RIPE_AT);
    this.emit('natal', { id: c.id, nome: c.name ?? personName(c.id), especie: this.species.get(c.species)!.name, ...(kind === ALGA && { algas: 1 }) });
  }

  private turnSeason(): void {
    const s = this.season;
    if (s === 0) {
      let top: Species | null = null;
      for (const sp of this.species.values()) if (!top || sp.count > top.count) top = sp;
      this.emit('ano', {
        ano: Math.floor(this.tick / YEAR), total: this.creatures.length, nasceram: this.year.births, fome: this.year.fome,
        velhice: this.year.velhice, predacao: this.year['predação'], espontaneos: this.year.spontaneous,
        dominante: top?.name ?? null, dominantes: top?.count ?? 0, especies: [...this.species.values()].filter((x) => x.recognised).length,
        arvores: this.trees.length, ...(this.rivers && { sede: this.year.sede ?? 0 }), ...((this.volcano || this.craters) && { lava: this.year.lava ?? 0 }), ...(this.warmth && { frio: this.year.frio ?? 0, calor: this.year.calor ?? 0 }), ...(this.fire && { fogo: this.year.fogo ?? 0, ardeu: this.fire.year[1] }), ...(this.poison && { veneno: this.year.veneno ?? 0 }), ...(this.quakes && { terramoto: this.year.terramoto ?? 0 }), ...(this.seaAir && { ar: this.year.ar ?? 0 }), ...(this.grass && { erva: Math.round((shareOf(this.grass.year) ?? 0) * 100) }), ...(this.leaves && { folhas: Math.round((shareOf(this.leaves.year) ?? 0) * 100) }), ...(this.nights && { noite: Math.round((darkShare(this.nights.year) ?? 0) * 100) }), ...(this.depths && { fundo: Math.round((partOf(this.depths.year) ?? 0) * 100) }), ...(this.burrows && { tocas: Math.round((shareIn(this.burrows.slept) ?? 0) * 100), raizes: Math.round((shareIn(this.burrows.dug) ?? 0) * 100) }), ...(this.marks && { territorios: this.singleScent()! }), ...(this.cleaning && { limpeza: Math.round(this.cleaning.year[1]), entre: Math.round(this.cleaning.year[0] / (this.cleaning.year[1] || 1) * 100) }), ...(this.brine && { terra: this.onLand() ?? 0 }), ...(this.larder && { guardados: this.larder.year[0], seus: this.larder.year[1], alheios: this.larder.year[2], rebentos: this.larder.year[3] }), ...(this.brush && { mato: this.brushCover()! }),
      });
      if (this.cleaning) { this.cleaning.last = this.cleaning.year; this.cleaning.year = [0, 0, 0]; }
      if (this.larder) { this.lookForKeepers(this.larder); this.larder.last = this.larder.year; this.larder.year = [0, 0, 0, 0]; }
      if (this.sleep) { this.sleep.last = this.sleep.year; this.sleep.year = [0, 0, 0, 0]; }
      if (this.nights) { this.nights.last = this.nights.year; this.nights.year = [0, 0]; }
      if (this.grass) { this.grass.last = this.grass.year; this.grass.year = [0, 0]; }
      if (this.depths) { this.depths.last = this.depths.year; this.depths.year = [0, 0]; }
      if (this.leaves) { this.leaves.last = this.leaves.year; this.leaves.year = [0, 0]; }
      if (this.burrows) { const b = this.burrows; b.last = { slept: b.slept, dug: b.dug }; b.slept = [0, 0]; b.dug = [0, 0]; }
      this.year = emptyYear(); if (this.attacks) { this.foes.last = this.foes.kills; this.foes.kills = [0, 0, 0]; } if (this.company) { this.company.last = this.company.kills; this.company.kills = [0, 0]; }
      if (this.flora) this.lookAtTrees();
      if (this.thicket && !this.thicket.told) this.lookForBarren(this.thicket);
      if (this.flora && this.floraVersion === 2) this.lookForSorts();
      if (this.flavours) this.lookForTables(this.flavours);
      if (this.dung) { this.lookForGarden(this.dung); this.dung.last = this.dung.year; this.dung.year = [0, 0, 0, 0]; }
      if (this.lodgers) { this.lodgers.last = this.lodgers.year; this.lodgers.year = [0, 0, 0]; }
      if (this.tussock) this.lookForCoarse(this.tussock);
      if (this.mills) this.lookForMolars(this.mills);
      if (this.dams) { this.dams.last = this.dams.year; this.dams.year = [0, 0]; }
      if (this.gloom) { this.gloom.last = this.gloom.year; this.gloom.year = 0; }
      if (this.guards) { this.guards.last = this.guards.year; this.guards.year = [0, 0, 0]; }
      if (this.downstream) { this.downstream.last = this.downstream.year; this.downstream.year = [0, 0]; }
      if (this.blight) { this.blight.last = this.blight.year; this.blight.year = [0, 0, 0]; }
      if (this.cones) { this.cones.last = this.cones.year; this.cones.year = [0, 0, 0, 0]; }
      if (this.pollen) { this.pollen.last = this.pollen.year; this.pollen.year = [0, 0, 0, 0, 0]; }
      if (this.mangroves) { this.lookForGardeners(this.mangroves); this.mangroves.last = this.mangroves.year; this.mangroves.year = [0, 0, 0]; }
      if (this.saplings) { this.saplings.last = this.saplings.year; this.saplings.year = [0, 0, 0]; }
      if (this.unripe) { this.unripe.last = this.unripe.year; this.unripe.year = [0, 0]; }
      if (this.feast) { this.feast.last = this.feast.year; this.feast.year = [0, 0, 0, 0]; }
      if (this.fire) { this.fire.last = this.fire.year; this.fire.year = [0, 0, 0, 0]; }
      if (this.brush) { this.lookAtBrush(this.brush); this.brush.last = this.brush.year; this.brush.year = [0, 0, 0]; }
    }
    const before = this.weather; if (this.feast) this.endFeast(this.feast, before === 'seca' || before === 'rigor');
    this.weather = 'normal';
    const r = this.rng.next();
    if (r < 0.06 || r >= 0.2 && r < 0.2 + 0.06 * (this.droughts - 1)) this.weather = 'seca';
    else if (r < 0.13 && s < 3) this.weather = 'abundância';
    else if (r < 0.2 && s === 3) this.weather = 'rigor';
    else if (r > 0.985 && this.trees.length > 90 && this.blight) { const well = this.trees.filter((t) => !t.sick); if (well.length) this.blight.arrive(this.blight.rng.pick(well), this.tick, F.hue); }
    else if (r > 0.985 && this.trees.length > 90) {
      this.weather = 'praga';
      const n = this.trees.length;
      this.trees = this.trees.filter(() => this.rng.chance(0.55));
      this.treesRev++;
      this.emit('clima', { tipo: 'praga', arvores: n - this.trees.length });
    }
    if (this.flora && this.weather === 'seca') {
      const n = this.trees.length;
      this.trees = this.trees.filter((t) => !this.floraRng.chance(withers((t.genes ?? MEAN)[F.root]!)));
      if (this.trees.length < n) this.treesRev++;
    }
    if (this.wings) this.shed();
    if (this.weather !== 'normal' && this.weather !== 'praga') this.emit('clima', { tipo: this.weather, repetido: before === this.weather ? 1 : 0, ...(this.sunken ? { so_mar: 1 } : !this.trees.length && this.brine && { sem_arvores: 1 }) });
  }

  // ---------- a mão do visitante ----------
  apply(cmd: Command): boolean {
    if (cmd.type === 'bananas') {
      for (let i = 0; i < 25; i++) {
        const a = this.rng.next() * 6.2832, d = 70 * Math.sqrt(this.rng.next());
        this.addFood(BANANA, cmd.x + Math.cos(a) * d, cmd.y + Math.sin(a) * d, 0, this.tick - Math.floor(RIPE_AT * 0.8));
      }
      this.emit('dádiva', {});
      return true;
    }
    if (cmd.type === 'tree') {
      const ok = this.sprout(cmd.x, cmd.y);
      if (ok) this.emit('plantada', {});
      return ok;
    }
    if (cmd.type === 'plague') return this.sow(cmd.x, cmd.y);
    if (cmd.type === 'revive') return this.revive(cmd.id, cmd.name, decodeGenome(cmd.genome));
    if (cmd.type === 'arrive') return this.arrive(cmd.species, cmd.from, cmd.genome);
    const c = this.byId.get(cmd.id);
    if (!c) return false;
    c.name = cmd.name;
    this.emit('batismo', { id: c.id, nome: cmd.name, especie: this.species.get(c.species)!.name });
    return true;
  }

  /** Para nomes que vêm de fora: acrescenta um número romano se já houver uma espécie viva assim chamada. */
  private freeName(name: string): string {
    const taken = new Set([...this.species.values()].map((s) => s.name));
    for (const n of ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X']) if (!taken.has(name + n)) return name + n;
    return `${name} ${this.nextSpecies}`;
  }
  /** Devolve à ilha doze exemplares iguais ao fundador de uma espécie extinta. */
  private revive(id: number, name: string, genome: Genome): boolean {
    if (this.creatures.length + RECOGNISED_AT > MAX_CREATURES) return false;
    const water = genome[G.aqua]! > 0.6 && this.terrain.shallow.length > 0;
    const t = this.rng.pick(water ? this.terrain.shallow : this.ground()), x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE;
    const first = this.spawn(genome.slice(), x, y, null, 90), s = this.species.get(first.species)!;
    s.name = this.freeName(`${name.split(' ')[0]} redivivus`); s.parent = s.root = id; this.found(first);
    for (let i = 1; i < RECOGNISED_AT; i++) this.spawn(genome.slice(), x + this.rng.range(-50, 50), y + this.rng.range(-50, 50), first, 90);
    this.emit('regresso', { id: s.id, nome: s.name, antiga: name });
    return true;
  }
  /** Um cérebro de outra ilha, à medida desta. Onde os cérebros não crescem, só entra se os seus neurónios couberem nos de sempre. */
  private adapt(g: Genome): Genome | null { return this.minds ? renumber(grows(g) ? g : widen(g), () => this.nextPiece++) : grows(g) ? narrow(g) : g; }
  /** Um bicho de outra ilha chega com cinco irmãos iguais; sozinho não teria hipótese. */
  private arrive(species: string, from: string, code: string): boolean {
    const sent = foreignGenome(code), genome = sent && this.adapt(sent);
    if (!genome || this.creatures.length + 6 > MAX_CREATURES) return false;
    // Nas ilhas sem esta regra ninguém tem patas e todos andam: quem de lá vem para viver em terra traz as que aqui fazem falta.
    if (this.brine && !genome[G.legs] && genome[G.aqua]! <= 0.6) genome[G.legs] = 1;
    const t = this.rng.pick(genome[G.aqua]! > 0.6 && this.terrain.shallow.length ? this.terrain.shallow : this.ground());
    const x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE, first = this.spawn(genome, x, y, null, 90), s = this.species.get(first.species)!;
    s.name = this.freeName(species); if (this.origin) s.foreign = true;
    this.found(first);
    for (let i = 1; i < 6; i++) this.spawn(genome.slice(), x + this.rng.range(-40, 40), y + this.rng.range(-40, 40), first, 90);
    this.emit('chegada', { id: first.id, especie: species, ilha: from });
    return true;
  }
  /** Aspeto médio dos membros vivos: a espécie muda, e o seu retrato também. */
  portrait(id: number): { hue: number; size: number; diet: number; aqua: number; pattern: number; wings?: number; shell?: number; teeth?: number; dive?: number; dig?: number; kit?: number[]; night?: number; neck?: number; legs?: number; mane?: number; shape?: number[]; sift?: number } {
    const kit = KIT.map(() => 0); let sift = 0, mane = 0, legs = 0, neck = 0, night = 0, dig = 0, shell = 0, teeth = 0, wings = 0, dive = 0, n = 0, sx = 0, sy = 0, size = 0, diet = 0, aqua = 0, pattern = 0;
    for (const c of this.creatures) if (c.species === id) {
      const g = c.genome, a = g[G.hue]! * 2 * Math.PI; n++;
      sx += Math.cos(a); sy += Math.sin(a); size += Math.min(1, this.adult(g)); diet += g[G.diet]!; aqua += g[G.aqua]!; pattern += g[G.pattern]!; wings += g[G.wings]!; dive += g[G.dive]!; dig += g[G.dig]!; shell += g[G.shell]!; teeth += g[G.teeth]!; night += g[G.night]!; neck += g[G.neck]!; legs += g[G.legs]!; mane += g[G.mane]!; sift += g[G.sieve]!; if (this.attacks) KIT.forEach((k, i) => { kit[i]! += g[k]!; });
    }
    n ||= 1;
    return { hue: (Math.atan2(sy, sx) / (2 * Math.PI) + 1) % 1, size: size / n, diet: diet / n, aqua: aqua / n, pattern: pattern / n, ...(this.wings && { wings: wings / n }), ...(this.depths && { dive: dive / n }), ...(this.burrows && { dig: dig / n }), ...(this.armour && { shell: shell / n, teeth: teeth / n }), ...(this.attacks && { kit: kit.map((v) => v / n) }), ...(this.nights && { night: night / n }), ...(this.leaves && { neck: neck / n }), ...(this.brine && { legs: legs / n }), ...(this.display && { mane: mane / n }), ...(this.sieve && { sift: sift / n }), ...(this.shape && { shape: [...meanShape(this.creatures.filter((c) => c.species === id))] }) };
  }

  // ---------- guardar e recuperar ----------
  private meatToxins(): number[] { const l: number[] = []; for (let i = 0; i < this.nf; i++) if (this.fk[i] === MEAT) { const n = this.fg[i * this.ng + F.poison]!; l.push(n, n ? this.fg[i * this.ng + F.hue]! : 0); } return l; }
  save(): Snapshot {
    const genes: number[] = [];
    if (this.flora) for (let i = 0; i < this.nf; i++) if (this.fk[i] === BANANA) genes.push(...this.fruitGenes(i));
    const f = <T extends ArrayLike<number>>(a: T) => Array.from(a).slice(0, this.nf);
    return {
      version: 1, seed: this.seed, tick: this.tick, rng: [...this.rng.s], nextId: this.nextId, nextSpecies: this.nextSpecies,
      weather: this.weather, everBorn: this.everBorn, maxGen: this.maxGen, year: { ...this.year }, records: { ...this.records }, houses: [...this.houses], ways: this.ways.map((x) => x && { ...x }),
      plagues: [...this.plagues.values()].map((p) => ({ ...p })), nextPlague: this.nextPlague, ...(this.climate && { climate: { ...this.climate } }), ...(this.trail && { trail: copyTrail(this.trail) }), ...(this.downstream && { downstream: copyDownstream(this.downstream) }), ...(this.fire && { fire: this.fire.save() }), ...(this.feast && { feast: this.feast.save() }), ...(this.clearings && { clearings: true as const }), ...(this.globe && { round: true as const }), ...(this.drying && { drying: { ...this.drying } }), ...(this.giants && { giants: { ...this.giants } }), ...(this.kinfolk && { kinfolk: { ...this.kinfolk } }), ...(this.sieve && { sieve: { ...this.sieve } }), ...(this.sharing && { sharing: { ...this.sharing } }), ...(this.gulp && { gulp: { ...this.gulp } }), ...(this.anchors && { anchors: { ...this.anchors } }), ...(this.trunks && { trunks: this.trunks.save() }), ...(this.stilts && { stilts: { ...this.stilts } }), ...(this.reef && { reef: this.reef.save() }), ...(this.repaying && { repaying: { ...this.repaying } }), ...(this.fame && { fame: { ...this.fame } }), ...(this.nursery && { nursery: { ...this.nursery, count: [...this.nursery.count], told: { ...this.nursery.told }, all: this.nursery.all.map((x) => ({ ...x, genome: encodeGenome(x.genome) })) } }), ...(this.defending && { defending: { ...this.defending } }), ...(this.ward && { ward: copyWard(this.ward) }), ...(this.tending && { tending: copyTending(this.tending) }), ...(this.tunnels && { tunnels: { ...this.tunnels } }), ...(this.blight && { blight: this.blight.save() }), ...(this.moult && { moult: copyMoult(this.moult) }), ...(this.beetles && { beetles: { ...this.beetles } }), ...(this.webs && { webs: { ...this.webs } }), ...(this.torpor && { torpor: { ...this.torpor } }), ...(this.rasp && { rasp: { ...this.rasp } }), ...(this.gore && { gore: { ...this.gore } }), ...(this.gas && { gas: this.gas.save() }), ...(this.soup && { soup: packRelief(this.soup) }), ...(this.unripe && { unripe: { year: [...this.unripe.year] as [number, number], last: this.unripe.last && [...this.unripe.last] as [number, number] } }), ...(this.lodgers && { lodgers: this.lodgers.save() }), ...(this.mangroves && { mangroves: saveMangroves(this.mangroves) }), ...(this.guards && { guards: copyGuards(this.guards) }), ...(this.pollen && { pollen: { ...copyPollen(this.pollen), ...packBred(this.bred.filter((_, i) => this.fk[i] === BANANA)) } }), ...(this.gloom && { gloom: { ...this.gloom } }), ...(this.winter && { winter: { ...this.winter } }), ...(this.cones && { cones: copyCones(this.cones) }), ...(this.tussock && { tussock: { ...this.tussock, tough: packRelief(this.tussock.tough) } }), ...(this.saplings && { saplings: copySaplings(this.saplings) }), ...(this.paced && { paced: true as const }), ...(this.mills && { mills: { ...this.mills } }), ...(this.dams && { dams: this.dams.save() }), ...(this.tuning && { tuning: { told: this.tuning.told, days: this.tuning.days } }), ...(this.raising && { raising: this.raising.save(this.tick) }), ...(this.lasting && { lasting: this.lasting.save() }), ...(this.fondness && { fondness: this.fondness.save() }), ...(this.upbringing && { upbringing: { told: this.upbringing.told } }), ...(this.rain && { rain: this.rain }), ...(this.crust && { crust: true as const, ...(this.remains !== null && { remains: this.remains }) }), ...(this.plates && { plates: true as const }), ...(this.sunken && { sunken: true as const }), ...(this.sleep && { sleep: copySleep(this.sleep) }), ...(this.ebb && { ebb: true as const }), ...(this.moon && { moon: this.moon.save() }), ...(this.peaks && { peaks: true as const }), ...(this.weight && { weight: true as const }), ...(this.buoy && { buoy: { ...this.buoy } }), ...(this.flesh && { flesh: true as const }), ...(this.guise && { guise: true as const }), ...(this.display && { display: copyDisplay(this.display) }), ...(this.flavours && { flavours: copyFlavours(this.flavours) }), ...(this.dung && { dung: { ...this.dung, chem: packRelief(this.dung.chem), fresh: packRelief(this.dung.fresh), guts: [...this.dung.guts], year: [...this.dung.year] as Dung['year'], last: this.dung.last && [...this.dung.last] as Dung['year'] } }), ...(this.shape && { shape: { ...this.shape } }), ...(this.brush && { brush: { ...this.brush, wood: packRelief(this.brush.wood), year: [...this.brush.year] as Cleared, last: this.brush.last && [...this.brush.last] as Cleared, seen: [...this.brush.seen], told: [...this.brush.told] as Brush['told'] } }), ...(this.noise && { noise: true as const }), ...(this.shout && { shout: true as const }), ...(this.poison && { poison: this.poison.save(this.meatToxins()) }), ...(this.atOnce && { atOnce: true as const }), ...(this.ambush && { ambush: { ...this.ambush } }), ...(this.outcry && { outcry: { told: this.outcry.told, air: packRelief(this.outcry.air), smelt: [...this.outcry.smelt.values()], bit: [...this.outcry.bit.values()] } }), ...(this.dawn && { dawn: { next: [...this.dawn.next], last: this.dawn.last } }), ...(this.quality && { quality: true as const }), ...(this.stomach && { stomach: true as const }), ...(this.perfume && { perfume: true as const }), ...(this.warmth && { warmth: true as const }), ...(this.childhood && { childhood: true as const }), ...(this.alone && { alone: true as const }), ...(this.seabirds && { seabirds: { ...this.seabirds } }), ...(this.salty && { salty: true as const }), ...(this.origin && { origin: { ...this.origin } }), ...(this.brine && { brine: { ...this.brine, told: { ...this.brine.told }, eve: this.brine.eve && encodeGenome(this.brine.eve), algae: packRelief(this.brine.algae) } }), ...(this.springs && { springs: { ...this.springs, rng: [...this.springs.rng] as Springs['rng'], met: [...this.springs.met], wells: this.springs.wells.map((x) => ({ ...x, eve: x.eve && encodeGenome(x.eve) })) } }), ...(this.verdure && { verdure: { film: packRelief(this.verdure.film), soil: packRelief(this.verdure.soil), rng: [...this.verdure.rng] as Verdure['rng'], told: { ...this.verdure.told }, ...(this.verdure.first && { first: { ...this.verdure.first } }) } }), ...(this.seeds && { seeds: copySeeds(this.seeds) }), ...(this.air && { air: { fruit: packRelief(this.air.fruit), meat: packRelief(this.air.meat), ...(this.air.hunt && { hunt: packRelief(this.air.hunt) }) } }), ...(this.lessons && { lessons: true as const }), ...(this.larder && { larder: copyLarder(this.larder) }), ...(this.slips && { slips: true as const }), ...(this.tide && { tide: { ...this.tide } }), ...(this.breath && { breath: true as const }), ...(this.wings && { wings: { ...this.flock } }), ...(this.taste && { taste: { ...this.taste, rng: [...this.taste.rng] as Taste['rng'] } }), ...(this.armour && { armour: { shell: { ...this.arms.shell }, teeth: { ...this.arms.teeth } } }), ...(this.attacks && { attacks: copyFoes(this.foes) }), ...(this.minds && { minds: this.nextPiece }), ...(this.insects && { insects: { ...this.insects, rng: [...this.insects.rng] as Insects['rng'], quiet: [...this.insects.quiet], swarms: this.insects.swarms.map(({ hit: _i, ...s }) => ({ ...s, genes: [...s.genes] as BugGenes })) } }), ...(this.rivers && { rivers: true as const }), ...(this.encounters && { encounters: [...this.encounters].map(([k, p]): [string, Pair] => [k, { ...p, n: [...p.n], away: [...p.away] }]) }), ...(this.grass && { grass: { ...this.grass, year: [...this.grass.year] as Menu, last: this.grass.last && [...this.grass.last] as Menu, lawn: packRelief(this.grass.lawn) } }), ...(this.geo && { geo: { relief: packRelief(this.terrain.elevation), beds: [...this.geo.beds], was: packChart(this.geo.was), since: this.geo.since } }), ...(this.leaves && { leaves: copyLeafage(this.leaves) }), ...(this.thicket && { thicket: copyThicket(this.thicket) }), ...(this.nights && { nights: copyNights(this.nights) }), ...(this.courtship && { courtship: [...this.courtship].map(([k, p]): [string, Couple] => [k, { ...p }]) }), ...(this.company && { company: copyCompany(this.company) }), ...(this.depths && { depths: copyDepths(this.depths) }), ...(this.burrows && { burrows: { ...copyBurrows(this.burrows), roots: packRelief(this.burrows.roots), work: [...this.burrows.work] } }), ...(this.marks && { marks: { scent: packScent(this.marks.scent), held: [...this.marks.held] } }), ...(this.volcano && { volcano: packVolcano(this.volcano) }), ...(this.craters && { craters: this.craters.save() }), ...(this.quakes && { quakes: this.quakes.save() }), ...(this.seaAir && { seaAir: this.seaAir.save() }), ...(this.salts && { salts: this.salts.save() }), ...(this.strains && { strains: this.strains.save() }), ...(this.cleaning && { cleaning: copyCleaning(this.cleaning) }), ...(SIZE > 1 && { size: SIZE, isles: ISLES }), ...(OPEN && { open: true as const }),
      creatures: this.creatures.map(({ genome, out, gave: _a, got: _o, r: _r, emax: _e, vmax: _v, range: _g, cosFov: _c, life: _l, upkeep: _u, gait: _p, neurons: _n, mind: _m, stage: _y1, size: _y2, wing: _w, lift: _f, reach: _h, shell: _s, teeth: _t, flask: _k, grazed: _z, browsed: _b, neck: _q, stature: _y, menu, fodder, hours, memory, struck, wait, court: _d, prey, bit, bites, shared, dive: _x, lung, under, haul, claws: _x1, den, nap, tubers, hid, spade: _x2, bared: open, ready, toll, mites, gleaned, build: _x8, lent: _x9, picking: _x3, groomed: _x4, legs: _x5, well, basket, scraped: _x6, caught, swooped: _x7, busy, winter, stuff, belly, holds: _y3, tempo: _y4, gritty: _y5, aroma, temp, anchor, stock, still, tired, asleep, water, kit: _i, dose, held, wind, down, likes, lore, tuned, hunch, ...rest }) =>
        ({ ...rest, ...(hid === BELOW && { below: true as const }), ...(this.seabirds && { caught }), ...(this.breath && { wind }), ...(this.wings && { down }), ...(this.rivers && { water }), ...(this.encounters && { memory: { views: [...memory.views], known: [...memory.known] }, struck }), ...(this.courtship && { wait }), ...(this.company && { prey, bit, bites: bites.map(([id, t]): Bites[number] => [id, t]), shared }), ...(this.depths && { lung, under, haul: [...haul] as Haul }), ...(this.burrows && { den, nap, tubers: [...tubers] as Part }), ...(this.ambush && { bared: open, ready, toll: [...toll] as [number, number] }), ...(this.cleaning && { mites, gleaned: [...gleaned] as Part }), ...(this.brine && { basket: [...basket] as Basket }), ...(this.springs && { well }), ...(this.larder && { busy, winter: [...winter] as Winter }), ...(this.quality && { stuff }), ...(this.stomach && { belly: copyBelly(belly) }), ...(this.perfume && { aroma }), ...(this.warmth && { temp }), ...(this.climate?.equator && { anchor, stock }), ...(this.guise && { still }), ...(this.sleep && { tired, asleep }), ...(this.taste && { likes: [...likes] as Likes }), ...(lore && { lore: packLore(lore) }), ...(tuned && { tuned: packTuned(tuned, genome) }), ...(this.insects && { hunch: [...hunch] }), ...(this.attacks && { dose, held }), ...(this.grass && { menu: [...menu] as Menu }), ...(this.leaves && { fodder: [...fodder] as Menu }), ...(this.nights && { hours: [...hours] as Hours }), genome: encodeGenome(genome), out: Array.from(out) })),
      species: [...this.species.values()].map((s) => ({ ...s, founder: encodeGenome(s.founder) })),
      trees: this.trees.map((t) => ({ ...t, ...(t.cones && { cones: t.cones.map((c) => ({ ...c })) }) })),
      food: { x: f(this.fx), y: f(this.fy), kind: f(this.fk), born: f(this.fb), value: f(this.fv), ...(this.flora && { genes }), ...(this.taste && { tint: f(this.ft) }), ...(this.company && { dead: f(this.fd) }), ...(this.nursery?.eggs && { egg: f(this.fe) }), ...(this.lodgers && { guest: f(this.fw) }), ...((this.leaves || this.thicket) && { tall: f(this.fh) }), ...(this.thicket && { crown: f(this.fc) }), ...(this.stomach && { left: f(this.fl) }) },
      ...(this.flora && { flora: { rng: [...this.floraRng.s] as FloraState['rng'], told: this.told && [...this.told], since: this.toldAt, ...(this.floraVersion === 2 && { version: 2 as const, sorts: this.sorts.map((x) => ({ ...x })) }) } }),
    };
  }
  static load(s: Snapshot): World {
    if (s.version !== 1) throw new Error(`versão de mundo desconhecida: ${s.version}`);
    if ((s.size ?? 1) !== SIZE || !!s.open !== OPEN || SIZE > 1 && s.isles !== ISLES) throw new Error(`este mundo tem tamanho ${s.size ?? 1} (${s.open ? 'mar' : s.isles === false ? 'continente' : 'ilhas'}): arranca com MUNDO e TERRA iguais`);
    if (s.round && !GLOBE) throw new Error('este mundo dá a volta: arranca com VOLTA=1');
    if (s.flora?.version !== undefined && s.flora.version !== 2) throw new Error(`versão de flora desconhecida: ${s.flora.version}`);
    const w = new World(s.seed, false, false, s.tide);
    if (s.flora?.version === 2) { w.secondFlora(); w.sorts = s.flora.sorts!.map((x) => ({ ...x })); if (s.perfume) { w.widen(w.ng + 1); w.perfume = true; } if (s.flavours) w.widen(F.flavour + 1); if (s.outcry) w.widen(F.outcry + 1); if (s.fire) w.widen(F.cork + 1); if (s.feast) w.widen(F.feast + 1); if (s.unripe) w.widen(F.green + 1); if (s.mangroves) w.widen(F.mud + 1); if (s.guards) w.widen(F.sap + 1); if (s.winter) w.widen(F.fall + 1); if (s.cones) w.widen(F.bide + 1); if (s.saplings) w.widen(F.haste + 1); if (s.poison) w.widen(F.poison + 1); }
    w.flora = !!s.flora;
    w.tick = s.tick; w.rng = new Rng(s.rng); w.nextId = s.nextId; w.nextSpecies = s.nextSpecies;
    w.weather = s.weather; w.everBorn = s.everBorn; w.maxGen = s.maxGen; w.year = { ...s.year }; w.records = { ...s.records }; w.houses = new Map(s.houses); w.ways = (s.ways ?? [null, null, null]).map((x) => x && { ...x });
    w.plagues = new Map((s.plagues ?? []).map((p) => [p.id, { ...p }])); w.nextPlague = s.nextPlague ?? 1; w.climate = s.climate ? { ...s.climate } : null; w.trail = s.trail ? copyTrail(s.trail) : null; w.rain = s.rain ?? 0; w.weight = !!s.weight; w.buoy = s.buoy ? { ...s.buoy } : null; w.flesh = !!s.flesh; w.quality = !!s.quality; w.guise = !!s.guise; w.display = s.display ? copyDisplay(s.display) : null; w.maneMutates = !!s.display; w.shape = s.shape ? { ...s.shape } : null; w.flavours = s.flavours ? copyFlavours(s.flavours) : null; w.palateMutates = !!s.flavours; w.ambush = s.ambush ? { ...s.ambush } : null; if (s.noise) { w.noise = new Noise(); w.wake(); } if (s.shout) { w.shout = new Shout(); w.wake(); } if (s.poison) { w.poison = Poison.load(s.poison); w.liverMutates = true; w.wake(); } if (s.atOnce) w.unison(); w.outcry = s.outcry ? { told: s.outcry.told, air: unpackRelief(s.outcry.air), smelt: new Map(s.outcry.smelt.map((x) => [x[0], x])), bit: new Map(s.outcry.bit.map((x) => [x[0], x])) } : null; w.dawn = s.dawn ? { next: [...s.dawn.next], last: s.dawn.last } : null; w.stomach = w.gutMutates = !!s.stomach; w.childhood = !!s.childhood; w.alone = !!s.alone; w.seabirds = s.seabirds ? { ...s.seabirds } : null; w.salty = !!s.salty; w.origin = s.origin ? { ...s.origin } : null; w.seeds = s.seeds ? copySeeds(s.seeds) : null; w.slips = !!s.slips; w.drift = driftAt(s.climate?.eras, s.tick);
    w.breath = w.breathMutates = !!s.breath;
    w.wings = w.wingsMutate = !!s.wings; if (s.wings) w.flock = { ...s.wings }; w.taste = s.taste ? { ...s.taste, rng: [...s.taste.rng] } : null; w.lessons = !!s.lessons; w.learnMutates = !!s.taste || w.lessons; w.minds = w.mindsMutate = !!s.minds; w.nextPiece = s.minds ?? BORN + 1;
    w.armour = w.armourMutates = !!s.armour; if (s.armour) w.arms = { shell: { ...s.armour.shell }, teeth: { ...s.armour.teeth } };
    w.attacks = w.attacksMutate = !!s.attacks; if (s.attacks) w.foes = copyFoes(s.attacks);
    if (s.insects) { w.insects = { ...s.insects, rng: [...s.insects.rng], quiet: [...s.insects.quiet], swarms: s.insects.swarms.map((x) => ({ ...x, genes: [...x.genes] as BugGenes })) }; w.indexBugs(); }
    if (w.tide) { w.sea = seaAt(w.tide, w.tick); Object.assign(w.terrain, shore(w.terrain.elevation, w.sea)); }
    if (s.gas) w.gas = Gas.load(s.gas); if (s.soup) w.soup = unpackRelief(s.soup); if (s.volcano) w.volcano = unpackVolcano(s.volcano); if (s.craters) { w.craters = Craters.load(s.craters, s.seed, !!s.plates); w.shade(w.craters); } if (s.quakes) w.quakes = Quakes.load(s.quakes, s.seed);
    if (s.verdure) { w.verdure = { film: unpackRelief(s.verdure.film), soil: unpackRelief(s.verdure.soil), rng: [...s.verdure.rng], told: { ...s.verdure.told }, ...(s.verdure.first && { first: { ...s.verdure.first } }) }; if (!s.geo) w.enrich(); } w.remains = s.remains ?? null; w.crust = !!s.crust; w.plates = !!s.plates; w.sunken = !!s.sunken; if (s.sleep) w.sleep = copySleep(s.sleep); w.ebb = !!s.ebb; if (s.moon) w.moon = Moon.load(s.moon); w.peaks = !!s.peaks;
    if (s.geo) { const e = unpackRelief(s.geo.relief); w.geo = { root: s.round ? hem(w.terrain.elevation) : w.terrain.elevation, beds: [...s.geo.beds], was: unpackChart(s.geo.was, e.length), since: s.geo.since, next: null, waters: null }; w.setRelief(e); }
    if (s.round) w.globe = true; if (s.drying) w.drying = { ...s.drying }; if (s.downstream) w.downstream = copyDownstream(s.downstream); if (s.giants) w.giants = { ...s.giants }; if (s.kinfolk) w.kinfolk = { ...s.kinfolk }; if (s.sieve) w.sieve = { ...s.sieve }; if (s.sharing) w.sharing = { ...s.sharing }; if (s.gulp) w.gulp = { ...s.gulp }; if (s.anchors) w.anchors = { ...s.anchors }; if (s.reef) w.reef = Reef.load(s.reef); if (s.trunks) w.trunks = Sunken.load(s.trunks); if (s.stilts) w.stilts = { ...s.stilts }; if (s.repaying) { w.repaying = { ...s.repaying }; if (s.repaying.faces) { w.faces = new Faces(); w.wake(); } } if (s.fame) w.fame = { ...s.fame }; if (s.nursery) { w.nursery = { ...s.nursery, count: [...s.nursery.count], told: { ...s.nursery.told }, all: s.nursery.all.map((x) => ({ ...x, genome: decodeGenome(x.genome) })) }; for (const x of w.nursery.all) if (x.laid) { w.layer.set(x.id, x.mother); if (x.sire) w.sires.set(x.id, x.sire); if (x.den) w.nests.set(x.id, x.den); } else w.carried.set(x.mother, x); } if (s.defending) w.defending = { ...s.defending }; if (s.ward) w.ward = copyWard(s.ward); if (s.tending) w.tending = copyTending(s.tending); if (s.tunnels) w.tunnels = { ...s.tunnels }; if (s.blight) w.blight = Blight.load(s.blight); if (s.moult) w.moult = copyMoult(s.moult); if (s.beetles) w.beetles = { ...s.beetles }; if (s.webs) w.webs = { ...s.webs }; if (s.torpor) w.torpor = { ...s.torpor }; if (s.rasp) w.rasp = { ...s.rasp }; if (s.gore) w.gore = { ...s.gore }; if (s.lasting) w.lasting = Lasting.load(s.lasting); if (s.fondness) w.fondness = Fondness.load(s.fondness); if (s.upbringing) w.upbringing = { ...s.upbringing }; if (s.tuning) w.tuning = { ...s.tuning }; if (s.raising) { w.raising = Raising.load(s.raising); w.wake(); }
    if (s.dams) w.dams = Dams.load(s.dams, w.terrain.elevation.length);
    if (s.rivers) { w.rivers = w.flaskMutates = true; w.wake(); w.flood(); }
    if (s.encounters) { w.encounters = new Map(s.encounters.map(([k, p]) => [k, { ...p, n: [...p.n], away: [...p.away] }])); w.wake(); }
    if (s.grass) { w.grass = { ...s.grass, year: [...s.grass.year], last: s.grass.last && [...s.grass.last], lawn: unpackRelief(s.grass.lawn) }; w.wake(); }
    if (s.dung) w.dung = { ...s.dung, chem: unpackRelief(s.dung.chem), fresh: unpackRelief(s.dung.fresh), guts: new Map(s.dung.guts), year: [...s.dung.year], last: s.dung.last && [...s.dung.last] };
    if (s.feast) w.feast = Feast.load(s.feast); w.clearings = !!s.clearings; if (s.saplings) w.saplings = copySaplings(s.saplings); if (s.mangroves) w.mangroves = loadMangroves(s.mangroves); if (s.guards) { w.guards = copyGuards(s.guards); w.indexBugs(); } if (s.pollen) w.pollen = copyPollen(s.pollen); if (s.gloom) w.gloom = { ...s.gloom }; if (s.winter) w.winter = { ...s.winter }; if (s.cones) w.cones = copyCones(s.cones); if (s.tussock) w.tussock = { ...s.tussock, tough: unpackRelief(s.tussock.tough) }; if (s.unripe) w.unripe = { year: [...s.unripe.year], last: s.unripe.last && [...s.unripe.last] };
    if (s.lodgers) w.lodgers = Lodgers.load(s.lodgers); w.paced = w.paceMutates = !!s.paced; if (s.mills) w.mills = { ...s.mills };
    if (s.fire) { w.fire = Fire.load(s.fire); w.wake(); }
    if (s.brush) w.brush = { ...s.brush, wood: unpackRelief(s.brush.wood), year: [...s.brush.year], last: s.brush.last && [...s.brush.last], seen: [...s.brush.seen], told: [...s.brush.told] };
    // Se ficou a meio de uma estação de geologia, refaz-se o que já estava feito: só depende do que se guardou.
    if (w.geo && w.tick >= SEASON && w.tick % SEASON < 2) for (let k = 0; k <= w.tick % SEASON; k++) w.reshape(w.geo, k);
    if (s.courtship) { w.courtship = new Map(s.courtship.map(([k, p]) => [k, { ...p }])); w.courtMutates = true; }
    if (s.company) { w.company = copyCompany(s.company); w.wake(); }
    if (s.nights) { w.nights = copyNights(s.nights); w.nightMutates = true; }
    if (s.depths) { w.depths = copyDepths(s.depths); w.diveMutates = true; w.wake(); }
    if (s.leaves) { w.leaves = copyLeafage(s.leaves); w.neckMutates = true; }
    if (s.thicket) w.thicket = copyThicket(s.thicket);
    if (s.burrows) { const { roots, work, ...rest } = s.burrows, b = w.burrows = { ...copyBurrows(rest as Burrows), roots: unpackRelief(roots), work: new Map(work) }; for (const h of b.holes) w.holeAt.set(h.at, h); w.digMutates = true; w.wake(); }
    if (s.air) { w.air = { fruit: unpackRelief(s.air.fruit), meat: unpackRelief(s.air.meat), ...(s.air.hunt && { hunt: unpackRelief(s.air.hunt) }) }; w.wake(); }
    if (s.larder) { w.larder = copyLarder(s.larder); w.shelves = new Shelves(w.larder.all); w.hoardMutates = true; w.wake(); }
    if (s.marks) { w.marks = { scent: unpackScent(s.marks.scent), held: [...s.marks.held] }; w.wake(); }
    if (s.cleaning) { w.cleaning = copyCleaning(s.cleaning); w.wake(); }
    if (s.warmth) { w.warmth = w.furMutates = true; w.wake(); }
    if (s.brine) { w.brine = { ...s.brine, told: { ...s.brine.told }, eve: s.brine.eve === null ? null : decodeGenome(s.brine.eve), algae: unpackRelief(s.brine.algae) }; w.legsMutate = true; }
    if (s.salts) w.salts = Salts.load(s.salts);
    if (s.strains) w.strains = Strains.load(s.strains);
    if (s.seaAir) { w.seaAir = SeaAir.load(s.seaAir); w.wake(); }
    if (s.springs) w.springs = { ...s.springs, rng: [...s.springs.rng], met: [...s.springs.met], wells: s.springs.wells.map((x) => ({ ...x, eve: x.eve === null ? null : decodeGenome(x.eve) })) };
    if (s.stomach) w.wake();
    for (const x of s.creatures) {
      const genome = decodeGenome(x.genome), c: Creature = { ...x, house: x.house ?? 0, plague: x.plague ?? 0, key: x.key ?? 0, heals: x.heals ?? 0, immuneKey: x.immuneKey ?? 0, immuneUntil: x.immuneUntil ?? 0, genome, out: Float32Array.from(x.out), gave: -1, got: -1, wind: x.wind ?? 1, down: x.down ?? 0, wing: 0, lift: 0, reach: 0, likes: [...(x.likes ?? [0, 0])] as Likes, lore: x.lore ? unpackLore(x.lore) : null, tuned: x.tuned ? unpackTuned(x.tuned, genome, w.extra) : null, hunch: x.hunch ? [...x.hunch] : new Array<number>(FAMILIES).fill(0), shell: 0, teeth: 0, water: x.water ?? 1, flask: 1, kit: PLAIN, dose: x.dose ?? 0, held: x.held ?? 0, memory: x.memory ? { views: [...x.memory.views], known: [...x.memory.known] } : blank(), struck: x.struck ?? -FIERCE, wait: x.wait ?? 0, court: null, menu: x.menu ? [...x.menu] : [0, 0], grazed: -1, fodder: x.fodder ? [...x.fodder] : [0, 0], browsed: -1, neck: 0, stature: 0, prey: x.prey ?? 0, bit: x.bit ?? -BITING, bites: (x.bites ?? []).map(([id, t]) => [id, t]), shared: x.shared ?? 0, hours: x.hours ? [...x.hours] : [0, 0, 0, 0], dive: 0, lung: x.lung ?? 1, under: x.under ?? false, haul: x.haul ? [...x.haul] : [0, 0], claws: 0, den: x.den ?? 0, nap: x.nap ?? 0, tubers: x.tubers ? [...x.tubers] : [0, 0], hid: x.below ? BELOW : x.den ?? 0, spade: -1, bared: x.bared ?? 0, ready: x.ready ?? 0, toll: x.toll ? [...x.toll] : [0, 0], mites: x.mites ?? 0, gleaned: x.gleaned ? [...x.gleaned] : [0, 0], picking: -1, groomed: null, legs: 0, build: USUAL, well: x.well ?? 0, basket: x.basket ? [...x.basket] : [0, 0], scraped: -1, caught: x.caught ?? 0, swooped: -1, busy: x.busy ?? 0, winter: x.winter ? [...x.winter] : [0, 0], stuff: x.stuff ?? 0, belly: x.belly ? copyBelly(x.belly) : emptyBelly(), aroma: x.aroma ?? -1, holds: 1, tempo: 1, gritty: 1, temp: x.temp ?? 0, anchor: x.anchor ?? latitude(x.y), stock: x.stock ?? 0, still: x.still ?? 0, tired: x.tired ?? 0, asleep: x.asleep ?? false, r: 0, emax: 0, vmax: 0, range: 0, cosFov: 0, life: 0, upkeep: 0, gait: gaitOf(MIDDLE), neurons: 0, mind: genome, stage: GROWN, size: 0 };
      delete (c as { below?: true }).below; w.derive(c);
      w.creatures.push(c); w.byId.set(c.id, c);
    }
    for (const x of s.species) w.species.set(x.id, { ...x, founder: decodeGenome(x.founder) });
    w.trees = s.trees.map((t) => ({ ...t, ...(t.cones && { cones: t.cones.map((c) => ({ ...c })) }) }));
    w.nf = s.food.x.length;
    w.fx.set(s.food.x); w.fy.set(s.food.y); w.fk.set(s.food.kind); w.fb.set(s.food.born); w.fv.set(s.food.value); if (s.food.tint) w.ft.set(s.food.tint); if (s.food.dead) w.fd.set(s.food.dead); if (s.food.egg) w.fe.set(s.food.egg); if (s.food.guest) w.fw.set(s.food.guest); if (s.food.tall) w.fh.set(s.food.tall); if (s.food.crown) w.fc.set(s.food.crown); if (s.food.left) w.fl.set(s.food.left);
    if (s.food.genes) for (let i = 0, k = 0; i < w.nf; i++) if (w.fk[i] === BANANA) for (let n = 0; n < w.ng; n++) w.fg[i * w.ng + n] = s.food.genes[k++]!;
    if (s.pollen) { const all = unpackBred(s.pollen); let k = 0; w.bred = Array.from({ length: w.nf }, (_, i) => w.fk[i] === BANANA ? all[k++]! : null); }
    if (s.poison) for (let i = 0, k = 0; i < w.nf; i++) if (w.fk[i] === MEAT) { w.fg[i * w.ng + F.poison] = s.poison.meat[k++]!; w.fg[i * w.ng + F.hue] = s.poison.meat[k++]!; }
    w.floraRng = new Rng(s.flora?.rng ?? s.seed ^ 0x3f84d5b5 ^ s.tick);
    if (s.flora) { w.told = s.flora.told && [...s.flora.told]; w.toldAt = s.flora.since; }
    return w;
  }
  /** Quem se destaca neste momento, e quem tem nome dado por um visitante. */
  notables() {
    const card = (c: Creature, why: string) => ({ id: c.id, name: c.name ?? personName(c.id), species: this.species.get(c.species)!.name, why, look: { size: Math.min(1, this.adult(c.genome)), diet: c.genome[G.diet]!, aqua: c.genome[G.aqua]!, hue: c.genome[G.hue]!, pattern: c.genome[G.pattern]!, ...(this.wings && { wings: c.genome[G.wings]! }), ...(this.depths && { dive: c.genome[G.dive]! }), ...(this.burrows && { dig: c.genome[G.dig]! }), ...(this.armour && { shell: c.genome[G.shell]!, teeth: c.genome[G.teeth]! }), ...(this.attacks && { kit: kitGenes(c.genome) }), ...(this.nights && { night: c.genome[G.night]! }), ...(this.leaves && { neck: c.genome[G.neck]! }), ...(this.brine && { legs: c.genome[G.legs]! }), ...(this.display && { mane: c.genome[G.mane]! }), ...(this.shape && { shape: [...shapeOf(c.genome)] }) } });
    const best = (score: (c: Creature) => number, why: (c: Creature) => string, min: number) => {
      let top: Creature | null = null;
      for (const c of this.creatures) if (score(c) >= min && (!top || score(c) > score(top))) top = c;
      return top ? [card(top, why(top))] : [];
    };
    const days = (c: Creature) => Math.floor((this.tick - c.born) / DAY);
    return {
      mine: this.creatures.filter((c) => c.name).map((c) => card(c, `${days(c)} dias de vida, ${c.kids} ${c.kids === 1 ? 'cria' : 'crias'}`)),
      best: [
        ...best((c) => this.tick - c.born, (c) => `O mais velho: ${days(c)} dias`, 1), ...best((c) => c.kids, (c) => `Mais descendência: ${c.kids} ${c.kids === 1 ? 'cria' : 'crias'}`, 1),
        ...best((c) => c.kills, (c) => `Melhor caçador: ${c.kills} ${c.kills === 1 ? 'presa' : 'presas'}`, 1), ...best((c) => c.r, () => 'O maior', 1),
        ...best((c) => c.vmax, () => 'O mais rápido', 0), ...best((c) => c.gen, (c) => `Linhagem mais longa: ${c.gen} gerações`, 2),
      ],
    };
  }
  inspect(id: number) {
    const c = this.byId.get(id);
    if (!c) return null;
    const s = this.species.get(c.species)!;
    // Lê os sentidos com um dado emprestado: olhar não pode mudar o futuro.
    const rng = this.rng, inputs = new Float64Array(this.inp.length), hidden = new Float32Array(c.neurons);
    this.rng = new Rng([...rng.s]);
    this.index();
    this.sense(c, inputs);
    this.rng = rng;
    think(c.mind, inputs, new Float32Array(NO), hidden);
    return {
      id: c.id, name: c.name ?? personName(c.id), baptised: c.name !== null, species: s.name, speciesId: s.id, parent: c.parent,
      parentAlive: this.byId.has(c.parent), gen: c.gen, age: this.tick - c.born, life: c.life, energy: c.energy / c.emax, health: c.health,
      kids: c.kids, kills: c.kills, eaten: c.eaten, genes: Array.from(c.genome.subarray(0, NG)),
      inputs: Array.from(inputs), hidden: Array.from(hidden), outputs: Array.from(c.out), weights: Array.from(layered(c.tuned ? c.mind : c.genome)),
      ill: c.plague ? { colour: colourName(c.key), left: c.heals - this.tick } : null,
      immune: this.tick < c.immuneUntil ? { colour: colourName(c.immuneKey), left: c.immuneUntil - this.tick } : null,
      feeding: c.gave >= 0 && this.tick - c.gave < 15, fed: c.got >= 0 && this.tick - c.got < 15,
      range: this.sees(c), fov: Math.acos(c.cosFov), sight: c.range, r: c.r, vmax: c.vmax, breath: this.breath ? { left: c.wind, ...c.gait } : null, flight: this.wings ? { lift: c.lift, reach: Math.min(1, c.reach), aloft: this.aloft(c) } : null, taste: this.taste ? { likes: [...c.likes] as Likes, good: this.taste.good } : null, /** Onde o cérebro cresce ou tem sentidos a mais, o genoma escrito para o passaporte. */ code: this.minds || this.extras ? encodeGenome(c.genome) : null, insects: this.insects ? { hunch: [...c.hunch] } : null,
      /** Onde se dorme. */ sleep: this.sleep ? { tired: c.tired, asleep: c.asleep, /** onde se pode dormir fundo: o gene, e a que ritmo vai o corpo */ ...(this.torpor && { torpor: c.genome[G.torpor]!, pulse: this.beats(c) }) } : null,
      /** Onde quem se mexe se ouve: quanto ouve, de que lado, e até onde o ouvem a ele. */ noise: this.noise ? this.noise.look(this, c) : null, /** Onde se grita. */ shout: this.shout ? this.shout.look(this, c) : null,
      /** Onde há disfarces: a que parte da distância se vê, e quanto se mostra. */ guise: this.guise ? { seen: this.veiled(c), shown: Math.max(0, c.out[4]!) } : null,
      /** Onde há jubas: o gene, quanto cresce agora à vista, quanto cresce com ela toda eriçada, e o que gasta por a ter, em partes de um. */ display: this.display ? { mane: c.genome[G.mane]!, now: swollen(c.genome[G.mane]!, c.out[4]!), most: swollen(c.genome[G.mane]!, 1), upkeep: MANE_KEEP * c.genome[G.mane]! } : null,
      /** Onde a fruta tem sabores: o paladar, o nome dele, e quantas das árvores vivas lhe dão mais do que o normal. */ flavour: this.flavours ? { palate: c.genome[G.palate]!, name: flavourName(c.genome[G.palate]!), good: this.trees.filter((t) => match(gap(t.genes![F.flavour]!, c.genome[G.palate]!)) >= scaleOf(this.flavours!.owed)).length, trees: this.trees.length } : null,
      /** Onde a fruta pode ser venenosa: o fígado, o que ele custa e quanto do mal tira, o veneno que tem no corpo, a saúde que lhe tira num dia se ficasse na mesma, a parte que veio de outros corpos, e o que pensa de cada cor de fruta. */ poison: this.poison ? this.sickly(c, this.poison) : null,
      /** Onde uma cria leva tempo a formar-se: quanto da que traz já está feito, de 0 a 1, e onde há ovos os dois genes e quantos dele estão por abrir. */ nursery: this.nursery ? this.expects(c, this.nursery) : null,
      /** Onde o ritmo se herda: a que ritmo vive, o que gasta parado por dia em partes do que lhe cabe, quanto falta até poder ter uma cria, em dias, e quantos anos pode viver. */ pace: this.paced ? { tempo: c.tempo, spends: c.upkeep * DAY / c.emax, waits: BIRTH_COOLDOWN / c.tempo / DAY, lives: c.life / YEAR } : null,
      /** Onde as ligações podem ficar por fechar: que sentidos este corpo deixou abertos, quanto ainda o estão, de 1 a 0, quanto já mudaram, em parte da força com que nasceram, e a idade em que fecham, em dias. */ tuning: this.tuning ? { open: opened(c.genome), left: ajar(this.tick - c.born, shutAge(c.genome, c.life)), changed: changed(c.tuned, c.genome), shuts: inDays(shutAge(c.genome, c.life)), ...(this.fondness && { again: this.fondness.again(this, c) }), /** o que veio de quem o gerou: ao todo, e só o que alguém aprendeu a viver */ ...(this.upbringing && { handed: { ...handed(c.tuned, c.genome), ...(c.lessons && { kin: true }) } }) } : null,
      /** Onde se pode nascer por acabar: a parte da carne que o gene manda ter ao nascer, a que tem agora, o comprimento, o gene de ficar, quantas crias tem que ainda o são, a que distância está quem o gerou, se ainda for cria e ele viver, e se sente que lhe mordem uma. */ raising: this.raising ? { born: this.raising.born(c.genome[G.undone]!), made: c.made === undefined ? 1 : c.made / whole(this.adult(c.genome)), length: c.stage / GROWN, stay: c.genome[G.stay]!, kids: this.creatures.filter((k) => (k.parent === c.id || k.sire === c.id) && this.suckles(k)).length, away: this.suckles(c) && this.byId.has(c.parent) ? Math.hypot(this.byId.get(c.parent)!.x - c.x, this.byId.get(c.parent)!.y - c.y) : null, alarm: this.raising.threat[0] > 0 } : null,
      /** Onde quanto se vive se herda: o gene, os anos que pode viver, os que podia sem ele, e o que gasta a mais por isso. */ lasting: this.lasting ? { gene: this.lasting.of(this, c), lives: c.life / YEAR, usual: c.life / lastsOf(this.lasting.of(this, c)) / YEAR, costs: keepOf(this.lasting.of(this, c)) - 1 } : null,
      /** Onde se pode aprender com a família: o gene, se é uma cria órfã, com quem aprende agora sem ser quem o gerou, e o que já lhe veio assim. */ kinfolk: this.kinfolk ? this.kinCard(c) : null, /** Onde se pode repartir: o gene, a quem, e o que já deu e recebeu, em partes das suas reservas. */ sharing: this.sharing ? { gene: c.genome[G.share]!, own: c.genome[G.own]!, gave: (c.alms?.[0] ?? 0) / c.emax, got: (c.alms?.[1] ?? 0) / c.emax, /** quanto conta o que lhe devolvem, e de quantos se lembra: a quem deu, quem lhe deu, e quem lhe deve */ ...(this.repaying && { repay: c.genome[G.repay]!, knows: c.debts?.length ?? 0, both: c.debts?.filter((d) => d[1] > 0 && d[2] > 0).length ?? 0 }), ...(this.fame && { fame: c.genome[G.fame]!, seen: c.seen?.length ?? 0, shunned: c.seen?.filter((d) => esteem(c.genome[G.fame]!, [d], d[0], c.emax) < SNUB).length ?? 0 }), ...(this.defending && { defend: c.genome[G.defend]! }), ...(this.ward && { ward: c.genome[G.ward]! }) } : null, /** Onde se pode ficar preso ao fundo: o gene, e se está preso agora. */ anchor: this.anchors ? { gene: c.genome[G.anchor]!, held: this.moored(c) } : null, /** Onde se pode coar a água: o gene, e quanto plâncton há aqui, de 0 a 1, ou null se não está no mar. */ sieve: this.sieve ? { gene: c.genome[G.sieve]!, soup: this.inSea(tileAt(c.x, c.y)) ? this.soup![tileAt(c.x, c.y)]! : null } : null,
      /** Onde pode haver gigantes: quantas vezes o comprimento que teria em adulto sem o gene, e o peso de adulto em vezes o do maior corpo sem ele. */ giants: this.giants ? { times: (4 + 10 * this.adult(c.genome)) / (4 + 10 * c.genome[G.size]!), weight: ((4 + 10 * this.adult(c.genome)) / LARGE) ** 3 } : null,
      /** Onde se pode gostar das crias: os dois genes, quantas tem a crescer, quão perto está a que conta, se o cérebro dele nasceu com alguma coisa aberta, e se agora muda. */ fondness: this.fondness ? { gene: c.genome[G.fond]!, reopens: c.genome[G.reopen]!, able: openMinded(c.genome), kids: this.creatures.filter((k) => k.parent === c.id && this.suckles(k)).length, near: this.fondness.near(this, c), open: openMinded(c.genome) && this.unshut(c) > 0 } : null,
      /** Onde há represas: o gene, se está a pôr paus, e as casas do charco onde está, se estiver num. */ dams: this.dams ? { gene: c.genome[G.dam]!, laying: this.tick - (this.dams.hands.get(c.id) ?? -9) < 3, pond: this.dams.pools.get(this.dams.of.get(tileAt(c.x, c.y)) ?? -1)?.length ?? 0 } : null,
      /** Onde o corpo pode mudar de meio ao crescer: o gene, quanto da mudança está feita e quanto nada agora. */ moult: this.moult ? { gene: c.genome[G.morph]!, done: moulted(this.tick - c.born, c.tempo), aqua: this.aquaOf(c) } : null,
      /** Onde a água tem ar: o gene, e, para quem lá está, quanto ar há ali e quanto lhe falta. */ air: this.seaAir ? { gene: c.genome[G.blood]!, ...(this.atSea(c) && { here: this.seaAir.at(c), lack: this.seaAir.lack(c, Math.max(0, c.out[0]!)) * this.aquaOf(c) }) } : null,
      /** Onde há mós: o gene, a parte da rijeza da erva que sente, o que elas somam ao gasto parado, e a parte da dentada que lhe fica. */ mills: this.mills ? { gene: c.genome[G.mill]!, feels: c.gritty, upkeep: MILL_KEEP * c.genome[G.mill]!, bite: dulled(c.genome[G.mill]!) } : null,
      /** Onde há o parasita de duas casas: quanto mexe a larva que tem, ou nada, quantos adultos, quantas vezes o mal de sempre lhe faz uma dentada, e o que gasta a mais. */ lodging: this.lodgers ? this.lodging(c, this.lodgers) : null,
      encounters: this.encounters ? { views: [...c.memory.views], known: [...c.memory.known] } : null,
      courtship: this.courtship ? { choosy: c.genome[G.choosy]!, fancy: c.genome[G.fancy]!, /** instantes que pode esperar por um par, e os que já esperou */ patience: PATIENCE * c.genome[G.choosy]!, waited: c.wait } : null,
      company: this.company ? { shared: c.shared } : null,
      night: this.nights ? { gene: c.genome[G.night]!, /** parte da sua vista ao meio-dia, à meia-noite e agora */ noon: eye(c.genome[G.night]!, 1), midnight: eye(c.genome[G.night]!, 0), now: this.sight(c), /** parte do que comeu, e do que andou, que foi de noite */ ate: darkShare([c.hours[0], c.hours[1]]), went: darkShare([c.hours[2], c.hours[3]]), /** parte do que o corpo gasta que está a poupar por descansar */ saved: rest(Math.max(0, c.out[0]!), this.sight(c)) } : null,
      /** O que gasta parado num dia, em parte das reservas cheias, em terra e na água, a velocidade que ganha nela, e se lá está. Só para os grandes. */
      /** Se aqui se aprende: o gene, e quanto pesa o que já aprendeu, de 0 a 1. */ lessons: this.lessons ? { gene: c.genome[G.learn]!, learned: learned(c.lore) } : null,
      /** Quantos frutos tem enterrados, a que distância está o mais próximo, e se está a enterrar um. */ larder: this.larder ? this.hoarded(c) : null,
      warmth: this.warmth ? this.feverish(c) : null,
      /** A matéria que tem para fazer crias e a que a próxima lhe custa, com a energia que tem ou com a mínima para a ter, em parte do que lhe cabe. */ stuff: this.quality ? { full: c.stuff / (HOLDS * c.emax), next: Math.max(c.energy, c.emax * (0.45 + 0.4 * c.genome[G.invest]!)) * (0.25 + 0.35 * c.genome[G.invest]!) / (HOLDS * c.emax) } : null,
      /** Quão cheia tem a barriga, de 0 a 1, e que parte do que lá está é fruta, verdura e carne. */ belly: this.stomach ? { full: Math.min(1, filled(c.belly) / c.holds), of: c.belly.room.map((v) => v / (filled(c.belly) || 1)) } : null,
      /** Quanto cheira, de 0 a 1, a fruta e a carne que o vento lhe traz. */ nose: this.air ? this.perfume ? { fruit: smelt(whiffAt(this.air.fruit, SCENT, c.x, c.y)), meat: smelt(whiffAt(this.air.meat, SCENT, c.x, c.y)), /** se o cheiro da comida que lhe serve está a subir ou a descer, de −1 a 1 */ rising: rising(foodSmell(whiffAt(this.air.fruit, SCENT, c.x, c.y), whiffAt(this.air.meat, SCENT, c.x, c.y), c.genome[G.diet]!), c.aroma) } : { fruit: sniffed(this.air.fruit[airAt(c.x, c.y)]!), meat: sniffed(this.air.meat[airAt(c.x, c.y)]!) } : null, /** onde as árvores roídas cheiram: quanto lhe chega desse cheiro, em vez do da fruta */ torn: this.outcry ? smelt(whiffAt(this.outcry.air, CRY, c.x, c.y)) : null,
      /** Quantas sementes leva na barriga. */ seeds: this.seeds ? this.seeds.filter((s) => s.by === c.id).length : null,
      /** Patas, a parte do que comeu na vida que veio das árvores, se está na água, se anda a rapar algas, e a parte do passo que lhe fica em terra e na água por causa delas. */
      /** De que fonte descende, ou nada se veio de fora; só onde as há. */ well: this.springs ? c.well ? this.springs.wells[c.well - 1]!.name : '' : null,
      sea: this.brine ? { legs: c.genome[G.legs]!, share: c.basket[1] > 0 ? c.basket[0] / c.basket[1] : null, wet: this.bathing(c), eating: c.scraped >= 0 && this.tick - c.scraped < 3, pace: [treads(c.legs, false), treads(c.legs, true)] } : null,
      /** Quanto do comprimento de adulto já tem, de 0 a 1, e quanto já recebeu do que precisa para lá chegar. */ childhood: this.childhood ? { length: c.stage / GROWN, fed: Math.min(1, bodyOf(this.adult(c.genome), c.grown!) / whole(this.adult(c.genome))) } : null,
      buoy: this.buoy && this.weight && c.size > 0.5 ? this.afloat(c) : null,
      depths: this.depths ? { /** parte do que comeu na vida que veio dos cardumes */ share: partOf(c.haul), dive: c.dive, under: c.under, air: c.lung } : null,
      /** Se pode voar, a parte do que comeu na vida que apanhou no mar a voar, e se anda a pescar agora. */
      seabird: this.seabirds ? { flies: c.lift >= 1, share: partOf([c.caught, c.haul[1]]), fishing: c.swooped >= 0 && this.tick - c.swooped < 3 } : null,
      burrow: this.burrows ? { claws: c.claws, /** se está numa toca, e com quantos outros */ inside: !!c.den, ...(this.tunnels && { below: c.hid === BELOW, mole: c.genome[G.mole]! }), others: c.den ? this.burrows.holes.find((h) => h.id === c.den)!.n - 1 : 0, digging: c.spade >= 0 && this.tick - c.spade < 3 && c.claws > 0.02, fits: c.r <= FITS || !!this.burrows.wide && this.burrows.holes.some((h) => c.r <= fitOf(h)), /** parte do que comeu na vida que veio das raízes */ share: shareIn(c.tubers), /** onde se morde lá de dentro: se tem a boca aberta à espera, ou se atacou há pouco e está à vista */ ...(this.ambush && { lurks: c.hid !== 0 && c.out[2]! > 0.3, bared: bared(c, this.tick) }) } : null,
      /** Carraças que leva, o que elas lhe tiram num dia em parte das reservas cheias, a parte do que comeu na vida que veio das que tirou aos outros, se está a limpar alguém, e quem o limpou hoje, se ainda viver. */
      cleaning: this.cleaning ? { load: c.mites, cost: ITCH * c.upkeep / c.tempo * this.itch(c) * DAY / c.emax, share: shareIn(c.gleaned), picking: c.picking >= 0 && this.tick - c.picking < 3, by: this.groomer(c) } : null,
      /** Se nasceu na ilha do vulcão, e o nome dela. */ native: this.volcano?.natives.has(c.id) ? this.volcano.name : null,
      /** O que cheira o chão onde está: a cor que mais se cheira, de 0 a 5, a parte dela e a da cor do bicho; `wet` se está na água, onde não fica cheiro. */
      scent: this.marks ? this.nosed(c, this.marks) : null,
      water: this.rivers ? { left: c.water, flask: c.flask, drinking: !this.aloft(c) && !!this.now!.bank[tileAt(c.x, c.y)] } : null,
      /** Onde há estrume: o alimento do chão aqui, se há estrume fresco, e o que ainda leva consigo, em partes do que há numa casa. */ dung: this.dung ? { here: this.dung.chem[tileAt(c.x, c.y)]!, fresh: this.dung.fresh[tileAt(c.x, c.y)]!, gut: this.dung.guts.get(c.id) ?? 0 } : null,
      /** Onde a forma do corpo se herda: os cinco genes, em palavras, e quantas vezes anda na água, vira em terra e na água e guarda o calor, com o corpo de sempre a valer 1. */ shape: this.shape ? { v: [...shapeOf(c.genome)], says: describe(shapeOf(c.genome)), ...c.build } : null,
      /** Onde há mato: quanto há aqui, a parte da vista que lhe deixa, e se o corpo o parte ao passar. */ brush: this.brush ? { here: this.brush.wood[tileAt(c.x, c.y)]!, seen: this.sees(c) / this.senses(c), breaks: heft(c.r) > 0 } : null,
      grass: this.grass ? { /** parte do que comeu na vida que veio da erva */ share: shareOf(c.menu), eating: c.grazed >= 0 && this.tick - c.grazed < 3, /** energia que tira por instante de um prado cheio, parado, em vezes o que gasta a viver assim */ worth: pluck(c.r, 1, 1) * digest(c.r, c.genome[G.diet]!) * (1 - CHEW * c.teeth) * c.tempo / c.upkeep, here: this.grass.lawn[tileAt(c.x, c.y)]!, /** quanto é rija a erva daqui, só onde isso existe */ ...(this.tussock && { rija: this.tussock.tough[tileAt(c.x, c.y)]! }) } : null,
      leaves: this.leaves ? { neck: c.neck, /** parte do que comeu na vida que veio das folhas */ share: shareOf(c.fodder), eating: c.browsed >= 0 && this.tick - c.browsed < 3, /** parte das folhas a que chega numa árvore baixa, numa do meio e numa alta */ reach: [0, 0.5, 1].map((h) => within(c.stature, h)), upkeep: NECK_KEEP * c.neck, harm: EXPOSED * c.neck, /** a árvore que tem por cima */ here: ((t) => t ? { tall: t.tall!, leaves: t.leaves! } : null)(this.canopy()[tileAt(c.x, c.y)]) } : null,
      armour: this.armour ? { shell: c.shell, teeth: c.teeth, /** parte da dentada que passa, de quem não tem dentes e de quem os tem no máximo */ lets: [pierce(c.shell, 0), pierce(c.shell, 1)], pace: 1 - HEAVY * c.shell, chews: 1 - CHEW * c.teeth, upkeep: SHELL_KEEP * c.shell + TEETH_KEEP * c.teeth } : null,
      attacks: this.attacks ? { genes: kitGenes(c.genome), mouth: [...c.kit.mouth], /** parte de cada ataque que passa */ lets: c.kit.body.map(lets), upkeep: kitKeep(c.kit), poisoned: c.dose, held: c.held } : null,
    };
  }
}
