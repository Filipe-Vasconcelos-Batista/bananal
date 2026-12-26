/** A matéria que um bicho tem para fazer crias, onde nem toda a comida serve para isso. */
export interface Stuff { /** quão cheia está a reserva, de 0 a 1 */ full: number; /** a parte dela que uma cria lhe levava agora */ next: number }
/** Se já chega para uma cria, em palavras. */
export function builds({ full, next }: Stuff): string {
  if (full >= next) return 'Já juntou matéria que chegue para uma cria.';
  if (full < 0.01) return 'Ainda não tem matéria nenhuma para fazer uma cria.';
  return `Tem ${Math.min(99, Math.round(full / next * 100))}% da matéria de que precisa para ter uma cria agora.`;
}
