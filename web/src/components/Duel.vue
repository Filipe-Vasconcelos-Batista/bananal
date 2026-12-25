<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { send, state, type SpeciesRow } from '../net';
const props = defineProps<{ rows: SpeciesRow[]; selected: number }>();
const a = ref(0), b = ref(0);
const living = computed(() => props.rows.filter((r) => r.died === null).sort((x, y) => y.count - x.count)), gone = computed(() => props.rows.filter((r) => r.died !== null).sort((x, y) => y.peak - x.peak));
watch(() => [props.rows.length > 0, props.selected], () => {
  if (props.selected) a.value = props.selected; else a.value ||= living.value[0]?.id ?? 0;
  if (!b.value || b.value === a.value) b.value = [...living.value, ...gone.value].find((r) => r.id !== a.value)?.id ?? 0;
}, { immediate: true });
const d = computed(() => state.duel);
const verdict = computed(() => {
  const m = d.value; if (!m?.over) return ''; if (m.failed) return 'O duelo falhou. Tenta outra vez.';
  const wins = m.rounds.filter((r) => r.n[0] > r.n[1]).length, lost = m.rounds.filter((r) => r.n[1] > r.n[0]).length;
  return wins === lost ? 'Empate.' : wins > lost ? `Ganharam os ${m.a.name}, em ${wins} de 3 ilhas.` : `Ganharam os ${m.b.name}, em ${lost} de 3 ilhas.`;
});
const share = (n: [number, number]) => n[0] + n[1] ? n[0] / (n[0] + n[1]) * 100 : 50;
</script>
<template>
  <section class="duel" aria-labelledby="duelo">
    <h2 id="duelo">Duelo</h2>
    <p class="quiet">Sessenta de cada lado, em três ilhas novas, durante um ano. Das espécies extintas luta o fundador.</p>
    <form @submit.prevent="send({ t: 'duelo', a, b })">
      <label v-for="side in [0, 1]" :key="side"><span>{{ side ? 'contra' : 'Espécie' }}</span>
        <select :value="side ? b : a" @change="(e) => { const v = +(e.target as HTMLSelectElement).value; if (side) b = v; else a = v; }">
          <optgroup label="Vivas"><option v-for="r in living" :key="r.id" :value="r.id">{{ r.name }}</option></optgroup><optgroup label="Extintas"><option v-for="r in gone" :key="r.id" :value="r.id">{{ r.name }}</option></optgroup>
        </select></label>
      <button class="solid" :disabled="(!!d && !d.over) || a === b">{{ d && !d.over ? 'A decorrer…' : 'Começar' }}</button>
    </form>
    <div v-if="d" class="rounds" aria-live="polite">
      <p><em>{{ d.a.name }}</em><em>{{ d.b.name }}</em></p>
      <div v-for="(r, i) in d.rounds" :key="i" :class="{ waiting: !r.done }"><b>{{ r.n[0] }}</b><span class="split"><i :style="{ width: `${share(r.n)}%` }" /></span><b>{{ r.n[1] }}</b></div>
      <p v-if="verdict"><strong>{{ verdict }}</strong></p>
    </div>
  </section>
</template>
