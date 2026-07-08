import {test, expect, type Page, type Locator} from '@playwright/test';

/**
 * Accessibility / web-design-standard guards for the Folia storefront.
 *
 * Codifies the standardization pass so regressions are caught:
 *  - interactive touch targets meet WCAG 2.5.x (>=44px for primary controls,
 *    >=40px for the dense product-card heart),
 *  - form fields use a >=16px font so iOS doesn't zoom on focus.
 *
 * Runs against both the desktop and mobile Playwright projects.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

/** Assert a locator's rendered box is at least min x min CSS px. */
async function expectMinTarget(loc: Locator, min: number, label: string) {
  const box = await loc.boundingBox();
  expect(box, `${label}: no box`).not.toBeNull();
  expect(box!.width, `${label}: width`).toBeGreaterThanOrEqual(min - 0.5);
  expect(box!.height, `${label}: height`).toBeGreaterThanOrEqual(min - 0.5);
}

/** Assert a form control's computed font-size is at least 16px. */
async function expectInputFont(loc: Locator, label: string) {
  const fs = await loc.evaluate((el) =>
    parseFloat(getComputedStyle(el).fontSize),
  );
  expect(fs, `${label}: font-size`).toBeGreaterThanOrEqual(16);
}

test.describe('Touch targets (WCAG 2.5.x)', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('header icon controls are >=44px', async ({page}) => {
    await page.goto('/');
    const header = page.locator('header.fixed');
    const controls = [
      header.locator('button[aria-label="Ara"]'),
      header.locator('a[aria-label="Favorilerim"]'),
      header.locator('a[aria-label="Hesap"]'),
      header.locator('a[aria-label^="Sepet"]'),
      header.locator('button[aria-label="Menü"]'),
    ];
    for (const c of controls) {
      // Some controls are responsive (the burger is desktop-hidden); only
      // assert on the ones actually visible at the current viewport.
      if (await c.isVisible()) {
        await expectMinTarget(c, 44, 'header control');
      }
    }
  });

  test('aside close button is >=44px', async ({page}) => {
    await page.goto('/');
    // Cart drawer opens client-side, so wait for hydration before clicking or
    // the handler isn't attached yet and the drawer never expands (flake).
    await waitForHydration(page);
    // The cart/mobile drawers use the standard header close; search is a
    // full-width panel with its own close.
    await page.locator('header.fixed a[aria-label^="Sepet"]').click();
    const close = page.locator('.overlay.cart.expanded .close');
    await expect(close).toBeVisible();
    await expectMinTarget(close, 44, 'aside close');
  });

  test('product-card wishlist heart is >=40px', async ({page}) => {
    await page.goto('/');
    await waitForHydration(page);
    const heart = page
      .locator('main button[aria-label="Favorilere ekle"]')
      .first();
    await expect(heart).toBeVisible({timeout: 15_000});
    await expectMinTarget(heart, 40, 'card wishlist heart');
  });
});

test.describe('Form fields (iOS 16px no-zoom)', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('newsletter email input is >=16px', async ({page}) => {
    await page.goto('/');
    const email = page.locator('footer input[type="email"]');
    await email.scrollIntoViewIfNeeded();
    await expectInputFont(email, 'newsletter email');
  });

  test('collection sort select is >=16px', async ({page}) => {
    await page.goto('/collections/all');
    await expectInputFont(page.getByRole('combobox'), 'sort select');
  });

  test('predictive search input is >=16px', async ({page}) => {
    await page.goto('/');
    await page.locator('header.fixed button[aria-label="Ara"]').click();
    const input = page.locator('aside input[name="q"]');
    await expect(input).toBeVisible();
    await expectInputFont(input, 'search input');
  });
});
