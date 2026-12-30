<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { mouthOf, onStage } from '../craters';
import { onFault } from '../quakes';
import { Camera, inside, type Pose } from '../camera';
import { Director, pace, type Caption, type Scene, type Shot } from '../director';
import { bytes } from '../land';
import type { IslandMap } from '../map';
import { gap, near } from '../round';
import { SEA } from '../tide';
import { api, bicho, follow, live, state, type Critter } from '../net';
const props = defineProps<{ map: IslandMap }>(), emit = defineEmits<{ close: [] }>();
const caption = shallowRef<Caption | null>(null), shut = ref(false), hint = ref(true), shot = ref(0);
const map = props.map, hello = state.hello!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tudo o que é preciso para voltar exatamente onde se estava.
const before = { x: map.x, y: map.y, zoom: map.zoom, ring: map.followId, vision: map.vision, highlight: map.highlight, tint: map.tint, id: state.followId, lost: state.lost, bicho: bicho.value, focus: document.querySelector<HTMLElement>('button:focus-visible') };
let relief = '', heights = new Uint8Array(0);
const wet = (x: number, y: number) => { if (relief !== hello.elevation) heights = bytes(relief = hello.elevation); return heights[Math.min(hello.th - 1, Math.floor(y / hello.tile)) * hello.tw + Math.min(hello.tw - 1, Math.floor(x / hello.tile))]! <= (state.status?.sea ?? SEA) * 255; };

const camera = new Camera({ x: map.x, y: map.y, zoom: map.zoom });
let notables: Scene['notables'] = null, asked = -1e9, stepped = 0, online = true, swap = 0, swapped = 0, seen = { x: 0, y: 0 }, closed = false, full = false, timer = 0, lock: WakeLockSentinel | null = null;
const size = () => { const c = document.querySelector<HTMLCanvasElement>('.map')!; return [Math.max(1, c.clientWidth), Math.max(1, c.clientHeight)] as const; };

/** Onde a câmara devia estar agora. Se o bicho já não existe, fica no último sítio onde esteve. */
function target(t: Shot, now: number, at: (c: Critter) => { x: number; y: number }): Pose {
  const [vw, vh] = size(), c = t.id ? live.cur?.critters.get(t.id) : undefined, p = t.prey ? live.cur?.critters.get(t.prey) : undefined, held = still ? 0 : Math.max(0, now - t.arrive);
  if (c) { const a = at(c), b = p && Math.hypot(gap(p.x - c.x), p.y - c.y) < 170 ? at(p) : a; seen = { x: a.x * 0.7 + near(b.x, a.x) * 0.3, y: a.y * 0.7 + b.y * 0.3 }; }
  // Nos planos largos a câmara desliza devagar; nos de perto, aproxima-se um pouco.
  const slide = t.id ? 0 : Math.min(held, 25_000) / 1000 * t.span * 0.014 * (t.n % 2 ? 1 : -1), zoom = Math.sqrt(vw * vh) / 2.6 / t.span * (1 + 0.08 * Math.min(1, held / t.hold));
  // Um pouco acima do centro, para a legenda não tapar quem se filma.
  return inside({ x: seen.x + slide, y: seen.y + slide * 0.3 + vh * 0.06 / zoom, zoom }, vw, vh, hello.w, hello.h);
}
let place: (c: Critter) => { x: number; y: number } = (c) => c;
const director = new Director(Math.random, (t, s) => {
  seen = { x: t.x, y: t.y };
  if (still) { swap = s.now + 450; return 900; }
  return camera.go(target(t, s.now, place), s.now, size()[0]);
});

function step(now: number): void {
  const frame = live.cur, status = state.status; if (!frame || !status) return;
  if (now - asked > 6000) { asked = now; api<Scene['notables']>('notaveis').then((n) => { notables = n; }, () => { /* tenta outra vez a seguir */ }); }
  const was = director.shot;
  director.step({ now, frame, status: { ...status, speed: pace(status) }, w: hello.w, h: hello.h, fights: live.fights, brood: live.brood, glances: live.glances, nameOf: (id) => status.species.find((x) => x.id === id)?.name, bicho: bicho.value, lost: state.lost, entries: state.entries, trees: live.trees, notables, wet, taste: state.hello?.taste, quake: onFault(live.tremor, frame.tick, pace(status)), volcano: onStage(live.volcano, live.craters), mouthOf: (e) => mouthOf(e, live.volcano, live.craters) });
  const t = director.shot!, c = director.caption, o = caption.value;
  if (t !== was) { shot.value = t.n; if (t.id !== state.followId) follow(t.id); }
  if (c?.key !== o?.key || c?.text !== o?.text || c?.title !== o?.title || c?.sub !== o?.sub) caption.value = c;
}
/** Corre antes de cada imagem do mapa: com a página escondida, para tudo. */
function pilot(now: number, at: (c: Critter) => { x: number; y: number }): void {
  place = at;
  if (state.online !== online) { online = state.online; if (online) director.reset(); }
  if (online && now - stepped > 120) { stepped = now; step(now); }
  const t = director.shot; if (!t) return;
  const to = target(t, now, at), [vw, vh] = size(), speed = state.status ? pace(state.status) : 1;
  if (!still) camera.move(to, now, vw, speed > 16 ? 1.8 : speed > 4 ? 0.8 : 0.35);
  else {
    const off = Math.max(Math.abs(gap(to.x - camera.pose.x)) / vw, Math.abs(to.y - camera.pose.y) / vh) * camera.pose.zoom;
    if (!swap && now > t.arrive && off > 0.3 && now - swapped > 4000) swap = now + 450;
    if (swap) { shut.value = true; if (now >= swap) { camera.cut(to); swap = 0; swapped = now; shut.value = false; } }
  }
  map.x = camera.pose.x; map.y = camera.pose.y; map.zoom = camera.pose.zoom;
  // O anel aparece à chegada, para se perceber de quem se fala. Com o tempo a correr fica sempre: é fácil perdê-lo de vista.
  map.followId = t.id && !t.died && now > t.arrive - 400 && (speed > 4 || now < t.arrive + 3500) ? t.id : 0; map.vision = null; map.highlight = 0;
}

function restore(): void { map.x = before.x; map.y = before.y; map.zoom = before.zoom; map.followId = before.ring; map.highlight = before.highlight; map.vision = before.vision; }
function leave(): void {
  if (closed) return; closed = true;
  map.pilot = null; map.tint = before.tint;
  follow(before.id); state.lost = before.lost; bicho.value = before.bicho;
  restore(); emit('close');
  void nextTick(() => { restore(); before.focus?.focus(); });
  // Ao sair do ecrã inteiro o mapa muda de tamanho mais uma vez.
  if (document.fullscreenElement && full) document.exitFullscreen().then(restore, () => { /* já tinha saído */ });
}
function key(e: KeyboardEvent): void {
  if (e.repeat || ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta'].includes(e.key)) return;
  e.preventDefault(); e.stopPropagation(); leave();
}
// No ecrã inteiro, o Esc é do browser: só se dá por ele quando o ecrã inteiro acaba.
function screen(): void { if (document.fullscreenElement) full = true; else if (full) leave(); }
function stir(): void { hint.value = true; clearTimeout(timer); timer = window.setTimeout(() => { hint.value = false; }, 3500); }
/** Pede ao computador que não apague o ecrã; se não deixar, não faz mal. */
async function awake(): Promise<void> {
  if (document.visibilityState !== 'visible') return;
  try { const l = await navigator.wakeLock.request('screen'); if (closed) void l.release(); else lock = l; } catch { /* sem isso também funciona */ }
}
onMounted(() => {
  map.tint = 'natural'; map.pilot = pilot; stir(); void awake();
  addEventListener('keydown', key, true); document.addEventListener('fullscreenchange', screen); document.addEventListener('visibilitychange', awake);
  document.documentElement.requestFullscreen?.().then(() => { full = true; if (closed) void document.exitFullscreen().catch(() => {}); }, () => { /* o browser não deixou: fica na janela */ });
});
onUnmounted(() => {
  leave(); clearTimeout(timer); void lock?.release().catch(() => {});
  removeEventListener('keydown', key, true); document.removeEventListener('fullscreenchange', screen); document.removeEventListener('visibilitychange', awake);
});
</script>
<template>
  <div :class="['documentary', { idle: !hint }]" role="region" aria-label="Documentário" @click="leave" @pointermove="stir">
    <div :class="['veil', { shut }]" />
    <Transition name="fade"><div v-if="caption" :key="shot" class="third" aria-live="polite">
      <h2>{{ caption.title }}</h2><p v-if="caption.sub" class="sub">{{ caption.sub }}</p>
      <Transition name="fade" mode="out-in"><p :key="caption.key" class="said">{{ caption.text }}</p></Transition>
    </div></Transition>
    <Transition name="fade"><p v-if="hint" class="leave">Toca ou carrega numa tecla para sair</p></Transition>
  </div>
</template>
