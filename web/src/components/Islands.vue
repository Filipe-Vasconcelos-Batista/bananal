<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { api, send } from '../net';
interface Info { nome: string; quando: string; bichos: number; especies: number }
const emit = defineEmits<{ close: [] }>(), box = ref<HTMLDialogElement>(), list = ref<Info[]>([]), now = ref(''), name = ref(''), failed = ref(false);
/** O que se pode escolher quando uma ilha nasce: o nome que o servidor conhece e o que se lê. */
const RULES: [string, [string, string][]][] = [
  ['O lugar', [
    ['clima', 'Um lado gelado e outro quente'],
    ['eras', 'Eras quentes e geladas, à vez'],
    ['chuva', 'Um norte chuvoso e um sul seco'],
    ['mar', 'Um mar que sobe e desce'],
    ['sede', 'Rios e lagos, e sede'],
    ['fundo', 'Cardumes no mar fundo, e bichos que mergulham'],
    ['geografia', 'Terra que muda, com os rios e a costa (sem mar que sobe e desce)'],
    ['vulcao', 'Um vulcão no mar, que faz uma ilha nova (com terra que muda)'],
  ]],
  ['As plantas', [
    ['flora', 'Bananeiras com ADN'],
    ['tipos', 'E também com clima e época do ano'],
    ['engana', 'Fruta que engana: duas cores, e uma faz mal'],
    ['insetos', 'Enxames que polinizam, limpam e picam'],
    ['erva', 'Erva, que só sustenta quem é grande'],
    ['folhas', 'Folhas que se comem, pescoços e árvores altas (com ADN)'],
    ['barriga', 'As sementes viajam na barriga de quem come a fruta'],
    ['vento', 'O vento, que leva sementes e traz cheiros de longe'],
    ['tocas', 'Raízes debaixo da terra, e tocas de quem escava'],
  ]],
  ['Os corpos', [
    ['berco', 'A vida começa no mar, com um só antepassado, e sair dele tem de ser inventado (com o corpo igual para todos)'],
    ['origem', 'Todos começam com o mesmo corpo, pequeno e simples'],
    ['folego', 'Correr cansa'],
    ['copia', 'Nenhuma cria é uma cópia perfeita'],
    ['peso', 'Um corpo grande gasta muito mais'],
    ['boia', 'A água segura o peso dos grandes, que só o pagam em terra'],
    ['asas', 'Asas, e fruta que fica na copa'],
    ['carapaca', 'Carapaças, e dentes para as furar'],
    ['ataques', 'Três maneiras de morder, e três de resistir'],
    ['cerebro', 'Cérebros que crescem, e cada neurónio gasta'],
    ['encontros', 'Memória das cores de quem os mordeu'],
    ['cheiro', 'Cada um deixa o seu cheiro na terra'],
    ['limpeza', 'Carraças, e quem as tira aos outros'],
    ['par', 'Escolhem com quem têm crias'],
    ['bando', 'Notam quem caça, e quem ajuda come primeiro'],
    ['noite', 'Olhos de noite, e luzes que se veem ao longe'],
  ]],
], picked = ref<string[]>([]);
/** O vulcão traz a terra que muda, e ela os rios e a sede. Nenhum dos dois se junta com o mar que sobe e desce. */
const fixed = (key: string) => picked.value.includes('geografia') && (key === 'sede' || key === 'mar') || picked.value.includes('vulcao') && key === 'geografia' || picked.value.includes('berco') && key === 'origem';
watch(picked, (now, was) => { if (now.includes('berco') && !now.includes('origem')) { picked.value = [...now, 'origem']; return; } if (now.includes('vulcao') && !now.includes('geografia')) { picked.value = [...now, 'geografia']; return; } if (now.includes('geografia') && !was.includes('geografia')) picked.value = [...now.filter((k) => k !== 'mar' && k !== 'sede'), 'sede']; });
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
    <form @submit.prevent="name.trim() && go(name, Object.fromEntries(picked.map((r) => [r, true])))"><label for="nova">Criar ou abrir pelo nome</label><p class="quiet">O nome é a semente: o mesmo nome dá sempre o mesmo ponto de partida.</p><div><input id="nova" v-model="name" maxlength="40" autocomplete="off" /><button class="solid">Ir</button></div><p class="new">Se for nova, pode ter:</p>
      <div class="rules"><fieldset v-for="[title, rules] in RULES" :key="title"><legend>{{ title }}</legend><label v-for="[key, text] in rules" :key="key" class="check"><input v-model="picked" type="checkbox" :value="key" :disabled="fixed(key)" /> {{ text }}</label></fieldset></div></form>
    <button class="plain" @click="box!.close()">Fechar</button>
  </dialog>
</template>
