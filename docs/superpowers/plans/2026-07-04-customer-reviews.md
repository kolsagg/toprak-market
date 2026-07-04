# Customer Review Submission Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teslim edilmiş siparişin ürün satırından müşteri yorumu almak; yorum Admin API ile `pending` review metaobject'i olarak yazılır, admin onayıyla PDP'de yayınlanır.

**Architecture:** Sipariş detay route'u (`($locale).account.orders.$id.tsx`) loader'ı teslim koşulu + `productId` verir, action doğrulama zincirini koşup `app/lib/admin.ts` üzerinden `metaobjectCreate` çağırır. Form `app/components/folia/ReviewForm.tsx` (fetcher). PDP yalnız bir yönlendirme linki alır. Branch `feat/customer-reviews`.

**Tech Stack:** Hydrogen Customer Account API (sipariş verisi, müşteri token'ı), Shopify Admin API GraphQL (`metaobjectCreate`, custom app token), React Router fetcher.

**Spec:** `docs/superpowers/specs/2026-07-03-customer-reviews-design.md`

## Global Constraints

- Admin API scope yalnız `write_metaobjects`; token `PRIVATE_ADMIN_API_TOKEN` (yalnız sunucu; loader/client'a sızmaz).
- **Admin mutation string'i `#graphql` etiketi ve `/* GraphQL */` magic comment TAŞIMAZ** — codegen Storefront şemasına karşı doğrular ve `metaobjectCreate` orada yok; build kırılır.
- Teslim koşulu: `fulfillments.nodes[0].latestShipmentStatus === 'DELIVERED'`; `latestShipmentStatus` null ise `order.fulfillmentStatus === 'FULFILLED'` teslim sayılır (kargo takip eventi olmayan manuel fulfil akışı).
- Sipariş no / e-posta metaobject'e yazılmaz; alanlar: `rating`, `title` (ops), `body`, `author_name`, `status: "pending"`, `product` (GID).
- Sunucu doğrulama sırası: honeypot → alan doğrulama → login → sipariş (müşteri token'ı) → productId eşleşmesi → teslim → `metaobjectCreate`. UI görünürlüğü yalnız kolaylık.
- `@total-typescript/ts-reset`: `response.json()` `unknown` döner — cast şart.
- Commit mesajı sonu: `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- Doğrulama: `npm run codegen` (customer-account değişikliği) → `typecheck` → `lint` → `test:e2e`; gerçek akış manuel (tunnel, Task 6).

---

### Task 1: Customer Account sorgusuna productId + kargo durumu

**Files:**
- Modify: `app/graphql/customer-account/CustomerOrderQuery.ts`
- Regenerate: `customer-accountapi.generated.d.ts`

**Interfaces:**
- Produces: `OrderLineItemFullFragment.productId: string | null`; `Order` fragment'ında `fulfillments.nodes[0].latestShipmentStatus: FulfillmentEventStatus | null`. Task 4 bunları kullanır.

- [ ] **Step 1: Fragment'ları genişlet**

`OrderLineItemFull` fragment'ında `id` satırının altına ekle:

```graphql
    productId
```

`Order` fragment'ında `fulfillments(first: 1)` bloğunu şu hale getir:

```graphql
    fulfillments(first: 1) {
      nodes {
        status
        latestShipmentStatus
      }
    }
```

- [ ] **Step 2: Codegen + typecheck**

Çalıştır: `npm run codegen` → hatasız; `customer-accountapi.generated.d.ts` güncellenir. `npm run typecheck` → PASS.

- [ ] **Step 3: Commit**

```bash
git add app/graphql/customer-account/CustomerOrderQuery.ts customer-accountapi.generated.d.ts
git commit -m "feat(reviews): order query exposes productId and shipment status"
```

---

### Task 2: Admin API helper (`app/lib/admin.ts`) + env tipi

**Files:**
- Create: `app/lib/admin.ts`
- Modify: `env.d.ts` (Env interface'ine `PRIVATE_ADMIN_API_TOKEN`)

**Interfaces:**
- Produces: `createPendingReview(env, {rating, title, body, authorName, productId}): Promise<string | undefined>` — başarıda metaobject id, hatada throw. Task 4 action'ı çağırır.

- [ ] **Step 1: env tipini ekle**

`env.d.ts` içindeki `Env` interface'ine (mevcut alanların yanına) ekle:

```ts
    PRIVATE_ADMIN_API_TOKEN: string;
```

(Dosyada `interface Env` bloğunu bul; Hydrogen skeleton'da `HydrogenEnv`'i genişletir. Alan adı spec'teki `.env` anahtarıyla birebir.)

- [ ] **Step 2: admin.ts'i yaz**

`app/lib/admin.ts`:

```ts
const ADMIN_API_VERSION = '2025-07';

// Deliberately NOT a #graphql-tagged template (and no magic comment):
// codegen validates tagged operations against the Storefront schema, and
// metaobjectCreate only exists in the Admin API.
const METAOBJECT_CREATE_MUTATION = `
  mutation CreateReview($metaobject: MetaobjectCreateInput!) {
    metaobjectCreate(metaobject: $metaobject) {
      metaobject { id }
      userErrors { field message code }
    }
  }
`;

/**
 * Writes a customer review as a pending `review` metaobject via the Admin
 * API. Requires a custom app token with the write_metaobjects scope in
 * PRIVATE_ADMIN_API_TOKEN — server-side only, never expose to the client.
 */
export async function createPendingReview(
  env: Env,
  review: {
    rating: number;
    title: string;
    body: string;
    authorName: string;
    productId: string;
  },
): Promise<string | undefined> {
  const token = env.PRIVATE_ADMIN_API_TOKEN;
  if (!token) throw new Error('PRIVATE_ADMIN_API_TOKEN is not set');

  const fields = [
    {key: 'rating', value: String(review.rating)},
    {key: 'body', value: review.body},
    {key: 'author_name', value: review.authorName},
    {key: 'status', value: 'pending'},
    {key: 'product', value: review.productId},
  ];
  if (review.title) fields.push({key: 'title', value: review.title});

  const response = await fetch(
    `https://${env.PUBLIC_STORE_DOMAIN}/admin/api/${ADMIN_API_VERSION}/graphql.json`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
      },
      body: JSON.stringify({
        query: METAOBJECT_CREATE_MUTATION,
        variables: {metaobject: {type: 'review', fields}},
      }),
    },
  );
  if (!response.ok) throw new Error(`Admin API HTTP ${response.status}`);

  const json = (await response.json()) as {
    data?: {
      metaobjectCreate?: {
        metaobject?: {id: string} | null;
        userErrors: Array<{message: string}>;
      };
    };
    errors?: Array<{message: string}>;
  };
  const userErrors = json.data?.metaobjectCreate?.userErrors ?? [];
  if (json.errors?.length || userErrors.length) {
    throw new Error(
      [...(json.errors ?? []), ...userErrors].map((e) => e.message).join('; '),
    );
  }
  return json.data?.metaobjectCreate?.metaobject?.id;
}
```

- [ ] **Step 3: Typecheck + commit**

`npm run typecheck` → PASS.

```bash
git add app/lib/admin.ts env.d.ts
git commit -m "feat(reviews): admin API helper writes pending review metaobjects"
```

---

### Task 3: ReviewForm bileşeni

**Files:**
- Create: `app/components/folia/ReviewForm.tsx`

**Interfaces:**
- Consumes: route action'ının döndürdüğü `{ok: true} | {ok: false; error: string}`.
- Produces: `ReviewForm({productId: string, defaultName?: string})` — bulunduğu route'un action'ına POST eder. Task 4 render eder.

- [ ] **Step 1: Bileşeni yaz**

`app/components/folia/ReviewForm.tsx`:

```tsx
import {useState} from 'react';
import {Link, useFetcher} from 'react-router';

type ReviewActionResult = {ok: true} | {ok: false; error: string};

/**
 * Review form rendered under a delivered order line. Posts to the order
 * route's action; the server re-verifies session, ownership, product match
 * and delivery before writing the pending metaobject.
 */
export function ReviewForm({
  productId,
  defaultName = '',
}: {
  productId: string;
  defaultName?: string;
}) {
  const fetcher = useFetcher<ReviewActionResult>();
  const [rating, setRating] = useState(0);
  const result = fetcher.data;
  const sending = fetcher.state !== 'idle';

  if (result?.ok) {
    return (
      <p className="mt-3 font-sans text-[14px] text-folia-teal">
        Yorumun alındı 🌱 Onaydan sonra yayınlanacak.
      </p>
    );
  }

  return (
    <fetcher.Form method="post" className="mt-4 grid max-w-[480px] gap-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      {/* Honeypot — gerçek kullanıcı görmez; dolduran bot'a sessiz başarı */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div
        className="flex items-center gap-1"
        role="radiogroup"
        aria-label="Puanın"
      >
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={rating === v}
            aria-label={`${v} yıldız`}
            className={`text-[24px] transition ${
              v <= rating
                ? 'text-folia-gold'
                : 'text-neutral-300 hover:text-folia-gold/60'
            }`}
            onClick={() => setRating(v)}
          >
            ★
          </button>
        ))}
      </div>
      <input
        name="title"
        placeholder="Başlık (isteğe bağlı)"
        className="border border-neutral-300 px-3 py-2 font-sans text-[14px]"
      />
      <textarea
        name="body"
        required
        rows={3}
        placeholder="Yorumun"
        className="border border-neutral-300 px-3 py-2 font-sans text-[14px]"
      />
      <input
        name="authorName"
        required
        defaultValue={defaultName}
        placeholder="Yayınlanacak adın"
        className="border border-neutral-300 px-3 py-2 font-sans text-[14px]"
      />
      <label className="flex items-start gap-2 font-sans text-[13px] text-folia-mist">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          Adımın yorumla birlikte yayınlanmasını kabul ediyorum.{' '}
          <Link
            to="/gizlilik-politikasi"
            className="underline underline-offset-4"
          >
            Gizlilik Politikası
          </Link>
        </span>
      </label>
      {result && !result.ok && (
        <p className="font-sans text-[13px] text-folia-terracotta">
          {result.error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending || rating === 0}
        className="folia-shine justify-self-start bg-folia-teal px-8 py-3 font-sans text-[12px] font-semibold tracking-[0.15em] text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? 'Gönderiliyor…' : 'Gönder'}
      </button>
    </fetcher.Form>
  );
}
```

- [ ] **Step 2: Typecheck + commit**

`npm run typecheck` → PASS.

```bash
git add app/components/folia/ReviewForm.tsx
git commit -m "feat(reviews): review form component"
```

---

### Task 4: Sipariş detay route'u — buton, form, action

**Files:**
- Modify: `app/routes/($locale).account.orders.$id.tsx`

**Interfaces:**
- Consumes: Task 1 alanları (`productId`, `latestShipmentStatus`), Task 2 `createPendingReview`, Task 3 `ReviewForm`.
- Produces: action dönüşü `{ok: true} | {ok: false; error: string}` (Task 3'ün beklediği şekil).

- [ ] **Step 1: Import'ları genişlet**

```tsx
import {useState} from 'react';
import {redirect, useLoaderData} from 'react-router';
```

(`useState` yeni; mevcut import satırları korunur.) Ayrıca:

```tsx
import {ReviewForm} from '~/components/folia/ReviewForm';
import {createPendingReview} from '~/lib/admin';
```

- [ ] **Step 2: Teslim yardımcanı ekle (dosya sonuna)**

```tsx
function isOrderDelivered(order: {
  fulfillmentStatus: string;
  fulfillments: {
    nodes: Array<{
      status?: string | null;
      latestShipmentStatus?: string | null;
    }>;
  };
}) {
  const fulfillment = order.fulfillments.nodes[0];
  if (fulfillment?.latestShipmentStatus) {
    return fulfillment.latestShipmentStatus === 'DELIVERED';
  }
  // Kargo takip eventi yoksa (manuel fulfil) FULFILLED teslim sayılır.
  return order.fulfillmentStatus === 'FULFILLED';
}
```

- [ ] **Step 3: Loader dönüşünü genişlet**

`return {...}` bloğuna iki alan ekle:

```tsx
  return {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
    canReview: isOrderDelivered(order),
    reviewerName: order.shippingAddress?.name ?? '',
  };
```

- [ ] **Step 4: Action'ı ekle (loader'ın altına)**

```tsx
export async function action({request, params, context}: Route.ActionArgs) {
  const {customerAccount, env} = context;
  const form = await request.formData();

  // Honeypot: bots fill every field; pretend success so they get no signal.
  if (String(form.get('website') ?? '') !== '') {
    return {ok: true as const};
  }

  const rating = Number(form.get('rating'));
  const title = String(form.get('title') ?? '').trim();
  const body = String(form.get('body') ?? '').trim();
  const authorName = String(form.get('authorName') ?? '').trim();
  const productId = String(form.get('productId') ?? '');
  const consent = form.get('consent') === 'on';

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return {ok: false as const, error: 'Lütfen 1–5 arası bir puan seç.'};
  }
  if (!body) {
    return {ok: false as const, error: 'Yorum alanı boş olamaz.'};
  }
  if (!authorName) {
    return {ok: false as const, error: 'Yayınlanacak adını yaz.'};
  }
  if (!consent) {
    return {
      ok: false as const,
      error: 'Adının yayınlanmasını onaylamalısın.',
    };
  }
  if (!productId.startsWith('gid://shopify/Product/') || !params.id) {
    return {ok: false as const, error: 'Ürün doğrulanamadı.'};
  }

  if (!(await customerAccount.isLoggedIn())) {
    return {ok: false as const, error: 'Oturum bulunamadı — yeniden giriş yap.'};
  }

  const orderId = atob(params.id);
  const {data, errors}: {data: OrderQuery; errors?: Array<{message: string}>} =
    await customerAccount.query(CUSTOMER_ORDER_QUERY, {
      variables: {orderId, language: customerAccount.i18n.language},
    });
  const order = errors?.length ? null : data?.order;
  if (!order) {
    return {ok: false as const, error: 'Sipariş bulunamadı.'};
  }

  const line = order.lineItems.nodes.find((n) => n.productId === productId);
  if (!line) {
    return {ok: false as const, error: 'Bu siparişte bu ürün bulunamadı.'};
  }

  if (!isOrderDelivered(order)) {
    return {
      ok: false as const,
      error:
        'Siparişin henüz teslim edilmedi — teslimattan sonra değerlendirebilirsin.',
    };
  }

  try {
    await createPendingReview(env, {rating, title, body, authorName, productId});
  } catch (error) {
    console.error('createPendingReview failed:', error);
    return {
      ok: false as const,
      error: 'Yorum gönderilemedi, daha sonra tekrar dene.',
    };
  }
  return {ok: true as const};
}
```

- [ ] **Step 5: OrderLineRow'a Değerlendir toggle'ı**

`OrderRoute` içinde satır render'ına prop'lar geçir:

```tsx
            {lineItems.map((lineItem, lineItemIndex) => (
              // eslint-disable-next-line react/no-array-index-key
              <OrderLineRow
                key={lineItemIndex}
                lineItem={lineItem}
                canReview={canReview}
                reviewerName={reviewerName}
              />
            ))}
```

(`canReview`, `reviewerName` destructure'a eklenir.) `OrderLineRow`'u şu hale getir:

```tsx
function OrderLineRow({
  lineItem,
  canReview,
  reviewerName,
}: {
  lineItem: OrderLineItemFullFragment;
  canReview: boolean;
  reviewerName: string;
}) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const reviewable = canReview && !!lineItem.productId;
  return (
    <>
      <tr key={lineItem.id}>
        <td className="py-4 pr-4">
          <div className="flex items-center gap-4">
            {lineItem?.image && (
              <div className="shrink-0 overflow-hidden border border-neutral-200">
                <Image data={lineItem.image} width={72} height={72} />
              </div>
            )}
            <div>
              <p className="font-medium text-folia-ink">{lineItem.title}</p>
              {lineItem.variantTitle && (
                <small className="text-folia-mist">
                  {lineItem.variantTitle}
                </small>
              )}
              {reviewable && (
                <button
                  type="button"
                  className="mt-1 block font-sans text-[13px] text-folia-teal underline-offset-4 hover:underline"
                  onClick={() => setReviewOpen((open) => !open)}
                >
                  {reviewOpen ? 'Vazgeç' : 'Değerlendir'}
                </button>
              )}
            </div>
          </div>
        </td>
        <td className="py-4 pr-4 text-folia-mist">
          <Money data={lineItem.price!} />
        </td>
        <td className="py-4 pr-4 text-folia-mist">{lineItem.quantity}</td>
        <td className="py-4 text-right text-folia-mist">
          <Money data={lineItem.totalDiscount!} />
        </td>
      </tr>
      {reviewOpen && lineItem.productId && (
        <tr>
          <td colSpan={4} className="pb-6">
            <ReviewForm
              productId={lineItem.productId}
              defaultName={reviewerName}
            />
          </td>
        </tr>
      )}
    </>
  );
}
```

- [ ] **Step 6: Typecheck + commit**

`npm run typecheck` → PASS (fetcher birden çok satırda ayrı instance — state karışmaz; tek action tüm satırlara hizmet eder).

```bash
git add "app/routes/(\$locale).account.orders.\$id.tsx"
git commit -m "feat(reviews): review form on delivered order lines"
```

---

### Task 5: PDP yönlendirme linki + e2e

**Files:**
- Modify: `app/routes/($locale).products.$handle.tsx` (`ProductReviews`)
- Modify: `e2e/pdp.spec.ts`

**Interfaces:** —

- [ ] **Step 1: Değerlendirmeler bölümüne link**

`ProductReviews` içinde `<h2>...Değerlendirmeler</h2>` satırının hemen altına ekle (hem boş hem dolu durumda görünür):

```tsx
      <p className="mb-6 font-sans text-[14px] text-folia-mist">
        Bu ürünü satın aldıysan{' '}
        <Link
          to="/account/orders"
          className="underline underline-offset-4"
        >
          siparişlerinden değerlendirebilirsin
        </Link>
        .
      </p>
```

(`Link` importu Task 6 (akordeon) işinden beri route'ta mevcut.)

- [ ] **Step 2: E2e asserti**

`e2e/pdp.spec.ts` describe bloğuna test ekle:

```ts
  test('reviews section links to account orders for submissions', async ({
    page,
  }) => {
    await gotoFirstProduct(page);
    await expect(
      page.getByRole('link', {name: /siparişlerinden değerlendirebilirsin/i}),
    ).toBeVisible();
  });
```

- [ ] **Step 3: Doğrula + commit**

```bash
npm run typecheck   # PASS
npx playwright test e2e/pdp.spec.ts   # yeni test dahil yeşil (skip'ler OK)
git add "app/routes/(\$locale).products.\$handle.tsx" e2e/pdp.spec.ts
git commit -m "feat(reviews): PDP points buyers to account orders for reviews"
```

---

### Task 6: Tam doğrulama + tunnel ile manuel uçtan uca

**Files:** — (kod değişikliği yok; kullanıcıyla birlikte yürütülür)

- [ ] **Step 1: Tam doğrulama zinciri**

```bash
npm run codegen && npm run typecheck && npm run lint && npm run test:e2e
```

Beklenen: hepsi yeşil (lint'te 5 pre-existing warning OK; e2e skip'ler OK).

- [ ] **Step 2: Kullanıcı ön koşulları (Shopify tarafı — kullanıcı yapar)**

1. Dev Dashboard app token'ı `.env`'e: `PRIVATE_ADMIN_API_TOKEN="shpat_..."` (elle; dev server restart).
2. ngrok: `ngrok config add-authtoken <token>` → sabit domain al → `ngrok http --url=<statik-domain> 3000`.
3. Headless app → Customer Account API ayarları: Callback URI `https://<statik-domain>/account/authorize`; JavaScript origin `https://<statik-domain>`; Logout URI `https://<statik-domain>`.
4. Test siparişi: `multi-resim-test-urun` içeren sipariş + admin'de fulfil (kargo takibi girilmeyecekse yalnız fulfilled yeter — FULFILLED fallback'i teslim sayar).

- [ ] **Step 3: Manuel akış (tunnel URL üzerinden)**

1. `https://<statik-domain>/account` → e-posta kodu ile giriş.
2. Siparişlerim → sipariş detayı → üründe "Değerlendir" görünür (teslim değilse görünmez — negatif kontrol).
3. Form gönder → "Yorumun alındı 🌱".
4. Admin → İçerik → Metaobjects → review: yeni kayıt `status: pending`.
5. `status: approved` yap → PDP'de yorum + yıldız ortalaması güncellenir (`/products/multi-resim-test-urun`).
6. Negatif: `PRIVATE_ADMIN_API_TOKEN`'ı geçici boşaltmadan (gerekmez) — farklı üründe (siparişte olmayan) buton görünmemeli.

- [ ] **Step 4: Ledger/rapor**

Sonuçlar `.superpowers/sdd/progress.md`'ye işlenir; PR açılışı kullanıcı onayıyla.
