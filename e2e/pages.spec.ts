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
  '/yasal-bildirim',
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

  test('/referanslar başlıktan açılır ve listeyi gösterir', async ({page}) => {
    await page.setViewportSize({width: 1280, height: 800});
    await page.goto('/');
    await page.waitForTimeout(1500);
    await page.locator('header a[href="/referanslar"]').first().click();
    await expect(page).toHaveURL(/\/referanslar$/);
    await expect(
      page.getByRole('heading', {level: 1, name: 'Referanslar'}),
    ).toBeVisible();
    expect(await page.locator('main section li').count()).toBeGreaterThan(200);
    await expect(page.getByText('Hilton Ankara')).toBeVisible();
  });

  test('/blogs renders the magazine landing', async ({page}) => {
    const response = await page.goto('/blogs');
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', {name: 'Keşfet', exact: true}),
    ).toBeVisible();
    // Dergi landing tek makale grid'i gösterir; eski "blog listesi" değil.
    // Not: page.locator('main') 6 elemana çözülüyor (her Aside drawer'ı
    // gizliyken bile kendi <main>'ini render ediyor, visibility:hidden ile).
    // getByRole('main') erişilebilirlik ağacını kullanır ve yalnızca görünür
    // sayfa main'ini eşler.
    await expect(page.getByRole('main')).not.toContainText('→');
  });
});
