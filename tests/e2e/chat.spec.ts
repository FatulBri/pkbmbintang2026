import { expect, test } from '@playwright/test';

test('klik pertama membuka chat setelah skrip siap', async ({ page }) => {
  let release!: () => void;
  const scripts = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/**/*.js*', async route => {
    await scripts;
    await route.continue();
  });
  await page.goto('/program', { waitUntil: 'commit' });
  const toggle = page.getByTestId('chat-toggle');
  try {
    await toggle.waitFor({ state: 'attached' });
    await expect(toggle).toBeHidden();
  } finally {
    release();
  }
  await toggle.click();
  const input = page.getByTestId('chat-input');
  await expect(input).toBeFocused();
  await input.fill('Berapa biaya Paket B?');
  await page.getByTestId('chat-submit').click();
  await expect(page.locator('[data-result-type="biaya"]')).toBeVisible();
  await input.press('Escape');
  await expect(page.getByTestId('chat-panel')).toBeHidden();
  await expect(toggle).toBeFocused();
});
