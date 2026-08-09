import {test, expect} from '@playwright/test';

/**
 * Mobile header layout + the burger menu drawer. The drawer mirrors the desktop
 * navigation (Ana Sayfa / Kategoriler / Hakkımızda) and expands the category
 * and about lists in place instead of linking away.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: import('@playwright/test').Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

test.describe('Mobile header', () => {
  test.beforeEach(async ({page}, testInfo) => {
    test.skip(
      testInfo.project.name !== 'mobile',
      'Mobile-only header layout and burger drawer',
    );
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('logo keeps its aspect ratio and the icons sit on the right', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    const logo = page.locator('header img').first();
    const box = await logo.boundingBox();
    const natural = await logo.evaluate((el: HTMLImageElement) => ({
      w: el.naturalWidth,
      h: el.naturalHeight,
    }));
    if (!box) throw new Error('logo has no box');

    // Was squashed to 45px wide at 56px tall (natural ratio is 750x224).
    const expectedWidth = (box.height * natural.w) / natural.h;
    expect(Math.abs(box.width - expectedWidth)).toBeLessThan(2);

    const ctas = page.locator('header nav').last();
    const ctaBox = await ctas.boundingBox();
    if (!ctaBox) throw new Error('cta row has no box');
    const viewport = page.viewportSize()!;

    // Logo left, icon row flush right, and the two must not overlap.
    expect(box.x).toBeLessThan(ctaBox.x);
    expect(box.x + box.width).toBeLessThanOrEqual(ctaBox.x + 1);
    expect(ctaBox.x + ctaBox.width).toBeLessThanOrEqual(viewport.width);
    expect(viewport.width - (ctaBox.x + ctaBox.width)).toBeLessThan(30);

    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width);
  });

  test('burger drawer mirrors the desktop nav and expands both lists', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page.locator('header button[aria-label="Menü"]').click();
    const panel = page.getByRole('dialog', {name: 'MENÜ'});
    await expect(panel).toBeVisible();

    const nav = panel.locator('nav');
    await expect(nav.getByRole('link', {name: 'Ana Sayfa'})).toBeVisible();

    const categories = nav.getByRole('button', {name: 'Kategoriler'});
    const about = nav.getByRole('button', {name: 'Hakkımızda'});
    await expect(categories).toHaveAttribute('aria-expanded', 'false');

    // Collapsed: no category links yet — the entry used to just link to
    // /collections instead of revealing the list.
    await expect(panel.locator('a[href^="/collections/"]')).toHaveCount(0);

    await categories.click();
    await expect(categories).toHaveAttribute('aria-expanded', 'true');
    const collectionLinks = panel.locator('a[href^="/collections/"]');
    await expect(collectionLinks.first()).toBeVisible();
    expect(await collectionLinks.count()).toBeGreaterThanOrEqual(20);
    await expect(collectionLinks.first()).toHaveAttribute(
      'href',
      '/collections/indirimli-urunler',
    );

    await about.click();
    await expect(about).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.getByRole('link', {name: 'Hikayemiz'})).toBeVisible();
    await expect(panel.getByRole('link', {name: 'SSS'})).toBeVisible();
  });
});
