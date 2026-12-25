/* O que vai junto com a publicação: cartão do link compartilhado */
import { expect, test } from '@playwright/test';

const SITE = 'https://catalogo-acai.vercel.app';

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
/* fim de e2e/publicacao.pw.ts */
