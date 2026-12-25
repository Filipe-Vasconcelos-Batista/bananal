<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api, send } from '../net';
interface Info { nome: string; quando: string; bichos: number; especies: number }
const emit = defineEmits<{ close: [] }>(), box = ref<HTMLDialogElement>(), list = ref<Info[]>([]), now = ref(''), name = ref(''), climate = ref(false), eras = ref(false), rain = ref(false), flora = ref(false), sorts = ref(false), sea = ref(false), breath = ref(false), wings = ref(false), failed = ref(false);
onMounted(async () => { box.value!.showModal(); try { const r = await api<{ atual: string; ilhas: Info[] }>('ilhas'); list.value = r.ilhas; now.value = r.atual; } catch { failed.value = true; } });
// Ao mudar de ilha a página recarrega sozinha, quando o servidor confirma.
const go = (nome: string, regras = {}) => { send({ t: 'ilha', nome, ...regras }); box.value!.close(); };
</script>
<template>
  <dialog ref="box" aria-labelledby="ilhas" @close="emit('close')" @click.self="box!.close()">
    <h2 id="ilhas">Ilhas</h2>
    <p>Só uma vive de cada vez. As outras ficam paradas no tempo até lá voltares.</p>
    <p v-if="failed">Não consegui ler a lista.</p>
    <ul><li v-for="i in list" :key="i.nome"><button :disabled="i.nome === now" @click="go(i.nome)"><b>{{ i.nome }}</b><span>{{ i.nome === now ? 'Estás aqui' : `${i.quando}, ${i.bichos} bichos` }}</span></button></li></ul>
    <form @submit.prevent="name.trim() && go(name, { clima: climate || eras, eras, chuva: rain, flora, tipos: sorts, mar: sea, folego: breath, asas: wings })"><label for="nova">Criar ou abrir pelo nome</label><p class="quiet">O nome é a semente: o mesmo nome dá sempre o mesmo ponto de partida.</p><div><input id="nova" v-model="name" maxlength="40" autocomplete="off" /><button class="solid">Ir</button></div><fieldset><legend>Se for nova</legend><label class="check"><input v-model="climate" type="checkbox" /> Um lado gelado e outro quente</label><label class="check"><input v-model="eras" type="checkbox" /> Eras quentes e geladas, à vez</label><label class="check"><input v-model="rain" type="checkbox" /> Um norte chuvoso e um sul seco</label><label class="check"><input v-model="flora" type="checkbox" /> Bananeiras com ADN</label><label class="check"><input v-model="sorts" type="checkbox" /> Bananeiras com ADN, clima e época do ano</label><label class="check"><input v-model="sea" type="checkbox" /> Um mar que sobe e desce</label><label class="check"><input v-model="breath" type="checkbox" /> Correr cansa</label><label class="check"><input v-model="wings" type="checkbox" /> Asas, e fruta que fica na copa das árvores</label></fieldset></form>
    <button class="plain" @click="box!.close()">Fechar</button>
  </dialog>
</template>
