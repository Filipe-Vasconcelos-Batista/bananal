<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { STORIES } from '../stories';
import Tale from './Tale.vue';
const emit = defineEmits<{ close: [] }>(), box = ref<HTMLDialogElement>(), pages = ref<HTMLElement>();
onMounted(() => box.value!.showModal());
const go = (key: string) => pages.value?.querySelector(`#h-${key}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
</script>
<template>
  <dialog ref="box" class="river stories" aria-labelledby="historias" @close="emit('close')" @keydown.stop>
    <header><h2 id="historias">Histórias</h2><span /><button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p class="how">A crónica conta tudo o que acontece. Aqui está só o que me pareceu bonito, em qualquer dos mundos. As mais novas estão em cima.</p></header>
    <div ref="pages" class="pages">
      <nav aria-label="Histórias"><button v-for="s in STORIES" :key="s.key" @click="go(s.key)"><b>{{ s.title }}</b><span>{{ s.where }}</span></button></nav>
      <div>
        <Tale v-for="s in STORIES" :id="`h-${s.key}`" :key="s.key" :s="s" />
      </div>
    </div>
  </dialog>
</template>
