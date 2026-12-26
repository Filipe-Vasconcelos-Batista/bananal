<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { bytesOf, farthest, landShare, paintRelief, type Sheet, type Trail } from '../atlas';
import { bodyColor } from '../draw';
import { api } from '../net';
import { yearOf } from '../river';
const emit = defineEmits<{ close: []; species: [id: number] }>();
const box = ref<HTMLDialogElement>(), cv = ref<HTMLCanvasElement>(), ticks = ref<number[]>([]), at = ref(0), page = shallowRef<Sheet | null>(null), relief = shallowRef<Uint8Array>(new Uint8Array(0)), failed = ref(false), playing = ref(false);
const chosen = ref(0), trail = shallowRef<Trail>([]), K = 5, kept = new Map<number, Sheet>(); let timer = 0, asked = 0;
async function read(i: number) {
  const t = ticks.value[i]; if (t === undefined) return; const mine = ++asked;
  try { const s = kept.get(t) ?? await api<Sheet>(`atlas?quando=${t}`); kept.set(t, s); if (kept.size > 80) kept.delete(kept.keys().next().value!); if (mine !== asked) return; relief.value = bytesOf(s.relief); page.value = s; failed.value = false; } catch { if (mine === asked) failed.value = true; }
}
onMounted(async () => { box.value!.showModal(); try { ticks.value = (await api<{ folhas: number[] }>('atlas')).folhas; at.value = Math.max(0, ticks.value.length - 1); await read(at.value); } catch { failed.value = true; } });
onUnmounted(() => clearTimeout(timer));
watch(at, (i) => void read(i));
async function turn() { if (!playing.value) return; if (at.value >= ticks.value.length - 1) { playing.value = false; return; } at.value++; await read(at.value); timer = window.setTimeout(turn, 260); }
function play() { playing.value = !playing.value; clearTimeout(timer); if (playing.value) { if (at.value >= ticks.value.length - 1) at.value = 0; timer = window.setTimeout(turn, 260); } }
async function pick(id: number) { if (chosen.value === id) { chosen.value = 0; trail.value = []; return; } chosen.value = id; trail.value = []; try { const t = await api<Trail>(`atlas/caminho?especie=${id}`); if (chosen.value === id) trail.value = t; } catch { failed.value = true; } }
const land = computed(() => page.value ? Math.round(landShare(relief.value, page.value.sea) * 100) : 0);
const far = computed(() => Math.round(farthest(trail.value)));
const own = computed(() => trail.value.length > 1 ? `Do ano ${yearOf(trail.value[0]![0])} ao ano ${yearOf(trail.value.at(-1)![0])}, o meio dos seus bichos chegou a afastar-se ${far.value === 1 ? 'uma casa' : `${far.value} casas`} do sítio onde começou.` : chosen.value ? 'Ainda só há uma folha com ela.' : '');
let ground: { key: string; cv: HTMLCanvasElement } | null = null;
function draw() {
  const s = page.value, c = cv.value; if (!s || !c) return; c.width = s.tw * K; c.height = s.th * K; const g = c.getContext('2d')!;
  if (ground?.key !== `${s.tick}`) { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const q = k.getContext('2d')!, img = q.createImageData(c.width, c.height); paintRelief(img, relief.value, s.sea, s.tw, s.th, K); q.putImageData(img, 0, 0); ground = { key: `${s.tick}`, cv: k }; }
  g.drawImage(ground.cv, 0, 0); const xy = (t: number) => [(t % s.tw + 0.5) * K, (Math.floor(t / s.tw) + 0.5) * K] as const;
  g.fillStyle = 'rgba(28,84,48,.75)'; for (const t of s.trees) { const [x, y] = xy(t); g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 3.2, y + 2.5); g.lineTo(x - 3.2, y + 2.5); g.fill(); }
  g.lineWidth = 1; g.strokeStyle = 'rgba(20,26,66,.85)';
  s.who.forEach(([t, hue, , id], i) => { const [x, y] = xy(t), far = chosen.value && chosen.value !== id, a = i * 2.4; g.globalAlpha = far ? 0.25 : 1; g.fillStyle = bodyColor(hue / 255); g.beginPath(); g.arc(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 3.4, 0, 7); g.fill(); if (!far) g.stroke(); }); g.globalAlpha = 1;
  const t = trail.value; if (t.length > 1) {
    g.lineJoin = 'round'; for (const [w, col] of [[6, 'rgba(20,26,66,.9)'], [3, '#fff']] as const) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); t.forEach(([, x, y], i) => i ? g.lineTo(x * K, y * K) : g.moveTo(x * K, y * K)); g.stroke(); }
    const now = t.filter(([k]) => k <= s.tick).at(-1); if (now) { g.fillStyle = '#ffd84d'; g.strokeStyle = 'rgba(20,26,66,.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(now[1] * K, now[2] * K, 8, 0, 7); g.fill(); g.stroke(); }
  }
}
watch([page, trail, chosen, cv], draw, { flush: 'post' });
</script>
<template>
  <dialog ref="box" class="atlas" aria-labelledby="atlas" @close="emit('close')" @keydown.stop>
    <header><h2 id="atlas">Atlas</h2><button class="solid" @click="box!.close()">Voltar à ilha</button></header>
    <p v-if="failed" role="status">Não consegui abrir esta folha.</p>
    <p v-else-if="!page">A abrir o atlas…</p>
    <template v-if="page">
      <div class="time">
        <button class="plain" :disabled="ticks.length < 2" @click="play">{{ playing ? 'Parar' : 'Passar as folhas' }}</button>
        <label><span>Ano {{ yearOf(page.tick) }}</span><input v-model.number="at" type="range" min="0" :max="Math.max(0, ticks.length - 1)" :disabled="ticks.length < 2" :aria-valuetext="`Ano ${yearOf(ticks[at] ?? 0)}`" @pointerdown="playing = false"></label>
      </div>
      <p v-if="ticks.length < 2" class="quiet">Só há uma folha. Guarda-se outra no fim de cada ano.</p>
      <div class="open">
        <canvas ref="cv" role="img" :aria-label="`Mapa do ano ${yearOf(page.tick)}: ${land}% de terra, ${page.who.length} bichos e ${page.trees.length} árvores`" />
        <div class="side">
          <p class="sum"><b>{{ land }}%</b> de terra, <b>{{ page.who.length }}</b> bichos, <b>{{ page.trees.length }}</b> árvores</p>
          <template v-if="page.kinds.length"><h3>Quem vivia</h3>
            <ul><li v-for="k in page.kinds" :key="k.id"><button :aria-pressed="chosen === k.id" @click="pick(k.id)"><i :style="{ background: bodyColor(k.hue / 255) }" />{{ k.name }}<span>{{ k.count }}</span></button></li></ul>
            <p class="quiet">{{ own || 'Escolhe uma espécie para veres por onde andou ao longo dos anos.' }}</p>
            <button v-if="chosen" class="plain" @click="emit('species', chosen); box!.close()">Abrir a ficha</button></template>
          <template v-if="page.news.length"><h3>Nesse ano</h3><ul class="news"><li v-for="n in page.news" :key="n.tick + n.title">{{ n.title }}</li></ul></template>
        </div>
      </div>
    </template>
  </dialog>
</template>
<style scoped>
.atlas { width: min(1240px, calc(100vw - 32px)); max-height: 94vh; }
header { display: flex; justify-content: space-between; align-items: center; gap: 16px; } h2 { margin: 0; }
.time { display: flex; gap: 16px; align-items: center; margin: 14px 0; } .time label { flex: 1; display: flex; gap: 14px; align-items: center; } .time label span { font-weight: 700; min-width: 5.5em; font-variant-numeric: tabular-nums; } .time input { flex: 1; min-width: 0; }
.open { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 20px; align-items: start; } canvas { width: 100%; height: auto; border-radius: 8px; display: block; }
h3 { margin: 16px 0 6px; font-size: 1rem; } .sum { margin: 0; } ul { list-style: none; padding: 0; margin: 0; }
li button { display: flex; width: 100%; align-items: center; gap: 8px; border: 0; background: none; color: inherit; font: inherit; text-align: left; padding: 6px 8px; border-radius: 6px; cursor: pointer; } li button:hover { background: rgb(20 26 66 / .08); } li button[aria-pressed=true] { background: #ffe08a; color: var(--ink); font-weight: 700; } li span { margin-left: auto; font-variant-numeric: tabular-nums; } i { width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid currentColor; flex: none; }
.news li { padding: 3px 0; } .quiet { font-size: .9rem; }
@media (max-width: 760px) { .open { grid-template-columns: minmax(0, 1fr); } .time { flex-wrap: wrap; } .time label { flex-basis: 100%; } }
</style>
