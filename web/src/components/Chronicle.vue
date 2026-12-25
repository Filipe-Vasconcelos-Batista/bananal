<script setup lang="ts">
import { computed, ref } from 'vue';
import { api, mergeEntries, notify, state, type Entry } from '../net';
const major = ref(false), busy = ref(false);
const emit = defineEmits<{ species: [id: number]; bicho: [id: number] }>();
const shown = computed(() => state.entries.filter((e) => !major.value || e.weight > 1));
async function more() {
  busy.value = true;
  try {
    const last = state.entries.at(-1)?.id ?? 0, older = await api<Entry[]>(`cronica?limite=80&antes=${last}`);
    state.paged = true; state.done = older.length < 80; mergeEntries(older);
  } catch { notify('Não consegui ler mais. Tenta outra vez.');
  } finally { busy.value = false; }
}
function open(e: Entry) { if (['batismo', 'natal', 'chegada'].includes(e.type)) emit('bicho', e.ref!); else emit('species', e.ref!); }
</script>
<template>
  <section aria-label="Crónica">
    <label class="check"><input v-model="major" type="checkbox" /> Só o essencial</label>
    <p v-if="!shown.length" class="quiet">O cronista ainda não tem nada para contar. Dá-lhe uns minutos.</p>
    <ol class="chronicle">
      <li v-for="e in shown" :key="e.id" :class="['w' + e.weight, 'k-' + e.type]">
        <time>{{ e.date }}</time>
        <h3><button v-if="e.ref && ['espécie', 'extinção', 'regresso', 'batismo', 'natal', 'chegada'].includes(e.type)" class="link" @click="open(e)">{{ e.title }}</button><template v-else>{{ e.title }}</template></h3>
        <p>{{ e.text }}</p>
      </li>
    </ol>
    <button v-if="state.entries.length >= 80 && !state.done" class="plain" :disabled="busy" @click="more">Ler mais para trás</button>
  </section>
</template>
