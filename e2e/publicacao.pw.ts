/* O que vai junto com a publicação: cartão do link compartilhado, cache e cabeçalhos do vercel.json */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const SITE = 'https://catalogo-acai.vercel.app';

interface Regra { source: string; headers: { key: string; value: string }[] }
const regras: Regra[] = JSON.parse(readFileSync('vercel.json', 'utf8')).headers;

/* Cabeçalhos que o vercel.json dá a um caminho. As regras daqui só usam texto e (.*), que também valem como regex. */
const cabecalhos = (caminho: string): Record<string, string> =>
  Object.fromEntries(regras.filter((r) => new RegExp(`^${r.source}$`).test(caminho)).flatMap((r) => r.headers.map((h) => [h.key, h.value])));

test('o link compartilhado tem título, descrição e imagem no tamanho declarado', async ({ page }) => {
  await page.goto('./');
  const meta = (p: string) => page.locator(`meta[property="og:${p}"]`).getAttribute('content');
  expect(await meta('title')).toContain('Garagem Lanches');
  expect(await meta('description')).toContain('WhatsApp');
  expect(await meta('url')).toBe(`${SITE}/`);
  const imagem = (await meta('image')) ?? '';
  expect(imagem.startsWith(`${SITE}/`)).toBe(true);

  const caminho = new URL(imagem).pathname;
  const resposta = await page.request.get(caminho);
  expect(resposta.headers()['content-type']).toBe('image/jpeg');
  expect((await resposta.body()).length).toBeLessThan(300_000);
  const tamanho = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [String(img.naturalWidth), String(img.naturalHeight)];
  }, caminho);
  expect(tamanho).toEqual([await meta('image:width'), await meta('image:height')]);
});

test('só os arquivos com hash no nome ficam guardados no navegador', async ({ page }) => {
  await page.goto('./');
  const arquivos = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('script[src], link[rel="stylesheet"]')]
      .map((el) => new URL((el as HTMLScriptElement).src || (el as HTMLLinkElement).href).pathname));
  expect(arquivos.length).toBeGreaterThanOrEqual(2);
  for (const caminho of arquivos) {
    expect(caminho).toMatch(/^\/assets\/.+-[\w-]{8}\.(js|css)$/);
    expect(cabecalhos(caminho)['Cache-Control']).toBe('public, max-age=31536000, immutable');
  }
  for (const caminho of ['/', '/index.html', '/favicon.svg', '/cartao.jpg']) {
    expect(cabecalhos(caminho)['Cache-Control']).toBeUndefined();
  }
});

test('página e arquivos saem com os cabeçalhos básicos de segurança', () => {
  for (const caminho of ['/', '/assets/index-abc12345.js']) {
    expect(cabecalhos(caminho)).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
    });
  }
});
/* fim de e2e/publicacao.pw.ts */
