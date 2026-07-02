import {test, expect} from '@playwright/test';

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

// Statik yasal + kurumsal sayfalar: 200 dönmeli ve h1 render etmeli.
const STATIC_PAGES = [
  '/mesafeli-satis-sozlesmesi',
  '/kullanim-sartlari',
  '/gizlilik-politikasi',
  '/kargo-ve-iade',
  '/cerez-politikasi',
  '/hakkimizda',
];

test.describe('Statik sayfalar', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  for (const path of STATIC_PAGES) {
    test(`${path} renders`, async ({page}) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }

  test('footer legal links point to local routes', async ({page}) => {
    await page.goto('/');
    const footer = page.locator('footer');
    for (const path of STATIC_PAGES) {
      await expect(footer.locator(`a[href="${path}"]`)).toHaveCount(1);
    }
  });
});
