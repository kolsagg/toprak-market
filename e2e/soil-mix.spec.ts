import {test, expect} from '@playwright/test';

const SOIL_MIX_PATH =
  '/products/kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi';

// Same key/shape the other specs use (see e2e/pdp.spec.ts) so the consent
// banner never covers the builder.
const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

test.describe('Kendin Seç mix builder', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('renders the builder without runtime errors', async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    const response = await page.goto(SOIL_MIX_PATH);
    expect(response?.status()).toBe(200);

    // Ingredients are merchant data that may not exist yet, so accept either the
    // populated builder or its empty state — but never a crash or a blank page.
    await expect(
      page
        .getByRole('heading', {name: /Ana Torf Yapısını Seçin/})
        .or(page.getByText(/Karışım seçenekleri yakında/)),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('replaces the standard buy box with the mix builder', async ({page}) => {
    await page.goto(SOIL_MIX_PATH);
    await page.waitForLoadState('domcontentloaded');

    // ProductForm's quantity stepper ("Adedi artır") means the normal buy box
    // rendered — the mix builder must have replaced it.
    await expect(page.getByRole('button', {name: 'Adedi artır'})).toHaveCount(0);
  });

  test('ingredient rows show no product images', async ({page}) => {
    await page.goto(SOIL_MIX_PATH);
    const rows = page.locator('li:has(input[name^="mix-group-"])');
    await expect(rows.first()).toBeVisible();
    // İçerik satırları yalnız onay kutusu + ad gösterir; ürün görseli yok.
    await expect(rows.locator('img')).toHaveCount(0);
  });
});
