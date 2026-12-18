import { test } from '@playwright/test';

// Só gera capturas das telas para conferência visual (não faz asserções).
test('capturas', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/entrada.png' });
});
