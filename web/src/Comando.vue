<script setup lang="ts">
/** O telemóvel como comando da televisão: escolhe o ângulo, mostra o que está a passar e deixa escolher um bicho para a câmara seguir. */
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type { Focus } from './director';
import { api } from './net';
import { Remote, type OnAir } from './remote';
import { FAR, type Spot } from './sites';
import { ANGLES } from './tv';
interface Card { id: number; name: string; species: string; why: string }
document.documentElement.classList.add('reading', 'comando'); document.title = 'Comando da TV';
const air = ref<OnAir | null>(null), linked = ref(false), cards = ref<Card[]>([]), spots = ref<Spot[]>([]), worlds = ref<{ nome: string; porta: number }[]>([]), here = Number(location.port), said = ref(''); let remote: Remote | null = null, last = 0, timer = 0, slow = 0, hush = 0, check = 0;
const load = async () => { try { const n = await api<{ mine: Card[]; best: Card[] }>('notaveis'); const seen = new Set<number>(); cards.value = [...n.mine.slice(0, 12), ...n.best].filter((c) => !seen.has(c.id) && seen.add(c.id)); } catch { /* tenta outra vez a seguir */ } };
const say = (s: string, ms = 5000) => { said.value = s; clearTimeout(hush); hush = window.setTimeout(() => { said.value = ''; }, ms); };
const angle = (v: Focus) => { clearTimeout(check); remote?.send({ t: 'angulo', v }); if (air.value) air.value = { ...air.value, angulo: v }; };
const show = (c: Card) => { remote?.send({ t: 'mostrar', id: c.id }); say(`A câmara vai ter com ${c.name}.`); clearTimeout(check); check = window.setTimeout(() => { if (air.value && air.value.id !== c.id) { say(`${c.name} já não está cá. A câmara escolheu outro.`, 6000); void load(); } }, 6000); };
const going = computed(() => spots.value.filter((x) => x.k.startsWith('a')));
const visit = (s: Spot) => { clearTimeout(check); remote?.send({ t: 'sitio', k: s.k }); say(s.k === FAR ? 'A TV mostra o mundo inteiro.' : s.k.startsWith('a') ? 'A câmara vai já para lá.' : `A câmara vai a ${s.name}.`); };
/** Muda a televisão, se houver uma, e o telemóvel vai atrás. */
const go = (porta: number) => { if (porta === here) return; const there = `http://${location.hostname}:${porta}/comando`; if (!air.value) { location.href = there; return; } remote?.send({ t: 'mundo', porta }); say('A mudar de mundo…'); window.setTimeout(() => { location.href = there; }, 500); };
const film = () => { clearTimeout(check); remote?.send({ t: 'filme' }); say('A TV vai passar a história toda deste mundo, em meio minuto.', 8000); };
const skip = () => { clearTimeout(check); remote?.send({ t: 'cena' }); };
onMounted(() => {
  remote = new Remote((m) => { if (m.t === 'tv') { air.value = m; last = Date.now(); } else if (m.t === 'sitios') spots.value = m.v; }, (on) => { linked.value = on; });
  fetch('/mundos').then((r) => r.json()).then((l) => { worlds.value = l; }, () => { /* só há lista atrás do porteiro */ });
  void load(); slow = window.setInterval(load, 10_000); timer = window.setInterval(() => { if (Date.now() - last > 25_000) air.value = null; }, 2000);
});
onUnmounted(() => { remote?.close(); clearInterval(timer); clearInterval(slow); clearTimeout(hush); clearTimeout(check); });
</script>
<template>
  <main class="remote">
    <h1>Comando da TV</h1>
    <section v-if="air" class="on-air"><h2>{{ air.cena }}</h2><h3 v-if="air.nome">{{ air.nome }}</h3><p v-if="air.sub" class="quiet">{{ air.sub }}</p><p>{{ air.texto || 'A câmara vai a caminho…' }}</p></section>
    <section v-else class="on-air"><h2>Sem televisão</h2><p>{{ linked ? 'Abre na televisão o mesmo endereço, acabado em /tv em vez de /comando. Aparece aqui sozinha.' : 'A ligar…' }}</p></section>
    <template v-if="air && going.length"><h2>A acontecer agora</h2><div class="picks now"><button v-for="s in going" :key="s.k" @click="visit(s)">{{ s.name }}</button></div></template>
    <template v-if="worlds.length > 1"><h2>Que mundo</h2><div class="picks"><button v-for="w in worlds" :key="w.porta" :aria-pressed="w.porta === here" @click="go(w.porta)">{{ w.nome }}</button></div></template>
    <h2>O que ver</h2>
    <div class="angles"><button v-for="a in ANGLES" :key="a[0]" :aria-pressed="air?.angulo === a[0]" :disabled="!air" @click="angle(a[0])">{{ a[1] }}</button></div>
    <button class="next far" :disabled="!air" @click="visit({ k: FAR, name: '', note: '' })">Ver ao longe</button>
    <button class="next" :disabled="!air" @click="film">Ver o mundo a mudar</button>
    <button class="next" :disabled="!air" @click="skip">Outra cena</button>
    <p class="told" role="status">{{ said }}</p>
    <template v-if="air && spots.length"><h2>Ir a um sítio</h2><div class="picks"><button v-for="s in spots.filter((x) => !x.k.startsWith('a'))" :key="s.k" @click="visit(s)">{{ s.name }}<small v-if="s.note !== 'ilha'">{{ s.k.startsWith('v') ? `Vulcão ${s.note}` : s.note }}</small></button></div></template>
    <h2>Mostrar alguém</h2><p class="quiet">Também podes abrir o mundo no telemóvel, tocar num bicho e pedir «Mostrar na TV».</p>
    <ul><li v-for="c in cards" :key="c.id"><button :disabled="!air" @click="show(c)"><b>{{ c.name }}</b><span>{{ c.why }}</span><i>{{ c.species }}</i></button></li></ul>
    <p><a class="plain open" href="/">Abrir o mundo aqui</a></p>
  </main>
</template>
<style>
html.comando.reading #casa { position: static; display: block; width: max-content; margin: 0 auto 24px; }
main.remote { overflow: visible; max-width: 560px; margin: 0 auto; padding: 22px 18px 90px; } main.remote :focus-visible { outline-color: var(--ink); } .remote h1 { font: 400 1.9rem/1.1 'Bowlby One', sans-serif; } .remote h2 { font: 400 1.25rem/1.2 'Bowlby One', sans-serif; margin: 0 0 6px; }
.on-air { background: var(--ink); color: var(--white); border-radius: 10px; padding: 16px 18px; margin: 16px 0; min-height: 9.5em; } .on-air h2 { color: var(--yellow); } .on-air h3 { font-size: 1.25rem; } .on-air .quiet { color: inherit; opacity: .8; }
.angles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .remote .angles button, .remote .next { min-height: 58px; font-size: 1.1rem; font-weight: 600; border-radius: 10px; background: var(--white); box-shadow: inset 0 0 0 2px var(--ink); } .remote .angles button[aria-pressed=true] { background: var(--blue); color: var(--white); } .remote .next { width: 100%; margin-top: 10px; background: var(--ink); color: var(--white); } .remote button:disabled { opacity: .45; }
main.remote > h2 { margin-top: 24px; } .picks { display: flex; flex-wrap: wrap; gap: 8px; } .remote .picks button { min-height: 48px; padding: 8px 14px; font-size: 1.05rem; font-weight: 600; border-radius: 10px; background: var(--white); box-shadow: inset 0 0 0 2px var(--ink); text-align: left; } .remote .picks button[aria-pressed=true] { background: var(--blue); color: var(--white); } .remote .picks.now button { background: var(--yellow); } .picks small { display: block; font-size: .85rem; font-weight: 400; }
.told { min-height: 1.6em; margin: 10px 0; font-weight: 600; } .remote ul { list-style: none; padding: 0; margin: 10px 0 0; } .remote li button { width: 100%; text-align: left; padding: 12px 4px; border-bottom: 1px solid var(--line); } .remote li span { display: block; } .remote .open { display: inline-block; text-decoration: none; margin-top: 18px; }
</style>
