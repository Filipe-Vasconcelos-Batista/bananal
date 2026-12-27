/** Os mesmos passos em dois sítios: por que ordem aconteceram na Terra, e por que ordem aconteceram nesta ilha. Só observa. */
import { YEAR } from './engine/config.ts';
import type { World } from './engine/world.ts';
import { inventions } from './inventions.ts';
import type { Store } from './store.ts';

/** `feito` aconteceu cá; `dado` já cá estava quando a ilha nasceu, ou fui eu que o pus; `falta` ainda não aconteceu. */
export type State = 'feito' | 'dado' | 'falta';
export interface Step { key: string; name: string; /** há quantos milhões de anos na Terra, mais ou menos */ ago: number; earth: string; state: State; tick: number | null; note: string }
interface Known { key: string; name: string; ago: number; earth: string; /** a notícia da crónica que o conta */ news?: string; /** ou a invenção que o conta */ trait?: string; /** o que se diz dos primeiros */ first?: string; on?: (w: World) => boolean }

/** Pela ordem da Terra. As datas são redondas: umas conhecem-se bem, outras ainda se discutem, e o texto di-lo. */
export const STEPS: readonly Known[] = [
  { key: 'vida', name: 'Vida no mar', ago: 4000, earth: 'Há pelo menos 3500 milhões de anos, e talvez perto de 4000. Não se sabe onde. Uma das ideias é que foi junto a fontes quentes no fundo do mar.', news: 'fontes' },
  { key: 'uma-linha', name: 'Uma só linha fica', ago: 3900, earth: 'Tudo o que hoje vive descende de um mesmo antepassado, muito antigo. A data discute-se. Se houve outras linhas, não deixaram ninguém.', news: 'só uma linha' },
  { key: 'verde', name: 'Verde na rocha', ago: 1000, earth: 'Há pelo menos mil milhões de anos já havia películas de micróbios em terra molhada, muito antes das plantas.', news: 'primeiro verde', on: (w) => !!w.verdure },
  { key: 'cacar', name: 'Comer outros bichos', ago: 550, earth: 'Há uns 550 milhões de anos aparecem conchas furadas, sinal de que alguém comia quem lá estava dentro.', trait: 'carne', first: 'a viver sobretudo de carne' },
  { key: 'planta', name: 'Plantas em terra', ago: 470, earth: 'Há cerca de 470 milhões de anos. Eram rasteiras, parecidas com musgos, e espalhavam-se com esporos.', news: 'primeira árvore', on: (w) => !!w.verdure },
  { key: 'terra', name: 'Bichos em terra', ago: 430, earth: 'Há uns 430 milhões de anos, primeiro parentes das centopeias. Os de quatro patas só saíram da água uns 60 milhões de anos depois.', news: 'terra firme' },
  { key: 'tronco', name: 'Troncos', ago: 385, earth: 'Há cerca de 385 milhões de anos já havia florestas. Um tronco serve para chegar à luz primeiro do que o vizinho.', news: 'primeiros troncos', on: (w) => !!w.verdure },
  { key: 'voar', name: 'Voar', ago: 325, earth: 'Os insetos foram os primeiros, pelo menos há 325 milhões de anos. Depois vieram os pterossauros, as aves e os morcegos, cada um à sua maneira.', trait: 'voar', first: 'com asas que a levantam do chão' },
  { key: 'arvores', name: 'Viver das plantas de terra', ago: 300, earth: 'Os primeiros de quatro patas comiam bichos. Há uns 300 milhões de anos já alguns viviam de comer plantas.', news: 'das árvores' },
  { key: 'volta', name: 'Voltar ao mar', ago: 250, earth: 'Os ictiossauros, há uns 250 milhões de anos, descendiam de répteis de terra. As baleias fizeram o mesmo há uns 50.', news: 'de volta ao mar' },
  { key: 'pelo', name: 'Pelo', ago: 165, earth: 'Os fósseis mais antigos com pelo bem visível têm uns 165 milhões de anos. Deve ter começado antes.', trait: 'pelo', first: 'com pelo a sério' },
  { key: 'fruta', name: 'Fruta', ago: 125, earth: 'Veio com as plantas de flor, há mais de 125 milhões de anos. Quem come a fruta leva a semente.', news: 'primeira fruta', on: (w) => !!w.verdure },
];

const ready = new WeakMap<Store, { at: number; v: Progress }>(), FRESH = 60_000;
export interface Progress { now: number; year: number; steps: Step[] }
/** Só faz sentido onde a vida começou no mar. Nas outras ilhas a lista vem vazia. */
export function progress(store: Store, w: World): Progress {
  const old = ready.get(store); if (old && Date.now() - old.at < FRESH) return old.v;
  const v: Progress = { now: w.tick, year: YEAR, steps: [] };
  if (w.brine && w.springs) {
    const traits = new Map(inventions(store, w).traits.map((t) => [t.key, t.marks]));
    for (const s of STEPS) {
      if (s.on && !s.on(w) || s.trait && !traits.has(s.trait)) continue;
      const { key, name, ago, earth } = s, step: Step = { key, name, ago, earth, state: 'falta', tick: null, note: 'Ainda não aconteceu aqui.' };
      if (s.trait) {
        const marks = traits.get(s.trait)!, own = marks.find((m) => !m.came), first = own ?? marks[0];
        if (first) Object.assign(step, own ? { state: 'feito', tick: own.born, note: `Os ${own.name} foram a primeira espécie com nome ${s.first}.` } : { state: 'dado', tick: 0, note: 'Já cá havia quem o tivesse quando se deram os primeiros nomes.' });
      } else {
        const e = store.first(s.news!);
        if (key === 'vida') Object.assign(step, { state: 'dado', tick: 0, note: 'Fui eu que a pus aqui, junto às fontes, e já com um corpo e um cérebro pequeno. Tudo o que na Terra levou a chegar aí, esta ilha não o viveu.' });
        else if (e) Object.assign(step, { state: 'feito', tick: e.tick, note: e.text });
        // Onde a primeira planta não começou do nada, já vinha com tronco e com fruta.
        if ((key === 'tronco' || key === 'fruta') && !w.verdure!.first) { const t = store.first('primeira árvore'); if (t) Object.assign(step, { state: 'dado', tick: t.tick, note: 'Veio já assim com a primeira árvore, que nesta ilha não começou do nada.' }); }
        if (key === 'planta' && e) step.state = w.verdure!.first && !/alguém de fora a deu/.test(e.text) ? 'feito' : 'dado';
      }
      v.steps.push(step);
    }
  }
  ready.set(store, { at: Date.now(), v }); return v;
}
