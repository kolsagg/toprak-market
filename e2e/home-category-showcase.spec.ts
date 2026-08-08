import {test, expect} from '@playwright/test';

/**
 * The home "Kategoriler" showcase (CategoryShowcase in
 * app/routes/($locale)._index.tsx) must show exactly the merchant's 5
 * preferred category collections, in the merchant-preferred order —
 * regardless of how many collections the store actually has or how the
 * Storefront API orders them.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

const EXPECTED_HANDLES = [
  'tm-toprak-duzenleyiciler',
  'profesyonel-taze-toprak-serisi',
  'hidroponik',
  'gubre',
  'dekoratif-saksilar',
];

test.describe('Home category showcase', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('shows exactly the 5 preferred categories in order', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1500);

    const section = page.getByRole('region', {name: 'Kategoriler'});
    await expect(section).toBeVisible();

    const buttons = section.locator('button[data-handle]');
    await expect(buttons).toHaveCount(EXPECTED_HANDLES.length);

    const handles = await buttons.evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-handle')),
    );
    expect(handles).toEqual(EXPECTED_HANDLES);
  });
});
