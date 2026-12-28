<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { fights } from '../attacks';
import { barOf, GENE, genesOf } from '../genes';
import { readPassport, savePassport } from '../passport';
import { burrows } from '../burrows';
import { infested } from '../cleaning';
import { keeps } from '../larder';
import { hides } from '../guise';
import { MANED, shows } from '../display';
import { covered } from '../brush';
import { footing } from '../dung';
import { earful } from '../noise';
import { voiced } from '../shout';
import { formed } from '../shape';
import { carriesPoison, reckons, TONES } from '../poison';
import { lodges } from '../lodgers';
import { paces } from '../pace';
import { grinds } from '../mills';
import { builds as dammer } from '../dams';
import { breathes } from '../seaair';
import { tells as tuner } from '../tuning';
import { raised } from '../raising';
import { endures } from '../lasting';
import { dotes } from '../fondness';
import { looms } from '../giants';
import { minds } from '../kinfolk';
import { sifts } from '../sieve';
import { shares } from '../share';
import { holds } from '../anchor';
import { dozes } from '../torpor';
import { expects } from '../nursery';
import { changes } from '../moult';
import { fancies, flavourColor } from '../flavours';
import { builds } from '../quality';
import { carries } from '../stomach';
import { feels } from '../warmth';
import { bicho, follow, notify, send, state } from '../net';
import { sees } from '../eyes';
import { courts, said } from '../glances';
import { feeds } from '../grass';
import { grows } from '../growth';
import { helped } from '../hunts';
import { smells } from '../marks';
import { gulls, plunges } from '../shoals';
import { brings } from '../outcry';
import { reaches } from '../leaves';
import { spent } from '../stamina';
import { strays } from '../first';
import { weighs } from '../whales';
import { FAMILIES, familyColor, heard } from '../swarms';
import { comes } from '../springs';
import { learned, TINTS } from '../taste';
import { walks } from '../ashore';
import BrainLab from './BrainLab.vue';
import Family from './Family.vue';
import Notables from './Notables.vue';
import Sticker from './Sticker.vue';
import { gated, Remote } from '../remote';
const emit = defineEmits<{ bicho: [id: number] }>();
const name = ref(''), YEAR = 14400, NO = 7;
/** Só há televisão a quem pedir quando se entra pelo porteiro. */
const tv = gated(); let remote: Remote | null = null, there = false;
function onTv() { there = false; remote ??= new Remote((m) => { if (m.t === 'tv') there = true; }); remote.send({ t: 'mostrar', id: bicho.value!.id }); window.setTimeout(() => notify(there ? 'A câmara da TV vai a caminho.' : 'Não encontrei nenhuma TV com este mundo aberto.'), 2500); }
onUnmounted(() => remote?.close());
const look = computed(() => { const g = bicho.value!.genes; return { size: g[0]!, diet: g[4]!, aqua: g[5]!, hue: g[8]!, pattern: g[9]!, wings: bicho.value!.flight ? g[12]! : 0, shell: bicho.value!.armour?.shell ?? 0, teeth: bicho.value!.armour?.teeth ?? 0, dive: bicho.value!.depths?.dive ?? 0, ...(bicho.value!.display && { mane: bicho.value!.display.mane, shown: Math.max(0, bicho.value!.outputs[4]!) }), dig: bicho.value!.burrow?.claws ?? 0, kit: bicho.value!.attacks?.genes, night: bicho.value!.night?.gene, neck: bicho.value!.leaves?.neck, legs: bicho.value!.sea?.legs, shape: bicho.value!.shape?.v }; });
/** As entradas são 22, ou mais onde uma regra pede outros sentidos: cabem sempre na mesma altura. */
const rows = computed(() => Math.min(14.2, 306 / (bicho.value!.inputs.length - 1))), yi = (i: number) => 9 + i * rows.value, yo = (o: number) => 50 + o * 40;
/** Os neurónios do meio, os que tiver: ao centro, e mais juntos quanto mais forem. */
const gap = computed(() => Math.min(30, 270 / Math.max(1, bicho.value!.hidden.length - 1))), yh = (h: number) => 159 + (h - (bicho.value!.hidden.length - 1) / 2) * gap.value;
/** Só as ligações que estão mesmo a pesar neste instante. */
const links = computed(() => {
  const b = bicho.value!, NI = b.inputs.length, NH = b.hidden.length, out: { d: string; v: number }[] = [];
  for (let h = 0; h < NH; h++) for (let i = 0; i < NI; i++) { const v = b.weights[h * NI + i]! * b.inputs[i]!; if (Math.abs(v) > 0.55) out.push({ d: `M112 ${yi(i)}C150 ${yi(i)} 145 ${yh(h)} 182 ${yh(h)}`, v }); }
  for (let o = 0; o < NO; o++) for (let h = 0; h < NH; h++) { const v = b.weights[NI * NH + o * (NH + 1) + h]! * b.hidden[h]!; if (Math.abs(v) > 0.55) out.push({ d: `M182 ${yh(h)}C215 ${yh(h)} 215 ${yo(o)} 250 ${yo(o)}`, v }); }
  return out;
});
const doing = computed(() => {
  const b = bicho.value!, o = b.outputs, w: string[] = [];
  w.push(b.sleep?.asleep ? 'dorme' : b.flight?.aloft ? 'voa' : b.burrow?.inside && o[0]! > 0.1 ? 'trepa para sair' : o[0]! > 0.6 ? 'corre' : o[0]! > 0.1 ? 'anda' : 'está parado');
  if (b.breath && spent(b.breath)) w.push('está esfalfado');
  if (b.water?.drinking && b.water.left < 0.99) w.push('bebe');
  if (b.grass?.eating) w.push('pasta'); if (b.sea?.eating) w.push('rapa algas');
  if (b.depths?.under) w.push('mergulha'); if (b.leaves?.eating) w.push('come folhas');
  if (b.burrow?.digging) w.push('escava'); if (b.burrow?.inside) w.push(b.burrow.bared ? 'ataca da toca' : 'está numa toca'); if (b.larder?.busy) w.push('enterra um fruto');
  if (b.cleaning?.picking && o[2]! <= 0.3) w.push('limpa outro'); if (o[2]! > 0.3) w.push('morde'); if (o[3]! > 0) w.push('quer ter crias'); if (o[4]! > 0.3) w.push(b.display ? b.display.mane > MANED ? 'eriça a juba' : 'brilha' : b.guise ? 'mostra-se' : 'brilha');
  if (b.feeding) w.push('dá de comer a uma cria'); if (b.fed) w.push('recebe comida de quem o gerou');
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} e ${w.at(-1)}` : w[0];
});
const age = computed(() => { const t = bicho.value!.age, d = Math.floor(t / 1200); return t < YEAR ? (d < 1 ? 'Nasceu hoje' : d === 1 ? 'Tem um dia' : `Tem ${d} dias`) : `Tem ${(t / YEAR).toFixed(1).replace('.', ',')} anos`; });
/** O que o gene do fôlego lhe faz ao corpo, em palavras. */
const gait = computed(() => {
  const { fast, slow, lasts } = bicho.value!.breath!, x = (v: number) => `${Math.round(v * 100)}%`, g = bicho.value!.genes[11]!;
  return `${g < 0.3 ? 'É de arranque' : g > 0.7 ? 'É de resistência' : 'Está a meio caminho entre o arranque e a resistência'}: descansado corre a ${x(fast)} da velocidade do corpo, sem fôlego a ${x(slow)}. A toda a força, o fôlego dura-lhe ${(lasts / 30).toFixed(0)} segundos.`;
});
/** O que as asas lhe permitem, em palavras. */
const wings = computed(() => {
  const { lift, reach } = bicho.value!.flight!, up = `Chega a ${pct(reach)} da altura da copa`;
  return !lift ? `Não tem asas. ${up}, só pelo tamanho.` : lift < 0.05 ? `${up}. As asas ainda quase não ajudam.` : lift < 1 ? `Não voa. ${up}, a saltar, e escapa a parte das dentadas.` : 'As asas chegam para voar: colhe fruta em toda a copa e passa por cima da água. Para apanhar o que está no chão, tem de pousar.';
});
/** O que a carapaça e os dentes lhe dão e lhe tiram, em palavras. */
const armour = computed(() => {
  const { shell, teeth, lets, pace, chews, upkeep } = bicho.value!.armour!;
  const back = shell < 0.02 ? 'Não tem carapaça.' : `A carapaça deixa passar ${pct(lets[0])} de cada dentada, ou ${pct(lets[1])} se quem morde tiver os dentes no máximo. Anda a ${pct(pace)} da velocidade que teria sem ela.`;
  const mouth = teeth < 0.02 ? 'Não tem dentes para carapaças.' : `Os dentes desfazem ${pct(0.8 * teeth)} da carapaça de quem ele morde, e da fruta só aproveita ${pct(chews)}.`;
  return `${back} ${mouth}${upkeep > 0.005 ? ` Com isto gasta mais ${pct(upkeep)} parado.` : ''}`;
});
/** A água que leva e o que o cantil lhe dá, em palavras. */
const water = computed(() => {
  const { left, flask } = bicho.value!.water!, more = flask < 1.05 ? 'Leva uma reserva de água normal.' : `Leva ${flask.toFixed(1).replace('.', ',')} vezes a reserva de água normal, e paga-a em energia.`;
  return `${left <= 0 ? 'Já não tem água, e está a perder saúde. ' : left < 0.25 ? 'Tem muita sede. ' : ''}${more}`;
});
const days = (ticks: number) => { const d = Math.max(1, Math.round(ticks / 1200)); return d === 1 ? 'um dia' : `${d} dias`; };
const pct = (v: number) => `${Math.round(v * 100)}%`;
function baptise() { if (name.value.trim()) { send({ t: 'name', id: bicho.value!.id, name: name.value }); name.value = ''; } }
</script>
<template>
  <section aria-label="Bicho">
    <p v-if="!bicho" class="quiet">Clica num bicho no mapa, ou escolhe um daqui, para o seguires e veres o que lhe vai na cabeça.</p>
    <Notables v-if="!bicho" @bicho="(id) => emit('bicho', id)" />
    <div v-if="!bicho" class="arrive"><h2>Receber um bicho de outra ilha</h2><p class="quiet">Abre um passaporte guardado noutra ilha. O visitante chega com cinco irmãos.</p><label class="plain file">Escolher passaporte<input type="file" accept=".json" @change="(e) => { const i = e.target as HTMLInputElement; readPassport(i.files?.[0]); i.value = ''; }" /></label></div>
    <template v-else>
      <div class="card"><Sticker :look="look" :size="96" />
        <div><h3>{{ bicho.name }}</h3><p><em>{{ bicho.species }}</em>, {{ bicho.gen }}.ª geração</p>
        <p v-if="bicho.native" class="quiet">Nasceu na ilha nova, {{ bicho.native }}</p>
          <p v-if="state.lost"><strong>Morreu.</strong> Fica aqui o último retrato.</p><p v-else>Neste momento {{ doing }}.</p></div></div>
      <dl class="bars">
        <div><dt>Energia</dt><dd><i :style="{ width: pct(bicho.energy) }" /></dd></div><div><dt>Saúde</dt><dd><i :style="{ width: pct(Math.max(0, bicho.health)) }" /></dd></div>
        <div v-if="bicho.breath"><dt>Fôlego</dt><dd><i :style="{ width: pct(bicho.breath.left) }" /></dd></div>
        <div v-if="bicho.water"><dt>Água</dt><dd><i :style="{ width: pct(bicho.water.left) }" /></dd></div>
        <div v-if="bicho.depths && bicho.depths.dive >= 0.005"><dt>Ar</dt><dd><i :style="{ width: pct(bicho.depths.air) }" /></dd></div>
        <div v-if="bicho.stuff"><dt>Para crias</dt><dd><i :style="{ width: pct(Math.min(1, bicho.stuff.full)) }" /></dd></div>
        <div v-if="bicho.sleep"><dt>Cansaço</dt><dd><i :style="{ width: pct(bicho.sleep.tired) }" /></dd></div>
        <div><dt>Vida gasta</dt><dd><i :style="{ width: pct(Math.min(1, bicho.age / bicho.life)) }" /></dd></div>
      </dl>
      <p class="facts">{{ age }}. {{ bicho.kids }} {{ bicho.kids === 1 ? 'cria' : 'crias' }}, {{ bicho.eaten }} {{ bicho.eaten === 1 ? 'refeição' : 'refeições' }}, {{ bicho.kills }} {{ bicho.kills === 1 ? 'presa' : 'presas' }}{{ helped(bicho.kills, bicho.company?.shared) }}.</p>
      <p v-if="bicho.belly && !state.lost" class="facts">{{ carries(bicho.belly) }}</p>
      <p v-if="bicho.stuff && !state.lost" class="facts">{{ builds(bicho.stuff) }}</p>
      <p v-if="bicho.warmth && !state.lost" class="facts">{{ feels(bicho.warmth) }}</p>
      <p v-if="bicho.childhood" class="facts">{{ grows(bicho.childhood) }}</p>
      <p v-if="bicho.ill && !state.lost" class="facts"><strong>Está doente.</strong> Tem um parasita que prefere a cor {{ bicho.ill.colour }} e lhe rouba energia. Se aguentar, sara em cerca de {{ days(bicho.ill.left) }}.</p>
      <p v-else-if="bicho.immune && !state.lost" class="facts">Já venceu um parasita da cor {{ bicho.immune.colour }}. Resiste a outros parecidos durante mais {{ days(bicho.immune.left) }}.</p>
      <div class="actions"><button v-if="bicho.parentAlive" class="plain" @click="follow(bicho.parent)">Ir ter com quem o gerou</button><button v-if="tv && !state.lost" class="plain" @click="onTv">Mostrar na TV</button><button class="plain" @click="savePassport(bicho)">Guardar passaporte</button><button class="plain" @click="follow(0)">Deixar de seguir</button></div>
      <form v-if="!bicho.baptised && !state.lost" class="baptise" @submit.prevent="baptise"><label for="nome">Dá-lhe um nome e ele entra na crónica</label><div><input id="nome" v-model="name" maxlength="24" autocomplete="off" /><button class="solid">Batizar</button></div></form>
      <Family :id="bicho.id" @bicho="(id) => emit('bicho', id)" />
      <h2>Cérebro</h2>
      <p class="quiet">Do que sente, à esquerda, ao que faz, à direita. Linha cheia puxa, tracejada trava.<template v-if="state.hello?.minds"> Tem {{ bicho.hidden.length }} {{ bicho.hidden.length === 1 ? 'neurónio' : 'neurónios' }} no meio.</template></p>
      <svg viewBox="0 0 340 322" class="brain" role="img" :aria-label="`Rede neuronal: ${doing}`">
        <path v-for="(l, i) in links" :key="i" :d="l.d" :class="l.v > 0 ? 'pos' : 'neg'" :stroke-width="Math.min(3.5, Math.abs(l.v) * 1.3)" />
        <g v-for="(n, i) in state.hello?.inputs" :key="n"><text x="100" :y="yi(i) + 3.5" text-anchor="end">{{ n }}</text><circle cx="110" :cy="yi(i)" r="4.5" :style="{ '--v': Math.min(1, Math.abs(bicho.inputs[i]!)) }" /></g>
        <circle v-for="(v, h) in bicho.hidden" :key="h" cx="182" :cy="yh(h)" :r="Math.min(8, gap / 2 - 1)" :style="{ '--v': Math.abs(v) }" />
        <g v-for="(n, o) in state.hello?.outputs" :key="n"><circle cx="252" :cy="yo(o)" r="8" :style="{ '--v': Math.abs(bicho.outputs[o]!) }" /><text x="266" :y="yo(o) + 4">{{ n }}</text></g>
      </svg>
      <BrainLab :key="bicho.id" :b="bicho" />
      <h2>Corpo</h2>
      <dl class="bars"><div v-for="i in genesOf(state.hello)" :key="i"><dt>{{ GENE[i] }}</dt><dd><i :style="{ width: pct(barOf(bicho.genes, i)) }" /></dd></div></dl>
      <p v-if="bicho.breath" class="facts">{{ gait }}</p>
      <p v-if="bicho.flight" class="facts">{{ wings }}</p>
      <template v-if="bicho.taste"><h2>O que aprendeu</h2><dl class="bars"><div v-for="(t, i) in TINTS" :key="t"><dt>Fruta {{ t }}</dt><dd class="both"><i :class="{ bad: bicho.taste.likes[i]! < 0 }" :style="{ left: pct(0.5 + Math.min(0, bicho.taste.likes[i]!) / 2), width: pct(Math.abs(bicho.taste.likes[i]!) / 2) }" /></dd></div></dl>
        <p class="facts">{{ learned(bicho.taste.likes) }} Neste momento a boa é a {{ TINTS[bicho.taste.good] }}.{{ bicho.genes[13] ? '' : ' Não tem o gene de aprender.' }}</p></template>
      <template v-if="bicho.insects"><h2>O que aprendeu dos enxames</h2><dl class="bars"><div v-for="(f, i) in FAMILIES" :key="f[0]"><dt><i class="swatch" :style="{ background: familyColor(i) }" />{{ f[0][0]!.toUpperCase() + f[0].slice(1) }}</dt><dd class="both"><i :class="{ bad: bicho.insects.hunch[i]! < 0 }" :style="{ left: pct(0.5 + Math.min(0, bicho.insects.hunch[i]!) / 2), width: pct(Math.abs(bicho.insects.hunch[i]!) / 2) }" /></dd></div></dl>
        <p class="facts">{{ heard(bicho.insects.hunch) }}</p></template>
      <template v-if="bicho.poison"><h2>O que aprendeu da cor da fruta</h2><dl class="bars"><div v-for="(t, i) in TONES" :key="t"><dt><i class="swatch" :style="{ background: familyColor(i) }" />{{ t[0]!.toUpperCase() + t.slice(1) }}</dt><dd class="both"><i :class="{ bad: bicho.poison.views[i]! < 0 }" :style="{ left: pct(0.5 + Math.min(0, bicho.poison.views[i]!) / 2), width: pct(Math.abs(bicho.poison.views[i]!) / 2) }" /></dd></div></dl>
        <p class="facts">{{ reckons(bicho.poison.views) }}</p><p v-if="!state.lost" class="facts">{{ carriesPoison(bicho.poison) }}</p></template>
      <p v-if="bicho.guise" class="facts">{{ hides(bicho.guise, !!bicho.display) }}</p>
      <p v-if="bicho.display" class="facts">{{ shows(bicho.display) }}</p>
      <p v-if="bicho.dung" class="facts">{{ footing(bicho.dung) }}</p>
      <p v-if="bicho.shape" class="facts">{{ formed(bicho.shape, state.hello?.warmth) }}</p>
      <p v-if="bicho.brush" class="facts">{{ covered(bicho.brush) }}</p>
      <p v-if="bicho.noise" class="facts">{{ earful(bicho.noise) }}</p>
      <p v-if="bicho.lodging && !state.lost" class="facts">{{ lodges(bicho.lodging) }}</p>
      <p v-if="bicho.pace" class="facts">{{ paces(bicho.pace) }}</p>
      <p v-if="bicho.shout" class="facts">{{ voiced(bicho.shout) }}</p>
      <p v-if="bicho.flavour" class="facts"><i class="swatch" :style="{ background: flavourColor(bicho.flavour.palate) }" />{{ fancies(bicho.flavour) }}</p>
      <template v-if="bicho.encounters"><h2>O que pensa dos outros</h2><dl class="bars"><div v-for="(f, i) in FAMILIES" :key="f[0]"><dt><i class="swatch" :style="{ background: familyColor(i) }" />{{ f[0][0]!.toUpperCase() + f[0].slice(1) }}</dt><dd class="both"><i :class="{ bad: bicho.encounters.views[i]! < 0 }" :style="{ left: pct(0.5 + Math.min(0, bicho.encounters.views[i]!) / 2), width: pct(Math.abs(bicho.encounters.views[i]!) / 2) }" /></dd></div></dl>
        <p class="facts">{{ said(bicho.encounters) }}</p></template>
      <p v-if="bicho.courtship" class="facts"><i class="swatch" :style="{ background: `hsl(${bicho.courtship.fancy * 360} 85% 56%)` }" />{{ courts(bicho.courtship) }}</p>
      <p v-if="bicho.armour" class="facts">{{ armour }}</p>
      <p v-if="bicho.water" class="facts">{{ water }}</p>
      <p v-if="bicho.night" class="facts">{{ sees(bicho.night) }}</p>
      <p v-if="bicho.grass" class="facts">{{ feeds(bicho.grass) }}</p>
      <p v-if="bicho.mills" class="facts">{{ grinds(bicho.mills) }}</p>
      <p v-if="bicho.air && breathes(bicho.air)" class="facts">{{ breathes(bicho.air) }}</p>
      <p v-if="bicho.dams" class="facts">{{ dammer(bicho.dams) }}</p>
      <p v-if="bicho.tuning" class="facts">{{ tuner(bicho.tuning) }}</p>
      <p v-if="bicho.sleep && dozes(bicho.sleep)" class="facts">{{ dozes(bicho.sleep) }}</p>
      <p v-if="bicho.nursery && expects(bicho.nursery)" class="facts">{{ expects(bicho.nursery) }}</p>
      <p v-if="bicho.moult && changes(bicho.moult)" class="facts">{{ changes(bicho.moult) }}</p>
      <p v-if="bicho.anchor && holds(bicho.anchor)" class="facts">{{ holds(bicho.anchor) }}</p>
      <p v-if="bicho.sharing && shares(bicho.sharing)" class="facts">{{ shares(bicho.sharing) }}</p>
      <p v-if="bicho.sieve && sifts(bicho.sieve)" class="facts">{{ sifts(bicho.sieve) }}</p>
      <p v-if="bicho.kinfolk && minds(bicho.kinfolk)" class="facts">{{ minds(bicho.kinfolk) }}</p>
      <p v-if="bicho.raising" class="facts">{{ raised(bicho.raising) }}</p>
      <p v-if="bicho.lasting" class="facts">{{ endures(bicho.lasting) }}</p>
      <p v-if="bicho.giants && looms(bicho.giants)" class="facts">{{ looms(bicho.giants) }}</p>
      <p v-if="bicho.fondness && dotes(bicho.fondness)" class="facts">{{ dotes(bicho.fondness) }}</p>
      <p v-if="typeof bicho.well === 'string'" class="facts">{{ comes(bicho.well) }}</p>
      <p v-if="bicho.sea" class="facts">{{ walks(bicho.sea) }}</p>
      <p v-if="state.hello?.origin" class="facts">{{ strays(bicho.genes, state.hello.origin) }}</p>
      <p v-if="bicho.buoy && !state.lost && weighs(bicho.buoy)" class="facts">{{ weighs(bicho.buoy) }}</p>
      <p v-if="bicho.nose && !state.lost && brings(bicho.nose, bicho.torn)" class="facts">{{ brings(bicho.nose, bicho.torn) }}<template v-if="Math.abs(bicho.nose.rising ?? 0) > 0.15"> O da comida que lhe serve está a {{ bicho.nose.rising! > 0 ? 'subir' : 'descer' }}.</template></p>
      <p v-if="bicho.seeds && !state.lost" class="facts">Leva {{ bicho.seeds === 1 ? 'uma semente' : `${['', '', 'duas', 'três', 'quatro'][bicho.seeds]} sementes` }} na barriga. {{ bicho.seeds === 1 ? 'Vai' : 'Vão' }} cair onde calhar.</p>
      <p v-if="bicho.depths" class="facts">{{ plunges(bicho.depths) }}</p>
      <p v-if="bicho.seabird && !state.lost && gulls(bicho.seabird)" class="facts">{{ gulls(bicho.seabird) }}</p>
      <p v-if="bicho.leaves" class="facts">{{ reaches(bicho.leaves) }}</p>
      <p v-if="bicho.burrow" class="facts">{{ burrows(bicho.burrow) }}</p>
      <p v-if="bicho.scent && !state.lost" class="facts"><i v-if="!bicho.scent.wet && bicho.scent.top !== null" class="swatch" :style="{ background: familyColor(bicho.scent.top) }" />{{ smells(bicho.scent) }}</p>
      <p v-if="bicho.cleaning && !state.lost" class="facts">{{ infested(bicho.cleaning) }}</p>
      <p v-if="bicho.larder && !state.lost" class="facts">{{ keeps(bicho.larder) }}</p>
      <p v-if="bicho.attacks" class="facts">{{ fights(bicho.attacks) }}</p>
    </template>
  </section>
</template>
