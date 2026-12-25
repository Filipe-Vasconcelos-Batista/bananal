<script setup lang="ts">
import { computed } from 'vue';
import type { SpeciesRow } from '../net';
import Sticker from './Sticker.vue';
const props = defineProps<{ rows: SpeciesRow[]; id: number }>(), emit = defineEmits<{ select: [id: number] }>();
const YEAR = 14400;
/** Da espécie mais antiga que se conhece até à escolhida. Cada retrato é o do fundador. */
const line = computed(() => {
  const by = new Map(props.rows.map((r) => [r.id, r])), out: SpeciesRow[] = [];
  for (let r = by.get(props.id); r && !out.includes(r); r = by.get(r.parent)) out.unshift(r);
  return out;
});
</script>
<template>
  <section v-if="line.length > 1" class="lineage" aria-labelledby="linhagem">
    <h3 id="linhagem">De onde vieram</h3>
    <p>{{ line.length === 2 ? 'A espécie de que descendem, e eles.' : `${line.length} espécies em linha direta, da mais antiga a esta.` }}</p>
    <ol><li v-for="r in line" :key="r.id"><button :aria-current="r.id === id" :disabled="r.id === id" @click="emit('select', r.id)">
      <Sticker :look="r.look" :size="58" /><em>{{ r.name }}</em><small>ano {{ Math.floor(r.born / YEAR) + 1 }}</small></button></li></ol>
  </section>
</template>
