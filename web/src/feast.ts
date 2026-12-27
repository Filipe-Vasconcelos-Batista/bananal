/** O que se diz de uma árvore que guarda fruta para uma festa. `gene` vai de 0 a 1. */
export const hoards = (gene: number): string => gene < 0.05 ? '' : `Guarda ${gene < 0.3 ? 'alguma' : gene < 0.7 ? 'boa parte' : 'quase toda'} da fruta, e larga-a de uma vez depois de uma seca ou de um frio a sério.`;
/** O que se diz de uma árvore com fruta verde dura. `gene` vai de 0 a 1. */
export const tough = (gene: number): string => gene < 0.03 ? '' : gene < 0.15 ? 'Enquanto está verde, a fruta custa um pouco a abrir.' : gene < 0.45 ? 'Enquanto está verde, a fruta é dura.' : 'Enquanto está verde, quase ninguém lhe abre a fruta.';
