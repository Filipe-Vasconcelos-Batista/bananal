<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { loadReel, type Reel } from '../film';
import { state, type Frame } from '../net';
const emit = defineEmits<{ frame: [f: Frame | null]; season: [s: number]; close: [] }>();
const reel = shallowRef<Reel | null>(null), i = ref(0), playing = ref(true), failed = ref(false), YEAR = 14400, SEASON = ['primavera', 'verão', 'outono', 'inverno'];
let timer = 0;
onMounted(async () => {
  try { reel.value = await loadReel(state.hello!.w, state.hello!.h); } catch { failed.value = true; return; }
  if (reel.value.frames.length < 3) return;
  timer = window.setInterval(() => { if (!playing.value) return; if (i.value < reel.value!.frames.length - 1) i.value++; else playing.value = false; }, 90);
});
onUnmounted(() => { clearInterval(timer); emit('frame', null); });
const cur = computed(() => reel.value?.frames[i.value]);
watch(cur, (f) => { if (f && reel.value!.frames.length >= 3) { emit('frame', f); emit('season', Math.floor(f.tick / (YEAR / 4)) % 4); } });
const caption = computed(() => reel.value?.captions.findLast((e) => e.tick <= (cur.value?.tick ?? 0)));
const when = computed(() => { const t = cur.value?.tick ?? 0; return `Ano ${Math.floor(t / YEAR) + 1}, ${SEASON[Math.floor(t / (YEAR / 4)) % 4]}`; });
function toggle() { if (!playing.value && i.value >= reel.value!.frames.length - 1) i.value = 0; playing.value = !playing.value; }
</script>
<template>
  <div class="film" role="group" aria-label="Filme da ilha">
    <p v-if="failed">Não consegui carregar o filme.</p>
    <p v-else-if="!reel">A preparar o filme…</p>
    <p v-else-if="reel.frames.length < 3">O filme guarda uma imagem por dia da ilha. Ainda só há {{ reel.frames.length }}: volta daqui a uns minutos.</p>
    <template v-else>
      <p><b>{{ when }}</b><span>{{ cur!.critters.size }} bichos</span><span v-if="caption">{{ caption.title }}</span></p>
      <input v-model.number="i" type="range" min="0" :max="reel.frames.length - 1" aria-label="Momento da história" @input="playing = false" />
      <button class="solid" @click="toggle">{{ playing ? 'Parar' : 'Ver' }}</button>
    </template>
    <button class="plain" @click="emit('close')">Voltar ao presente</button>
  </div>
</template>
