/** Onde se nasce pequeno e se cresce com o que se come: o que a ficha diz disso. */
/** Quanto do comprimento de adulto já tem, e quanto já recebeu do que precisa para lá chegar, de 0 a 1. */
export interface Growth { length: number; fed: number }
export function grows(o: Growth): string {
  if (o.length >= 1) return 'Já é adulto: tem o corpo inteiro e pode ter crias.';
  const fed = Math.min(99, Math.max(1, Math.round(o.fed * 100)));
  return `${o.length < 0.6 ? 'Ainda é uma cria' : o.length < 0.85 ? 'Ainda está a crescer' : 'Está quase adulto'}: tem ${Math.round(o.length * 100)}% do comprimento que terá em adulto, e já recebeu ${fed}% do que precisa para lá chegar. Até lá não pode ter crias.`;
}
