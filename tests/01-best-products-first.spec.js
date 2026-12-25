const { test, expect } = require('@playwright/test');
const { openResults, bar, products } = require('./helpers');

test('the best-reviewed products come first, with their score and how far they moved', async ({ page }) => {
  await openResults(page);
  // Three perfect ratings don't beat thousands of very good ones.
  await expect(products(page)).toHaveText(['Real Best Phone', 'Advertised Phone', 'Huge Seller Phone', 'Three Fans Phone', 'Brand New Phone']);
  await expect(bar(page).getByText('5 products from 1 page (4 rated)')).toBeVisible();
  await expect(page.getByText('4.7★ from 3,104')).toBeVisible();
  await expect(page.getByText('Amazon #4 ▲3')).toBeVisible();
  await expect(page.getByText('Amazon #1 ▼3')).toBeVisible();
  await expect(page.getByText('No ratings yet')).toBeVisible();
  await expect(page.getByText('Next page')).toBeVisible(); // the rest of the page is still there
});

test('a search for one exact product keeps it first', async ({ page }) => {
  await openResults(page, { search: 'three fans phone' });
  await expect(products(page).first()).toHaveText('Three Fans Phone');
  await expect(page.getByText('Best match')).toBeVisible();
});
