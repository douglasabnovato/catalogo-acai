/* Testes da medição: envia só o nome do evento e não quebra sem o contador */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CODIGO_PORTFOLIO, deveMedir, loadMetrics, trackEvent } from './metrics';

afterEach(() => {
  delete window.goatcounter;
  document.head.innerHTML = '';
});

describe('metrics', () => {
  it('envia só o nome do projeto e do evento', () => {
    const count = vi.fn();
    window.goatcounter = { count };
    trackEvent('evento');
    expect(count).toHaveBeenCalledWith({ path: 'catalogo-acai/evento', title: 'catalogo-acai/evento', event: true });
  });

  it('não quebra sem o contador ou com erro nele', () => {
    expect(() => trackEvent('evento')).not.toThrow();
    window.goatcounter = { count: () => { throw new Error('bloqueado'); } };
    expect(() => trackEvent('evento')).not.toThrow();
  });

  it('só carrega o script com um código válido', () => {
    loadMetrics('');
    loadMetrics('codigo"inválido');
    expect(document.querySelector('script')).toBeNull();
    loadMetrics('minha-conta');
    expect(document.querySelector('script')?.dataset.goatcounter).toBe('https://minha-conta.goatcounter.com/count');
    // A visita leva o nome do projeto: sem ele, todos os sites na raiz do domínio somam em "/"
    expect(JSON.parse(document.querySelector('script')?.dataset.goatcounterSettings ?? '{}')).toEqual({ path: '/catalogo-acai/' });
  });

  it('usa o código do portfólio e só mede no site publicado', () => {
    expect(CODIGO_PORTFOLIO).toBe('douglasabnovato');
    const publicado = { producao: true, hostname: 'catalogo-acai.vercel.app', automatizado: false };
    expect(deveMedir(publicado)).toBe(true);
    expect(deveMedir({ ...publicado, producao: false })).toBe(false);
    expect(deveMedir({ ...publicado, automatizado: true })).toBe(false);
    expect(deveMedir({ ...publicado, hostname: 'localhost' })).toBe(false);
    expect(deveMedir()).toBe(false);
  });
});
