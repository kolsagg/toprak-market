import {test, expect, type Page} from '@playwright/test';

/**
 * Folia PDP redesign checks. Catalog-agnostic: always drives the first
 * product on /collections/all; data-dependent cases (multiple images,
 * reviews) skip when the catalog doesn't provide them.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

async function gotoFirstProduct(page: Page) {
  await page.goto('/collections/all');
  await page.locator('main a[href*="/products/"]').first().click();
  await expect(page).toHaveURL(/\/products\//);
}

// Cart-dependent cases need a purchasable product: pick the first card that
// renders an add-to-cart bar (out-of-stock cards show "Stokta Yok" instead).
async function gotoFirstInStockProduct(page: Page) {
  await page.goto('/collections/all');
  const inStockCard = page
    .locator('main .group', {
      has: page.locator('button:has-text("Sepete Ekle")'),
    })
    .first();
  await inStockCard.locator('a[href*="/products/"]').first().click();
  await expect(page).toHaveURL(/\/products\//);
}

test.describe('PDP (Folia redesign)', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('quantity selector adds the chosen amount to the cart', async ({
    page,
  }) => {
    await gotoFirstInStockProduct(page);
    await waitForHydration(page);

    await page.getByRole('button', {name: 'Adedi artır'}).click();

    const addToCart = page
      .getByRole('button', {name: /sepete ekle/i})
      .first();
    await expect(addToCart).toBeEnabled();
    await addToCart.click();

    await expect
      .poll(() => page.evaluate(() => document.cookie), {timeout: 20_000})
      .toContain('cart');
    await page.goto('/cart');
    // The cart line's increase button carries value = quantity + 1, so
    // value "3" proves the line was added with quantity 2.
    await expect(
      page.locator('button[name="increase-quantity"]').first(),
    ).toHaveAttribute('value', '3', {timeout: 15_000});
  });

  test('gallery thumbnails switch the main image', async ({page}) => {
    await gotoFirstProduct(page);
    await waitForHydration(page);
    const thumbs = page.locator('[data-testid="gallery-thumb"]');
    const count = await thumbs.count();
    test.skip(count < 2, 'product has a single image');

    const mainSrc = () =>
      page
        .locator('[data-testid="gallery-main"] img')
        .first()
        .getAttribute('src');
    const before = await mainSrc();
    await thumbs.nth(1).click();
    await expect.poll(mainSrc).not.toBe(before);
  });

  test('rating row scrolls to the reviews section', async ({page}) => {
    await gotoFirstProduct(page);
    await waitForHydration(page);
    const row = page.locator('[data-testid="rating-row"]');
    test.skip((await row.count()) === 0, 'no reviews for this product');

    await row.click();
    await expect(page.locator('#reviews')).toBeInViewport();
  });

  test('mobile sticky buy bar appears after scrolling past the form', async ({
    page,
  }) => {
    await page.setViewportSize({width: 390, height: 844});
    await gotoFirstProduct(page);
    await waitForHydration(page);

    const bar = page.locator('[data-testid="sticky-buy-bar"]');
    await expect(bar).not.toBeInViewport();

    await page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight),
    );
    await expect(bar).toBeInViewport();
  });

  test('reviews section links to account orders for submissions', async ({
    page,
  }) => {
    await gotoFirstProduct(page);
    await expect(
      page.getByRole('link', {name: /siparişlerinden değerlendirebilirsin/i}),
    ).toBeVisible();
    await expect(
      page.getByRole('link', {name: /siparişlerinden değerlendirebilirsin/i}),
    ).toHaveAttribute('href', /\/account\/orders$/);
  });
});
