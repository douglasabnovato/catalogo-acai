/*
 * Cardápio mais visual (#77): título por categoria, ilustração com tamanho reservado e nada de "Sem montagem".
 */
import { expect, test } from '@playwright/test';

for (const largura of [1280, 375, 320]) {
  test(`categorias com título e um desenho por item, sem rolagem lateral, a ${largura} px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 812 });
    await page.goto('./');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(['Açaís', 'Salgados', 'Sanduíches', 'Combos', 'Sucos e Vitaminas', 'Para Casa']);
    const itens = await main.getByRole('heading', { level: 3 }).count();
    const desenhos = main.getByTestId('ilustracao');
    await expect(desenhos).toHaveCount(itens);
    const tamanhos = await desenhos.evaluateAll((els) => els.map((el) => { const c = el.getBoundingClientRect(); return `${c.width}x${c.height}`; }));
    expect(new Set(tamanhos)).toEqual(new Set(['88x88']));
    await expect(page.getByText('Sem montagem')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(largura);
  });
}

test('numa categoria só, aparece o título dela; na busca, só as que têm resultado', async ({ page }) => {
  await page.goto('./');
  const titulos = page.getByRole('main').getByRole('heading', { level: 2 });
  await page.getByRole('button', { name: 'Combos', exact: true }).click();
  await expect(titulos).toHaveText(['Combos']);
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await page.getByLabel('Buscar no cardápio').fill('frango');
  await expect(titulos).toHaveText(['Salgados', 'Sanduíches']);
});

test('a tela não pula ao carregar', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { pulo: number }).pulo = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { (window as unknown as { pulo: number }).pulo += (e as unknown as { value: number }).value; })).observe({ type: 'layout-shift', buffered: true });
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Açaí 300ml' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { pulo: number }).pulo)).toBeLessThan(0.1);
});
/* fim de cardapio.pw.ts */
