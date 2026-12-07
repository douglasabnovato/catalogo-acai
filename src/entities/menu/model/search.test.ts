/*
 * search.test.ts · busca por nome (#17): acentos, maiúsculas, várias palavras e a categoria ativa.
 */
import { describe, expect, it } from 'vitest';
import { menuData } from './menu.data';
import { normalize, searchMenu } from './search';

const nomes = (category: string, term: string) => searchMenu(menuData, category, term).map((item) => item.name);

describe('searchMenu', () => {
  it('normaliza acentos, maiúsculas e espaços', () => {
    expect(normalize('  Açaí   300ML ')).toBe('acai 300ml');
    expect(normalize('Maracujá Gaúcho')).toBe('maracuja gaucho');
  });

  it('sem termo, devolve a categoria inteira (ou o cardápio todo)', () => {
    expect(searchMenu(menuData, 'all', '')).toHaveLength(menuData.length);
    expect(searchMenu(menuData, 'all', '   ')).toHaveLength(menuData.length);
    expect(nomes('combos', '')).toHaveLength(4);
  });

  it('"acai" acha os açaís, sem acento e em minúsculas', () => {
    expect(nomes('all', 'acai')).toEqual(['Açaí 300ml', 'Açaí 400ml', 'Açaí 500ml', 'Açaí 700ml', 'Açaí 1 Litro', 'Açaí Barra 1 Kg']);
    expect(nomes('all', 'AÇAÍ')).toEqual(nomes('all', 'acai'));
  });

  it('respeita a categoria ativa', () => {
    expect(nomes('takeaway', 'acai')).toEqual(['Açaí 1 Litro', 'Açaí Barra 1 Kg']);
    expect(nomes('bebidas', 'acai')).toEqual([]);
  });

  it('todas as palavras precisam estar no nome, em qualquer ordem', () => {
    expect(nomes('all', 'catupiry coxinha')).toEqual(['Coxinha Frango c/ Catupiry']);
    expect(nomes('all', 'frango ricota')).toEqual(['Sanduíche Natural - Frango c/ Ricota']);
  });

  it('acha pelo meio da palavra, e um termo sem par não acha nada', () => {
    expect(nomes('all', 'racuj')).toEqual(['Suco ou Vitamina - Maracujá']);
    expect(nomes('all', 'pizza')).toEqual([]);
  });
});
/* fim de search.test.ts */
