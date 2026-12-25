const { test, expect } = require('@playwright/test');
const { bar } = require('./helpers');

test('the demo on the landing page works like the extension', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Try the demo' }).click();
  const top = page.getByRole('heading', { name: /Cordless Phone/ }).first();
  await expect(top).toHaveText('Nordwave DECT Cordless Phone with Call Blocking, 2 Handsets');
  await bar(page).getByRole('button', { name: 'Scan 4 more pages' }).click();
  await expect(bar(page).getByRole('button', { name: 'All pages scanned' })).toBeVisible({ timeout: 15000 });
  await expect(top).toHaveText('Nordwave Quiet Home Cordless Phone, Call Blocking, 3 Handsets');
  await bar(page).getByLabel('Hide sponsored').check();
  await expect(page.getByText('Brightline DECT 6.0 Cordless Phone')).toBeHidden();
});
