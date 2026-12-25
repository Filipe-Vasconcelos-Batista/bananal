<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { GENE, genesOf, LESS, MORE } from '../genes';
import { api, state } from '../net';
const props = defineProps<{ id: number }>(), data = ref<{ founder: number[] | null; now: number[] | null } | null>(null); let timer = 0;
const which = computed(() => genesOf(state.hello));
const load = async () => { const id = props.id; try { const r = await api<typeof data.value>(`mudanca?id=${id}`); if (id === props.id) data.value = r; } catch { /* tenta outra vez a seguir */ } };
onMounted(() => { void load(); timer = window.setInterval(load, 6000); }); onUnmounted(() => clearInterval(timer)); watch(() => props.id, () => { data.value = null; void load(); });
/** Só se diz o que mudou a sério: pelo menos 8 pontos em 100, os três maiores primeiro. */
const said = computed(() => {
  const { founder, now } = data.value ?? {}; if (!founder || !now) return '';
  const d = now.map((v, i) => ({ i, d: v - founder[i]! })).filter((x) => Math.abs(x.d) >= 0.08).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3).map((x) => (x.d > 0 ? MORE : LESS)[which.value[x.i]!]!);
  return d.length ? `Comparados com o fundador, ${d.length > 1 ? `${d.slice(0, -1).join(', ')} e ${d.at(-1)}` : d[0]}.` : 'Continuam muito parecidos com o fundador.';
});
</script>
<template>
  <section v-if="data?.founder" class="change" aria-labelledby="mudanca">
    <h3 id="mudanca">{{ data.now ? 'O que mudou' : 'Como era o fundador' }}</h3>
    <p v-if="said">{{ said }}</p>
    <dl><div v-for="(g, i) in which" :key="g"><dt>{{ GENE[g] }}</dt>
      <dd :aria-label="`fundador ${Math.round(data.founder[i]! * 100)}${data.now ? `, agora ${Math.round(data.now[i]! * 100)}` : ''}`">
        <i v-if="data.now" class="link" :style="{ left: `${Math.min(data.founder[i]!, data.now[i]!) * 100}%`, width: `${Math.abs(data.founder[i]! - data.now[i]!) * 100}%` }" />
        <i class="then" :style="{ left: `${data.founder[i]! * 100}%` }" /><i v-if="data.now" class="now" :style="{ left: `${data.now[i]! * 100}%` }" /></dd></div></dl>
    <p v-if="data.now" class="key"><i class="then" /> fundador <i class="now" /> média de agora</p>
  </section>
</template>
