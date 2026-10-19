import {test, expect, type Page} from '@playwright/test';

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

test.describe('Lechuza Türkiye alt sitesi', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('/lechuzaturkiye kendi başlığı ve ürün/boş durumuyla açılır', async ({
    page,
  }) => {
    const response = await page.goto('/lechuzaturkiye');
    expect(response?.status()).toBe(200);
    await waitForHydration(page);

    await expect(
      page.getByRole('link', {name: 'LECHUZA Türkiye ana sayfa'}),
    ).toBeVisible();
    await expect(page.getByRole('img', {name: 'Lechuza Türkiye'})).toBeVisible();
    // Toprak Market başlık logosu bu alt sitede yok.
    await expect(page.locator('img[src*="/logo.webp"]')).toHaveCount(0);

    const tiles = page.locator('main article');
    const empty = page.getByText('Ürünler çok yakında burada.');
    await expect(tiles.first().or(empty)).toBeVisible();

    await expect(page.locator('footer')).toContainText('Lechuza Türkiye');
  });

  test('tur filtresi liste sayfasını bozmaz', async ({page}) => {
    for (const tur of ['saksi', 'pon']) {
      const response = await page.goto(`/lechuzaturkiye?tur=${tur}`);
      expect(response?.status()).toBe(200);
    }
  });

  test('olmayan ürün 404 döner', async ({page}) => {
    const response = await page.goto('/lechuzaturkiye/urun/does-not-exist');
    expect(response?.status()).toBe(404);
  });

  test('ana sayfa hâlâ Toprak Market başlığını gösterir', async ({page}) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('header img[src*="/logo.webp"]').first()).toBeAttached();
  });
});
