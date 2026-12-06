import {test, expect} from '@playwright/test';

/**
 * Judge.me yorumları (Lechuza ürün sayfası). Judge.me env'i yoksa ya da ürünün
 * yorumu yoksa satır görünmez; test nedeniyle birlikte atlanır.
 */
const PRODUCT = '/lechuzaturkiye/urun/lechuza-mini-deltini';

test.describe('Judge.me reviews', () => {
  test('rating row, review list, JSON-LD and privacy', async ({page}) => {
    await page.addInitScript(
      "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}",
    );
    await page.goto(PRODUCT);
    const row = page.locator('[data-testid="rating-row"]');
    test.skip(
      (await row.count()) === 0,
      'rating row absent: reviews.* metafields are not readable for this product',
    );
    await expect(row).toBeVisible();

    // Liste akışla gelir; en az bir yorum görünene kadar bekle.
    await expect(page.locator('#reviews ul > li').first()).toBeVisible({
      timeout: 15_000,
    });

    const ld = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const product = ld
      .map(
        (t) =>
          JSON.parse(t) as {
            '@type'?: string;
            aggregateRating?: {reviewCount?: number};
          },
      )
      .find((j) => j['@type'] === 'Product');
    expect(product?.aggregateRating?.reviewCount ?? 0).toBeGreaterThan(0);

    // KVKK: yorumcu adı "Ad S." biçiminde (soyadı yalnız baş harf) ya da tek sözcük.
    const names = await page
      .locator('#reviews ul > li p.italic')
      .allTextContents();
    for (const n of names) {
      expect(n.replace(/^—\s*/, '').trim()).toMatch(
        /^[^\s]+( [^\s]+)* [A-ZÇĞİÖŞÜ]\.$|^[^\s]+$/,
      );
    }

    // Yorumcu e-postası, ip ve token sayfaya hiçbir biçimde sızmamalı.
    const html = await page.content();
    for (const needle of ['@judge.me', '"email"', 'ip_address', 'api_token']) {
      expect(html, `page leaks ${needle}`).not.toContain(needle);
    }
  });
});
