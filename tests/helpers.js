const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const RESULTS = 'https://www.amazon.com/s';

/** One product, in the shape of Amazon's page. `stars` null: nobody has rated it. */
const card = ([asin, title, stars, count, sponsored]) => `
  <div data-component-type="s-search-result" data-asin="${asin}"><div class="s-card-container">
    ${sponsored ? '<span class="puis-sponsored-label-text">Sponsored</span>' : ''}
    <h2><a href="/dp/${asin}"><span>${title}</span></a></h2>
    ${stars == null ? '' : `<span class="a-icon-alt">${stars} out of 5 stars</span>
    <a aria-label="${count.toLocaleString('en-US')} ratings" href="/dp/${asin}#customerReviews">(${count})</a>`}
  </div></div>`;
const resultsPage = (cards) => `<!doctype html><title>Amazon.com : phone</title><div class="s-main-slot"><p>Results</p>${cards.map(card).join('')}<p>Next page</p></div>`;

const FIRST_PAGE = [
  ['A1', 'Three Fans Phone', 5.0, 3],
  ['A2', 'Huge Seller Phone', 4.2, 51230],
  ['A3', 'Advertised Phone', 4.4, 812, true],
  ['A4', 'Real Best Phone', 4.7, 3104],
  ['A5', 'Brand New Phone', null],
];

/**
 * Open made-up Amazon results, and run the extension on them just as the browser would:
 * the files its manifest names, in that order. `pages` are the later pages, by number.
 * Nothing goes to the real Amazon. `settings` is the extension's own storage.
 */
async function openResults(page, { search = 'phone', pages = {}, settings = {} } = {}) {
  const asked = [];
  await page.route(`${RESULTS}?*`, (route) => {
    const number = Number(new URL(route.request().url()).searchParams.get('page')) || 1;
    if (number > 1) asked.push(number);
    const body = number === 1 ? resultsPage(FIRST_PAGE) : typeof pages[number] === 'string' ? pages[number] : resultsPage(pages[number] ?? []);
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body });
  });
  await page.goto(`${RESULTS}?k=${encodeURIComponent(search)}`);
  const manifest = JSON.parse(read('manifest.json')).content_scripts[0];
  await page.evaluate((saved) => {
    window.savedSettings = saved;
    window.chrome = { storage: { local: {
      get: async (defaults) => ({ ...defaults, ...window.savedSettings }),
      set: async (values) => { Object.assign(window.savedSettings, values); },
    } } };
  }, settings);
  for (const file of manifest.css) await page.addStyleTag({ content: read(file) });
  for (const file of manifest.js) await page.addScriptTag({ content: read(file) });
  await expect(bar(page)).toBeVisible();
  return { asked, settings: () => page.evaluate(() => window.savedSettings) };
}

const bar = (page) => page.getByRole('region', { name: 'Starweight' });
/** The products you can see, from the top. */
const products = (page) => page.getByRole('heading', { level: 2 }).filter({ visible: true });

module.exports = { FIRST_PAGE, resultsPage, openResults, bar, products };
