<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { api, type Look } from '../net';
import Sticker from './Sticker.vue';
interface Card { id: number; name: string; species: string; why: string; look: Look }
const emit = defineEmits<{ bicho: [id: number] }>(), data = ref<{ mine: Card[]; best: Card[] } | null>(null); let timer = 0;
const load = async () => { try { data.value = await api('notaveis'); } catch { /* tenta outra vez a seguir */ } };
onMounted(() => { void load(); timer = window.setInterval(load, 3000); }); onUnmounted(() => clearInterval(timer));
</script>
<template>
  <div v-if="data" class="notables">
    <template v-for="g in [{ t: 'Os teus batizados', l: data.mine }, { t: 'Notáveis de agora', l: data.best }]" :key="g.t">
      <template v-if="g.l.length"><h2>{{ g.t }}</h2>
        <ul><li v-for="c in g.l" :key="c.why + c.id"><button @click="emit('bicho', c.id)"><Sticker :look="c.look" :size="58" /><span><em>{{ c.name }}</em><small>{{ c.why }}</small><small>{{ c.species }}</small></span></button></li></ul></template>
    </template>
  </div>
</template>
