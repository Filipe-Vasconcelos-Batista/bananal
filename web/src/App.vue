<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import Belts from './components/Belts.vue';
import BichoView from './components/BichoView.vue';
import Charts from './components/Charts.vue';
import Chronicle from './components/Chronicle.vue';
import Help from './components/Help.vue';
import Islands from './components/Islands.vue';
import Descent from './components/Descent.vue';
import Documentary from './components/Documentary.vue';
import Film from './components/Film.vue';
import Stories from './components/Stories.vue';
import Inventions from './components/Inventions.vue';
import Lives from './components/Lives.vue';
import Museum from './components/Museum.vue';
import Atlas from './components/Atlas.vue';
import River from './components/River.vue';
import SpeciesTree from './components/SpeciesTree.vue';
import { IslandSound } from './sound';
import { savePoster } from './poster';
import { moonWord } from './ebb';
import { ATTACKS, PEACEFUL } from './attacks';
import { heatColor, scaleColor } from './draw';
import { IslandMap } from './map';
import { census, LINES, OUTSIDE } from './springs';
import { bicho, connect, follow, live, notify, send, state } from './net';

type Tab = 'cronica' | 'especies' | 'numeros' | 'bicho'; type Tool = 'ver' | 'bananas' | 'tree' | 'plague';
const TABS: [Tab, string][] = [['cronica', 'Crónica'], ['especies', 'Espécies'], ['numeros', 'Números'], ['bicho', 'Bicho']];
/** À primeira vista só há o que quase toda a gente procura. O resto aparece com «Mais», e fica como se deixou. */
const more = ref((() => { try { return localStorage.getItem('bananal-mais') === '1'; } catch { return false; } })());
function showMore(): void { more.value = !more.value; if (!more.value) tool.value = 'ver'; try { localStorage.setItem('bananal-mais', more.value ? '1' : '0'); } catch { /* fica só enquanto a página estiver aberta */ } }
const TOOLS: [Tool, string][] = [['ver', 'Observar'], ['bananas', 'Largar bananas'], ['tree', 'Plantar bananeira'], ['plague', 'Largar uma doença']];
const WEATHER: Record<string, string> = { seca: 'seca', abundância: 'fartura', rigor: 'frio rigoroso', praga: 'praga' };
const tab = ref<Tab>('cronica'), tool = ref<Tool>('ver'), canvas = ref<HTMLCanvasElement>(), species = ref(0), speed = computed(() => state.status?.speed ?? 1);
const TINTS = { natural: ['Cor natural', '', ''], diet: ['Gosto por carne', 'fruta e algas', 'carne'], aqua: ['Jeito para nadar', 'terra', 'mar'], energy: ['Energia', 'com fome', 'saciado'], ill: ['Doença', 'são', 'doente'], care: ['Cuidado com as crias', 'nenhum', 'muito'], breath: ['Fôlego', 'arranque', 'resistência'], wings: ['Asas', 'nenhumas', 'grandes'], learn: ['Aprende com o que come', 'nada', 'muito'], shell: ['Carapaça', 'nenhuma', 'inteira'], teeth: ['Dentes', 'fracos', 'fortes'], dive: ['Mergulho', 'nenhum', 'fundo'], dig: ['Garras de escavar', 'nenhumas', 'grandes'], attack: ['Como mordem', '', ''], night: ['Olhos', 'de dia', 'de noite'], neck: ['Pescoço', 'nenhum', 'comprido'], mites: ['Carraças', 'nenhumas', 'muitas'], legs: ['Patas', 'nenhumas', 'inteiras'], hoard: ['Guarda comida', 'nunca', 'muito'], gut: ['Barriga', 'pequena', 'grande'], warm: ['Temperatura do corpo', 'gelado', 'a escaldar'], fur: ['Pelo', 'nenhum', 'muito'], mane: ['Juba', 'nenhuma', 'grande'], line: ['Fonte de origem', '', ''] } as const;
const tint = ref<keyof typeof TINTS>('natural');
watch(tint, (t) => { if (map) map.tint = t; });
/** Quantos há de cada fonte agora. Conta-se quando chega um estado novo. */
const lines = computed(() => state.status && state.hello?.springs ? census(live.lines, state.hello.springs.length) : []);
const film = ref(false), documentary = ref(false), river = ref(false), atlas = ref(false), descent = ref(false), belts = ref(false), lives = ref(false), museum = ref(false), inventions = ref(false), stories = ref(false), choosing = ref(false), helping = ref(false), old = ref(false), realms = ref(false), seams = ref(false), sounding = ref(false);
watch(old, (o) => { if (map) map.old = o; if (o) realms.value = seams.value = false; }); watch(realms, (r) => { if (map) map.realms = r; if (r) old.value = false; }); watch(seams, (v) => { if (map) map.seams = v; if (v) old.value = false; }); watch([film, documentary], ([f, d]) => { if (f || d) old.value = false; });
let sound: IslandSound | null = null;
let map: IslandMap | null = null, ro: ResizeObserver | null = null, resume = 4;

onMounted(() => {
  // Só se abre sozinha na primeira visita.
  try { if (!localStorage.getItem('bananal-visto')) { helping.value = true; localStorage.setItem('bananal-visto', '1'); } } catch { /* sem armazenamento, sem ajuda automática */ }
  connect(); addEventListener('keydown', keys); });
onUnmounted(() => { sound?.stop(); map?.destroy(); ro?.disconnect(); removeEventListener('keydown', keys); });
watch(() => state.hello, (h) => {
  if (!h || !canvas.value || map) return;
  map = new IslandMap(canvas.value, h);
  map.season = state.status?.season ?? 0;
  ro = new ResizeObserver(() => map?.resize()); ro.observe(canvas.value);
});
watch([() => state.status?.season, film], ([s, on]) => { if (map && !on) { map.film = null; map.season = s ?? 0; } });
function toggleSound() {
  if (sound) { sound.stop(); sound = null; } else sound = new IslandSound(() => live.cur, () => ({ season: state.status?.season ?? 0, light: state.status?.light ?? 1 }), () => ({ x: map?.x ?? 1200, y: map?.y ?? 750, radius: (canvas.value?.clientWidth ?? 900) / 2 / (map?.zoom ?? 1) }));
  sounding.value = !!sound;
}
watch(() => state.followId, (id) => { if (map) map.followId = id; });
watch(bicho, (b) => { if (map) map.vision = b && !state.lost ? { range: b.range, fov: b.fov } : null; });

const setSpeed = (v: number) => send({ t: 'velocidade', v });
const toggle = () => { if (speed.value) { resume = speed.value; setSpeed(0); } else setSpeed(resume); };
function keys(e: KeyboardEvent) {
  if (e.key === 'Escape') { follow(0); tool.value = 'ver'; highlight(0); return; }
  if (e.repeat || (e.target as HTMLElement).closest('input, button, a, summary, [role=button]')) return;
  if (e.key === ' ') { e.preventDefault(); toggle(); }
}
// Depois de um clique com o rato o botão larga o foco, para o espaço voltar a ser a pausa.
const unfocus = (e: MouseEvent) => { if (e.detail) (e.target as HTMLElement).closest('button')?.blur(); };
function watchBicho(id: number) { if (!live.cur?.critters.has(id)) { notify('Esse bicho já não está na ilha.'); return; } follow(id); if (map) { map.followId = id; map.goTo(id); } tab.value = 'bicho'; }
const poster = () => { if (map && state.status) savePoster(map).catch(() => notify('Não consegui fazer o cartaz.')); };
function highlight(id: number) { species.value = id; }
// Só se destaca no mapa uma espécie que ainda lá esteja.
watch([species, tab, () => state.status?.species], () => { if (map) map.highlight = tab.value === 'especies' && [...live.cur?.critters.values() ?? []].some((c) => c.species === species.value) ? species.value : 0; });

// Rato e toque: arrastar move, dois dedos ou a roda aproximam, clicar usa a ferramenta.
const ptr = new Map<number, { x: number; y: number }>(); let moved = 0;
const pos = (e: PointerEvent | WheelEvent) => { const b = canvas.value!.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function down(e: PointerEvent) {
  if (e.button !== 0) return; canvas.value!.setPointerCapture(e.pointerId); ptr.set(e.pointerId, pos(e)); moved = ptr.size === 1 ? 0 : 99; }
function move(e: PointerEvent) {
  const a = ptr.get(e.pointerId); if (!a || !map) return; const b = pos(e);
  if (ptr.size === 2) { const o = [...ptr.entries()].find(([k]) => k !== e.pointerId)![1]; map.zoomAt((b.x + o.x) / 2, (b.y + o.y) / 2, Math.hypot(b.x - o.x, b.y - o.y) / Math.max(1, Math.hypot(a.x - o.x, a.y - o.y))); moved = 99; }
  else { moved += Math.hypot(b.x - a.x, b.y - a.y); if (moved > 5) { if (map.followId) map.followId = 0; map.pan(b.x - a.x, b.y - a.y); } }
  ptr.set(e.pointerId, b);
}
function up(e: PointerEvent) {
  const had = ptr.delete(e.pointerId); if (!had || !map || moved > 5 || ptr.size || e.type === 'pointercancel') return;
  if (film.value) return;
  const p = pos(e);
  if (tool.value === 'ver') { const c = map.pick(p.x, p.y); if (c) { follow(c.id); map.followId = c.id; tab.value = 'bicho'; } else { const said = map.describe(p.x, p.y); if (said) notify(said, 7000); } }
  else { send({ t: tool.value, ...map.spot(p.x, p.y) }); if (tool.value === 'plague') tint.value = 'ill'; }
}
function wheel(e: WheelEvent) { const p = pos(e); map?.zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0015)); }
</script>
<template>
  <div :class="['app', { watching: documentary }]" @click="unfocus">
    <main>
      <canvas ref="canvas" :class="['map', tool]" role="img" aria-label="Mapa da ilha ao vivo" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel.prevent="wheel" />
      <div class="brand"><h1>Bananal</h1><p v-if="old">A terra no dia em que a ilha nasceu</p><p v-else-if="realms && !film">A cor que mais se cheira em cada sítio</p><p v-else-if="state.status && !film">{{ state.status.date }}<template v-if="WEATHER[state.status.weather]">, {{ WEATHER[state.status.weather] }}</template><template v-if="state.hello?.moon && moonWord(state.status.tick)">, {{ moonWord(state.status.tick) }}</template></p></div>
      <div v-if="!film" class="tint"><label>Colorir por <select v-model="tint"><template v-for="(t, k) in TINTS" :key="k"><option v-if="(k !== 'care' || state.hello?.care) && (k !== 'breath' || state.hello?.breath) && (k !== 'wings' || state.hello?.wings) && (k !== 'learn' || state.hello?.taste) && (k !== 'attack' || state.hello?.attacks) && (k !== 'night' || state.hello?.nights) && (k !== 'dive' || state.hello?.deep) && (k !== 'neck' || state.hello?.leaves) && (k !== 'dig' || state.hello?.burrows) && (k !== 'mites' || state.hello?.cleaning) && (k !== 'legs' || state.hello?.brine) && (k !== 'hoard' || state.hello?.larder) && (k !== 'gut' || state.hello?.stomach) && (k !== 'warm' && k !== 'fur' || state.hello?.warmth) && (k !== 'mane' || state.hello?.display) && (k !== 'line' || state.hello?.springs?.length) && (k !== 'shell' && k !== 'teeth' || state.hello?.armour)" :value="k">{{ t[0] }}</option></template></select></label>
        <p v-if="tint === 'attack'" class="kinds"><span v-for="a in ATTACKS" :key="a[0]"><i :style="{ background: a[1] }" />{{ a[2] }}</span><span><i :style="{ background: PEACEFUL }" />não caça</span></p>
        <p v-else-if="tint === 'line'" class="kinds"><span v-for="(s, i) in state.hello?.springs" :key="s.name"><i :style="{ background: LINES[i] }" />{{ s.name }}<b>{{ lines[i] ?? 0 }}</b></span><span v-if="lines.at(-1)"><i :style="{ background: OUTSIDE }" />de fora<b>{{ lines.at(-1) }}</b></span></p>
        <p v-else-if="tint !== 'natural'"><span>{{ TINTS[tint][1] }}</span><i :style="{ background: `linear-gradient(90deg, ${(tint === 'warm' ? [heatColor(0), heatColor(0.5), heatColor(1)] : [scaleColor(0), scaleColor(1)]).join(', ')})` }" /><span>{{ TINTS[tint][2] }}</span></p></div>
      <p v-if="!state.online" class="toast" role="status">A ligar à ilha…</p><p v-else-if="state.notice" class="toast" role="status">{{ state.notice }}</p>
      <Film v-if="film" @frame="(f) => { if (map) map.film = f; }" @season="(s) => { if (map) map.season = s; }" @close="film = false" />
      <div v-else class="controls">
        <div class="group" role="group" aria-label="Velocidade"><button v-for="v in state.hello?.speeds" :key="v" :aria-pressed="speed === v" @click="setSpeed(v)">{{ v ? `${v}×` : 'Pausa' }}</button></div>
        <div class="group many extras" role="group" aria-label="A ilha"><button @click="choosing = true">Ilhas</button><button @click="documentary = !!map">Documentário</button><button :aria-pressed="sounding" @click="toggleSound">Som</button><button v-if="more" @click="film = true">Filme</button><button v-if="more" @click="poster">Cartaz</button><button @click="helping = true">Ajuda</button></div>
        <div v-if="more" class="group" role="group" aria-label="Ferramenta"><button v-for="t in TOOLS" :key="t[0]" :aria-pressed="tool === t[0]" @click="tool = t[0]">{{ t[1] }}</button></div>
        <div v-if="more && (state.hello?.marks || state.hello?.geography || state.hello?.seams)" class="group" role="group" aria-label="Mapa"><button v-if="state.hello?.marks" :aria-pressed="realms" @click="realms = !realms">Territórios</button><button v-if="state.hello?.seams" :aria-pressed="seams" title="Dentes onde as placas chocam, duas linhas onde se afastam, tracejado onde roçam" @click="seams = !seams">Placas</button><button v-if="state.hello?.geography" :aria-pressed="old" @click="old = !old">Mapa antigo</button></div>
        <div class="group many" role="group" aria-label="Para ler e ver"><button @click="stories = true">Histórias</button><a v-if="state.hello?.round" href="/globo">Globo</a><a href="/eras">Eras</a><button @click="descent = true">Árvore</button><a href="/descobertas">Descobertas</a><a href="/tv">Na TV</a><template v-if="more"><a href="/livro">Livro</a><a href="/gazeta">Gazeta</a><a href="/glossario">Glossário</a><a href="/filme">Filme do mundo</a><a v-if="state.hello?.springs" href="/terra">Como na Terra?</a><button @click="river = true">Rio</button><button @click="atlas = true">Atlas</button><button v-if="state.hello?.equator" @click="belts = true">Atrás do calor</button><button @click="lives = true">Vidas</button><button @click="museum = true">Museu</button><button @click="inventions = true">Invenções</button></template><button :aria-expanded="more" @click="showMore">{{ more ? 'Menos' : 'Mais' }}</button></div>
      </div>
      <Documentary v-if="documentary" :map="map!" @close="documentary = false" />
      <Help v-if="helping" @close="helping = false" />
      <Atlas v-if="atlas" @close="atlas = false" @species="(id) => { species = id; tab = 'especies'; }" />
      <River v-if="river" @close="river = false" @species="(id) => { species = id; tab = 'especies'; }" />
      <Descent v-if="descent" @close="descent = false" @species="(id) => { species = id; tab = 'especies'; }" />
      <Belts v-if="belts" @close="belts = false" @species="(id) => { species = id; tab = 'especies'; }" />
      <Lives v-if="lives" @close="lives = false" @species="(id) => { species = id; tab = 'especies'; }" />
      <Museum v-if="museum" @close="museum = false" />
      <Stories v-if="stories" @close="stories = false" />
      <Inventions v-if="inventions" @close="inventions = false" @species="(id) => { species = id; tab = 'especies'; }" />
      <Islands v-if="choosing" @close="choosing = false" />
    </main>
    <aside>
      <p v-if="state.status" class="tally"><span><b>{{ state.status.pop }}</b> {{ state.status.pop === 1 ? 'bicho' : 'bichos' }}</span><span><b>{{ state.status.speciesTotal }}</b> {{ state.status.speciesTotal === 1 ? 'espécie' : 'espécies' }}</span><span><b>{{ state.status.gen }}</b> {{ state.status.gen === 1 ? 'geração' : 'gerações' }}</span></p>
      <nav role="tablist"><button v-for="t in TABS" :key="t[0]" role="tab" :aria-selected="tab === t[0]" @click="tab = t[0]">{{ t[1] }}</button></nav>
      <div class="body" role="tabpanel">
        <Chronicle v-if="tab === 'cronica'" @bicho="watchBicho" @species="(id) => { species = id; tab = 'especies'; }" />
        <SpeciesTree v-else-if="tab === 'especies'" :selected="species" @select="highlight" />
        <Charts v-else-if="tab === 'numeros'" /><BichoView v-else @bicho="watchBicho" />
      </div>
    </aside>
  </div>
</template>
