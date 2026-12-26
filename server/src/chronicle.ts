/** O cronista: transforma acontecimentos do motor em português. Não conhece o mundo, só o que lhe contam. */
import { DAY, SEASON, SEASONS, SIZE, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { decodeGenome, G, type Genome } from './engine/genome.ts';
import type { WorldEvent } from './engine/world.ts';

/** As seis cores que os bichos distinguem, pela ordem de `familyOf`. As mesmas da página. */
const COLOURS = ['vermelhos', 'amarelos', 'verdes', 'turquesa', 'azuis', 'rosa'];
export interface Entry { tick: number; type: string; title: string; text: string; weight: 1 | 2 | 3; ref: number | null }

export function dateOf(tick: number): string {
  const year = Math.floor(tick / YEAR) + 1, season = SEASONS[Math.floor(tick / SEASON) % 4], day = Math.floor((tick % SEASON) / DAY) + 1;
  return `Ano ${year}, ${day}.º dia ${season === 'primavera' ? 'da' : 'do'} ${season}`;
}
const years = (ticks: number): string => {
  const y = ticks / YEAR;
  if (y < 1) { const d = Math.max(1, Math.round(ticks / DAY)); return d === 1 ? 'um dia' : `${d} dias`; }
  return y < 1.95 ? 'pouco mais de um ano' : `${y.toFixed(1).replace('.', ',').replace(',0', '')} anos`;
};
/** «a, b e c», com os que lá estiverem. */
const listed = (all: unknown[]): string => { const v = all.filter(Boolean); return v.length > 1 ? `${v.slice(0, -1).join(', ')} e ${v.at(-1)}` : String(v[0] ?? ''); };
const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

/** O que uma espécie tem de seu, além do tamanho e do que come, e a partir de quanto se diz. São genes que só existem onde há a regra deles. */
export const GIFTS: readonly (readonly [gene: number, from: number, words: string])[] = [
  [G.wings, 0.5, 'asas'], [G.dive, 0.4, 'fôlego para mergulhar'], [G.neck, 0.35, 'pescoço comprido'], [G.dig, 0.4, 'garras de escavar'], [G.hoard, 0.3, 'o hábito de guardar comida'], [G.fur, 0.4, 'pelo'],
  [G.night, 0.5, 'olhos de noite'], [G.venom, 0.4, 'veneno'], [G.shell, 0.45, 'carapaça'], [G.squeeze, 0.5, 'força para apertar'], [G.legs, 0.4, 'patas'],
];
/** O que pode distinguir uma espécie daquela de onde veio: o que se diz quando sobe e quando desce, e a mudança que já se nota. */
const SHIFTS: readonly (readonly [gene: number, up: string, down: string])[] = [
  [G.size, 'são maiores', 'são mais pequenos'], [G.speed, 'correm mais', 'são mais lentos'], [G.vision, 'veem mais longe', 'veem menos longe'],
  [G.diet, 'comem mais carne', 'comem menos carne'], [G.aqua, 'nadam melhor', 'nadam pior'],
  [G.invest, 'dão mais a cada cria', 'dão menos a cada cria'], [G.legs, 'têm mais patas', 'têm menos patas'],
];
const NOTED = 0.12;
/** O que mais mudou desde a espécie de onde veio, ou nada se nenhuma mudança se nota. */
function shift(now: Genome, was: Genome): string {
  let most = NOTED, words = ''; for (const [g, up, down] of SHIFTS) { const d = now[g]! - was[g]!; if (Math.abs(d) >= most) { most = Math.abs(d); words = d > 0 ? up : down; } } return words && ` Comparados com eles, ${words}.`;
}
function portrait(d: WorldEvent['data']): string {
  const size = +d.tamanho!, diet = +d.dieta!, aqua = +d.agua!, g = d.genoma ? decodeGenome(String(d.genoma)) : null;
  const body = size > 0.7 ? 'corpulentos' : size < 0.25 ? 'miúdos' : 'de porte médio';
  const food = diet > 0.75 ? 'vivem sobretudo de carne' : diet > 0.6 ? 'preferem carne' : diet > 0.35 ? 'comem de tudo um pouco' : aqua > 0.6 ? d.fruta ? 'nadam bem, mas vivem do que as árvores dão' : 'pastam algas junto à costa' : d.verde ? 'vivem de plantas' : 'vivem de fruta';
  const own = g ? GIFTS.filter(([k, from]) => g[k]! >= from).sort((a, b) => g[b[0]]! - b[1] - g[a[0]]! + a[1]).slice(0, 2).map(([, , w]) => w) : [];
  return `São ${body} e ${food}.${own.length ? ` Têm ${own.join(' e ')}.` : ''}${g && d.antes && d.paiNome ? shift(g, decodeGenome(String(d.antes))) : ''}`;
}

/** Num mundo de várias ilhas, o que se diz «da ilha» é do mundo todo. */
export const worldly = (t: string): string => t.replace(/(?<!\p{L})(A|a|na|da|numa|de) ilha(?!\p{L})/gu, (_, w: string) => `${{ A: 'O', a: 'o', na: 'no', da: 'do', numa: 'num', de: 'de' }[w]} mundo`).replace('O mundo está menos variada', 'O mundo está menos variado');
/** Aqui a ilha é mesmo uma delas, com nome. */
const PLACED = new Set(['travessia', 'chegada', 'princípio', 'erupção', 'vulcão calado', 'ilha nova', 'ilha levada', 'primeira planta', 'primeiro pé', 'primeira cria', 'espécie de lá']);

export function narrate(e: WorldEvent, big = SIZE > 1): Entry | null {
  const n = tell(e); return n && big && !PLACED.has(e.type) ? { ...n, title: worldly(n.title), text: worldly(n.text) } : n;
}
function tell(e: WorldEvent): Entry | null {
  const d = e.data, pick = (...o: string[]): string => o[(Math.imul(e.tick, 2654435761) >>> 0) % o.length]!;
  const entry = (title: string, text: string, weight: 1 | 2 | 3, ref: number | null = null): Entry => ({ tick: e.tick, type: e.type, title, text, weight, ref });
  // Para o que volta todos os anos: roda pela ordem, e assim nunca sai igual ao do ano anterior.
  const turn = (...o: string[]): string => o[Math.floor(e.tick / YEAR) % o.length]!;
  switch (e.type) {
    case 'eva': return entry('O antepassado de todos', `Os ${d.vivos} bichos vivos hoje descendem todos, em linha direta, de ${d.nome}, um ${d.especie} que nasceu há ${years(+d.ha!)}. Todas as outras linhagens do seu tempo se perderam.`, 3);
    case 'jangada': return entry('Uma jangada à deriva', `Há um ano que quase não se viam ${d.modo}${d.modo === 'caçadores' ? '' : ' que não caçam'} na ilha. ${+(d.vezes ?? 1)! > 1
      ? `${turn('O mar trouxe mais oito num tronco.', 'Chegaram outros oito, agarrados ao que resta de uma árvore.', 'Uma tempestade deixou mais oito na praia.')} É a ${d.vezes}.ª vez em dez anos: chegam, mas não têm conseguido ficar.`
      : 'Uma tempestade trouxe oito, agarrados a um tronco. São parentes dos que cá viveram.'}`, +(d.vezes ?? 1)! > 2 ? 1 : 3, +d.id!);
    case 'travessia': {
      const one = +d.todos! === 1, all = d.quantos === d.todos, who = !d.conhecida ? '' : one ? ` Era um ${d.especie}` : ` ${all ? 'Eram todos' : +d.quantos! * 2 > +d.todos! ? 'A maior parte eram' : 'Alguns eram'} ${d.especie}`;
      const text = `Uma tempestade apanhou ${one ? 'um bicho' : `${d.todos} bichos`} numa praia de ${d.de} e deixou-${one ? 'o' : 'os'} em ${d.para}.${who && `${who}${d.nova ? one ? ', e lá não havia nenhum' : ', que lá não existiam' : ''}.`}`;
      return entry(d.nova && d.conhecida ? `${d.especie} chegam a ${d.para}` : 'Levados pela tempestade', text, d.nova && d.conhecida ? 2 : 1, +d.id!);
    }
    case 'chegada': return entry('Vieram do mar', `Seis ${d.especie} deram à costa, vindos da ilha ${d.ilha}. Ninguém sabe se cá se darão bem.`, 3, +d.id!);
    case 'regresso': return entry(`O regresso de ${d.antiga}`, `Estavam extintos. Voltaram a ser doze, iguais aos primeiros, numa ilha que entretanto mudou. Chamo-lhes ${d.nome}.`, 3, +d.id!);
    // O regresso já conta esta história.
    case 'espécie': if (String(d.nome).includes(' redivivus') && !d.paiNome) return null; return entry(String(d.nome), `${d.paiNome
      ? pick(`Um ramo de ${d.paiNome} afastou-se tanto dos seus que já merece nome próprio.`, `Descendem de ${d.paiNome}, mas já não se confundem com eles.`, `Eram ${d.paiNome}. Deixaram de ser.`)
      : d.mar ? pick('Vieram numa jangada e desta vez ficaram.', 'O mar trouxe os primeiros num tronco. Já são uma dúzia.')
      : d.berco ? 'Descendem do primeiro bicho de todos, o que nasceu no mar.'
      : pick('Apareceram sem antepassados conhecidos e ficaram.', 'Ninguém sabe de onde vieram. Já são uma dúzia.', 'De entre tantos que nasceram ao acaso, estes souberam continuar.')} ${portrait(d)}${d.outra ? ` Não são os mesmos que acabaram no ano ${Math.floor(+d.outra / YEAR) + 1}: só repetem o nome.` : ''}`, 2, +d.id!);
    case 'extinção': return entry(`Fim de ${d.nome}`, `${pick('Morreu o último.', 'Já não se encontra nenhum.', 'A ilha ficou sem eles.')} Duraram ${years(+d.viveu!)} e chegaram a ser ${d.pico}.`, +d.pico! > 80 ? 3 : 1, +d.id!);
    case 'clima': return d.tipo === 'seca' ? entry('Seca', `${turn('A chuva não veio.', 'O céu ficou limpo a estação inteira.', 'A terra abriu fendas.')} As bananeiras dão menos de metade da fruta.`, 2)
      : d.tipo === 'abundância' ? entry('Estação de fartura', turn('Choveu na altura certa e há fruta por todo o lado.', 'As bananeiras estão carregadas. Desta vez chega para quase todos.', 'Há mais fruta do que é costume, e nota-se.'), 1)
      : d.tipo === 'rigor' ? entry('Inverno rigoroso', turn('O frio obriga cada corpo a gastar mais para se manter vivo.', 'Gela junto à costa. Só para se manterem quentes, todos precisam de comer mais.', 'Veio um frio dos que ficam na memória. Cada passo custa mais energia.'), 2)
      : entry('Praga nas bananeiras', `Um fungo levou ${plural(+d.arvores!, 'bananeira', 'bananeiras')} numa só estação.`, 3);
    case 'ano': {
      const deaths = [[+d.fome!, 'fome'], [+d.predacao!, 'dentes alheios'], [+d.velhice!, 'velhice'], [+(d.sede ?? 0), 'sede'], [+(d.lava ?? 0), 'lava'], [+(d.frio ?? 0), 'frio'], [+(d.calor ?? 0), 'calor']] as [number, string][];
      deaths.sort((a, b) => b[0] - a[0]);
      const all = deaths.reduce((n, [k]) => n + k, 0), share = (n: number) => Math.round(n / all * 100);
      // Só as causas que chegam a uma morte em cem: «0 de velhice» não diz nada a ninguém.
      const causes = ([[+d.fome!, 'fome'], [+d.predacao!, 'caça'], [+d.velhice!, 'velhice'], [+(d.sede ?? 0), 'sede'], [+(d.lava ?? 0), 'lava'], [+(d.frio ?? 0), 'frio'], [+(d.calor ?? 0), 'calor']] as const).map(([n, k]) => [share(n), k] as const).filter(([n]) => n > 0);
      const hundred = causes.length === 1 && causes[0]![0] === 100 ? `Quase todas as mortes foram de ${causes[0]![1]}.` : causes.length ? `Em cada cem mortes, ${causes.map(([n, k], i) => `${n} ${i ? '' : n === 1 ? 'foi ' : 'foram '}de ${k}`).join(', ').replace(/, ([^,]*)$/, ' e $1')}.` : 'Ninguém morreu de fome, de caça ou de velhice.';
      const cause = all ? ` A maior causa de morte foi ${deaths[0]![1] === 'dentes alheios' ? 'a caça' : `${['frio', 'calor'].includes(deaths[0]![1]) ? 'o' : 'a'} ${deaths[0]![1]}`}, com ${deaths[0]![0]}.` : '';
      const people = plural(+d.total!, 'habitante', 'habitantes'), kinds = plural(+d.especies!, 'espécie', 'espécies');
      const alone = +d.especies! === 1 ? `Só têm nome os ${d.dominante}, que são ${d.dominantes}.` : null;
      const weather = d.frio === undefined ? '' : !+d.frio! && !+d.calor! ? ' Ninguém morreu de frio nem de calor.' : ` ${listed([+d.frio! && `${d.frio} de frio`, +d.calor! && `${d.calor} de calor`]).replace(/^/, +d.frio! + +d.calor! === 1 ? 'Morreu ' : 'Morreram ')}.`;
      const parched = (+(d.sede ?? 0)! ? ` De sede morreram ${d.sede}.` : '') + (+(d.lava ?? 0)! ? ` A lava apanhou ${plural(+d.lava!, 'bicho', 'bichos')}.` : '') + weather;
      const grass = d.erva === undefined ? '' : +d.erva! ? ` Da erva veio ${d.erva}% do que se comeu.` : ' Da erva quase ninguém tirou nada.', leaves = d.folhas === undefined ? '' : +d.folhas! ? ` Das folhas das árvores veio ${d.folhas}%${d.erva === undefined ? ' do que se comeu' : ''}.` : ' Nas folhas das árvores quase ninguém tocou.', night = d.noite === undefined ? '' : ` De noite comeu-se ${d.noite}% de tudo.`;
      const deep = d.fundo === undefined ? '' : +d.fundo! ? ` Do mar fundo veio ${d.fundo}%${d.erva === undefined ? ' do que se comeu' : ''}.` : ' Do mar fundo quase ninguém tirou nada.';
      const burrow = d.tocas === undefined ? '' : +d.tocas! ? ` Em cada dia, ${d.tocas}% dos bichos dormiram numa toca.` : ' Quase ninguém dormiu numa toca.', marks = d.territorios === undefined ? '' : ` Em ${d.territorios}% da terra cheira sobretudo a uma só cor.`;
      const clean = d.limpeza === undefined ? '' : +d.limpeza! < 50 ? ' Quase ninguém limpou carraças a ninguém.' : +d.entre! ? ` Das carraças que uns tiraram aos outros, ${d.entre}% foram tiradas a bichos de outra cor.` : ' Só se tiraram carraças aos da mesma cor.';
      const shore = d.terra === undefined ? '' : +d.terra! ? ` Em terra firme ${+d.terra! === 1 ? 'está' : 'estão'} ${d.terra}% dos bichos.` : ' Em terra firme não há quase ninguém.';
      const [had, own, stolen, born] = [d.guardados, d.seus, d.alheios, d.rebentos].map((v) => +(v ?? 0)!) as [number, number, number, number];
      const larder = d.guardados === undefined ? '' : !had ? ' Ninguém enterrou comida.' : ` ${had === 1 ? 'Enterrou-se um fruto' : `Enterraram-se ${had} frutos`}. ${own + stolen ? `Dos desenterrados, ${own} ${own === 1 ? 'foi comido' : 'foram comidos'} por quem os guardou e ${stolen} por outros.` : 'Ninguém desenterrou nenhum.'}${born ? ` Dos esquecidos ${born === 1 ? 'nasceu uma bananeira' : `nasceram ${born} bananeiras`}.` : ''}`;
      return entry(`Balanço do ano ${d.ano}`, turn(
        `Nasceram ${d.nasceram} e a ilha fecha o ano com ${people} de ${kinds}.${cause}${d.dominante ? ` ${alone ?? `Os mais numerosos são os ${d.dominante}, ${d.dominantes} ao todo.`}` : ''}`,
        `Contas feitas: ${d.nasceram} nascimentos, ${all} mortes e ${people}.${d.dominante ? ` ${alone ?? `Entre ${kinds}, ninguém é mais numeroso do que os ${d.dominante}, que são ${d.dominantes}.`}` : ''} Bananeiras de pé: ${d.arvores}.`,
        `A ilha entra no novo ano com ${people} de ${kinds}.${all ? ` ${hundred}` : ''}${d.dominante ? ` ${alone ?? `À frente vão os ${d.dominante}, com ${d.dominantes}.`}` : ''}`) + parched + grass + leaves + night + deep + burrow + marks + clean + shore + larder, 2);
    }
    case 'século': return entry(`${d.ano} anos de ilha`, `Já passaram por aqui ${String(d.nasceram).replace(/\B(?=(\d{3})+$)/g, ' ')} bichos, em ${d.geracoes} gerações. ${+d.acabaram! ? `Nos últimos cem anos acabaram ${plural(+d.acabaram!, 'espécie', 'espécies')} com nome.` : 'Nos últimos cem anos não acabou nenhuma espécie com nome.'}${d.antiga ? ` ${d.antiga === d.maior ? `Nenhuma durou tanto nem foi tão numerosa como ${d.antiga}: ${years(+d.durou!)}, e ${d.pico} no melhor dia.` : `A que durou mais foi ${d.antiga}, ${years(+d.durou!)}. A mais numerosa foi ${d.maior}, com ${d.pico}.`}` : ''} Hoje vivem ${+d.vivas! === 1 ? 'cá só uma' : `cá ${d.vivas}`}.`, 3);
    case 'geração': return entry(`${d.gen} gerações`, `Nasceu um ${d.especie} com ${+d.gen! - 1} antepassados em linha direta. O primeiro da linha mexia-se ao acaso.`, 2);
    // No primeiro ano a ilha está só a encher: seria um recorde por dia.
    case 'população': return e.tick < YEAR ? null : entry('Nunca foram tantos', `Contam-se ${d.total} bichos na ilha.`, 1);
    case 'longevo': return entry(`Vida longa de ${d.nome}`, `Morreu com ${years(+d.idade!)}, a maior idade registada. Era ${d.especie} e deixou ${plural(+d.filhos!, 'cria', 'crias')}.`, 1);
    case 'prolífico': return entry(`Descendência de ${d.nome}`, `Teve ${d.filhos} crias, mais do que qualquer outro até hoje. Era ${d.especie}.`, 1);
    case 'caçador': return entry(`${d.nome}, caçador`, `Morreu com ${d.presas} presas no currículo, um recorde da ilha. Era ${d.especie}.`, 2);
    case 'epidemia': return entry(pick('Uma doença na ilha', 'Há bichos doentes', 'Uma epidemia'), `${d.doentes} bichos estão doentes ao mesmo tempo. É um parasita que ataca ${d.modo} de cor ${d.cor}, e os ${d.especie} são os mais atingidos. Quem é diferente escapa.`, 2);
    case 'peste': return entry('Alguém largou uma doença', `${+d.doentes! === 1 ? `Um ${d.especie} adoeceu` : `Adoeceram ${d.doentes} bichos, a começar por um ${d.especie}`}. O parasita ataca ${d.modo} de cor ${d.cor}. Quem é diferente escapa.`, 2);
    case 'cuidado': return entry(pick('Quem dá de comer às crias', 'As crias já não estão sós', 'Um cuidado novo'), `Mais de metade dos ${d.nome} dá da sua energia às crias que tem por perto. ${pick('Ninguém lhes ensinou.', 'Os primeiros bichos não o faziam.', 'Nasceu de uma mutação, como tudo o resto.')}`, 2, +d.id!);
    case 'bananeiras': {
      const more = +d.agora! > +d.antes!, change = [['frutos maiores', 'frutos mais pequenos'], ['frutos de casca mais grossa', 'frutos de casca mais fina'], ['a raiz mais funda', 'a raiz mais curta']][+d.gene!]![more ? 0 : 1]!;
      const before = Math.round(+d.antes! * 100), now = Math.round(+d.agora! * 100);
      return entry('As bananeiras mudaram', `Têm hoje, em média, ${change} do que há ${years(+d.ha!)}. Numa escala de 0 a 100, a média passou de ${before} para ${now}. Pode ter sido a ilha a escolher, ou só o acaso.`, 2);
    }
    case 'tipos': {
      const when = (v: number) => { const s = Math.floor(v * 4) % 4; return `${['no princípio', 'a meio', 'no fim'][Math.floor(v * 4 % 1 * 3)]} ${s ? 'do' : 'da'} ${SEASONS[s]}`; };
      const group = (n: 'A' | 'B') => `as ${d[`nome${n}`]}, que são ${d[`quantas${n}`]} e ${+d.gene! === F.clime ? `preferem terras mais ${n === 'A' ? 'frias' : 'quentes'}` : `carregam ${when(+d[n.toLowerCase()]!)}`}`;
      return entry('Dois tipos de bananeira', `Há ${years(+d.ha! * YEAR)} que as bananeiras formam dois grupos: ${group('A')}, e ${group('B')}. Pelo meio quase não há nenhuma. Ninguém as separou. Pode ser a ilha a escolhê-las, ou só o acaso.`, 3);
    }
    case 'fim-epidemia': if (+d.infetados! < 20) return entry('A doença não pegou', `Durou ${years(+d.durou!)} e acabou sozinha. ${+d.infetados! === 1 ? 'Só adoeceu um bicho' : `Adoeceram ${d.infetados} bichos`}${+d.mortos! ? `, e ${d.mortos} ${+d.mortos! === 1 ? 'morreu' : 'morreram'} de fome antes de sarar` : ''}.`, 1);
      return entry('A epidemia acabou', `Durou ${years(+d.durou!)}. Dos ${d.infetados} ${d.modo} de cor ${d.cor} que adoeceram, ${+d.mortos! ? `${d.mortos} ${+d.mortos! === 1 ? 'morreu' : 'morreram'} de fome antes de sarar` : 'nenhum morreu de fome'}. No pior momento havia ${d.pico} doentes.`, +d.infetados! >= 200 ? 3 : 2);
    case 'batismo': return entry(`Chama-se ${d.nome}`, `Um visitante deu nome a um ${d.especie}. O cronista promete não o perder de vista.`, 2, +d.id!);
    case 'morte': return entry(`Morreu ${d.nome}`, `${d.causa === 'fome' ? 'Foi a fome.' : d.causa === 'sede' ? 'Foi a sede.' : d.causa === 'lava' ? 'Foi a lava.' : d.causa === 'frio' ? 'Foi o frio.' : d.causa === 'calor' ? 'Foi o calor.' : d.causa === 'velhice' ? 'Morreu de velhice.' : 'Foi caçado.'} Viveu ${years(+d.idade!)} e deixou ${+d.filhos! ? plural(+d.filhos!, 'cria', 'crias') : 'só o nome'}.`, 3);
    case 'dádiva': return entry('Choveram bananas', 'Caíram do céu, já quase maduras. Ninguém na ilha fez perguntas.', 1);
    case 'plantada': return entry('Uma bananeira nova', 'Alguém de fora plantou-a. Dará fruta durante anos.', 1);
    case 'natal': return entry('Noite de Natal', turn(
      `${d.nome}, um ${d.especie}, era quem tinha mais fome na ilha. Acordou no meio de doze bananas maduras.`,
      `Ninguém passava pior do que ${d.nome}, um ${d.especie}. De manhã tinha doze bananas maduras à volta.`,
      `Durante a noite apareceram doze bananas maduras ao pé de ${d.nome}, um ${d.especie}, o mais esfomeado de todos. Não havia pegadas.`,
      `Este ano calhou a ${d.nome}, um ${d.especie}. Era quem mais precisava, e as doze bananas já vinham maduras.`,
      `${d.nome} tinha mais fome do que qualquer outro. É um ${d.especie}, e acordou com doze bananas maduras em roda.`), 1, +d.id!);
    // A diferença também aparece ao acaso, em ilhas sem clima: por isso não se diz que foi o frio.
    case 'troca': return entry(+d.boa! ? 'As vermelhas passam a ser as boas' : 'As amarelas passam a ser as boas', `Durante ${years(+d.ha!)} foi ao contrário. ${pick('Quem sabia tem de aprender outra vez.', 'Agora a outra cor faz mal a quem a comer.', 'À vista, nada mudou.')}`, 1);
    case 'adaptação': return entry('Os maiores vivem no frio', `Há três anos seguidos que os bichos do oeste gelado são bem maiores do que os do leste quente. ${d.corpo ? 'Um corpo grande perde o calor mais devagar, o que ajuda no frio e pesa no calor.' : 'No frio, um corpo grande sai mais barato, e no calor é o pequeno.'} Pode ser essa a razão, mas às vezes a sorte faz o mesmo.`, 3);
    case 'era': return d.tipo === 'gelada' ? entry('Uma era gelada', `${pick('O gelo do oeste avança para leste.', 'O frio saiu do oeste e já chega ao meio da ilha.', 'Há geada onde nunca houve.')} Um corpo grande volta a sair barato em quase toda a parte.`, 2)
      : entry('Uma era quente', `${pick('O calor do leste chega onde antes gelava.', 'O gelo recua para a ponta do oeste.', 'Já quase não há frio.')} Agora é o corpo pequeno que sai mais barato em quase toda a parte.`, 2);
    case 'voo': return entry('Há quem voe', `Mais de metade dos ${d.nome} tem asas que chegam para voar: ${d.voam} em ${d.total}. Há cerca de um ano que se vê quase todos os dias um bando no ar. Quando a ilha nasceu, ninguém tinha asas.`, 3, +d.id!);
    case 'carapaça': return entry('Há quem tenha carapaça', `Mais de metade dos ${d.nome} tem uma carapaça que deixa passar menos de um terço da dentada de quem não tem dentes para ela: ${d.tem} em ${d.total}. Pesa, e dura há cerca de um ano. Quando a ilha nasceu, ninguém a tinha.`, 3, +d.id!);
    case 'dentes': return entry('Há dentes para carapaças', `Mais de metade dos ${d.nome} tem dentes que desfazem boa parte de uma carapaça: ${d.tem} em ${d.total}. Com eles mastiga-se pior a fruta, e duram há cerca de um ano. Quando a ilha nasceu, ninguém os tinha.`, 3, +d.id!);
    case 'veneno': return entry('Os primeiros venenosos', `Mais de metade dos ${d.nome} põe veneno na dentada: ${d.tem} em ${d.total}. Não mata logo, e o tamanho da presa não conta. Há cerca de um ano que é assim. Quando a ilha nasceu, todos os caçadores agarravam.`, 3, +d.id!);
    case 'manada': return entry('Há quem viva de erva', `Mais de metade dos ${d.nome} vive sobretudo de erva: ${d.pastam} em ${d.total}.${+d.tamanho! > 0.6 ? ' Alimenta pouco, mas um corpo grande tem barriga para a aproveitar.' : ' Alimenta pouco, e nem sequer são dos maiores.'} Há cerca de um ano que é assim, e são os primeiros a fazê-lo.`, 3, +d.id!);
    case 'silêncio': return entry('Um verão sem zumbido', `Pelo segundo verão seguido, quase não há enxames ${d.onde} a visitar as flores. As ${d.arvores} bananeiras que lá estão dão menos fruta do que podiam.`, 2);
    case 'mentirosos': return entry('Enxames que mentem', `Quase todos os enxames de cor ${d.cor} picam a sério: são ${d.picam}. Mas ${d.mentem} da mesma cor quase não têm ferrão. Quem já foi picado por uns pode deixar os outros em paz. Ou pode ser só o acaso das cores.`, 3);
    case 'rios secos': return entry('Os rios secaram', `Com a seca, ${+d.parte! >= 100 ? 'nenhum rio leva' : `${d.parte}% do que era rio já não leva`} água. Os lagos ainda têm. Quem bebia no resto tem de ir mais longe.`, 2);
    case 'evitam-se': return entry('Cada um para seu lado', `Durante o último ano, os ${d.a} e os ${d.b} desviaram-se uns dos outros pelo menos três em cada dez vezes que se viram. O costume entre duas espécies é uma ou duas. ${pick('Ninguém lhes disse que o fizessem.', 'Pode ser o que aprenderam, ou só o que herdaram.')}`, 2, +d.id!);
    case 'já não se evitam': return entry('Já não se evitam', `Os ${d.a} e os ${d.b} desviavam-se uns dos outros. No último ano, pelo menos uma das duas espécies quase deixou de mudar de caminho.`, 2, +d.id!);
    case 'leito': return +d.perto! ? entry('Um rio mudou de leito', `Um rio que corria ${d.onde} abandonou o seu leito e corre agora por outro lado. No sítio dele ficou uma fita de areia.`, 2)
      : entry('Um rio a menos', `Um rio que corria ${d.onde} deixou de lá passar. A terra mudou e a chuva escorre agora para outro sítio. Ficou o leito seco.`, 2);
    case 'lago cheio': return entry('Um lago a menos', `Havia um lago ${d.onde}, e hoje quase tudo é terra firme. Os rios trouxeram-lhe areia, ou a água abriu caminho pela margem.`, 2);
    case 'lago novo': return +d.mar! ? entry('Uma baía virou lago', `A areia fechou uma baía ${d.onde}. A água que lá ficou já não é do mar, e pode beber-se.`, 2) : entry('Nasceu um lago', `Fez-se uma cova ${d.onde}, e a chuva encheu-a. Há cinco anos não havia lá nada para beber.`, 2);
    case 'terra partida': return entry('A água passou pelo meio', `Um pedaço de terra ${d.onde} ficou separado do resto. Quem lá está só sai a nado.`, 3);
    case 'terra junta': return entry('Já se passa a pé', `Dois pedaços de terra que o mar separava juntaram-se ${d.onde}. Foi a areia dos rios, ou o fundo a subir.`, 3);
    case 'folhagem': return entry('Há quem viva de folhas', `Mais de metade dos ${d.nome} vive sobretudo das folhas das bananeiras: ${d.comem} em ${d.total}.${+d.pescoco! >= 0.3 ? ' O pescoço comprido ajuda-os a lá chegar.' : ' Chegam-lhes quase só com o tamanho do corpo.'} Uma árvore despida dá menos fruta. Há cerca de um ano que é assim, e são os primeiros a fazê-lo.`, 3, +d.id!);
    case 'noturnos': return entry('Há quem viva de noite', `Mais de metade dos ${d.nome} anda e come mais de noite do que de dia: ${d.tem} em ${d.total}.${+d.olhos! >= 50 ? ' Os olhos deles já veem melhor no escuro do que ao sol.' : ' E nem sequer têm grandes olhos para isso.'} Há cerca de um ano que é assim, e são os primeiros a fazê-lo.`, 3, +d.id!);
    case 'separam-se': return entry('Vivem lado a lado, e já não se misturam', `Os ${d.a} e os ${d.b} tinham crias uns com os outros. No último ano, ${d.vezes} crias de uns nasceram encostadas aos outros, e nem uma foi dos dois. ${pick('Podem ter ficado diferentes de mais, ou ter deixado de se agradar.', 'Ninguém pôs uma parede entre eles.')}`, 3, +d.id!);
    case 'caçada': return entry('Derrubaram um muito maior do que eles', `${d.quantos} bichos morderam a mesma presa nos seus últimos momentos: um ${d.presa}, pelo menos uma vez e meia mais comprido do que qualquer deles. Eram ${d.b ? `${d.a} e ${d.b}${+d.outras! ? ', e ainda de outra espécie' : ''}` : d.a}. Sozinho, talvez nenhum o conseguisse. Se foi de propósito, não sei.`, 3, +d.id!);
    case 'partida': return entry('O mar partiu a ilha', 'A água foi subindo e cobriu a última passagem. Há dois grandes pedaços de terra, e quem quiser ir de um para o outro tem de se meter ao mar.', 3);
    case 'junta': return entry('A terra voltou a juntar-se', `O mar desceu e já se passa a pé de um lado para o outro. A ilha esteve partida ${years(+d.ha!)}.`, 3);
    case 'mar adentro': return entry(d.berco ? 'Do baixio para o mar fundo' : 'Voltaram ao mar', `Mais de metade dos ${d.nome} vive sobretudo do que há no mar fundo: ${d.vivem} em ${d.total}.${+d.mergulho! >= 10 ? ' Já mergulham atrás dos cardumes, e só vêm à tona respirar.' : ' Ainda quase não mergulham: apanham o que passa à superfície.'} Há cerca de um ano que é assim, e são os primeiros a fazê-lo.`, 3, +d.id!);
    case 'baleia': return entry('Gigantes na água', `Os ${d.nome} são enormes e vivem na água: ${d.nadam} em ${d.total} andam lá agora. Em terra um corpo assim custa muito a sustentar, mas a água segura-lhes o peso. Há cerca de um ano que é assim, e são os primeiros. Chamem-lhes baleias.`, 3, +d.id!);
    case 'aves do mar': return entry('As primeiras aves do mar', `Mais de metade dos ${d.nome} vive sobretudo do que apanha no mar a voar: ${d.vivem} em ${d.total}. Passam por cima dos cardumes, tiram o que anda à superfície e seguem sem pousar. Há cerca de um ano que é assim, e são os primeiros a fazê-lo.`, 3, +d.id!);
    case 'já diferentes': return entry('Os primeiros a deixar de ser como todos eram', `No princípio eram todos pequenos e lentos, comiam plantas e ${d.mar ? 'viviam no mar' : 'não sabiam nadar'}. Os ${d.nome} já ${listed([d.nada && 'nadam bem', d.grande && 'são grandes', d.carne && 'comem sobretudo carne'])}, e são a primeira espécie a afastar-se tanto. São ${d.vivos}, e ninguém os fez assim: foi de cria em cria.`, 3, +d.id!);
    case 'terra firme': return entry('Saíram do mar', `A maior parte dos ${d.nome} vive em terra: ${d.em} em ${d.total} andam lá agora. ${+d.patas! >= 30 ? 'Já têm patas para isso, e quando a ilha nasceu ninguém as tinha.' : +d.patas! >= 5 ? 'Ainda têm só uns cotos, e andam quase de rastos.' : 'E nem patas têm: andam de rastos.'} Há cerca de um ano que é assim, e são os primeiros. Ninguém os chamou: a fruta estava lá.`, 3, +d.id!);
    case 'das árvores': return entry('Já não precisam do mar para comer', `Mais de metade dos ${d.nome} vive em terra e sobretudo do que as árvores dão: ${d.comem} em ${d.total}. Descendem de quem rapava algas. Há cerca de um ano que é assim, e são os primeiros a fazê-lo.`, 3, +d.id!);
    case 'de volta ao mar': return entry('Voltaram para a água', `Os ${d.nome} descendem de quem viveu em terra, e vivem outra vez no mar: ${d.em} em ${d.total} andam lá agora. As patas encolheram de ${d.antes} para ${d.patas}, numa escala de 0 a 100. Foi o que fizeram as baleias.`, 3, +d.id!);
    case 'toca antiga': return entry('Uma toca de sempre', `Há uma toca ${d.onde} com ${d.anos} anos, e nunca esteve vazia dois dias seguidos. Quem a cavou já morreu há muito, e nenhum bicho vive tanto tempo.${+d.dentro! ? ` Neste momento ${+d.dentro! === 1 ? 'está lá um' : `estão lá ${d.dentro}`}.` : ''}`, 2);
    case 'limpadores': return entry(`${d.nome} vivem de limpar os outros`, `De tudo o que já comeram, ${d.parte}% foram carraças tiradas a bichos maiores do que eles. São ${d.total}, há cerca de um ano que é assim, e são os primeiros a fazê-lo. Quem é limpo gasta menos, e ninguém lhes disse que se ajudassem.`, 3, +d.id!);
    case 'despensa': return entry(`${d.nome} guardam comida para o inverno`, `De tudo o que comeram neste inverno, ${d.parte}% foi fruta que eles próprios tinham enterrado. São ${d.total}, e são a primeira espécie a fazê-lo. Quando a ilha nasceu, comia-se o que houvesse no dia.`, 3, +d.id!);
    case 'sem terra': return entry(`Os ${COLOURS[+d.cor!]} ficaram sem terra`, `Já não há sítio nenhum que cheire sobretudo a eles, e chegaram a ter ${d.tinha}% da terra. ${+d.vivos! ? `Ainda ${+d.vivos! === 1 ? 'vive um' : `vivem ${d.vivos}`} dessa cor, mas onde ${+d.vivos! === 1 ? 'anda' : 'andam'} cheira mais a outros.` : 'Bichos dessa cor também já não há.'}`, 2);
    case 'dificuldade': {
      const [title, text] = ({
        estomago: ['A barriga passou a ter fim', 'Até aqui comia-se sem parar. Agora o que se come tem de caber na barriga e demora a digerir. A carne ocupa pouco, a verdura ocupa muito.'],
        calor: ['Chegaram o frio e o calor', 'Até aqui o tempo pesava no que se gastava, mas ninguém gelava. Agora cada corpo tem a sua temperatura, e pode morrer-se de frio ou de calor. Por enquanto ninguém tem pelo.'],
        qualidade: ['Nem toda a comida serve', 'Até aqui bastava energia para ter uma cria. Agora é preciso matéria, e a fruta traz pouca. A carne, o peixe e os insetos trazem muita.'],
      } as Record<string, [string, string]>)[String(d.qual)]!;
      return entry(title, `${text} São ${d.vivos} a ter de se arranjar com isso.${+d.faltam! ? '' : ' Não falta chegar mais nada.'}`, 3);
    }
    case 'erupção': { const where = String(d.onde).replace(/^em /, 'ao largo de '); return d.ilha ? entry(`${d.nome} voltou a acordar`, `${pick('Há fumo no mar, e desta vez a lava corre por cima de terra com vida.', 'A cratera abriu-se outra vez, e desce fogo pelas encostas.')} O vulcão esteve calado ${years(+d.ha!)}. Quem lá vive e estiver no caminho não escapa.`, 3)
      : +d.vez! > 1 ? entry('Outra vez fogo no mar', `O vulcão ${where} tornou a acordar, ao fim de ${years(+d.ha!)}. O mar tapava quase tudo o que ele tinha feito.`, 3)
      : entry('Fogo no mar', `Abriu-se uma boca no fundo do mar, ${where}, longe de qualquer costa. A água ferve, e sobe uma coluna de fumo que se vê de toda a ilha.`, 3); }
    case 'vulcão calado': return entry('O vulcão calou-se', `${+d.casas! >= 8 ? 'Deixou rocha nua, preta e quente, onde ainda não cresce nada.' : +d.casas! ? 'Ficaram umas pedras fora de água, pequenas de mais para se lhes chamar ilha.' : 'Não chegou à tona: ficou só um baixio.'}${+d.mortos! ? ` A lava matou ${plural(+d.mortos!, 'bicho', 'bichos')}.` : ''}`, 1);
    case 'ilha nova': return +d.outra! ? entry(`${d.nome} voltou`, 'O mar tinha-a levado, e o vulcão tornou a fazê-la. Outra vez rocha, e mais nada.', 3) : entry('Nasceu uma ilha', `Onde só havia mar há agora terra. Chamo-lhe ${d.nome}. Não tem uma planta, nem um bicho, nem nada que se coma, e ninguém sabe que ela lá está.`, 3);
    case 'ilha levada': return entry(`O mar levou ${d.nome}`, `Durou ${years(+d.durou!)}. As ondas foram-na gastando, e já quase nada fica fora de água.`, 3);
    case 'primeira planta': return entry(`A primeira árvore de ${d.ilha}`, `${d.como === 'barriga' ? `${d.nome}, um ${d.especie}, comeu uma banana e deixou lá a semente.` : d.como === 'mar' ? 'O mar trouxe um fruto e deixou-o na praia.' : d.como === 'vento' ? 'O vento trouxe uma semente.' : d.como === 'despensa' ? 'Alguém enterrou lá um fruto para depois, e esqueceu-se dele.' : 'Uma banana que ninguém comeu ganhou raiz.'} ${+d.ha! < YEAR ? 'A ilha nem um ano tem.' : `A ilha tem ${years(+d.ha!)}, e a rocha já se vai desfazendo em terra.`}`, 3, d.id ? +d.id : null);
    case 'primeiro pé': return entry(`${d.nome} chegou a ${d.ilha}`, `É um ${d.especie}, e é o primeiro bicho de sempre a pôr lá os pés. ${d.como === 'voar' ? 'Veio pelo ar.' : d.como === 'nadar' ? 'Veio a nado.' : d.como === 'vau' ? 'Veio pelos baixios, com água pelo corpo.' : 'Nasceu à beira de água, já do lado de lá.'} ${+d.ha! < DAY ? 'A ilha ainda nem um dia tinha.' : `A ilha esteve vazia ${years(+d.ha!)}.`} Não sabia que ela existia, nem sabe que foi o primeiro.`, 3, +d.id!);
    case 'primeira cria': return entry(`Nasceu alguém em ${d.ilha}`, `Chama-se ${d.nome}, é um ${d.especie}, e é a primeira cria a nascer na ilha nova. Quem a teve foi ${d.mae}, que veio de fora.`, 3, +d.id!);
    case 'espécie de lá': return entry(`${d.nome}, de ${d.ilha}`, `É a primeira espécie com nome cujo fundador nasceu na ilha nova.${d.pai ? ` Descende dos ${d.pai}, que vieram de fora.` : ''} ${+d.ha! < YEAR ? 'A ilha tem menos de um ano.' : `A ilha tem ${years(+d.ha!)}.`} Onde vive, só ela o dirá: nada a prende lá.`, 3, +d.id!);
    case 'princípio': return entry('No princípio', `${+(d.ilhas ?? 0)! > 1 ? `${{ 4: 'Quatro', 9: 'Nove' }[+d.ilhas!] ?? d.ilhas} ilhas` : 'Uma ilha'}, ${d.berco ? 'bananeiras, e nem um bicho em terra. A vida começa no mar baixo, com um só antepassado: os primeiros são todos quase iguais a ele, nadam bem, não têm patas e rapam algas. Em terra há fruta, e ninguém que a coma.' + (d.celula ? ' Nenhum tem cérebro que se note: não sentem nada nem escolhem para onde vão. Comem o que lhes toca e dividem-se. O resto está por inventar.' : '') : 'bananeiras e os primeiros bichos, que ainda não sabem para que serve a boca.'}${d.origem && !d.berco ? ' Têm todos o mesmo corpo, pequeno, lento e sem saber nadar. O que houver de diferente há de vir com as crias.' : ''}${d.eras ? ' A oeste faz mais frio do que a leste, e há de haver eras quentes e eras geladas.' : d.clima ? ' A oeste faz sempre frio, a leste faz sempre calor.' : ''}${d.chuva ? ' A norte chove muito, a sul quase nada.' : ''}${d.peso ? ' Aqui um corpo grande paga o seu peso.' : ''}${d.boia ? ' Mas a água segura quem nada bem.' : ''}${d.barriga ? ' As sementes viajam na barriga de quem come a fruta.' : ''}${d.vento ? ' Há vento, que leva sementes e traz cheiros de longe.' : ''}${d.perfume ? ' O cheiro da comida diz de onde vem, a quem o souber seguir. As bananeiras hão de poder perfumar a fruta, e pagam-no dando menos. Por enquanto nenhuma tem perfume.' : ''}${d.copia ? ' Aqui nenhuma cria sai igual a quem a gerou.' : ''}${d.calor ? ' Cada corpo tem a sua temperatura, e pode morrer-se de frio ou de calor. As noites são mais frias do que os dias. Por enquanto ninguém tem pelo.' : ''}${d.poucos ? ' O mundo ainda é manso. Há dificuldades que só chegam quando houver vida que as aguente.' : ''}${d.sozinha ? ' Ninguém há de voltar do mar: o que se perder, só volta se alguém o inventar outra vez.' : ''}${d.corpo ? ' O corpo faz-se do que se come, e quem morre só deixa a carne que chegou a fazer.' : ''}${d.infancia ? ' Quem nasce vem pequeno, e só chega a adulto se comer que chegue.' : ''}${d.mar ? ' O mar há de subir e descer.' : ''}${d.folego ? ' Aqui correr cansa, e nem todos se cansam da mesma maneira.' : ''}${d.asas ? ' Parte da fruta fica um dia na copa das árvores, onde só os maiores chegam, e só às mais baixas. Por enquanto ninguém tem asas.' : ''}${d.engana ? ' As bananas são amarelas ou vermelhas. Uma das cores faz mal, e nem sempre é a mesma.' : ''}${d.carapaca ? ' As crias podem nascer com carapaça, ou com dentes para a furar. Por enquanto ninguém tem nenhum dos dois.' : ''}${d.ataques ? ' Todos os que caçam agarram a presa. As crias podem nascer a apertar ou com veneno, e com pele grossa, corpo escorregadio ou antídoto para se defenderem.' : ''}${d.cerebro ? ' Todos têm quatro neurónios. As crias podem vir a ter mais ou menos, e cada neurónio gasta energia.' : ''}${d.insetos ? ' Há enxames: uns vivem das flores das bananeiras, outros dos restos, e alguns picam.' : ''}${d.sede ? ` Há rios e lagos, e todos têm sede. A água do mar ${d.salgada ? 'só serve a quem está feito para ela' : 'não serve'}.` : ''}${d.encontros ? ' Cada um há de lembrar-se das cores de quem o morder.' : ''}${d.terra ? ' A terra também muda, e nem os rios nem a costa hão de ficar onde estão.' : ''}${d.par ? ' As crias podem nascer com uma cor preferida, e exigentes com quem hão de ter as suas. Por enquanto ninguém recusa ninguém.' : ''}${d.erva ? ' Há erva por quase toda a terra. Alimenta pouco, e quem é pequeno não vive dela.' : ''}${d.bando ? ' Cada um há de notar quando alguém da sua cor anda a morder, e quem ajudar a matar come primeiro.' : ''}${d.folhas ? ' Os maiores chegam às folhas das bananeiras, e uma árvore despida dá menos fruta. As crias podem nascer com mais pescoço, e as árvores com mais ou menos altura.' : ''}${d.noite ? ' Todos veem mal de noite. As crias podem nascer com olhos de noite, que veem melhor no escuro e pior ao sol. Quem brilha vê-se ao longe.' : ''}${d.fundo ? ' No mar fundo andam cardumes ao sabor das correntes. Quem nada bem apanha os que vêm à superfície, e para os outros é preciso mergulhar. Por enquanto ninguém mergulha.' : ''}${d.avesmar ? ' Quem um dia voar há de poder pescar sem pousar, e o vento há de levá-lo.' : ''}${d.tocas ? ' Há raízes debaixo da terra, para quem as souber desenterrar. As crias podem nascer com garras para isso, e onde se cava muito fica uma toca. Por enquanto não há nenhuma.' : ''}${d.cheiro ? ' Cada um deixa o seu cheiro por onde anda. Fica uns dias, e a chuva leva-o mais depressa. Os outros cheiram-no, e o que fazem com isso é com eles.' : ''}${d.limpeza ? ' Todos hão de apanhar carraças. Um pequeno que se encoste a um grande pode comer-lhas, e ninguém lhe disse que o fizesse.' : ''}${d.estomago ? ' O que se come tem de caber na barriga e demora a digerir. A carne ocupa pouco, a verdura ocupa muito, e quem está cheio não come mais.' : ''}${d.qualidade ? ' Uma cria pede mais do que energia: pede matéria, e a fruta traz pouca. A carne, o peixe e os insetos trazem muita.' : ''}${d.despensa ? ' Quem estiver saciado há de poder enterrar fruta para depois. Debaixo da terra dura mais e ninguém a vê, mas quem passar por cima pode dar com ela. Por enquanto ninguém guarda nada.' : ''}${d.vulcao ? ' Longe da costa, no fundo do mar, dorme um vulcão. Um dia há de acordar.' : ''}${d.flora ? ' As bananeiras também têm ADN, e não há duas iguais.' : ''}${d.tipos ? ' Cada uma tem a sua temperatura e a sua época de dar fruta.' : ''}`, 3);
    default: return null;
  }
}
