<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { api, type Look } from '../net';
import Sticker from './Sticker.vue';
interface Relative { id: number; name: string; species: string; gen: number; died: number | null; look: Look }
const props = defineProps<{ id: number }>(), emit = defineEmits<{ bicho: [id: number] }>();
const f = ref<{ ancestors: Relative[]; siblings: Relative[]; children: Relative[]; descendants: number } | null>(null); let timer = 0;
const load = async () => { const id = props.id; try { const r = await api<typeof f.value>(`familia?id=${id}`); if (id === props.id && r) f.value = r; } catch { /* tenta outra vez a seguir */ } };
onMounted(() => { void load(); timer = window.setInterval(load, 4000); }); onUnmounted(() => clearInterval(timer)); watch(() => props.id, () => { f.value = null; void load(); });
const degree = (i: number) => i === 0 ? 'Quem o gerou' : i === 1 ? 'A geração antes' : `${i + 1} gerações atrás`;
</script>
<template>
  <section v-if="f" aria-labelledby="familia" class="family">
    <h2 id="familia">Família</h2>
    <p class="quiet">{{ f.descendants === 0 ? 'Ainda não tem descendentes vivos.' : f.descendants === 1 ? 'Tem um descendente vivo.' : `Tem ${f.descendants} descendentes vivos.` }}</p>
    <template v-for="g in [{ t: 'Crias vivas', l: f.children }, { t: 'Irmãos vivos', l: f.siblings }]" :key="g.t">
      <template v-if="g.l.length"><h3>{{ g.t }}</h3><ul class="kin"><li v-for="r in g.l.slice(0, 12)" :key="r.id"><button @click="emit('bicho', r.id)"><Sticker :look="r.look" :size="48" />{{ r.name }}</button></li></ul></template>
    </template>
    <template v-if="f.ancestors.length"><h3>Antepassados</h3>
      <ol class="line"><li v-for="(r, i) in f.ancestors" :key="r.id"><Sticker :look="r.look" :size="48" /><span><b>{{ r.name }}</b><small>{{ degree(i) }}, {{ r.species }}</small></span><button v-if="r.died === null" class="plain" @click="emit('bicho', r.id)">Ver</button></li></ol></template>
  </section>
</template>
