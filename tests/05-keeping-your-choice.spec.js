const { test, expect } = require('@playwright/test');
const { openResults, bar, products } = require('./helpers');

test('the sort and the sponsored choice are kept for the next search', async ({ page }) => {
  const first = await openResults(page);
  await bar(page).getByRole('button', { name: 'Most ratings' }).click();
  await bar(page).getByLabel('Hide sponsored').check();
  const settings = await first.settings();

  await openResults(page, { search: 'cordless phone', settings });
  await expect(bar(page).getByRole('button', { name: 'Most ratings' })).toHaveAttribute('aria-pressed', 'true');
  await expect(bar(page).getByLabel('Hide sponsored')).toBeChecked();
  await expect(products(page)).toHaveText(['Huge Seller Phone', 'Real Best Phone', 'Three Fans Phone', 'Brand New Phone']);
});
