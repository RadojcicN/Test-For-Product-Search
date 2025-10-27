// tests/amazon.spec.js
const { test, expect } = require('@playwright/test');

test('Amazon - search product, verify price consistency in cart', async ({ page }) => {
  await page.goto('https://www.amazon.com/');

  await page.getByRole('searchbox', { name: 'Search Amazon' }).click();
  await page.getByRole('searchbox', { name: 'Search Amazon' }).fill('glasses');

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    page.getByRole('button', { name: 'Go', exact: true }).click()
  ]);

  // Get raw product price
  const rawProductPrice = await page.getByRole('link', { name: '$' }).first().innerText();
  console.log('Raw product price:', JSON.stringify(rawProductPrice));

  // Normalize: strip whitespace + extract only first $price pattern
  const matchProduct = rawProductPrice.replace(/\s+/g, '').match(/\$\d+(?:\.\d{2})?/);
  const productPrice = matchProduct ? matchProduct[0] : rawProductPrice.trim();
  console.log('Normalized product price:', productPrice);

  await page.locator('#a-autoid-1-announce').click();

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.getByRole('link', { name: 'item in cart' }).click()
  ]);

  // Get raw cart price
  const rawCartPrice = await page.locator('#sc-subtotal-amount-buybox').getByText('$').innerText();
  console.log('Raw cart price:', JSON.stringify(rawCartPrice));

  const matchCart = rawCartPrice.replace(/\s+/g, '').match(/\$\d+(?:\.\d{2})?/);
  const cartPrice = matchCart ? matchCart[0] : rawCartPrice.trim();
  console.log('Normalized cart price:', cartPrice);

  // Final comparison
  expect(cartPrice).toBe(productPrice);

  await expect(page).toHaveURL(/cart|gp\/cart|basket/i);
});

