const { test, expect } = require('@playwright/test');
const { openResults, bar, products } = require('./helpers');

test('more pages are read, and a better product on one of them moves to the top', async ({ page }) => {
  const { asked } = await openResults(page, { pages: {
    2: [['B1', 'Hidden Gem Phone', 4.9, 9000], ['A2', 'Huge Seller Phone', 4.2, 51230]],
    3: [['C1', 'Page Three Phone', 3.9, 50]],
  } });
  await bar(page).getByRole('button', { name: 'Scan 4 more pages' }).click();
  await expect(products(page).first()).toHaveText('Hidden Gem Phone');
  await expect(bar(page).getByRole('button', { name: 'All pages scanned' })).toBeDisabled({ timeout: 10000 });
  await expect(products(page)).toHaveCount(7); // the repeated product is listed once
  await expect(bar(page).getByText('7 products from 3 pages (6 rated)')).toBeVisible();
  expect(asked).toEqual([2, 3, 4]); // one at a time, and no further than the empty page
});

test('it stops when Amazon asks for a robot check', async ({ page }) => {
  const { asked } = await openResults(page, { pages: { 2: '<form action="/errors/validateCaptcha"><input id="captchacharacters"></form>' } });
  await bar(page).getByRole('button', { name: 'Scan 4 more pages' }).click();
  await expect(bar(page).getByText(/Amazon asked for a robot check; stopped\. Try again later\./)).toBeVisible();
  await expect(products(page)).toHaveCount(5);
  expect(asked).toEqual([2]);
});
