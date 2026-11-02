import {test, expect} from '@playwright/test';

/**
 * Mobil sepet çekmecesi: "Ödemeye Geç" butonu görünen ekranın içinde kalmalı.
 * Android Chrome'da adres çubuğu açıkken `100vh` görünen alandan uzun olduğu
 * için özet ve buton ekranın altına taşıyordu. Playwright adres çubuğunu
 * taklit edemez; bu test o düzenin geri bozulmasına karşı koruma sağlar.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: import('@playwright/test').Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

test.describe('Mobile cart drawer', () => {
  test.beforeEach(async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile-only drawer layout');
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('checkout button stays inside the visible viewport', async ({page}) => {
    await page.goto('/collections/all');
    const hrefs = await page
      .locator('main a[href*="/products/"]')
      .evaluateAll((links) => [
        ...new Set(links.map((a) => a.getAttribute('href') ?? '')),
      ]);

    // Katalogdan bağımsız: stokta olan ilk ürünü bul.
    let added = false;
    for (const href of hrefs.slice(0, 10)) {
      await page.goto(href);
      await waitForHydration(page);
      const addToCart = page.getByRole('button', {name: /sepete ekle/i}).first();
      if (await addToCart.isEnabled()) {
        await addToCart.click();
        added = true;
        break;
      }
    }
    expect(added, 'stokta ürün bulunamadı').toBe(true);
    await expect
      .poll(() => page.evaluate(() => document.cookie), {timeout: 20_000})
      .toContain('cart');

    await page.reload();
    await waitForHydration(page);
    await page.getByRole('link', {name: /^Sepet \(/}).click();

    const checkout = page.getByRole('link', {name: /ödemeye geç/i});
    await expect(checkout).toBeVisible({timeout: 15_000});
    // Çekmece kayma animasyonunu bitirsin.
    await page.waitForTimeout(600);

    const box = await checkout.boundingBox();
    if (!box) throw new Error('checkout link has no box');
    const visibleHeight = await page.evaluate(
      () => window.visualViewport?.height ?? window.innerHeight,
    );
    expect(box.y + box.height).toBeLessThanOrEqual(visibleHeight);

    const asideBottom = await page
      .locator('.overlay.cart aside')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    expect(asideBottom).toBeLessThanOrEqual(visibleHeight + 1);
  });
});
