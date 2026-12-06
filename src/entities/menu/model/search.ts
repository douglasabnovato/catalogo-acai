/*
 * search.ts · busca por nome no cardápio (#17): ignora maiúsculas, acentos e espaços extras,
 * e todas as palavras digitadas precisam aparecer no nome, em qualquer ordem.
 */
import type { MenuItem } from './menu.data';

/* "Açaí  300ML" → "acai 300ml" */
export const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/* Filtra pela categoria ativa ('all' = todas) e pelo termo; termo vazio não filtra */
export function searchMenu(items: MenuItem[], category: string, term: string): MenuItem[] {
  const words = normalize(term).split(' ').filter(Boolean);
  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    const name = normalize(item.name);
    return words.every((word) => name.includes(word));
  });
}
/* fim de search.ts */
