import {test, expect} from '@playwright/test';

/**
 * Header "Kategoriler" panel: covers the `first: 100` collections query (was
 * capped at `first: 12`), the discount collection pinned to the top and
 * highlighted, and the soil-mix ingredient collections staying excluded.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: import('@playwright/test').Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

test.describe('Header Kategoriler panel', () => {
  // The panel is desktop-only: the mobile menu links straight to /collections
  // instead of opening the aside (see HeaderMenu, viewport === 'mobile').
  test.beforeEach(async ({page}, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile',
      'Kategoriler aside only exists on the desktop header',
    );
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('lists all collections, pins the discount collection, excludes soil-mix handles', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page
      .locator('header')
      .getByRole('button', {name: 'Kategoriler'})
      .click();
    const panel = page.getByRole('dialog', {name: 'KATEGORİLER'});
    await expect(panel).toBeVisible();

    const links = panel.locator('nav a[href^="/collections/"]');
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(20);

    const firstLink = links.first();
    await expect(firstLink).toHaveAttribute(
      'href',
      '/collections/indirimli-urunler',
    );

    await expect(firstLink).toHaveClass(/text-folia-terracotta-deep/);

    const firstColor = await firstLink.evaluate(
      (el) => getComputedStyle(el).color,
    );
    const secondColor = await links.nth(1).evaluate(
      (el) => getComputedStyle(el).color,
    );
    expect(firstColor).not.toBe(secondColor);

    const hrefs = await links.evaluateAll((els) =>
      els.map((el) => el.getAttribute('href')),
    );
    expect(hrefs).not.toContain('/collections/ana-torf');
    expect(hrefs).not.toContain('/collections/duzenleyici');
    expect(hrefs).not.toContain('/collections/kendin-sec-gubre');
  });

  test('every item animates in and the long list scrolls', async ({page}) => {
    await page.goto('/');
    await waitForHydration(page);

    await page
      .locator('header')
      .getByRole('button', {name: 'Kategoriler'})
      .click();
    const panel = page.getByRole('dialog', {name: 'KATEGORİLER'});
    await expect(panel).toBeVisible();

    // The stagger used to be hardcoded for nth-child(1..8); items past the 8th
    // got no delay and were done before the drawer finished sliding in.
    const links = panel.locator('nav a[href^="/collections/"]');
    const count = await links.count();
    const delays = await links.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).animationDelay),
    );
    const seconds = delays.map((d) => parseFloat(d));
    expect(seconds.filter((s) => s > 0)).toHaveLength(count);
    // Monotonically increasing (capped at the end), never back to zero.
    for (let i = 1; i < seconds.length; i++) {
      expect(seconds[i]).toBeGreaterThanOrEqual(seconds[i - 1]);
    }

    // The list is taller than the drawer, so its container must scroll.
    const body = panel.locator('aside main');
    const {scrollHeight, clientHeight} = await body.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }));
    expect(scrollHeight).toBeGreaterThan(clientHeight);

    const lastLink = links.last();
    await lastLink.scrollIntoViewIfNeeded();
    await expect(lastLink).toBeInViewport();
  });
});

test.describe('Search panel empty state', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('caps the category shortcuts and links out to all collections', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page.locator('header.fixed button[aria-label="Ara"]').click();
    const panel = page.getByRole('dialog', {name: 'Arama'});
    await expect(panel).toBeVisible();

    // The panel shares the header's collection list (24 items) — it is a
    // shortcut column, not the full index, so it stays short.
    const shortcuts = panel.locator('a[href^="/collections/"]');
    const count = await shortcuts.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(8);

    await expect(panel.locator('a[href="/collections"]')).toBeVisible();
  });
});
