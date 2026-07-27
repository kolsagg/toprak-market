import {test, expect} from '@playwright/test';

/**
 * Folia storefront end-to-end smoke + UX checks.
 * Covers the core shopping journey and guards against the common layout
 * regressions (fixed-header overlap, horizontal overflow, font loading).
 */

// Pre-set cookie consent so the consent banner doesn't overlap content during
// functional assertions. The banner's own behaviour is tested separately.
const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

// Give the client a moment to hydrate so localStorage-driven UI (wishlist,
// recently-viewed) and click handlers are wired before we interact/assert.
async function waitForHydration(page: import('@playwright/test').Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

test.describe('Folia storefront', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('home renders all Folia sections without console errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Toprak Market/);

    // Hero heading text is metaobject-driven (merchant-editable), so assert on
    // its structure (the page's single h1) rather than a hardcoded string.
    await expect(
      page.getByRole('heading', {level: 1}).first(),
    ).toBeVisible();
    await expect(page.getByRole('heading', {name: 'Neden Biz?'})).toBeVisible();
    await expect(
      page.getByRole('heading', {name: 'Müşterilerimiz Ne Diyor?'}),
    ).toBeVisible();

    expect(errors, `console errors:\n${errors.join('\n')}`).toEqual([]);
  });

  test('Folia fonts (Quicksand + Jost) are applied', async ({page}) => {
    await page.goto('/');
    const heroFont = await page
      .getByRole('heading', {level: 1})
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(heroFont).toContain('Quicksand');

    const bodyFont = await page.evaluate(
      () => getComputedStyle(document.body).fontFamily,
    );
    expect(bodyFont).toContain('Jost');
  });

  test('no horizontal overflow on home', async ({page}) => {
    await page.goto('/');
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('inner page content clears the fixed header (no overlap)', async ({
    page,
  }) => {
    await page.goto('/collections/all');
    const heading = page.getByRole('heading', {level: 1}).first();
    await expect(heading).toBeVisible();

    const header = page.locator('header').first();
    const headerBox = await header.boundingBox();
    const headingBox = await heading.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headingBox).not.toBeNull();
    expect(headingBox!.y).toBeGreaterThanOrEqual(
      headerBox!.y + headerBox!.height - 1,
    );
  });

  test('shopping journey: product → add to cart → cart drawer', async ({
    page,
  }) => {
    await page.goto('/collections/all');
    await page.locator('main a[href*="/products/"]').first().click();
    await expect(page).toHaveURL(/\/products\//);
    await waitForHydration(page);

    // The recommended-product cards also render "Sepete Ekle" buttons; the
    // main product form button is the first in DOM order.
    const addToCart = page
      .getByRole('button', {name: /sepete ekle/i})
      .first();
    await expect(addToCart).toBeEnabled();
    await addToCart.click();

    // Wait for the add-to-cart mutation to persist the cart cookie, then assert
    // on the cart page (deterministic — independent of the drawer auto-open).
    await expect
      .poll(() => page.evaluate(() => document.cookie), {timeout: 20_000})
      .toContain('cart');
    await page.goto('/cart');
    // A visible checkout link on /cart proves the cart is non-empty/functional.
    await expect(
      page.getByRole('link', {name: /ödemeye geç/i}),
    ).toBeVisible({timeout: 15_000});
  });

  test('product page shows recommendations + records recently viewed', async ({
    page,
  }) => {
    await page.goto('/collections/all');
    await page.locator('main a[href*="/products/"]').first().click();
    await expect(page).toHaveURL(/\/products\//);
    await expect(
      page.getByRole('heading', {name: 'Benzer Ürünler'}),
    ).toBeVisible();
    await waitForHydration(page);
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            localStorage.getItem('folia_recently_viewed_v1'),
          ),
        {timeout: 10_000},
      )
      .toContain('handle');
  });

  test('wishlist: add from home, see it on the wishlist page', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);
    // Wishlist an in-stock product — the wishlist-page assertion below needs
    // the card's add-to-cart bar, which out-of-stock cards replace with a
    // "Stokta Yok" badge.
    const inStockCard = page
      .locator('main .group', {
        has: page.locator('button:has-text("Sepete Ekle")'),
      })
      .first();
    const heart = inStockCard.getByRole('button', {name: /favorilere ekle/i});
    await expect(heart).toBeVisible({timeout: 15_000});
    await heart.click();
    await page.waitForFunction(() => {
      const w = localStorage.getItem('folia_wishlist_v1');
      return !!w && w.length > 2;
    });

    await page.goto('/wishlist');
    await expect(
      page.getByRole('heading', {name: 'Favorilerim'}),
    ).toBeVisible();
    // At least one wishlist card link is present.
    await expect(page.locator('a[href*="/products/"]').first()).toBeVisible();
    // The shared ProductCard is used, so hovering reveals the add-to-cart bar.
    await waitForHydration(page);
    await page.locator('main a[href*="/products/"]').first().hover();
    await expect(
      page.getByRole('button', {name: /sepete ekle/i}).first(),
    ).toBeVisible();
  });

  test('collection page sorts via the sort menu', async ({page}) => {
    // Deterministic: the loader honours ?sort= and the menu reflects it.
    await page.goto('/collections/all?sort=price-asc');
    const sort = page.getByRole('combobox');
    await expect(sort).toHaveValue('price-asc');
    await expect(
      page.locator('main a[href*="/products/"]').first(),
    ).toBeVisible({timeout: 10_000});
  });

  test('info pages load (SSS, İletişim)', async ({page}) => {
    await page.goto('/sss');
    await expect(
      page.getByRole('heading', {name: 'Sıkça Sorulan Sorular'}),
    ).toBeVisible();

    await page.goto('/iletisim');
    await expect(page.getByRole('heading', {name: 'İletişim'})).toBeVisible();

    // Fırsatlar (deals) renders its heading even with no active campaign.
    await page.goto('/firsatlar');
    await expect(
      page.getByRole('heading', {name: 'Fırsatlar'}),
    ).toBeVisible();
  });
});

test.describe('Cookie consent (KVKK)', () => {
  test('banner shows on first visit and dismisses on accept', async ({
    page,
  }) => {
    await page.goto('/');
    const banner = page.getByRole('dialog', {name: /çerez tercihleri/i});
    await expect(banner).toBeVisible();
    await page.getByRole('button', {name: /tümünü kabul et/i}).click();
    await expect(banner).toBeHidden();

    const stored = await page.evaluate(() =>
      localStorage.getItem('folia_cookie_consent_v1'),
    );
    expect(stored).toContain('marketing');
  });
});
