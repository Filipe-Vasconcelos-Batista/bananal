/**
 * O realizador do documentário: escolhe o que filmar e escreve as legendas. Não desenha, não pede nada à rede
 * e não sabe que horas são: recebe tudo em `step`. As legendas só dizem o que os dados dizem.
 */
import type { Site } from './sites.ts';
import { mainOf } from './attacks.ts';
import { MANED } from './display.ts';
import { Following, type Pair } from './brood.ts';
import type { Fight } from './fights.ts';
import type { Glance } from './glances.ts';
import type { Bicho, Critter, Entry, Frame, Status } from './net';
import { FAMILIES } from './swarms.ts';
import { opinion } from './taste.ts';
import type { Fire } from './volcano.ts';
import { gap } from './round.ts';

export interface Card { id: number; name: string; species: string; why: string }
/** O que se sabe da ilha neste instante. `now` é o relógio de quem vê, em milissegundos. */
export interface Scene {
  now: number; frame: Frame; status: Status; bicho: Bicho | null; /** o bicho seguido já não existe */ lost: boolean;
  entries: Entry[]; trees: number[]; notables: { mine: Card[]; best: Card[] } | null; wet: (x: number, y: number) => boolean; /** há fruta de duas cores e uma faz mal */ taste?: boolean; /** o vulcão, onde há um */ volcano?: Fire | null; /** o último terramoto, enquanto é novo */ quake?: { x: number; y: number; force: number; wave: number } | null; /** de que vulcão fala uma notícia, onde há mais do que um */ mouthOf?: (e: Entry) => { x: number; y: number } | null;
  /** o tamanho do mundo, se não for o de uma ilha só */ w?: number; h?: number; /** o que só se vê com o tempo devagar, e o nome de uma espécie pelo número */ fights?: readonly Fight[]; /** as crias que têm por perto quem as gerou */ brood?: readonly Pair[]; glances?: readonly Glance[]; burning?: { x: number; y: number }[]; nameOf?: (species: number) => string | undefined;
}
/** O que se quer ver. «tudo» é o realizador a escolher sozinho, e «seguir» fica com o mesmo bicho até ele morrer. */
export type Focus = 'tudo' | 'lutas' | 'encontros' | 'evolução' | 'ilha' | 'seguir';
const ONLY: Record<Exclude<Focus, 'tudo'>, readonly Kind[]> = { lutas: ['luta', 'caça'], encontros: ['encontro', 'par', 'nascimento', 'cria'], evolução: ['linhagem', 'espécie'], ilha: ['desembarque', 'paisagem', 'bananal', 'vulcão', 'terramoto', 'incêndio', 'tempo', 'noite', 'crónica'], seguir: ['notável', 'batizado', 'bicho'] };
/** A que velocidade o mundo anda de verdade: um mundo pesado pedido a 64× pode ir quase a 1×. */
export function pace(s: { speed: number; tps: number }): number { if (!s.speed || !s.tps) return s.speed; const real = s.tps / 30; return Math.min(s.speed, [1, 4, 16, 64].find((v) => real <= v * 1.3) ?? 64); }
export type Kind = 'paisagem' | 'bananal' | 'espécie' | 'crónica' | 'tempo' | 'noite' | 'nascimento' | 'caça' | 'batizado' | 'notável' | 'fome' | 'mar' | 'vulcão' | 'bicho' | 'luta' | 'encontro' | 'par' | 'incêndio' | 'terramoto' | 'linhagem' | 'desembarque' | 'cria';
export interface Shot {
  n: number; kind: Kind; key: string; /** bicho a filmar, ou 0 */ id: number; prey: number; species: number; entry: Entry | null; why: string;
  x: number; y: number; /** raio da ilha a mostrar, em unidades do mapa */ span: number; /** não havia nada do que se pediu, e mostra-se outra coisa entretanto */ waiting?: boolean;
  arrive: number; hold: number; died: number; /** foi alguém que pediu para ver este sítio */ site?: Site;
}
export interface Caption { key: string; title: string; sub: string; text: string }
type Pick = Pick0 & { score: number }; type Pick0 = { kind: Kind; key: string } & Partial<Shot>;
interface Ctx { b: Bicho; me: Critter | undefined; s: Scene; act: string; held: boolean }
interface Topic<C> { key: string; ok?: (c: C) => boolean; say: ((c: C) => string)[] }
interface Line { key: string; ok: () => boolean; text: () => string; since: number }

const DAY = 1200, YEAR = 14400, SEASONS = ['primavera', 'verão', 'outono', 'inverno'];
const WEATHER: Record<string, string> = { seca: 'Seca', abundância: 'Fartura', rigor: 'Frio rigoroso', praga: 'Praga nas bananeiras' };
/** O que deixa de se ver depressa: ou se mostra logo, ou já não vale a pena. */
const BRIEF = new Set(['natal', 'clima']);
/** Entradas da crónica cujo `ref` é um bicho, ou uma espécie que se pode mostrar. As outras veem-se de longe. */
const OF_BICHO = new Set(['natal', 'batismo', 'primeiro pé', 'primeira cria', 'pareceu maior', 'emboscada', 'socorro', 'veneno guardado', 'repartir', 'retribuir', 'fama', 'defender', 'vigiar', 'zelar', 'casal', 'metamorfose', 'toca larga', 'túneis', 'ovo que esperou', 'engolir', 'raspar']), OF_SPECIES = new Set(['espécie', 'jangada', 'chegada', 'regresso', 'espécie de lá', 'coar', 'ovos', 'presos', 'gigantes', 'recife']);
/** As que se passam na ilha do vulcão, ou no mar onde ela há de estar. */
const OF_VOLCANO = new Set(['erupção', 'vulcão nasce', 'vulcão acorda', 'vulcão sossega', 'vulcão morre', 'terra de fogo', 'grande cinza', 'vulcão calado', 'ilha nova', 'ilha levada', 'primeira planta', 'primeiro pé', 'primeira cria']);

/** As de um terramoto: a câmara vai aonde ele foi, enquanto ainda se sabe. */
const OF_QUAKE = new Set(['terramoto', 'onda', 'barragem']);

// ---------- palavras ----------
const num = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const plural = (n: number, one: string, many: string) => n === 1 ? one : `${num(n)} ${many}`;
/** De dez em dez, para a legenda não fazer contagem decrescente. */
const tens = (v: number): string => `${Math.round(v * 10) * 10}%`, left = (v: number): string => v < 0.05 ? 'já quase não tem energia.' : `só lhe resta ${tens(v)} da energia.`;
const kids = (n: number) => plural(n, 'uma cria', 'crias'), preys = (n: number) => plural(n, 'uma presa', 'presas'), meals = (n: number) => plural(n, 'uma refeição', 'refeições');
const pct = (v: number) => `${Math.round(v * 100)}%`;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** «8 dias» ou «1,2 anos», como no painel do bicho. */
const span = (t: number) => { const d = Math.floor(t / DAY); return t >= YEAR ? `${(t / YEAR).toFixed(1).replace('.', ',')} anos` : d < 1 ? 'menos de um dia' : d === 1 ? 'um dia' : `${d} dias`; };
const aged = (f: (s: string) => string) => ({ b }: Ctx) => b.age < DAY ? 'Nasceu hoje.' : f(span(b.age));
/** O que está a fazer, com as palavras do painel do bicho. */
export function doing(b: Bicho): string {
  const o = b.outputs, w = [b.sleep?.asleep ? 'dorme' : o[0]! > 0.6 ? 'corre' : o[0]! > 0.1 ? 'anda' : 'está parado'];
  if (o[2]! > 0.3) w.push('morde'); if (o[4]! > 0.3) w.push(b.display ? b.genes[32]! > MANED ? 'eriça a juba' : 'brilha' : b.guise ? 'mostra-se' : 'brilha');
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} e ${w.at(-1)}` : w[0]!;
}

// ---------- o que se pode dizer de um bicho ----------
/** A opinião mais forte que tem sobre uma cor de fruta. */
const lesson = (likes: number[]) => { const i = Math.abs(likes[1]!) > Math.abs(likes[0]!) ? 1 : 0; return `aprendeu que a fruta ${i ? 'vermelha' : 'amarela'} faz ${likes[i]! > 0 ? 'bem' : 'mal'}`; };
/** A opinião mais forte que tem sobre uma cor de enxame. */
const sting = (h: number[]) => { const i = h.reduce((k, v, j) => Math.abs(v) > Math.abs(h[k]!) ? j : k, 0); return `Dos enxames ${FAMILIES[i]![0]}, ${opinion(h[i]!)}.`; };
const slow = (c: { s: Scene }) => c.s.status.speed <= 4;
const TOPICS: Topic<Ctx>[] = [
  { key: 'idade', say: [aged((a) => `Tem ${a}.`), aged((a) => `Nasceu há ${a}.`), aged((a) => `Já viveu ${a}.`), aged((a) => `Leva ${a} de vida.`)] },
  { key: 'vida', ok: ({ b }) => b.age > b.life * 0.15 && b.age <= b.life, say: [({ b }) => `Já gastou ${pct(b.age / b.life)} da vida que o corpo lhe permite.`, ({ b }) => `Vai em ${pct(b.age / b.life)} da vida mais longa que pode ter.`, ({ b }) => `Se nada o matar antes, pode chegar aos ${span(b.life)}.`] },
  { key: 'crias', ok: ({ b }) => b.kids > 0 || b.age > DAY, say: [({ b }) => b.kids ? `Já teve ${kids(b.kids)}.` : 'Ainda não teve crias.', ({ b }) => b.kids ? `Teve ${kids(b.kids)} até agora.` : 'Até agora não teve crias.', ({ b }) => b.kids ? `Com ${span(b.age)} de vida, já teve ${kids(b.kids)}.` : 'Não tem crias, por enquanto.'] },
  { key: 'refeições', say: [({ b }) => b.eaten ? `Já fez ${meals(b.eaten)}.` : 'Ainda não comeu.', ({ b }) => b.eaten ? `Desde que nasceu, fez ${meals(b.eaten)}.` : 'Desde que nasceu, ainda não comeu.', ({ b }) => b.eaten > 1 ? `Vai em ${meals(b.eaten)}.` : b.eaten ? 'Só fez uma refeição até agora.' : 'Está por fazer a primeira refeição.'] },
  { key: 'presas', ok: ({ b }) => b.kills > 0 || b.genes[4]! > 0.45, say: [({ b }) => b.kills ? `Já fez ${preys(b.kills)}.` : 'Gosta de carne, mas ainda não fez nenhuma presa.', ({ b }) => b.kills ? `Traz ${preys(b.kills)} no currículo.` : 'No currículo ainda não tem presas.', ({ b }) => b.kills ? `Caçou ${plural(b.kills, 'uma vez', 'vezes')} até hoje.` : 'Ainda não caçou nenhum bicho.'] },
  { key: 'geração', say: [({ b }) => `É da ${num(b.gen)}.ª geração.`, ({ b }) => b.gen > 2 ? `Tem ${num(b.gen - 1)} antepassados em linha direta.` : `É da ${b.gen}.ª geração.`, ({ b }) => b.gen > 2 ? `Antes dele, a linhagem já ia em ${num(b.gen - 1)} gerações.` : `A linhagem vai na ${b.gen}.ª geração.`] },
  { key: 'progenitor', ok: ({ b }) => b.parent > 0, say: [({ b }) => b.parentAlive ? 'Quem o gerou ainda está vivo.' : 'Quem o gerou já morreu.', ({ b }) => b.parentAlive ? 'Quem o gerou continua na ilha.' : 'Quem o gerou já não está na ilha.'] },
  { key: 'tamanho', ok: ({ b }) => b.genes[0]! > 0.7 || b.genes[0]! < 0.25, say: [({ b }) => b.genes[0]! > 0.7 ? 'É corpulento.' : 'É miúdo.', ({ b }) => b.genes[0]! > 0.7 ? 'Tem um corpo grande, e isso gasta energia.' : 'Tem um corpo pequeno, que gasta pouca energia.'] },
  { key: 'velocidade', ok: ({ b }) => b.genes[1]! > 0.7 || b.genes[1]! < 0.2, say: [({ b }) => b.genes[1]! > 0.7 ? 'Herdou um corpo veloz.' : 'Herdou um corpo lento.', ({ b }) => `Velocidade do corpo: ${pct(b.genes[1]!)} do máximo.`] },
  { key: 'visão', ok: ({ b }) => b.genes[2]! > 0.65 || b.genes[2]! < 0.25, say: [({ b }) => b.genes[2]! > 0.65 ? 'Vê longe.' : 'Vê mal ao longe.', ({ b }) => b.genes[2]! > 0.65 ? 'Tem bons olhos, e pagam-se em energia.' : 'Tem a vista curta.'] },
  { key: 'dieta', say: [({ b }) => b.genes[4]! > 0.6 ? 'Gosta de carne.' : b.genes[4]! > 0.35 ? 'Come de tudo um pouco.' : 'Dá-se melhor com fruta do que com carne.', ({ b }) => `Gosto por carne: ${pct(b.genes[4]!)}.`, ({ b }) => b.genes[4]! > 0.6 ? 'Tira mais da carne do que da fruta.' : b.genes[4]! > 0.35 ? 'Aproveita a fruta e também a carne.' : 'A carne alimenta-o menos do que a fruta.'] },
  { key: 'nadar', ok: ({ b }) => b.genes[5]! > 0.65 || b.genes[5]! < 0.2, say: [({ b }) => b.genes[5]! > 0.65 ? 'É bom nadador.' : 'Tem pouco jeito para nadar.', ({ b }) => b.genes[5]! > 0.65 ? 'Mexe-se melhor na água do que em terra.' : 'Mexe-se melhor em terra do que na água.'] },
  { key: 'cuidado', ok: ({ b }) => b.genes[6]! > 0.7 || b.genes[6]! < 0.2, say: [({ b }) => b.genes[6]! > 0.7 ? 'Dá muita da sua energia a cada cria.' : 'Dá pouca da sua energia a cada cria.'] },
  { key: 'agora', ok: (c) => slow(c) && c.act !== '', say: [(c) => `Neste momento ${c.act}.`, (c) => `Agora ${c.act}.`, (c) => `${cap(c.act)}.`] },
  { key: 'energia', ok: (c) => slow(c) && (c.b.energy < (c.held ? 0.35 : 0.25) || c.b.energy > (c.held ? 0.78 : 0.88)), say: [({ b }) => b.energy < 0.4 ? `Está com fome: ${left(b.energy)}` : `Está saciado: a energia vai em ${tens(b.energy)}.`, ({ b }) => b.energy < 0.4 ? `Tem fome: ${left(b.energy)}` : `Tem a energia a ${tens(b.energy)}.`] },
  { key: 'saúde', ok: (c) => slow(c) && c.b.health > 0 && c.b.health < (c.held ? 0.9 : 0.75), say: [({ b }) => `A saúde vai em ${pct(b.health)}.`, ({ b }) => `Já não está inteiro: tem a saúde a ${pct(b.health)}.`] },
  { key: 'fôlego', ok: (c) => slow(c) && !!c.b.breath && c.b.breath.left < 0.05 && c.b.breath.slow < 0.75 * c.b.breath.fast, say: [() => 'Está esfalfado, e por isso corre mais devagar.', () => 'Ficou sem fôlego. Só o recupera se abrandar.'] },
  { key: 'opinião', ok: ({ b }) => !!b.taste && Math.max(...b.taste.likes.map(Math.abs)) >= 0.5, say: [({ b }) => `Do que já comeu, ${lesson(b.taste!.likes)}.`, ({ b }) => `Ao longo da vida, ${lesson(b.taste!.likes)}.`] },
  { key: 'enxames', ok: ({ b }) => !!b.insects && Math.max(...b.insects.hunch.map(Math.abs)) >= 0.4, say: [({ b }) => sting(b.insects!.hunch), ({ b }) => `Aprendeu com o que provou. ${sting(b.insects!.hunch)}`] },
  { key: 'doença', ok: (c) => slow(c) && !!c.b.ill, say: [() => 'Está doente: tem um parasita que lhe rouba energia.', ({ b }) => `Está doente. O parasita que tem prefere a cor ${b.ill?.colour}.`] },
  { key: 'defesa', ok: ({ b }) => !b.ill && !!b.immune, say: [({ b }) => `Já venceu um parasita da cor ${b.immune?.colour}.`, () => 'Já esteve doente e sarou. Agora resiste a parasitas parecidos.'] },
  { key: 'voo', ok: (c) => slow(c) && !!c.b.flight?.aloft, say: [() => 'Está no ar.', () => 'Vai a voar.'] },
  { key: 'carapaça', ok: ({ b }) => (b.armour?.shell ?? 0) > 0.3, say: [({ b }) => `Tem uma carapaça que só deixa passar ${pct(b.armour!.lets[0])} de cada dentada, se quem morde não tiver dentes para ela.`, () => 'As placas nas costas tiram força às dentadas, mas pesam.'] },
  { key: 'dentes', ok: ({ b }) => (b.armour?.teeth ?? 0) > 0.3, say: [() => 'Tem dentes que desfazem parte de uma carapaça.', () => 'Os dentes servem-lhe para furar carapaças. Para a fruta, só atrapalham.'] },
  { key: 'sede', ok: (c) => slow(c) && !!c.b.water && c.b.water.left < (c.held ? 0.35 : 0.2), say: [({ b }) => `Tem sede: só lhe resta ${pct(b.water!.left)} da água.`, () => 'Precisa de água doce, e a do mar não lhe serve.'] },
  { key: 'fundo', ok: (c) => slow(c) && !!c.b.depths?.under, say: [() => 'Mergulhou.', () => 'Está debaixo de água. Há de vir à tona respirar.'] },
  { key: 'boia', ok: (c) => slow(c) && !!c.b.buoy && c.b.buoy.water < 0.85 * c.b.buoy.land, say: [({ b }) => b.buoy!.wet ? 'É enorme, mas a água segura-lhe o peso.' : 'É enorme, e em terra paga o peso todo.', ({ b }) => b.buoy!.wet ? 'Em terra, um corpo destes gastava mais.' : 'Na água, um corpo destes gastava menos.'] },
  { key: 'emboscada', ok: (c) => slow(c) && !!c.b.burrow?.inside && !!(c.b.burrow.bared || c.b.burrow.lurks), say: [({ b }) => b.burrow!.bared ? 'Acabou de atacar de dentro da toca. Agora também o veem a ele.' : 'Está numa toca, de boca aberta. Morde quem lhe passar à porta.'] },
  { key: 'tunel', ok: (c) => !!c.b.burrow?.below, say: [() => 'Anda debaixo do chão. Cá de cima só se vê a terra a mexer.'] },
  { key: 'toca', ok: (c) => slow(c) && !!c.b.burrow?.inside, say: [() => 'Está dentro de uma toca. Só se lhe veem os olhos.', ({ b }) => b.burrow!.others > 0 ? 'Não está sozinho nesta toca.' : 'Tem a toca só para si.'] },
  { key: 'cheiro', ok: (c) => slow(c) && !!c.b.scent && !c.b.scent.wet && c.b.scent.top !== null && c.b.scent.top !== c.b.scent.mine && c.b.scent.share > 0.6, say: [() => 'Aqui cheira a bichos de outra cor.', () => 'Anda por terra que cheira a outros.'] },
  { key: 'limpa', ok: (c) => slow(c) && !!c.b.cleaning?.picking, say: [() => 'Está a comer as carraças de um bicho maior.', () => 'Ninguém o mandou, mas está a limpar outro.'] },
  { key: 'carraças', ok: ({ b }) => (b.cleaning?.load ?? 0) > 0.75 || !!b.cleaning?.by, say: [({ b }) => b.cleaning!.by ? `No último dia, ${b.cleaning!.by.name} tirou-lhe carraças.` : 'Está cheio de carraças, e elas gastam-lhe energia.'] },
  { key: 'raízes', ok: ({ b }) => (b.burrow?.share ?? 0) > 0.5, say: [({ b }) => `Vive sobretudo de raízes: ${pct(b.burrow!.share!)} do que já comeu.`, () => 'Mais de metade do que comeu até hoje estava debaixo da terra.'] },
  { key: 'pasto', ok: ({ b }) => (b.grass?.share ?? 0) > 0.5, say: [({ b }) => `Vive sobretudo de erva: ${pct(b.grass!.share!)} do que já comeu.`, () => 'Mais de metade do que comeu até hoje foi erva.'] },
  { key: 'ataque', ok: ({ b }) => !!b.attacks && b.genes[4]! > 0.45 && mainOf(b.attacks.mouth) > 0, say: [({ b }) => mainOf(b.attacks!.mouth) === 2 ? 'Caça com veneno: morde e espera.' : 'Caça a apertar: prende a presa e não a larga.'] },
  { key: 'água', ok: (c) => slow(c) && !!c.me && !c.me.aloft && c.s.wet(c.me.x, c.me.y), say: [() => 'Está na água.', () => 'Está dentro de água.'] },
  { key: 'companhia', ok: (c) => slow(c) && !!c.me && near(c, 150) > (c.held ? 0 : 1), say: [() => 'Tem outros da mesma espécie por perto.', () => 'Há mais da sua espécie aqui à volta.'] },
  { key: 'sozinho', ok: (c) => slow(c) && !!c.me && near(c, c.held ? 160 : 220) === 0, say: [() => 'Não há mais nenhum da sua espécie aqui à volta.', () => 'Por perto não se vê mais nenhum da sua espécie.'] },
];
function near({ me, s }: Ctx, d: number): number { let n = 0; for (const o of s.frame.critters.values()) if (o.id !== me!.id && o.species === me!.species && Math.hypot(gap(o.x - me!.x), o.y - me!.y) < d) n++; return n; }

/** Primeira frase de quem está nos notáveis. A chave é o começo do que o servidor diz. */
const WHY: Record<string, ((c: Ctx) => string)[]> = {
  'O mais velho': [({ b }) => `É o mais velho da ilha. Tem ${span(b.age)}.`, ({ b }) => `Ninguém na ilha é mais velho: ${span(b.age)}.`, () => 'De todos os vivos, é o que nasceu há mais tempo.'],
  'Mais descendência': [({ b }) => `Ninguém na ilha teve mais crias: ${b.kids}.`, ({ b }) => `É quem tem mais descendência: ${kids(b.kids)}.`],
  'Melhor caçador': [({ b }) => `É o melhor caçador da ilha, com ${preys(b.kills)}.`, ({ b }) => `Nenhum dos vivos caçou mais: ${preys(b.kills)}.`],
  'O maior': [() => 'É o maior da ilha.', () => 'Não há na ilha bicho maior.', () => 'Nenhum dos vivos tem um corpo tão grande.'],
  'O mais rápido': [() => 'É o mais rápido da ilha.', () => 'Nenhum corpo na ilha pode ser mais veloz.'],
  'Linhagem mais longa': [({ b }) => `Vem da linhagem mais longa da ilha: ${num(b.gen)} gerações.`, ({ b }) => `São ${num(b.gen)} gerações seguidas até chegar a ele. Nenhuma linhagem viva é mais longa.`],
};
const OPENING: Partial<Record<Kind, Topic<Ctx>>> = {
  batizado: { key: 'batizado', say: [() => 'Foi um visitante que lhe deu o nome.', () => 'Tem nome de batismo, dado por um visitante.', () => 'Foi batizado. A crónica não o perde de vista.'] },
  nascimento: { key: 'nascimento', say: [({ b }) => b.age < 300 ? 'Acabou de nascer.' : aged((a) => `Nasceu há ${a}.`)({ b } as Ctx), ({ b }) => b.age < DAY ? 'Está no primeiro dia de vida.' : `Nasceu há ${span(b.age)}.`, ({ b }) => b.age < DAY ? `${b.parent ? 'Uma cria nova na ilha' : 'Um bicho novo na ilha'}, da ${num(b.gen)}.ª geração.` : `Tem ${span(b.age)}.`] },
};
const BIRTH = [({ b }: Ctx) => b.kids > 1 ? `Acabou de ter mais uma cria. Já são ${num(b.kids)}.` : 'Acabou de ter a primeira cria.', ({ b }: Ctx) => b.kids > 1 ? `Nasceu-lhe outra cria, a ${num(b.kids)}.ª.` : 'Nasceu-lhe a primeira cria.'];
const KILL = [({ b }: Ctx) => b.kills > 1 ? `Acabou de fazer mais uma presa. Já são ${num(b.kills)}.` : 'Acabou de fazer a primeira presa.', ({ b }: Ctx) => b.kills > 1 ? `Mais uma presa, a ${num(b.kills)}.ª.` : 'É a sua primeira presa.'];
const MEAL = [() => 'Acabou de comer.', () => 'Encontrou comida.', ({ b }: Ctx) => b.eaten > 1 ? `Mais uma refeição, a ${num(b.eaten)}.ª.` : 'É a primeira refeição da vida dele.', ({ b }: Ctx) => b.eaten > 1 ? `Comeu agora. Vai em ${meals(b.eaten)}.` : 'Fez agora a primeira refeição.'];
/** Assuntos que já ficam tratados quando se fala destes, para não se dizer o mesmo duas vezes seguidas. */
const COVERS: Record<string, string> = { comeu: 'refeições', parto: 'crias', presa: 'presas', nascimento: 'idade', caça: 'dieta', 'n-O mais velho': 'idade', 'n-Mais descendência': 'crias', 'n-Melhor caçador': 'presas', 'n-O maior': 'tamanho', 'n-O mais rápido': 'velocidade', 'n-Linhagem mais longa': 'geração' };
const DEATH = [(a: string, k: string) => `Morreu. Viveu ${a} e ${k}.`, (a: string, k: string) => `Morreu agora mesmo. Viveu ${a} e ${k}.`, (a: string, k: string) => `Acabou aqui. Viveu ${a} e ${k}.`];

// ---------- o que se pode dizer da ilha ----------
const RULES = [
  'Cada bicho decide sozinho, com um cérebro que herdou.', 'As crias saem parecidas com quem as gerou, com alguns erros.', 'De noite, todos veem menos.',
  'Ver longe, ser grande e correr gastam energia.', 'Um bicho desbotado tem fome.', 'Na água, um caçador de terra morde pior.', 'Um corpo grande pode viver mais tempo do que um pequeno.',
  'Quando uma cria se afasta demasiado do fundador da sua espécie, funda outra.', 'A crónica só fala de uma espécie quando ela chega a doze vivos.', 'Ninguém ensina nada a estes bichos. Quem come vive, e quem vive tem crias.',
  'Os caçadores gastam menos energia enquanto esperam.',
];
const FRUIT = [
  'A banana verde alimenta pouco. A madura é a melhor refeição da ilha.', 'Quem come fruta espalha as sementes para longe da árvore-mãe.', 'Uma banana esquecida no chão pode dar uma bananeira.',
  'Uma banana passada ainda serve, mas alimenta menos.', 'As bananas nascem verdes e amadurecem no chão.', 'No verão, as plantas crescem mais depressa do que no resto do ano.',
];
const LAND: Topic<Scene>[] = [
  { key: 'gente', say: [({ status: t }) => `Vivem aqui ${plural(t.pop, 'um bicho', 'bichos')}, de ${plural(t.speciesTotal, 'uma espécie com nome', 'espécies com nome')}.`, ({ status: t }) => `A ilha tem agora ${plural(t.pop, 'um habitante', 'habitantes')}.`] },
  { key: 'nascidos', ok: (s) => s.status.born > 1, say: [({ status: t }) => `Desde o princípio, já viveram aqui ${num(t.born)} bichos.`, ({ status: t }) => `${num(t.born)} bichos já passaram por esta ilha. Vivos, há ${num(t.pop)}.`] },
  { key: 'linhagem', ok: (s) => s.status.gen > 2, say: [({ status: t }) => `Já houve ${num(t.gen)} gerações seguidas nesta ilha.`, ({ status: t }) => `A linhagem mais longa de sempre chegou às ${num(t.gen)} gerações.`] },
  { key: 'estação', ok: (s) => s.status.speed <= 4, say: [({ status: t }) => ['É primavera. As plantas crescem cada vez mais.', 'É verão, a altura do ano em que as plantas mais crescem.', 'É outono. As plantas crescem cada vez menos.', 'É inverno, a altura do ano em que as plantas menos crescem.'][t.season]!] },
  { key: 'regra', say: RULES.map((r) => () => r) },
];
const GROVE: Topic<Scene>[] = [
  { key: 'árvores', say: [({ status: t }) => `Há ${num(t.trees)} bananeiras na ilha.`, ({ status: t }) => `Das ${num(t.trees)} bananeiras da ilha, é aqui que estão mais juntas.`] },
  { key: 'bananas', say: [({ frame: f }) => { const n = count(f, 1); return `Contam-se ${num(n)} bananas no chão da ilha.`; }], ok: ({ frame: f, status: t }) => t.speed <= 16 && count(f, 1) > 1 },
  { key: 'fruta', ok: (s) => !s.taste, say: FRUIT.map((r) => () => r) },
  { key: 'engano', ok: (s) => !!s.taste, say: ['Uma das duas cores de banana faz mal a quem a come. De tempos a tempos, trocam.', 'À nascença, nenhum bicho distingue a banana amarela da vermelha.', 'O que um bicho aprende sobre a fruta não passa para as crias.'].map((r) => () => r) },
];
const FIRE: Topic<Scene>[] = [
  { key: 'lava', ok: ({ volcano: v }) => !!v?.on, say: ['O vulcão está a deitar lava. Quem estiver no caminho dela morre.', 'A terra sobe um pouco de cada vez, enquanto durar a erupção.'].map((r) => () => r) },
  { key: 'ilha-nova', ok: ({ volcano: v }) => !!v && !v.on && !!v.name, say: ['Esta ilha não existia quando tudo começou. Fê-la um vulcão.', 'Ninguém foi posto aqui: só cá chega quem voa, quem nada ou quem vem pelos baixios.', 'O mar vai gastando esta ilha, até o vulcão acordar outra vez.'].map((r) => () => r) },
];
const TREES: Topic<Scene> = { key: 'restam', say: [({ status: t }) => `Há ${num(t.trees)} bananeiras de pé.`] };
const count = (f: Frame, kind: number) => { let n = 0; for (let i = 0; i < f.nf; i++) if (f.food[i * 4 + 2] === kind && f.food[i * 4 + 3]! >= 0) n++; return n; };
const SKY: Record<string, string[]> = {
  seca: ['As bananeiras dão menos de metade da fruta.', 'Com a seca, as plantas crescem devagar.'], abundância: ['As plantas crescem mais depressa do que é costume.', 'É uma estação de fartura: há mais fruta nova.'],
  rigor: ['Com este frio, cada corpo gasta mais energia.', 'Para se manterem vivos, todos precisam de comer mais.'], praga: ['Um fungo levou parte das bananeiras.', 'O fungo matou bananeiras por toda a ilha.'],
};

/** Onde há mais pontos juntos: o centro do quadrado mais cheio e quantos lá estão. */
export function crowd(points: { x: number; y: number }[], cell = 260): { x: number; y: number; n: number } | null {
  const by = new Map<number, { x: number; y: number; n: number }>(); let best: { x: number; y: number; n: number } | null = null;
  for (const p of points) {
    const k = Math.floor(p.x / cell) * 1000 + Math.floor(p.y / cell), c = by.get(k) ?? { x: 0, y: 0, n: 0 };
    c.x += p.x; c.y += p.y; c.n++; by.set(k, c); if (!best || c.n > best.n) best = c;
  }
  return best && { x: best.x / best.n, y: best.y / best.n, n: best.n };
}

/** Quanto interessa cada tipo de plano, antes de descontar os que se viram há pouco. */
const BASE: Record<Kind, number> = { crónica: 4, caça: 4.5, batizado: 4, nascimento: 3.5, notável: 3.2, noite: 3.2, tempo: 3, espécie: 2.6, fome: 1.5, mar: 2.2, vulcão: 2.4, bananal: 1.8, paisagem: 1.8, bicho: 1.6, luta: 5, encontro: 3.4, par: 3.6, incêndio: 5, terramoto: 5.2, linhagem: 3, desembarque: 4.4, cria: 4.8 };
const REST = 7, MEMORY = 12;

const pace1 = (s: Scene) => s.status.speed > 0 && s.status.speed <= 4;
export class Director {
  shot: Shot | null = null;
  focus: Focus = 'tudo'; private skip = false; private pin = 0; private site: Site | null = null;
  /** Muda o que se quer ver. Quem pede para seguir fica com o bicho que já está à frente, se houver um. */
  look(f: Focus): void { this.focus = f; this.pin = 0; this.site = null; if (f === 'seguir' && this.shot?.id && !this.shot.died) this.shot.hold = 1e9; else this.skip = true; }
  /** Vai ter com um bicho e fica com ele. */
  show(id: number): void { this.focus = 'seguir'; this.pin = id; this.site = null; this.skip = true; }
  /** Vai a um sítio do mapa e fica lá até alguém pedir outra coisa, ou aquilo acabar. */
  visit(p: Site): void { this.focus = p.passing ? 'tudo' : 'ilha'; this.pin = 0; this.site = p; this.skip = true; }
  /** Acabou o que se estava a ver. */
  done(): void { if (this.shot?.site) this.shot.hold = 0; }
  /** Passa à cena seguinte. */
  next(): void { this.skip = true; }
  caption: Caption | null = null;
  private random: () => number; private travel: (shot: Shot, s: Scene) => number;
  private hot = 0; private scene!: Scene; private shots = 0; private seen = new Map<Kind, number>(); private recent: string[] = [];
  /** De cada conjunto de frases, qual foi a última: só se repete uma depois de passarem todas. */
  private turns = new Map<string, number>(); private told = new Map<string, number>(); private tells = 0;
  private maxId = 0; private newborn: { id: number; at: number }[] = []; private lastTick = -1;
  private read = -1; private news: { e: Entry; at: number }[] = [];
  private line: Line | null = null; private last: Bicho | null = null; private act = { said: '', next: '', since: 0 }; private mourned = '';

  /** `travel` diz quanto demora a câmara a chegar a um plano novo, em milissegundos. */
  constructor(random: () => number, travel: (shot: Shot, s: Scene) => number) { this.random = random; this.travel = travel; }

  /** Só quem está na água ou acabou de sair: desde quando lá está, e quando saiu, ou 0. E quem já se viu desembarcar. */
  private after = new Following(); private pairs: readonly Pair[] | null = null;
  private shore = new Map<number, { since: number; out: number }>(); private landed: { id: number; at: number }[] = [];
  /** Depois de uma falha na ligação não se sabe o que aconteceu: começa um plano novo. */
  reset(): void { if (this.shot?.site && !this.skip) this.site = this.shot.site; this.shot = null; this.caption = null; this.line = null; this.last = null; this.maxId = 0; this.newborn = []; this.lastTick = -1; this.shore.clear(); this.landed = []; }
  /** Chama-se algumas vezes por segundo. Atualiza `shot` e `caption`. */
  step(s: Scene): void {
    this.scene = s; this.watch(s);
    if (!this.shot || this.skip || this.over(s)) this.cut(s);
    this.speak(s);
  }

  // ---------- o que vai acontecendo ----------
  private watch(s: Scene): void {
    if (s.frame.tick < this.lastTick) { this.maxId = 0; this.newborn = []; }
    this.lastTick = s.frame.tick;
    let top = this.maxId;
    for (const id of s.frame.critters.keys()) if (id > this.maxId) { if (this.maxId) this.newborn.push({ id, at: s.now }); if (id > top) top = id; }
    this.maxId = top;
    if (this.newborn.length > 12) this.newborn = this.newborn.slice(-12);
    // Sair do mar só conta para quem lá estava há um bocado e já anda em seco há algum tempo: à beira de água entra-se e sai-se a toda a hora.
    if (pace1(s)) for (const c of s.frame.critters.values()) {
      const o = this.shore.get(c.id);
      if (c.aloft) this.shore.delete(c.id);
      else if (s.wet(c.x, c.y)) { if (!o || o.out) this.shore.set(c.id, { since: s.now, out: 0 }); }
      else if (o && !o.out) { if (s.now - o.since > 12_000) o.out = s.now; else this.shore.delete(c.id); }
      else if (o && s.now - o.out > 2500) { this.shore.delete(c.id); this.landed.push({ id: c.id, at: s.now }); }
    } else this.shore.clear();
    for (const id of this.shore.keys()) if (!s.frame.critters.has(id)) this.shore.delete(id);
    this.landed = this.landed.filter((l) => s.now - l.at < 9000).slice(-12);
    // O mesmo aviso do servidor só se olha uma vez.
    if (!pace1(s)) this.after.clear(); else if (s.brood && s.brood !== this.pairs) { this.pairs = s.brood; this.after.look(s.brood, (id) => s.frame.critters.get(id)); }
    if (!s.entries.length) return;
    if (this.read >= 0) for (const e of s.entries) { if (e.id <= this.read) break; if (!(e.type === 'morte' && e.title === this.mourned)) this.news.push({ e, at: s.now }); }
    this.read = s.entries[0]!.id;
    this.news = this.news.filter((n) => s.now - n.at < (BRIEF.has(n.e.type) ? 20_000 : 45_000)).sort((a, b) => b.e.weight - a.e.weight || b.e.id - a.e.id).slice(0, 8);
  }
  private over(s: Scene): boolean {
    const t = this.shot!, since = s.now - t.arrive;
    if (t.id) {
      if (t.died) return s.now > Math.max(t.died, t.arrive) + 5500;
      // Morreu antes de se saber quem era: não há nada para contar.
      if (!this.last && (s.lost || since > 2500)) return true;
    }
    if (t.kind === 'espécie' && !s.status.species.some((x) => x.id === t.species)) return true;
    if (t.kind === 'tempo' && s.status.weather !== t.why && since > 0) return true;
    // Uma luta acaba depressa. Fica-se um pouco a ver o que sobrou dela.
    if (t.kind === 'luta') { if (s.fights?.some((f) => f.by === t.id && f.to === t.prey || f.by === t.prey && f.to === t.id)) this.hot = s.now; else if (since > 0 && s.now - Math.max(this.hot, t.arrive) > 4500) return true; }
    // O mesmo com quem ia atrás de quem o gerou: se o perdeu, ou pararam os dois, muda-se.
    if (t.kind === 'cria') { if (this.after.now().some((p) => p.kid === t.id)) this.hot = s.now; else if (since > 0 && s.now - Math.max(this.hot, t.arrive) > 4500) return true; }
    if (t.waiting && since > 4000 && (this.focus === 'lutas' ? s.fights?.length : this.focus === 'encontros' && s.glances?.length)) return true;
    return since > t.hold || !t.site && (this.focus === 'tudo' || this.focus === 'ilha') && since > 9000 && this.news.some((n) => n.e.weight === 3 && t.kind !== 'crónica');
  }

  // ---------- escolher ----------
  private cut(s: Scene): void {
    this.skip = false; const any = this.options(s), only = this.focus === 'tudo' ? null : ONLY[this.focus], asked = only ? any.filter((o) => only.includes(o.kind)) : any, all = asked.length ? asked : any;
    // Com um assunto pedido, dois planos seguidos podem ser do mesmo género. Do mesmo bicho, só se não houver mais nenhum.
    const last = this.shot, fresh = all.filter((o) => (only || o.kind !== last?.kind) && o.key !== last?.key && !(o.id && o.id === last?.id));
    const p = (fresh.length ? fresh : all).reduce((a, b) => b.score > a.score ? b : a);
    const shot: Shot = { id: 0, prey: 0, species: 0, entry: null, why: '', x: 0, y: 0, span: 750, ...p, n: ++this.shots, waiting: !asked.length, arrive: 0, hold: this.focus === 'seguir' && p.id ? 1e9 : p.hold ?? (p.id && s.status.speed > 1 ? 10_500 : 13_000) + this.random() * 4000, died: 0 };
    this.shot = shot; this.caption = null; this.line = null; this.last = null; this.act = { said: '', next: '', since: 0 };
    this.seen.set(shot.kind, shot.n);
    if (shot.entry) { this.news = this.news.filter((n) => n.e !== shot.entry); if (shot.entry.type === 'clima') this.seen.set('tempo', shot.n); }
    if (shot.kind === 'tempo') this.news = this.news.filter((n) => n.e.type !== 'clima');
    this.recent = [shot.key, ...this.recent.filter((k) => k !== shot.key)].slice(0, MEMORY);
    shot.arrive = s.now + this.travel(shot, s);
  }
  private options(s: Scene): Pick[] {
    const out: Pick[] = [], { status: t, frame: f } = s, list = [...f.critters.values()], fast = t.speed > 4, wild = t.speed > 16, r = this.random;
    const add = (o: Pick0, k = 1) => {
      const gap = this.seen.has(o.kind) ? this.shots + 1 - this.seen.get(o.kind)! : REST, again = this.recent.indexOf(o.key);
      out.push({ ...o, score: BASE[o.kind] * k * Math.min(1, gap / REST) * (again < 0 ? 1 : 0.1 + 0.3 * again / MEMORY) * (0.6 + 0.8 * r()) });
    };
    // Quem está fraco dura pouco: preferem-se os outros, exceto quando o assunto é a fome.
    // Um bicho mexe-se mais depressa do que a câmara quando o tempo corre: filma-se de mais longe.
    const body = (kind: Kind, c: Critter, k = 1, more: Partial<Shot> = {}) => add({ kind, key: `b${c.id}`, id: c.id, x: c.x, y: c.y, span: (55 + c.r * 7) * (wild ? 3.2 : fast ? 1.8 : 1), ...more }, k * (kind === 'fome' ? 1 : 0.5 + 0.7 * c.energy) * (wild ? 0.35 : fast ? 0.8 : 1));
    // Dos que podiam servir, tiram-se meia dúzia à sorte e fica quem tem mais hipóteses de chegar ao fim do plano:
    // já provou que se aguenta (os números mais baixos nasceram antes) e tem energia.
    let first = this.maxId; for (const c of list) if (c.id < first) first = c.id;
    const sturdy = (c: Critter) => c.energy + 1.5 * (this.maxId - c.id) / Math.max(1, this.maxId - first);
    const any = (l: Critter[]) => { let best: Critter | undefined; for (let i = 0; i < 6 && l.length; i++) { const c = l[Math.floor(r() * l.length)]!; if (!best || sturdy(c) > sturdy(best)) best = c; } return best; };

    // Alguém pediu este, e mais nenhum serve. Se entretanto morreu, escolhe-se outro.
    const pinned = this.pin ? f.critters.get(this.pin) : undefined; this.pin = 0; if (pinned) { body('bicho', pinned); return out; }
    const site = this.site; this.site = null; if (site) { add({ kind: site.fire ? 'vulcão' : 'paisagem', key: `sítio-${site.k}`, x: site.x, y: site.y, span: site.span, hold: 1e9, site }); return out; }
    // Longe do centro só se vê mar, por isso a câmara passeia pelo meio.
    const W = s.w ?? 2400, H = s.h ?? 1500, big = W > 2400;
    if (!this.shots && this.focus === 'tudo') return [{ kind: 'paisagem', key: 'ilha', x: W / 2, y: H / 2, span: H / 2, hold: 10_000, score: 1 }];
        const trees: { x: number; y: number }[] = []; for (let i = 0; i < s.trees.length; i += 2) trees.push({ x: s.trees[i]!, y: s.trees[i + 1]! });
    // Num mundo de muitas ilhas, um sítio tirado à sorte é quase sempre mar: passeia-se por onde há árvores ou bichos.
    const some = <T>(l: T[]) => l[Math.floor(r() * l.length)], spot = big ? some(r() < 0.5 && trees.length ? trees : list) : undefined;
    add({ kind: 'paisagem', key: `p${this.shots}`, x: spot?.x ?? W * (0.29 + r() * 0.42), y: spot?.y ?? H * (0.33 + r() * 0.33), span: 380 + r() * 250 });
    const grove = crowd(trees); if (grove) add({ kind: 'bananal', key: 'bananal', x: grove.x, y: grove.y, span: 210 });

    t.species.slice(0, 8).forEach((x, i) => { const c = crowd(list.filter((o) => o.species === x.id)); if (c) add({ kind: 'espécie', key: `s${x.id}`, species: x.id, x: c.x, y: c.y, span: 190 }, i ? 0.75 : 1); });
    for (const { e } of this.news) {
      const m = OF_VOLCANO.has(e.type) ? s.mouthOf ? s.mouthOf(e) : s.volcano : OF_QUAKE.has(e.type) ? s.quake : null;
      const o: Pick0 = { kind: 'crónica', key: `c-${e.type}`, entry: e, x: W / 2, y: H / 2, span: H * 0.427, ...(m ? { x: m.x, y: m.y, span: 330 } : {}), hold: Math.min(17_000, 9000 + e.text.length * 45) }, k = 0.5 + e.weight * 0.35;
      const c = e.ref && OF_BICHO.has(e.type) ? f.critters.get(e.ref) : undefined, g = e.ref && OF_SPECIES.has(e.type) ? crowd(list.filter((x) => x.species === e.ref)) : null;
      if (c) body('crónica', c, k * (wild ? 2.5 : 1), { entry: e, hold: o.hold! }); else add(g ? { ...o, species: e.ref!, x: g.x, y: g.y, span: 190 } : o, k);
    }
    const v = s.volcano; if (v && (v.on || v.name)) add({ kind: 'vulcão', key: 'vulcão', x: v.x, y: v.y, span: 260 }, v.on ? 2 : 1);
    if (s.quake) add({ kind: 'terramoto', key: 'terramoto', x: s.quake.x, y: s.quake.y, span: 330 });
    if (WEATHER[t.weather] && !fast) add({ kind: 'tempo', key: `t-${t.weather}`, why: t.weather, x: spot?.x ?? W * (0.33 + r() * 0.33), y: spot?.y ?? H * (0.37 + r() * 0.27), span: 420 });
    // A 4× uma noite dura três segundos: só se filma a noite quando ela dura um plano inteiro.
    if (t.speed <= 1 && t.light < 0.35 && (!t.speed || f.tick % DAY > DAY * 0.8 || f.tick % DAY < 60)) {
      const g = crowd(list.filter((c) => c.glow >= 0.3)); if (g) add({ kind: 'noite', key: 'noite', x: g.x, y: g.y, span: 170 });
    }
    for (const n of this.newborn.map((n) => s.now - n.at < 4000 ? f.critters.get(n.id) : undefined).filter((c) => !!c).sort((a, b) => b.energy - a.energy).slice(0, 1)) body('nascimento', n, wild ? 2 : t.speed > 1 ? 0.6 : 1);
    if (s.notables) {
      for (const [kind, cards] of [['batizado', s.notables.mine], ['notável', s.notables.best]] as const) for (const n of cards.slice(0, 40)) { const c = f.critters.get(n.id); if (c && !(wild && n.why.startsWith('O mais velho'))) body(kind, c, 1, { why: n.why }); }
    }
    const ashore = this.landed.map((l) => f.critters.get(l.id)).filter((c): c is Critter => !!c && !s.wet(c.x, c.y)); if (ashore.length) body('desembarque', some(ashore)!, 1, { span: 130 });
    const blaze = s.burning?.length ? crowd(s.burning) : null; if (blaze) add({ kind: 'incêndio', key: 'incêndio', x: blaze.x, y: blaze.y, span: 230 });
    // As espécies mais novas de que ainda há gente, com o que a crónica disse quando se separaram.
    const young = s.entries.filter((e) => e.type === 'espécie' && e.ref).slice(0, 12); for (let i = 0; i < 4 && young.length; i++) {
      const e = young.splice(Math.floor(r() * young.length), 1)[0]!, kin = list.filter((x) => x.species === e.ref), c = crowd(kin);
      // Filma-se um deles, o mais perto do meio do grupo: de longe não se sabia quais eram.
      if (c) body('linhagem', kin.reduce((p, q) => Math.hypot(gap(q.x - c.x), q.y - c.y) < Math.hypot(gap(p.x - c.x), p.y - c.y) ? q : p), 1, { key: `l${e.ref}`, species: e.ref!, entry: e, hold: 15_000, span: 120 });
    }
    if (!fast) {
      // Quando a câmara chega, uma luta sozinha já acabou. Vai-se aonde há mais, e a mais demorada costuma ser entre dois que se mordem.
      const fights = (s.fights ?? []).flatMap((x) => { const a = f.critters.get(x.by), b = f.critters.get(x.to); return a && b ? [{ a, b, both: x.both }] : []; });
      const worth = (x: (typeof fights)[number]) => fights.filter((o) => Math.hypot(gap(o.a.x - x.a.x), o.a.y - x.a.y) < 200).length + (x.both ? 2 : 0) + r();
      const fight = fights.map((x) => [worth(x), x] as const).sort((p, q) => q[0] - p[0]).slice(0, 3); for (const [, x] of fight) body('luta', x.a, 1, { prey: x.b.id, why: this.bout(x.a, x.b, x.both), span: 110 + x.a.r * 4, hold: 14_000 });
      const meet = (kinds: number[]) => some((s.glances ?? []).filter((g) => kinds.includes(g.kind) && f.critters.has(g.id) && f.critters.has(g.other)));
      for (const [kind, g] of [['encontro', meet([1, 2, 3, 4])], ['par', meet([5, 6])]] as const) if (g) body(kind, f.critters.get(g.id)!, 1, { prey: g.other, why: String(g.kind), span: 130 });
      const kin = some(this.after.now().filter((p) => f.critters.has(p.kid) && f.critters.has(p.parent))); if (kin) body('cria', f.critters.get(kin.kid)!, 1, { prey: kin.parent, span: 100 });
      const hunt = this.hunt(list); if (hunt) body('caça', hunt[0], 1, { prey: hunt[1].id, span: 130 });
      const thin = any(list.filter((c) => c.energy < 0.2)); if (thin) body('fome', thin);
    }
    const swim = any(list.filter((c) => c.aqua > 0.65 && !c.aloft && s.wet(c.x, c.y))); if (swim) body('mar', swim);
    const one = any(list); if (one) body('bicho', one);
    return out;
  }
  /** Quem gosta de carne e tem à frente, por perto, um bicho mais pequeno de outra espécie. */
  private hunt(list: Critter[]): [Critter, Critter] | null {
    const hunters = list.filter((c) => c.diet > 0.45), from = Math.floor(this.random() * hunters.length); let best: [Critter, Critter] | null = null, bd = 110;
    for (let i = 0; i < Math.min(60, hunters.length); i++) {
      const h = hunters[(from + i) % hunters.length]!;
      for (const o of list) { const d = Math.hypot(gap(o.x - h.x), o.y - h.y); if (o.species !== h.species && o.r < h.r && d < bd && gap(o.x - h.x) * Math.cos(h.a) + (o.y - h.y) * Math.sin(h.a) > 0.4 * d) { bd = d; best = [h, o]; } }
    }
    return best;
  }

  // ---------- legendas ----------
  private pick<T>(key: string, l: readonly T[]): T { const i = ((this.turns.get(key) ?? Math.floor(this.random() * l.length)) + 1) % l.length; this.turns.set(key, i); return l[i]!; }
  /** O assunto de que não se fala há mais tempo, entre os que são verdade agora. */
  private topic<C>(l: Topic<C>[], c: () => C, not = ''): Topic<C> | null {
    const age = (t: Topic<C>) => this.told.get(t.key) ?? -this.random();
    return l.filter((t) => t.key !== not && (t.ok?.(c()) ?? true)).sort((a, b) => age(a) - age(b))[0] ?? null;
  }
  private say<C>(t: Topic<C>, c: (held: boolean) => C, now: number): void {
    const f = this.pick(t.key, t.say); this.told.set(t.key, ++this.tells); if (COVERS[t.key]) this.told.set(COVERS[t.key]!, this.tells);
    this.line = { key: `${this.shot!.n}-${t.key}-${this.tells}`, ok: () => t.ok?.(c(true)) ?? true, text: () => f(c(true)), since: now };
  }
  private speak(s: Scene): void {
    const t = this.shot!, shown = s.now > t.arrive - 700;
    if (t.id && this.mind(s)) return;
    if (!shown) { this.caption = null; return; }
    if (t.entry) { this.caption = { key: `e${t.entry.id}`, title: t.entry.title, sub: t.entry.date, text: t.entry.text }; return; }
    if (t.id) { this.about(s); return; }
    if (t.site?.text) { this.caption = { key: `${t.n}`, title: t.site.name, sub: this.date(s.status), text: t.site.text }; return; }

    const say = <C>(l: Topic<C>[], c: () => C) => {
      if (this.stale(s)) { const x = this.topic(l, c); if (x) this.say(x, c, s.now); }
    };
    const { status: st } = s, lines = (key: string, l: string[]): Topic<Scene> => ({ key, say: l.map((x) => () => x) }), show = (title: string, sub: string) => { this.caption = { key: this.line?.key ?? `${t.n}`, title, sub, text: this.line?.ok() ? this.line.text() : '' }; };
    const cur = () => this.scene;
    if (t.kind === 'espécie') {
      const i = st.species.findIndex((x) => x.id === t.species), x = st.species[i]; if (!x) { this.caption = null; return; }
      say(KINDS, () => { const l = this.scene.status, k = l.species.findIndex((y) => y.id === t.species); return { s: this.scene, x: l.species[k] ?? x, rank: k < 0 ? 99 : k, shot: t }; });
      show(x.name, x.count === 1 ? '1 vivo' : `${num(x.count)} vivos`);
    } else if (t.kind === 'tempo') {
      say([lines(`céu-${t.why}`, SKY[t.why] ?? []), TREES, LAND[0]!, LAND[3]!].filter((x) => x.say.length), cur); show(WEATHER[t.why]!, this.date(st));
    } else if (t.kind === 'noite') {
      say([{ key: 'brilho', ok: () => this.scene.status.light < 0.5, say: [() => 'É noite, e alguns destes bichos brilham.', () => 'É noite. Estes trazem luz própria.'] }, lines('escuro', ['De noite, todos veem menos.', 'Brilhar gasta energia.']), LAND[0]!], cur); show('Noite', this.date(st));
    } else if (t.kind === 'bananal') { say(GROVE, cur); show('Bananal', this.date(st)); }
    else if (t.kind === 'incêndio') { say([{ key: 'arde', say: ['O mato está a arder. O fogo passa de casa em casa com o vento.', 'O fogo para na água, na terra húmida e onde já ardeu.'].map((x) => () => x) }], cur); show('Fogo', this.date(st)); }
    else if (t.kind === 'terramoto') { say([{ key: 'treme', say: [...(s.quake?.wave ? ['Tremeu no fundo do mar, e a água entrou pela terra baixa.'] : []), 'A terra tremeu aqui, na borda entre duas placas.', 'As placas andam sempre. Nas bordas a rocha prende-se, e um dia cede.'].map((x) => () => x) }], cur); show('Terramoto', this.date(st)); }
    else if (t.kind === 'vulcão') { say(FIRE, cur); show(s.volcano?.name || 'O vulcão', this.date(st)); }
    else if (t.site) { say(LAND, cur); show(t.site.name, this.date(st)); }
    else { say(LAND, cur); show(st.speed > 16 ? `Ano ${Math.floor(st.tick / YEAR) + 1}` : st.date.split(',')[0]!, st.speed > 16 ? '' : this.date(st)); }
  }
  /** Com o tempo a correr, o dia muda depressa demais para se ler. */
  private date(st: Status): string { return st.speed > 16 ? '' : st.speed > 4 ? cap(SEASONS[st.season]!) : cap(st.date.split(', ')[1] ?? ''); }
  /** Está na hora de dizer outra coisa? */
  private stale(s: Scene): boolean {
    const l = this.line; if (!l) return true;
    const t = s.now - l.since, left = this.shot!.arrive + this.shot!.hold - s.now;
    return !l.ok() ? t > 1800 && left > 1500 : t > Math.max(4600, 2400 + l.text().length * 60) && left > 3800;
  }
  private ctx(): (held?: boolean) => Ctx { const id = this.shot!.id; return (held = false) => ({ b: this.last!, me: this.scene.frame.critters.get(id), s: this.scene, act: this.act.said, held }); }
  /** Acompanha o bicho filmado. Devolve verdade se já tratou da legenda. */
  private mind(s: Scene): boolean {
    const t = this.shot!, b = s.bicho?.id === t.id ? s.bicho : null;
    if (t.died) return true;
    if (s.lost && this.last) {
      const d = this.last, story = d.baptised ? s.entries.slice(0, 12).find((e) => e.type === 'morte' && e.title === `Morreu ${d.name}`) : undefined;
      t.died = s.now; if (d.baptised) { this.mourned = `Morreu ${d.name}`; this.news = this.news.filter((n) => n.e.title !== this.mourned); }
      const about = d.age >= DAY && s.status.speed > 4 ? `cerca de ${span(d.age)}` : span(d.age);
      this.caption = { key: `m${t.n}`, title: d.name, sub: d.species, text: story ? story.text.startsWith('Morreu') ? story.text : `Morreu. ${story.text}` : this.pick('morte', DEATH)(about, d.kids ? `teve ${kids(d.kids)}` : 'não teve crias') };
      return true;
    }
    if (!b) return false;
    const was = this.last; this.last = b;
    // «Agora» só conta quando dura: um gesto de um instante não dá tempo de ler.
    const d = doing(b); if (d !== this.act.next) { this.act.next = d; this.act.since = s.now; } else if (s.now - this.act.since > 600) this.act.said = d;
    if (was && was !== b && s.now > t.arrive && !t.entry && (!this.line || s.now - this.line.since > 1500)) {
      const c = this.ctx(), ev = b.kids > was.kids ? BIRTH : b.kills > was.kills ? KILL : b.eaten > was.eaten && slow({ s }) && this.tells - (this.told.get('comeu') ?? -99) > 9 ? MEAL : null;
      if (ev) this.say<Ctx>({ key: ev === BIRTH ? 'parto' : ev === KILL ? 'presa' : 'comeu', say: ev }, () => c(true), s.now);
    }
    return false;
  }
  private about(s: Scene): void {
    const t = this.shot!, b = this.last; if (!b) { this.caption = null; return; }
    const c = this.ctx();
    if (this.stale(s)) {
      const first = this.line ? null : this.opening(t, s);
      const x = first ?? this.topic(TOPICS, () => c()); if (x) this.say(x, c, s.now);
    }
    this.caption = { key: this.line?.key ?? `${t.n}`, title: b.name, sub: b.species, text: this.line?.ok() ? this.line.text() : '' };
  }
  private bout(a: Critter, b: Critter, both: boolean): string {
    const same = a.species === b.species, size = b.r < a.r * 0.85 ? ', mais pequeno' : b.r > a.r * 1.15 ? ', maior do que ele' : '';
    return `${both ? 'Mordeu e foi mordido por' : 'Mordeu'} ${same ? 'outro da própria espécie' : this.called(b.species)}${size}.`;
  }
  private called(species: number): string { const n = this.scene.nameOf?.(species); return n ? `um ${n}` : 'um bicho sem nome de espécie'; }
  private opening(t: Shot, s: Scene): Topic<Ctx> | null {
    if (t.kind === 'notável') { const k = t.why.split(':')[0]!; return { key: `n-${k}`, say: WHY[k] ?? [() => `${t.why}.`] }; }
    if (t.kind === 'caça') {
      const close = () => { const f = this.scene.frame, h = f.critters.get(t.id), p = f.critters.get(t.prey); return h && p && Math.hypot(gap(h.x - p.x), h.y - p.y) < 170 ? p : null; };
      const prey = close(), name = prey && s.status.species.find((x) => x.id === prey.species)?.name;
      return prey ? { key: 'caça', ok: () => !!close(), say: name
        ? [() => `Gosta de carne. A poucos passos está um ${name}, mais pequeno.`, () => `Tem por perto um ${name}, mais pequeno, e gosta de carne.`, () => `Um caçador, com um ${name} a poucos passos.`]
        : [() => 'Gosta de carne, e tem por perto um bicho mais pequeno.', () => 'A poucos passos está um bicho mais pequeno, de outra espécie.'] } : null;
    }
    // Fica escrito o que se viu ao escolher a cena: a luta pode acabar antes de a câmara lá chegar.
    if (t.kind === 'luta') return { key: 'luta', say: [() => t.why] };
    if (t.kind === 'encontro' || t.kind === 'par') {
      const o = s.frame.critters.get(t.prey), who = o ? o.species === s.frame.critters.get(t.id)?.species ? 'outro da mesma espécie' : this.called(o.species) : 'outro bicho';
      return { key: `olhar-${t.why}`, say: [() => ({ 1: `Desvia-se de ${who}. Bichos daquela cor já o morderam.`, 2: `Desvia-se de ${who}.`, 3: `Vira-se para ${who}, de uma cor que mal conhece.`, 4: `Vira-se para ${who}.`, 5: 'Escolheu outro para terem uma cria.', 6: 'Recusou outro que podia ser par dele.' })[t.why] ?? ''] };
    }
    if (t.kind === 'cria') return { key: 'atrás', ok: () => this.after.now().some((p) => p.kid === t.id), say: [() => 'É uma cria, e anda atrás de quem a gerou.', () => 'Ainda não cresceu. Quem a gerou vai à frente, e ela vai atrás.'] };
    if (t.kind === 'desembarque') return { key: 'desembarque', say: [() => 'Estava na água e acabou de sair para terra.', () => 'Saiu do mar há pouco e anda agora em seco.'] };
    if (t.kind === 'fome') return TOPICS.find((x) => x.key === 'energia' && x.ok!(this.ctx()())) ?? null;
    if (t.kind === 'mar') return TOPICS.find((x) => x.key === 'nadar')!;
    return OPENING[t.kind] ?? null;
  }
}

interface KindCtx { s: Scene; x: Status['species'][number]; rank: number; shot: Shot }
const KINDS: Topic<KindCtx>[] = [
  { key: 'lugar', ok: ({ rank }) => rank < 3, say: [({ rank }) => ['É a espécie mais numerosa da ilha.', 'Só outra espécie é mais numerosa.', 'É a terceira espécie mais numerosa.'][rank] ?? '', ({ rank }) => ['Nenhuma outra espécie tem tantos vivos.', 'É a segunda espécie com mais vivos.', 'Há duas espécies com mais vivos do que esta.'][rank] ?? ''] },
  { key: 'parte', ok: ({ s, x }) => s.status.pop > 0 && x.count / s.status.pop > 0.03, say: [({ s, x }) => `São ${pct(x.count / s.status.pop)} dos bichos da ilha.`, ({ s, x }) => `Em cada cem bichos da ilha, ${Math.round(x.count / s.status.pop * 100)} são desta espécie.`] },
  { key: 'porte', say: [({ x }) => `São ${x.size > 0.7 ? 'corpulentos' : x.size < 0.25 ? 'miúdos' : 'de porte médio'}.`, ({ x }) => x.size > 0.7 ? 'Têm corpos grandes.' : x.size < 0.25 ? 'Têm corpos pequenos.' : 'Não são grandes nem pequenos.'] },
  { key: 'sustento', say: [({ x }) => cap(`${x.diet > 0.75 ? 'vivem sobretudo de carne' : x.diet > 0.6 ? 'preferem carne' : x.diet > 0.35 ? 'comem de tudo um pouco' : x.aqua > 0.6 ? (x.sift ?? 0) >= 0.25 ? 'comem algas e coam o plâncton da água' : 'pastam algas junto à costa' : 'vivem de fruta'}.`), ({ x }) => `Gosto por carne, em média: ${pct(x.diet)}.`] },
  { key: 'água-espécie', ok: ({ x }) => x.aqua > 0.65 || x.aqua < 0.25, say: [({ x }) => x.aqua > 0.65 ? 'São bons nadadores.' : 'Têm pouco jeito para nadar.', ({ x }) => x.aqua > 0.65 ? 'Mexem-se melhor na água do que em terra.' : 'Mexem-se melhor em terra do que na água.'] },
  { key: 'aqui', ok: ({ s, shot }) => s.status.speed <= 4 && here(s, shot) > 2, say: [({ s, shot }) => `Neste pedaço da ilha estão ${here(s, shot)}.`, ({ s, shot }) => `Aqui à volta há ${here(s, shot)}.`] },
];
function here(s: Scene, t: Shot): number { let n = 0; for (const c of s.frame.critters.values()) if (c.species === t.species && Math.hypot(gap(c.x - t.x), c.y - t.y) < 190) n++; return n; }
