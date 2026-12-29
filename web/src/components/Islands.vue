<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { api, send } from '../net';
interface Info { nome: string; quando: string; bichos: number; especies: number }
const emit = defineEmits<{ close: [] }>(), box = ref<HTMLDialogElement>(), list = ref<Info[]>([]), now = ref(''), name = ref(''), failed = ref(false);
/** O que já não se escolhe: sem isto não há vida que evolua, ou não há mundo que lhe resista. As experiências podem desligar uma de cada vez, a página não. */
const BASE = ['clima', 'tipos', 'sede', 'vento', 'barriga', 'origem', 'corpo', 'sozinha', 'copia', 'peso', 'folego'];
/** O que se pode escolher quando uma ilha nasce: o nome que o servidor conhece e o que se lê. */
const RULES: [string, [string, string][]][] = [
  ['O lugar', [
    ['equador', 'Um equador: quente a meio, frio a norte e a sul'],
    ['eras', 'Eras quentes e geladas, à vez'],
    ['chuva', 'Um norte chuvoso e um sul seco ou, com equador, duas faixas secas'],
    ['mar', 'Um mar que sobe e desce'],
    ['fundo', 'Cardumes no mar fundo, e bichos que mergulham'],
    ['peixe', 'Cardumes vivos, que comem plâncton, passam fome e podem passar a fugir com as gerações (traz o mar fundo e a vida a começar no mar)'],
    ['gelo', 'Gelo que mata a erva e as algas, e linhagens que se adaptam (com clima)'],
    ['sais', 'Algas que precisam dos sais da água, e mortos que os devolvem (traz a vida a começar no mar)'],
    ['geografia', 'Terra que muda, com os rios e a costa (sem mar que sobe e desce)'],
    ['serras', 'Serras que nascem, e um mar que sobe e desce com os séculos (com terra que muda)'],
    ['cumes', 'Mais frio quanto mais alto, com neve nos cimos'],
    ['mares', 'Marés duas vezes por dia, e uma praia que fica a seco'],
    ['luas', 'Uma lua: marés vivas e marés mortas, e poças que secam na praia (traz as marés)'],
    ['vulcao', 'Um vulcão no mar, que faz uma ilha nova (com terra que muda)'],
    ['vulcoes', 'Vulcões que nascem, dormem e morrem, em terra ou no mar (com terra que muda)'],
    ['sismos', 'Terramotos nas bordas das placas, com derrocadas e ondas (com terra que muda)'],
    ['ar', 'Água com ar, que pode faltar depois de uma grande cinza (com vulcões e a vida a começar no mar)'],
  ]],
  ['As plantas', [
    ['engana', 'Fruta que engana: duas cores, e uma faz mal'],
    ['insetos', 'Enxames que polinizam, limpam e picam'],
    ['erva', 'Erva, que só sustenta quem é grande'],
    ['estrume', 'Estrume: comer gasta o chão, e os dejetos devolvem-lhe alimento'],
    ['mato', 'Mato, que tapa a vista e que os bichos abrem ao passar'],
    ['folhas', 'Folhas que se comem, pescoços e árvores altas'],
    ['socorro', 'Árvores que podem largar cheiro quando lhes roem as folhas (com folhas)'],
    ['escaravelhos', 'Escaravelhos: um enxame pode vir a viver do estrume, e leva parte da terra boa para o ninho (traz enxames e estrume)'],
    ['teias', 'Teias: um enxame pode vir a fiar e a viver das operárias dos outros (traz enxames)'],
    ['guardas', 'Seiva doce: há árvores que dão de beber aos enxames, e estes podem picar quem lhes rói as folhas (traz enxames e folhas)'],
    ['polen', 'Pólen: um enxame pode levá-lo de uma árvore para outra, e a semente fica com genes das duas (traz enxames)'],
    ['luz', 'Árvores que tapam o sol umas às outras, e noites que gelam a fruta'],
    ['tocas', 'Raízes debaixo da terra, e tocas de quem escava'],
    ['perfume', 'Fruta perfumada, e um cheiro que diz de onde vem'],
    ['sabores', 'Fruta de vários sabores, e bichos com paladar: rende mais a quem combina com ela'],
    ['veneno', 'Fruta que pode ter veneno, que passa de quem a come para quem o caça'],
    ['despensa', 'Fruta que se enterra para depois, e que às vezes dá uma árvore'],
  ]],
  ['Os corpos', [
    ['berco', 'A vida começa no mar, com um só antepassado, e sair dele tem de ser inventado'],
    ['poucos', 'A barriga, a temperatura e a qualidade da comida só chegam quando já houver muita vida, uma de cada vez'],
    ['celula', 'Esse antepassado nasce sem cérebro: come o que lhe toca e divide-se, mais nada'],
    ['fontes', 'A vida começa em poucas fontes no mar, cada uma com o seu antepassado, e espalha-se a partir delas'],
    ['nua', 'Terra nua: primeiro um verde rasteiro, depois solo, e só depois árvores (com fontes)'],
    ['infancia', 'Crescer: nasce-se pequeno e cresce-se com o que se come'],
    ['boia', 'A água segura o peso dos grandes, que só o pagam em terra'],
    ['asas', 'Asas, e fruta que fica na copa'],
    ['avesmar', 'Quem voa pesca no mar, e o vento leva-o (com asas e cardumes)'],
    ['carapaca', 'Carapaças, e dentes para as furar'],
    ['ataques', 'Três maneiras de morder, e três de resistir'],
    ['cerebro', 'Cérebros que crescem, e cada neurónio gasta'],
    ['encontros', 'Memória das cores de quem os mordeu'],
    ['sono', 'É preciso dormir: quem está acordado cansa-se, e quem dorme não vê quem chega'],
    ['disfarce', 'Quem está quieto e tem a cor do chão vê-se mal, e quem se mostra parece maior'],
    ['mostrar', 'Jubas que se eriçam: quem as tem parece maior do que é'],
    ['grito', 'Voz: podem gritar, custa energia e ouve-se longe'],
    ['clareira', 'Clareiras: as sementes pegam onde há luz, sem um máximo de árvores'],
    ['mangal', 'Mangal: há árvores que podem pegar no mar baixo, e a fruta que lá cai fica a boiar'],
    ['sombra', 'Morrer à sombra: uma árvore feita a que as vizinhas tapam o sol acaba por morrer'],
    ['inverno', 'Árvores de inverno: onde gela o frio estraga as folhas, e há árvores que as largam antes'],
    ['rijeza', 'Erva rija: a erva ganha um gene, e pode ficar dura de comer mas lenta a crescer'],
    ['mos', 'Mós: dentes para a erva rija, que gastam e mordem mal (traz a erva rija)'],
    ['afinar', 'Afinar em vida: nasce-se com algumas ligações do cérebro por fechar, e o que acontece ainda as muda'],
    ['criar', 'Criar: uns podem nascer por acabar, e quem os gera pode ficar com eles (não se junta com crescer)'],
    ['pequenos', 'Crias pequenas: ninguém nasce já do tamanho de um adulto (traz a regra de criar, e não se junta com a vida a começar no mar)'],
    ['medrar', 'Com fome não se cresce: uma cria só faz corpo quando tem reservas que cheguem (traz a regra de criar)'],
    ['pais', 'Aprender com quem nos gerou: as crias que crescem perto dele ficam com um pouco do que ele sabe hoje (traz as regras de afinar e de criar)'],
    ['estufa', 'O ar guarda calor: o gás dos vulcões aquece o mundo por gerações, e a chuva tira-o devagar (traz os vulcões e o clima)'],
    ['ferida', 'O sangue cheira: uma dentada abre uma ferida, e enquanto não fecha ela cheira a carne (traz o vento)'],
    ['coar', 'Coar a água: uma boca pode ficar com o plâncton, como a das baleias (traz os cardumes que comem)'],
    ['engolir', 'Engolir inteiro: uma boca que coa leva também quem for muito mais pequeno do que ela (traz a regra de coar)'],
    ['hibernar', 'Dormir fundo: quem adormece com fome pode abrandar o corpo todo e esperar que a comida volte (traz a regra de dormir)'],
    ['prender', 'Prender-se ao fundo: um bicho pode ficar agarrado à rocha, como um mexilhão, e a corrente passa por ele'],
    ['raspar', 'Raspar a rocha: quem rapa algas leva também um pouco do corpo de quem está agarrado ao fundo (traz a regra de se prender)'],
    ['recifes', 'Recifes: as conchas de quem vive preso ficam no fundo e fazem pedra, com fendas que dão abrigo (traz a regra de se prender ao fundo)'],
    ['troncos', 'Florestas afogadas: as árvores que o mar tapa deixam os troncos no fundo, e entre eles esconde-se quem é pequeno'],
    ['secar', 'Pele que seca: quem é feito para nadar perde mais água quando está em terra (só conta onde há sede)'],
    ['raizes', 'Berçário: entre as raízes das árvores que vivem no mar esconde-se quem é pequeno (traz a regra do mangal)'],
    ['atois', 'Atóis: a pedra de conchas cresce até quase à tona, e pode vir a ser terra (traz a regra dos recifes)'],
    ['repartir', 'Repartir: um bicho pode dar da sua energia a quem está encostado a ele, seja ou não da família'],
    ['retribuir', 'Lembrar-se de quem deu: quem reparte pode ir dando menos a quem só leva (traz a regra de repartir)'],
    ['gestacao', 'Gravidez: uma cria leva tempo a formar-se, e mais quanto maior for'],
    ['ovos', 'Ovos: uma cria pode formar-se num ovo, cá fora, e o ovo pode esperar pelo calor (traz a gravidez)'],
    ['defender', 'Defender: um bicho pode atirar-se a quem estiver a morder quem está ao seu lado (traz a regra de repartir)'],
    ['vigiar', 'Vigiar: um bicho pode atirar-se a quem se chegar à fruta que enterrou ou ao ovo que pôs (traz a despensa e a regra de repartir)'],
    ['metamorfose', 'Metamorfose: o corpo pode nascer para a água e acabar em terra, ou ao contrário'],
    ['zelar', 'Zelar: quem gerou pode sentir onde estão os seus e aquecer-lhes os ovos (traz a regra de criar)'],
    ['casal', 'O pai também conta: pode cuidar dos ovos e das crias como a mãe (traz a regra de zelar)'],
    ['largas', 'Tocas à medida de quem as cava, que os grandes podem alargar (traz as tocas)'],
    ['fama', 'Fama: quem reparte pode reparar em quem dá e em quem só leva, e lembrar-se (traz a regra de repartir)'],
    ['familia', 'Aprender com a família: a avó, um irmão ou uma tia podem ensinar uma cria que não tem perto quem a gerou (traz a regra de aprender com ele)'],
    ['gostar', 'Gostar das crias: a alguns pode saber bem tê-las por perto, e o cérebro voltar a abrir-se quando nascem (traz as regras de afinar e de criar)'],
    ['gigantes', 'Sem tamanho máximo: um corpo pode ser muito maior do que os de sempre, e só o travam a comida, as pernas e o calor'],
    ['durar', 'Uns podem viver mais ou menos anos: quem se repara mais dura mais, e gasta mais todos os dias'],
    ['represas', 'Represas: quem as fizer põe paus no rio, e nasce um charco que serve a todos'],
    ['crescer', 'Árvores que crescem: nascem rasteiras, e umas têm pressa e outras duram'],
    ['travo', 'Fruta verde dura: há árvores que não a deixam comer antes de tempo'],
    ['festa', 'Festas da fruta: há árvores que a guardam e a dão toda de uma vez'],
    ['fogo', 'Fogo: caem raios, e o mato seco arde'],
    ['pinhas', 'Pinhas: há árvores que fecham sementes na copa, e só um fogo as abre (traz o fogo)'],
    ['barulho', 'Barulho: quem se mexe ouve-se, também no mato e às escuras'],
    ['forma', 'Corpos que mudam de forma: compridos, largos, com cauda ou barbatanas'],
    ['emboscada', 'Emboscadas: quem está escondido numa toca pode morder quem passa (com tocas)'],
    ['cheiro', 'Cada um deixa o seu cheiro na terra'],
    ['hospedes', 'Um parasita com duas casas: vive num bicho, e só se reproduz em quem o comer'],
    ['ritmo', 'Uns podem viver mais devagar: gastam menos, e fazem tudo mais devagar'],
    ['limpeza', 'Carraças, e quem as tira aos outros'],
    ['estomago', 'Barriga: a carne enche pouco, as folhas e as algas enchem muito'],
    ['qualidade', 'Nem toda a comida serve para fazer crias: a fruta traz pouco'],
    ['calor', 'Frio e calor que matam, noites frias, abrigos e pelo'],
    ['par', 'Escolhem com quem têm crias'],
    ['juntos', 'Decidem todos ao mesmo tempo, e o que dois querem é de quem lá chega primeiro'],
    ['bando', 'Notam quem caça, e quem ajuda come primeiro'],
    ['noite', 'Olhos de noite, e luzes que se veem ao longe'],
  ]],
], picked = ref<string[]>([]), turn = ref(20);
/** O que cada uma destas traz consigo. */
const NEEDS = [['medrar', 'criar'], ['pequenos', 'criar'], ['pais', 'afinar'], ['pais', 'criar'], ['familia', 'pais'], ['familia', 'afinar'], ['familia', 'criar'], ['gostar', 'afinar'], ['gostar', 'criar'], ['nua', 'fontes'], ['fontes', 'berco'], ['celula', 'berco'], ['emboscada', 'tocas'], ['socorro', 'folhas'], ['ar', 'vulcoes'], ['ar', 'berco'], ['luas', 'mares'], ['atois', 'recifes'], ['recifes', 'prender'], ['raspar', 'prender'], ['retribuir', 'repartir'], ['fama', 'repartir'], ['defender', 'repartir'], ['vigiar', 'repartir'], ['vigiar', 'despensa'], ['zelar', 'criar'], ['casal', 'zelar'], ['casal', 'criar'], ['largas', 'tocas'], ['ovos', 'gestacao'], ['escaravelhos', 'insetos'], ['escaravelhos', 'estrume'], ['teias', 'insetos'], ['hibernar', 'sono'], ['engolir', 'coar'], ['engolir', 'peixe'], ['engolir', 'fundo'], ['engolir', 'berco'], ['coar', 'peixe'], ['coar', 'fundo'], ['coar', 'berco'], ['peixe', 'fundo'], ['peixe', 'berco'], ['sais', 'berco'], ['gelo', 'clima']] as const;
/** Com a vida a começar no mar e as crias a nascer pequenas, em quatro ensaios a vida não pegou em nenhum: não se escolhem juntas, nem com uma regra nem com a outra. Os vulcões e os terramotos trazem a terra que muda. Nenhum deles se junta com o mar que sobe e desce. */
const fixed = (key: string) => picked.value.includes('geografia') && (key === 'mar') || (picked.value.includes('vulcao') || picked.value.includes('vulcoes') || picked.value.includes('sismos') || picked.value.includes('serras')) && key === 'geografia' || (picked.value.includes('berco') || picked.value.includes('criar')) && key === 'infancia' || picked.value.includes('berco') && key === 'pequenos' || NEEDS.some(([a, b]) => key === b && picked.value.includes(a));
watch(picked, (now, was) => { if (now.includes('berco') && now.includes('pequenos')) { picked.value = now.filter((k) => k !== 'pequenos'); return; } const lacks = NEEDS.find(([a, b]) => now.includes(a) && !now.includes(b)); if (lacks) { picked.value = [...now, lacks[1]]; return; } if ((now.includes('berco') || now.includes('criar')) && now.includes('infancia')) { picked.value = now.filter((k) => k !== 'infancia'); return; } if ((now.includes('vulcao') || now.includes('vulcoes') || now.includes('sismos') || now.includes('serras')) && !now.includes('geografia')) { picked.value = [...now, 'geografia']; return; } if (now.includes('geografia') && !was.includes('geografia')) picked.value = now.filter((k) => k !== 'mar'); });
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
    <form @submit.prevent="name.trim() && go(name, { ...Object.fromEntries([...BASE, ...picked].map((r) => [r, true])), ...(picked.includes('eras') && { volta: turn }) })"><label for="nova">Criar ou abrir pelo nome</label><p class="quiet">O nome é a semente: o mesmo nome dá sempre o mesmo ponto de partida.</p><div><input id="nova" v-model="name" maxlength="40" autocomplete="off" /><button class="solid">Ir</button></div><p class="new">Se for nova, pode ter:</p>
      <p>Um mundo novo tem sempre um lado frio e outro quente, a oeste e a leste se não escolheres um equador, plantas que se adaptam, rios, sede e vento. Lá todos começam com o mesmo corpo pequeno, nenhuma cria sai igual, o corpo faz-se do que se come, correr cansa e um corpo grande custa mais. E o que se perder não volta de jangada. O resto escolhe-se:</p>
      <div class="rules"><fieldset v-for="[title, rules] in RULES" :key="title"><legend>{{ title }}</legend><label v-for="[key, text] in rules" :key="key" class="check"><input v-model="picked" type="checkbox" :value="key" :disabled="fixed(key)" /> {{ text }}</label><label v-if="title === 'O lugar' && picked.includes('eras')" class="check">O clima dá a volta em <select v-model.number="turn"><option v-for="n in [20, 60, 200]" :key="n" :value="n">{{ n }} anos</option></select></label></fieldset></div></form>
    <button class="plain" @click="box!.close()">Fechar</button>
  </dialog>
</template>
