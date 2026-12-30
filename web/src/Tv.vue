<script setup lang="ts">
/** Um mundo na televisão: o mapa conduzido pelo realizador, uma barra a explicar o que se vê, e seis ângulos à escolha com as setas do comando. Só se vê: nada aqui muda o mundo. */
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import Sticker from './components/Sticker.vue';
import TvFilme, { type Reel } from './components/TvFilme.vue';
import { mouthOf, onStage } from './craters';
import { Camera, inside, type Pose } from './camera';
import { crowd, Director, pace, type Caption, type Focus, type Scene, type Shot } from './director';
import { fire } from './fire';
import { onFault } from './quakes';
import { bytes } from './land';
import { IslandMap } from './map';
import { gap, near } from './round';
import { SEA } from './tide';
import { gated, Remote } from './remote';
import { afar, FAR, Happenings, madeByLife, sitesOf, type Going } from './sites';
import { ANGLES, changed, SCENES } from './tv';
import { api, bicho, connect, follow, live, state, type Critter, type Look, type SpeciesRow } from './net';

document.documentElement.classList.add('tv'); document.title = 'Bananal na TV';
const canvas = ref<HTMLCanvasElement>(), caption = shallowRef<Caption | null>(null), scene = shallowRef<{ n: number; kind: Shot['kind']; species: number; waiting: boolean; prey: number; preySpecies: number } | null>(null);
const film = ref(false), reel = shallowRef<Reel | null>(null), at = ref(0), shown = ref(true), shut = ref(false), rows = shallowRef(new Map<number, SpeciesRow>());
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, one = new URLSearchParams(location.search).get('angulo');
let map: IslandMap | null = null, camera!: Camera, ro: ResizeObserver | null = null, notables: Scene['notables'] = null, asked = -1e9, stepped = 0, online = true, swap = 0, swapped = 0, seen = { x: 0, y: 0 }, relief = '', heights = new Uint8Array(0), hide = 0, timer = 0, lock: WakeLockSentinel | null = null;
let place: (c: Critter) => { x: number; y: number } = (c) => c;
const size = () => [Math.max(1, canvas.value!.clientWidth), Math.max(1, canvas.value!.clientHeight)] as const;
const wet = (x: number, y: number) => { const h = state.hello!; if (relief !== h.elevation) heights = bytes(relief = h.elevation); return heights[Math.min(h.th - 1, Math.floor(y / h.tile)) * h.tw + Math.min(h.tw - 1, Math.floor(x / h.tile))]! <= (state.status?.sea ?? SEA) * 255; };

function target(t: Shot, now: number, where: (c: Critter) => { x: number; y: number }): Pose {
  const [vw, vh] = size(), h = state.hello!, c = t.id ? live.cur?.critters.get(t.id) : undefined, p = t.prey ? live.cur?.critters.get(t.prey) : undefined, held = still ? 0 : Math.max(0, now - t.arrive);
  if (c) { const a = where(c), b = p && Math.hypot(gap(p.x - c.x), p.y - c.y) < 170 ? where(p) : a; seen = { x: a.x * 0.6 + near(b.x, a.x) * 0.4, y: a.y * 0.6 + b.y * 0.4 }; }
  if (t.site?.k === FAR) return { x: h.w / 2, y: h.h / 2, zoom: Math.min(vw / h.w, vh / h.h) };
  const slide = t.id ? 0 : Math.min(held, 25_000) / 1000 * t.span * 0.014 * (t.n % 2 ? 1 : -1), zoom = Math.sqrt(vw * vh) / 2.6 / t.span * (1 + 0.08 * Math.min(1, held / Math.min(t.hold, 15_000)));
  return inside({ x: seen.x + slide, y: seen.y + slide * 0.3, zoom }, vw, vh, h.w, h.h);
}
const director = new Director(Math.random, (t, s) => { seen = { x: t.x, y: t.y }; if (still) { swap = s.now + 450; return 900; } return camera.go(target(t, s.now, place), s.now, size()[0], t.kind === 'luta' || t.kind === 'encontro' || t.kind === 'par' ? 0.55 : 1); });
const nameOf = (id: number) => rows.value.get(id)?.name ?? state.status?.species.find((x) => x.id === id)?.name;

/** O que se vê agora e não dura: fogos, vulcões acordados, terramotos e caçadas a muitos. */
function going(tick: number, burning: { x: number; y: number }[]): Going[] {
  const out: Going[] = [], pyre = crowd(burning), fault = onFault(live.tremor, tick, state.status ? pace(state.status) : 1);
  if (pyre) out.push({ kind: 'fogo', x: pyre.x, y: pyre.y, span: 260, name: 'Fogo', text: 'O mato está a arder. O fogo passa de casa em casa com o vento, e para na água, na terra húmida e onde já ardeu.' });
  for (const v of [...(live.volcano?.on ? [{ ...live.volcano, label: live.volcano.name || 'O vulcão' }] : []), ...(live.craters?.all.filter((x) => x.on) ?? [])]) out.push({ kind: 'vulcão', x: v.x, y: v.y, span: Math.max(200, v.reach * 2.2), name: `Erupção: ${v.label}`, text: 'O vulcão acordou. A lava mata quem estiver no caminho, e faz terra nova.' });
  if (fault) out.push({ kind: 'terramoto', x: fault.x, y: fault.y, span: 330, name: 'Terramoto', text: fault.wave ? 'Tremeu no fundo do mar, e a água entrou pela terra baixa.' : 'A terra tremeu aqui, na borda entre duas placas.' });
  const hunt = live.hunts.reduce<(typeof live.hunts)[number] | null>((a, h) => h.n >= 4 && h.n > (a?.n ?? 0) ? h : a, null);
  if (hunt) out.push({ kind: 'caçada', x: hunt.x, y: hunt.y, span: 190, name: `Caçada: ${hunt.n} contra um`, text: `${hunt.n} bichos morderam a mesma presa. Ninguém os mandou juntar-se.` });
  return out;
}
function step(now: number): void {
  const frame = live.cur, status = state.status, h = state.hello; if (!frame || !status || !h) return;
  if (now - asked > 6000) { asked = now; api<Scene['notables']>('notaveis').then((n) => { notables = n; }, () => { /* tenta outra vez a seguir */ }); }
  const was = director.shot, burning = [...fire.burning].map((i) => ({ x: (i % h.tw + 0.5) * h.tile, y: (Math.floor(i / h.tw) + 0.5) * h.tile }));
  director.step({ now, frame, status: { ...status, speed: pace(status) }, bicho: bicho.value, lost: state.lost, entries: state.entries, trees: live.trees, notables, wet, taste: h.taste, quake: onFault(live.tremor, frame.tick, pace(status)), volcano: onStage(live.volcano, live.craters), mouthOf: (e) => mouthOf(e, live.volcano, live.craters), w: h.w, h: h.h, fights: live.fights, brood: live.brood, glances: live.glances, burning, nameOf });
  if (happen.feed(going(frame.tick, burning), now)) report();
  // Quem pediu um fogo fica com ele, e atrás dele, até acabar.
  const held = was?.site?.passing && was.site, lasts = held && happen.list(now).find((x) => x.k === held.k); if (lasts) seen = { x: lasts.x, y: lasts.y }; else if (held) director.done();
  const t = director.shot!, c = director.caption, o = caption.value;
  if (t !== was) { scene.value = { n: t.n, kind: t.kind, species: t.species, waiting: !!t.waiting, prey: t.prey, preySpecies: frame.critters.get(t.prey)?.species ?? 0 }; if (t.id !== state.followId) follow(t.id); }
  if (c?.key !== o?.key || c?.text !== o?.text || c?.title !== o?.title || c?.sub !== o?.sub) caption.value = c;
}
function pilot(now: number, where: (c: Critter) => { x: number; y: number }): void {
  place = where; if (!map) return;
  if (state.online !== online) { online = state.online; if (online) director.reset(); }
  if (online && now - stepped > 150) { stepped = now; step(now); }
  const t = director.shot; if (!t) return; const to = target(t, now, where), [vw, vh] = size(), speed = state.status ? pace(state.status) : 1;
  if (!still) camera.move(to, now, vw, speed > 16 ? 1.8 : speed > 4 ? 0.8 : 0.35);
  else {
    const off = Math.max(Math.abs(gap(to.x - camera.pose.x)) / vw, Math.abs(to.y - camera.pose.y) / vh) * camera.pose.zoom;
    if (!swap && now > t.arrive && off > 0.3 && now - swapped > 4000) swap = now + 450;
    if (swap) { shut.value = true; if (now >= swap) { camera.cut(to); swap = 0; swapped = now; shut.value = false; } }
  }
  map.x = camera.pose.x; map.y = camera.pose.y; map.zoom = camera.pose.zoom; map.vision = null; map.highlight = t.species && now > t.arrive - 400 ? t.species : 0;
  // De longe não se percebe de quem se fala: o anel fica sempre.
  map.followId = t.id && !t.died && now > t.arrive - 400 ? t.id : 0;
}

// ---------- o que a barra mostra ----------
const mine = computed<Look | null>(() => { const b = bicho.value; if (!b || !scene.value || b.id !== state.followId) return null; const g = b.genes; return { size: g[0]!, diet: g[4]!, aqua: g[5]!, hue: g[8]!, pattern: g[9]!, wings: b.flight ? g[12]! : 0, shell: b.armour?.shell ?? 0, teeth: b.armour?.teeth ?? 0, dive: b.depths?.dive ?? 0, ...(b.display && { mane: b.display.mane }), dig: b.burrow?.claws ?? 0, kit: b.attacks?.genes, night: b.night?.gene, neck: b.leaves?.neck, legs: b.sea?.legs, shape: b.shape?.v }; });
const other = computed(() => { const s = scene.value; return s?.preySpecies && (s.kind === 'luta' || s.kind === 'encontro' || s.kind === 'par' || s.kind === 'caça') ? rows.value.get(s.preySpecies) ?? null : null; });
/** A espécie de que se fala, e aquela de onde saiu. */
const kin = computed(() => { const s = scene.value; if (!s) return null; const id = s.species || (mine.value ? bicho.value!.speciesId : 0), child = rows.value.get(id), mother = child && rows.value.get(child.parent); return child && mother ? { child, mother, diff: changed(mother.look, child.look) } : null; });
const bars = computed(() => { const b = bicho.value; if (!mine.value || !b || state.lost) return []; return [['Energia', b.energy], ['Saúde', b.health], ...(b.water ? [['Água', b.water.left]] : [])].map(([n, v]) => ({ name: n as string, v: Math.max(0, Math.min(1, v as number)) })); });
const QUIET = new Set(['ano', 'século', 'extinção']);
const news = computed(() => { const now = director.shot?.entry?.id; return state.entries.filter((e) => e.weight >= 2 && !QUIET.has(e.type) && e.id !== now).slice(0, 2); });
const words = computed(() => scene.value ? SCENES[scene.value.kind] : null);
const load = async () => { try { rows.value = new Map((await api<{ rows: SpeciesRow[] }>('especies')).rows.map((r) => [r.id, r])); } catch { /* tenta outra vez a seguir */ } };

// ---------- o comando ----------
const happen = new Happenings(), sites = () => [...happen.list(performance.now()), ...works(), ...sitesOf(state.hello?.isles, live.volcano, live.craters)];
/** As casas do mapa, no meio de cada uma. */
const spotsOf = (tiles: readonly number[]): [number, number][] => { const h = state.hello; return h ? tiles.map((i) => [(i % h.tw + 0.5) * h.tile, (Math.floor(i / h.tw) + 0.5) * h.tile]) : []; };
function works() { if (!state.hello) return []; const grove: [number, number][] = []; if (state.hello.mangroves) for (let i = 0; i < live.trees.length; i += 2) if (wet(live.trees[i]!, live.trees[i + 1]!)) grove.push([live.trees[i]!, live.trees[i + 1]!]); return madeByLife(grove, spotsOf(live.reef), spotsOf(live.trunks)); }
let remote: Remote | null = null, beat = 0; const phone = ref('');
const report = () => { const c = caption.value; remote?.send({ t: 'tv', angulo: ANGLES[at.value]![0], cena: film.value ? 'O mundo a mudar' : words.value?.[0] ?? '', nome: film.value ? '' : c?.title ?? '', sub: film.value ? '' : c?.sub ?? '', texto: film.value ? 'A televisão está a passar a história toda deste mundo. Volta sozinha no fim.' : c?.text ?? '', id: state.followId }); remote?.send({ t: 'sitios', v: sites().map(({ k, name, note }) => ({ k, name, note })) }); };
watch([caption, scene, at], report); watch(film, () => { reel.value = null; report(); });
function link(): void {
  if (!gated()) return; phone.value = `${location.hostname}:${document.querySelector<HTMLElement>('script[data-porta]')!.dataset.porta}/comando`; beat = window.setInterval(report, 5000);
  remote = new Remote((m) => { if (m.t === 'angulo') choose(Math.max(0, ANGLES.findIndex((a) => a[0] === m.v))); else if (m.t === 'cena') { film.value = false; director.next(); } else if (m.t === 'filme') film.value = true; else if (m.t === 'sitio') visit(m.k);
    else if (m.t === 'mundo') location.href = `http://${location.hostname}:${m.porta}/tv`; else if (m.t === 'mostrar') { film.value = false; director.show(m.id); at.value = ANGLES.length - 1; wake(); } }, (on) => { if (on) report(); });
}
function visit(k: string): void { film.value = false; const h = state.hello, s = k === FAR ? h && afar(h.w, h.h) : sites().find((x) => x.k === k); if (s) { director.visit(s); at.value = s.passing ? 0 : ANGLES.findIndex((a) => a[0] === 'ilha'); wake(); } }
function wake(): void { shown.value = true; clearTimeout(hide); hide = window.setTimeout(() => { shown.value = false; }, 7000); }
function choose(i: number): void { film.value = false; at.value = (i + ANGLES.length) % ANGLES.length; const f = ANGLES[at.value]![0]; director.look(f as Focus); try { history.replaceState(null, '', `?angulo=${at.value + 1}`); } catch { /* sem isso também funciona */ } wake(); }
const whole = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => { /* a televisão não deixou */ }); };
function key(e: KeyboardEvent): void {
  const n = Number(e.key); let used = true;
  if (e.key === '9') film.value = !film.value; else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') choose(at.value + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') choose(at.value - 1);
  else if (e.key === '0') visit(FAR); else if (n >= 1 && n <= ANGLES.length) choose(n - 1); else if (e.key === 'Enter' || e.key === ' ') { film.value = false; director.next(); whole(); wake(); } else used = false;
  if (used) e.preventDefault();
}
async function awake(): Promise<void> { if (document.visibilityState !== 'visible') return; try { lock = await navigator.wakeLock.request('screen'); } catch { /* sem isso também funciona */ } }
onMounted(() => { connect(); link(); void load(); timer = window.setInterval(load, 20_000); void awake(); wake(); addEventListener('keydown', key); addEventListener('pointermove', wake); document.addEventListener('visibilitychange', awake); });
onUnmounted(() => { remote?.close(); clearInterval(beat); clearInterval(timer); clearTimeout(hide); map?.destroy(); ro?.disconnect(); void lock?.release(); removeEventListener('keydown', key); removeEventListener('pointermove', wake); document.removeEventListener('visibilitychange', awake); });
watch(() => state.hello, (h) => {
  if (!h || !canvas.value || map) return; map = new IslandMap(canvas.value, h, 1.25); map.season = state.status?.season ?? 0; camera = new Camera({ x: map.x, y: map.y, zoom: map.zoom });
  ro = new ResizeObserver(() => map?.resize()); ro.observe(canvas.value); map.pilot = pilot; if (Number(one) >= 1 && Number(one) <= ANGLES.length) choose(Number(one) - 1);
});
watch(() => state.status?.season, (s) => { if (map) map.season = s ?? 0; });
</script>
<template>
  <div :class="['tv-page', { idle: !shown }]">
    <main>
      <canvas ref="canvas" class="tv-map" role="img" aria-label="O mundo ao vivo" @click="director.next(); whole()" /><div :class="['veil', { shut }]" />
      <TvFilme v-if="film" @close="film = false" @year="reel = $event" />
      <p v-if="!state.online" class="tv-off" role="status">A ligar ao mundo…</p>
      <nav :class="['tv-angles', { shown }]" aria-label="Ângulos"><button v-for="(a, i) in ANGLES" :key="a[0]" :aria-pressed="at === i" @click="choose(i)"><i>{{ i + 1 }}</i>{{ a[1] }}</button></nav>
    </main>
    <aside v-if="film" aria-live="off" class="tv-reel">
      <header><h1>{{ reel ? `Ano ${reel.year}` : 'O filme' }}</h1><span class="bar-of"><i :style="{ width: `${(reel?.part ?? 0) * 100}%` }" /></span><p class="tv-said">{{ reel?.text }}</p></header>
      <section><h2>O mundo a mudar</h2><p class="tv-said">É a história toda deste mundo, uma imagem de cada vez. As ilhas nascem, juntam-se e afundam-se.</p></section>
      <section><h2>Como se lê</h2><p class="tv-said">Cada bola é um bicho, com a cor do corpo dele. Cada triângulo é uma árvore.</p></section>
      <footer>No fim volta ao que se passa agora.<span>OK: voltar já.</span></footer>
    </aside>
    <aside v-else aria-live="off">
      <header v-if="state.status"><h1>{{ state.status.date.split(',')[0] }}</h1><p>{{ state.status.date.split(', ')[1] }}<template v-if="state.status.light < 0.35">, de noite</template></p><p><b>{{ state.status.pop }}</b> bichos, <b>{{ state.status.speciesTotal }}</b> espécies</p></header>
      <section v-if="scene && words" class="tv-now">
        <h2>{{ words[0] }}</h2>
        <p v-if="scene.waiting" class="tv-wait">Agora não encontro nada para «{{ ANGLES[at]![1] }}». Mostro-te isto enquanto espero.</p>
        <div v-if="mine" class="tv-faces"><Sticker :look="mine" :size="150" :grow="1.5" /><template v-if="other"><span>{{ scene.kind === 'luta' ? 'contra' : 'e' }}</span><Sticker :look="other.look" :size="150" :grow="1.5" /></template></div>
        <template v-if="caption"><h3>{{ caption.title }}</h3><p v-if="caption.sub" class="tv-sub">{{ caption.sub }}</p><p class="tv-said">{{ caption.text }}</p></template><p v-else class="tv-wait">A câmara vai a caminho.</p>
        <dl v-if="bars.length"><div v-for="b in bars" :key="b.name"><dt>{{ b.name }}</dt><dd><i :class="{ low: b.v < 0.3 }" :style="{ width: `${b.v * 100}%` }" /></dd></div></dl>
        <p v-if="!(kin && bars.length)" class="tv-note">{{ words[1] }}</p>
      </section>
      <section v-if="kin" class="tv-kin"><h2>De onde vêm</h2>
        <div><figure><Sticker :look="kin.mother.look" :size="120" :grow="1.5" /><figcaption>{{ kin.mother.name }}</figcaption></figure><span aria-hidden="true">→</span><figure><Sticker :look="kin.child.look" :size="120" :grow="1.5" /><figcaption>{{ kin.child.name }}</figcaption></figure></div>
        <p v-if="kin.diff.length">O que mudou: {{ kin.diff.join(', ') }}.</p><p v-else>Separaram-se em muitas coisas pequenas. Nenhuma se nota sozinha.</p>
      </section>
      <section v-if="news.length && !(kin && bars.length)" class="tv-news"><h2>Há pouco</h2><ul><li v-for="e in news" :key="e.id"><b>{{ e.title }}</b><span>{{ e.date }}</span></li></ul></section>
      <footer><b>{{ ANGLES[at]![1] }}</b> {{ ANGLES[at]![2] }}<span>Setas: outro ângulo. OK: outra cena.</span><span v-if="phone">Comando no telemóvel: {{ phone }}</span></footer>
    </aside>
  </div>
</template>
<style>
html.tv { font-size: clamp(8px, 1.04vw, 42px); } html.tv, html.tv body, html.tv #app { height: 100%; margin: 0; overflow: hidden; background: var(--ink); } html.tv #casa { display: none !important; }
.tv-page { display: flex; height: 100%; color: var(--white); background: var(--ink); } .tv-page.idle { cursor: none; } .tv-page main { position: relative; flex: 1 1 0; min-width: 0; overflow: hidden; } .tv-map { display: block; width: 100%; height: 100%; }
.tv-page aside { flex: 0 0 27%; box-sizing: border-box; height: 100%; overflow: hidden; background: var(--ink); color: var(--white); padding: 1.3rem 1.6rem 1.2rem; display: flex; flex-direction: column; }
.tv-page aside > * + * { margin-top: .9rem; padding-top: .9rem; border-top: 1px solid rgba(255, 253, 245, .28); } .tv-page p, .tv-page h1, .tv-page h2, .tv-page h3 { margin: 0; }
.tv-page header h1 { font: 400 2rem/1.1 'Bowlby One', sans-serif; color: var(--yellow); } .tv-page h2 { font: 400 1.15rem/1.2 'Bowlby One', sans-serif; color: var(--yellow); } .tv-now h3 { font-size: 1.6rem; line-height: 1.15; margin-top: .5rem; }
.tv-sub { opacity: .8; } .tv-said { font-size: 1.25rem; line-height: 1.35; margin-top: .4rem !important; min-height: 1.4em; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 7; overflow: hidden; } .tv-note { margin-top: .7rem !important; opacity: .85; } .tv-wait { margin-top: .4rem !important; }
.tv-faces { display: flex; align-items: center; margin-top: .6rem; } .tv-faces span { margin: 0 .7rem; font-weight: 600; } .tv-page .sticker { width: 6.2rem !important; height: 4.84rem !important; } .tv-kin .sticker { width: 4.6rem !important; height: 3.6rem !important; }
.tv-now dl { margin: .7rem 0 0; } .tv-now dl div { display: flex; align-items: center; margin-top: .3rem; } .tv-now dt { width: 5rem; } .tv-now dd { flex: 1; margin: 0; height: .7rem; background: rgba(255, 253, 245, .2); border-radius: 4px; overflow: hidden; } .tv-now dd i { display: block; height: 100%; background: var(--white); transition: width .6s; } .tv-now dd i.low { background: #ff7a6b; }
.tv-now, .tv-kin { flex: none; } .tv-kin > div { display: flex; align-items: center; margin: .5rem 0 .4rem; } .tv-kin figure { margin: 0; flex: 1; text-align: center; min-width: 0; } .tv-kin figcaption { font-size: .85rem; line-height: 1.2; } .tv-kin div > span { font-size: 1.6rem; }
.tv-news { flex: 0 1 auto; min-height: 0; overflow: hidden; } .tv-news ul { list-style: none; margin: .4rem 0 0; padding: 0; } .tv-news li { margin-top: .35rem; line-height: 1.25; } .tv-news span { display: block; font-size: .85rem; opacity: .75; }
.tv-page footer { margin-top: auto !important; flex: none; font-size: .95rem; line-height: 1.35; } .tv-page footer span { display: block; opacity: .75; }
.tv-angles { position: absolute; left: 1.4rem; bottom: 1.4rem; right: 1.4rem; display: flex; flex-wrap: wrap; opacity: 0; transition: opacity .4s; } .tv-angles.shown { opacity: 1; } .tv-angles button { font: inherit; font-size: 1.1rem; font-weight: 600; margin: 0 .5rem .5rem 0; padding: .6rem 1rem; border: 0; border-radius: 8px; background: var(--white); color: var(--ink); cursor: pointer; } .tv-angles button[aria-pressed=true] { background: var(--yellow); } .tv-angles i { font-style: normal; opacity: .7; margin-right: .5rem; } .tv-angles button:focus-visible { outline: 4px solid var(--blue); }
.tv-off { position: absolute; left: 1.4rem; top: 1.4rem; background: var(--ink); padding: .5rem 1rem; border-radius: 6px; } .tv-page .veil { pointer-events: none; }
@media (orientation: portrait) { .tv-page { flex-direction: column; } .tv-page aside { flex-basis: 48%; } html.tv { font-size: 15px; } }
</style>
