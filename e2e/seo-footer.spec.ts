import {test, expect} from '@playwright/test';

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

test.describe('Ana sayfa SEO ve footer', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('meta description ve OnlineStore JSON-LD', async ({page}) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Toprak Market \| Tarım & Bahçe Market/);

    const description = await page
      .locator('meta[name="description"]')
      .getAttribute('content');
    expect(description).not.toBeNull();
    expect(description!.length).toBeGreaterThanOrEqual(80);
    expect(description!.length).toBeLessThanOrEqual(170);

    const ld = page.locator('script[type="application/ld+json"]');
    await expect(ld).toHaveCount(1);
    const json = JSON.parse((await ld.textContent()) ?? '{}') as Record<
      string,
      any
    >;
    expect(json['@context']).toBe('https://schema.org');
    expect(json['@type']).toBe('OnlineStore');
    expect(json.name).toBe('Toprak Market');
    expect(json.url).toBe('https://toprakmarket.com');
    expect(json.address.addressCountry).toBe('TR');
  });

  test('footer iletişim bilgisi ve TMO açıklaması', async ({page}) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer).toContainText('0850 303 55 81');
    await expect(footer).toContainText('info@toprakmarket.com');
    await expect(footer).toContainText(
      'Toprak Mahsulleri Ofisi (TMO) ile hiçbir kurumsal bağı veya ortaklığı bulunmamaktadır',
    );
  });

  test('footer 375px genişlikte yatay taşmaz', async ({page}) => {
    await page.setViewportSize({width: 375, height: 800});
    await page.goto('/');
    await expect(page.locator('footer')).toBeVisible();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
