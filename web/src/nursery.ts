/** O que a ficha diz de quem espera cria ou pôs ovos. A regra está em server/src/engine/nursery.ts. */
export interface Expecting { ready: number | null; egg?: number; wait?: number; laid?: number; /** onde se pode zelar pelos seus: o gene */ tend?: number }
export function expects(s: Expecting): string {
  const say: string[] = []; if (s.ready !== null) say.push(`Traz uma cria dentro, ${s.ready >= 0.95 ? 'quase a nascer' : `${Math.round(s.ready * 100)}% feita`}.`);
  if ((s.egg ?? 0) >= 0.05) say.push(s.egg! >= 0.95 ? 'Põe logo o ovo, e a cria forma-se toda cá fora.' : `Põe ovos: ${Math.round(s.egg! * 100)}% do tempo de se formar é passado cá fora.`);
  if (s.laid) say.push(s.laid === 1 ? 'Tem um ovo por abrir.' : `Tem ${s.laid} ovos por abrir.`); if ((s.egg ?? 0) >= 0.05 && (s.wait ?? 0) >= 0.1) say.push('Os ovos dele esperam pelo calor.'); if ((s.tend ?? 0) >= 0.02) say.push(`Sente${s.tend! < 0.3 ? ' um pouco' : ''} onde estão os seus ovos e as suas crias.`); return say.join(' ');
}
