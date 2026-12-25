import { DAY, YEAR } from './config.ts';

/**
 * Parasitas que evoluem com os hospedeiros. Cada infeção tem uma chave no mesmo círculo da cor e só entra em
 * quem tem cor parecida: quanto mais comum for uma cor, mais longe a doença chega, e ser raro compensa.
 * Cada estirpe é também especialista num modo de vida e só nasce onde há muitos hospedeiros iguais. Sem isso,
 * os poucos caçadores e nadadores apanhavam as doenças dos terrestres e desapareciam mais vezes.
 */
export interface Plague {
  id: number; born: number; /** modo de vida que ataca, o índice em WAYS */ way: number; /** chave com que começou; em cada doente pode já ser outra */ key: number;
  infected: number; dead: number; active: number; peak: number; /** já entrou na crónica */ known: boolean; /** largada por um visitante */ sown?: boolean;
}

/** Distância máxima, no círculo da cor, entre a chave e o hospedeiro. */
export const REACH = 0.1;
/** Probabilidade por instante de contacto, com a chave certa. */
export const CATCH = 0.04;
/** Quanto dura a doença, e quanto dura a defesa que ela deixa. */
export const ILLNESS = DAY;
export const IMMUNITY = YEAR * 0.5;
/** Quem sarou resiste a chaves até esta distância da que teve. */
export const DEFENCE = 0.08;
/** Gasto extra de quem está doente, em múltiplos do gasto do próprio corpo. */
export const DRAIN = 0.8;
/** Em cada contágio a chave pode mudar um pouco. */
export const DRIFT_CHANCE = 0.25;
export const DRIFT = 0.025;
/** Probabilidade diária de aparecer uma estirpe nova, com quantos hospedeiros possíveis, e quantas cabem ao mesmo tempo. */
export const SPARK = 0.25;
export const SPARK_HOSTS = 40;
export const MAX_PLAGUES = 3;
/** Doentes ao mesmo tempo para o cronista dar por ela. */
export const OUTBREAK_AT = 20;

export const wrap = (v: number): number => v - Math.floor(v);
/** Distância no círculo: 0 é igual, 0,5 é o oposto. */
export const apart = (a: number, b: number): number => { const d = Math.abs(a - b); return d > 0.5 ? 1 - d : d; };
