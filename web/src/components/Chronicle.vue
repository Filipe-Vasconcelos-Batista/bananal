<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { api, mergeEntries, notify, state, type Entry } from '../net';
import { matters } from '../essential';
const major = ref(true), busy = ref(false);
const emit = defineEmits<{ species: [id: number]; bicho: [id: number] }>();
const query = ref(''), found = ref<Entry[] | null>(null); let timer = 0, asked = 0;
watch(query, (q) => {
  clearTimeout(timer); const mine = ++asked;
  if (q.trim().length < 2) { found.value = null; return; }
  timer = window.setTimeout(async () => { try { const r = await api<Entry[]>(`cronica?procura=${encodeURIComponent(q.trim())}`); if (mine === asked) found.value = r; } catch { notify('A pesquisa falhou. Tenta outra vez.'); } }, 250);
});
const shown = computed(() => (found.value ?? state.entries).filter((e) => !major.value || !!found.value || matters(e)));
async function more() {
  busy.value = true;
  try {
    const last = state.entries.at(-1)?.id ?? 0, older = await api<Entry[]>(`cronica?limite=80&antes=${last}`);
    state.paged = true; state.done = older.length < 80; mergeEntries(older);
  } catch { notify('Não consegui ler mais. Tenta outra vez.');
  } finally { busy.value = false; }
}
function open(e: Entry) { if (['batismo', 'natal', 'chegada', 'jangada', 'pareceu maior', 'emboscada', 'socorro', 'veneno guardado', 'hábito'].includes(e.type)) emit('bicho', e.ref!); else emit('species', e.ref!); }
</script>
<template>
  <section aria-label="Crónica">
    <label class="find"><span>Procurar</span><input v-model="query" type="search" maxlength="60" /></label>
    <label class="check"><input v-model="major" type="checkbox" /> Só o essencial</label>
    <p v-if="found" class="quiet" role="status">{{ found.length === 100 ? 'Os 100 mais recentes' : found.length === 1 ? 'Uma entrada' : `${found.length} entradas` }}</p>
    <p v-else-if="!shown.length && state.entries.length" class="quiet">Nos últimos dias só houve coisas pequenas. Tira o visto para as ver, ou lê para trás.</p>
    <p v-else-if="!shown.length" class="quiet">O cronista ainda não tem nada para contar. Dá-lhe uns minutos.</p>
    <ol class="chronicle">
      <li v-for="e in shown" :key="e.id" :class="['w' + e.weight, 'k-' + e.type]">
        <time>{{ e.date }}</time>
        <h3><button v-if="e.ref && ['espécie', 'extinção', 'regresso', 'batismo', 'natal', 'chegada', 'jangada', 'pareceu maior', 'emboscada', 'socorro', 'veneno guardado', 'hábito'].includes(e.type)" class="link" @click="open(e)">{{ e.title }}</button><template v-else>{{ e.title }}</template></h3>
        <p>{{ e.text }}</p>
      </li>
    </ol>
    <button v-if="!found && state.entries.length >= 80 && !state.done" class="plain" :disabled="busy" @click="more">Ler mais para trás</button>
  </section>
</template>
