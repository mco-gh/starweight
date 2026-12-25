const { test, expect } = require('@playwright/test');
const { openResults, bar, products } = require('./helpers');

test('sponsored products can be hidden, and shown again', async ({ page }) => {
  await openResults(page);
  const hide = bar(page).getByLabel('Hide sponsored');
  await hide.check();
  await expect(products(page)).toHaveText(['Real Best Phone', 'Huge Seller Phone', 'Three Fans Phone', 'Brand New Phone']);
  await expect(page.getByText('Amazon #3 ▲2')).toBeVisible(); // places are counted without the ad
  await hide.uncheck();
  await expect(products(page)).toHaveCount(5);
});
