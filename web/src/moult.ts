/** O que a ficha diz de quem muda de meio ao crescer. A regra está em server/src/engine/moult.ts. */
export interface Changing { gene: number; done: number; aqua: number }
/** Abaixo disto a mudança mal se nota, e a ficha cala-se. */
const SLIGHT = 0.05;
export function changes({ gene, done }: Changing): string {
  if (Math.abs(gene) < SLIGHT) return ''; const from = gene > 0 ? 'peixe' : 'bicho de terra', to = gene > 0 ? 'bicho de terra' : 'peixe', bit = Math.abs(gene) < 0.3 ? ' um pouco' : '';
  return done <= 0 ? `Ao crescer, o corpo vai mudar${bit}: menos ${from}, mais ${to}.` : done < 1 ? `O corpo está a mudar${bit}, de ${from} para ${to}: ${Math.round(done * 100)}% feito.` : `Ao crescer, o corpo mudou${bit}: menos ${from}, mais ${to}.`;
}
