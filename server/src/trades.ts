import type { Entry } from './chronicle.ts';
import type { Census } from './census.ts';
import { YEAR } from './engine/config.ts';
import type { Store } from './store.ts';

/**
 * Os ofícios que ficam vagos. Dentro de um ofício as famílias substituem-se muitas vezes, mas entre ofícios quase não há troca: na Semana, quem caça e quem come plantas estão separados há mil e
 * quinhentos anos (ver docs/experiencias.md). Quando um acaba, é outra família que tem de o aprender de novo. Aqui diz-se quando acabou e, se for o caso, quando voltou.
 *
 * Só lê os censos que se guardam no fim de cada ano. Não muda nada no mundo.
 */
export type Trade = 'caça' | 'plantas';
/** Com quanto do gene da dieta, em centésimos, se diz que uma espécie vive de um ofício. */
export const MEAT = 60, GREEN = 40;
/** Quantos anos seguidos sem ninguém, para se dizer que acabou; quantos bichos, e em quantos anos seguidos, para se dizer que existe; e há quanto tempo, no máximo, ainda é notícia. */
export const GONE = 3, CREW = 12, STEADY = 2, FRESH = 30;
const NAMES: Record<Trade, string> = { caça: 'da caça', plantas: 'das plantas' }, TRADES = Object.keys(NAMES) as Trade[];
export interface Year { tick: number; census: Census }
const crew = (c: Census, t: Trade) => c.kin.filter((k) => t === 'caça' ? k[2] >= MEAT : k[2] <= GREEN);
/** Quantos bichos vivem deste ofício. */
export const working = (c: Census, t: Trade): number => crew(c, t).reduce((n, k) => n + k[1], 0);
/** O que há a dizer hoje. `years` são os últimos censos, do mais velho ao mais novo, e `told` o que já se disse. */
export function look(years: Year[], told: { tick: number; type: string; title: string }[], nameOf: (id: number) => string | undefined): Entry[] {
  const out: Entry[] = [], now = years.at(-1); if (!now) return out;
  for (const t of TRADES) {
    const last = told.filter((e) => e.title.includes(NAMES[t])).at(-1), n = years.map((y) => working(y.census, t));
    if (last?.type !== 'ofício vago') {
      if (n.length > GONE && n.slice(-GONE).every((x) => x === 0) && n.some((x) => x >= CREW)) {
        const since = n.length - 1 - [...n].reverse().findIndex((x) => x > 0);
        out.push({ tick: now.tick, type: 'ofício vago', title: `Já ninguém vive ${NAMES[t]}`, text: `No ano ${years[since]!.tick / YEAR} ainda havia quem vivesse ${NAMES[t]}: ${n[since] === 1 ? 'um só' : n[since]}. Há ${n.length - 1 - since} anos que não há uma única espécie. O lugar ficou vago, e quem o quiser tem de aprender tudo de novo.`, weight: 3, ref: null });
      }
    } else if (n.length >= STEADY && n.slice(-STEADY).every((x) => x >= CREW)) {
      const first = crew(now.census, t).sort((a, b) => b[1] - a[1])[0]!, years_ = Math.round((now.tick - last.tick) / YEAR) + GONE;
      out.push({ tick: now.tick, type: 'ofício volta', title: `Há outra vez quem viva ${NAMES[t]}`, text: `O ofício esteve vago uns ${years_} anos. Hoje são ${n.at(-1)} bichos, e os mais numerosos são os ${nameOf(first[0]) ?? 'que ainda não têm nome'}. Ou o aprenderam de novo, ou são netos de quem já o sabia: a árvore das espécies é que diz.`, weight: 3, ref: first[0] });
    }
  }
  return out;
}
/** Vê os censos guardados e devolve as notícias. */
export function trades(store: Store): Entry[] {
  const told = (['ofício vago', 'ofício volta'] as const).flatMap((type) => store.typed(type).map((e) => ({ ...e, type }))).sort((a, b) => a.tick - b.tick), years = store.censuses(FRESH);
  return look(years, told, (id) => store.lineages().find((r) => r.id === id)?.name);
}
