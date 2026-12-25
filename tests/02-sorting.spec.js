const { test, expect } = require('@playwright/test');
const { openResults, bar, products } = require('./helpers');

test('sort by most ratings, in Amazon’s order, or by best reviewed', async ({ page }) => {
  await openResults(page);
  const sort = (name) => bar(page).getByRole('button', { name, exact: true });
  await expect(sort('Best reviewed')).toHaveAttribute('aria-pressed', 'true');
  await sort('Most ratings').click();
  await expect(products(page)).toHaveText(['Huge Seller Phone', 'Real Best Phone', 'Advertised Phone', 'Three Fans Phone', 'Brand New Phone']);
  await sort('Amazon\'s order').click();
  await expect(products(page)).toHaveText(['Three Fans Phone', 'Huge Seller Phone', 'Advertised Phone', 'Real Best Phone', 'Brand New Phone']);
  await expect(page.getByText(/^Amazon #/).filter({ visible: true })).toHaveCount(0);
  await sort('Best reviewed').click();
  await expect(products(page).first()).toHaveText('Real Best Phone');
});
