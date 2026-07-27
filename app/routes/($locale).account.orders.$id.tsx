import {useState} from 'react';
import {redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/($locale).account.orders.$id';
import {Money, Image} from '@shopify/hydrogen';
import type {
  OrderLineItemFullFragment,
  OrderQuery,
} from 'customer-accountapi.generated';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';
import {ReviewForm} from '~/components/folia/ReviewForm';
import {createPendingReview} from '~/lib/admin';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `Toprak Market | Sipariş ${data?.order?.name}`}];
};

export async function loader({params, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  if (!params.id) {
    return redirect('/account/orders');
  }

  const orderId = atob(params.id);
  const {data, errors}: {data: OrderQuery; errors?: Array<{message: string}>} =
    await customerAccount.query(CUSTOMER_ORDER_QUERY, {
      variables: {
        orderId,
        language: customerAccount.i18n.language,
      },
    });

  if (errors?.length || !data?.order) {
    throw new Error('Sipariş bulunamadı');
  }

  const {order} = data;

  // Extract line items directly from nodes array
  const lineItems = order.lineItems.nodes;

  // Extract discount applications directly from nodes array
  const discountApplications = order.discountApplications.nodes;

  // Get fulfillment status from first fulfillment node
  const fulfillmentStatus = order.fulfillments.nodes[0]?.status ?? 'N/A';

  // Get first discount value with proper type checking
  const firstDiscount = discountApplications[0]?.value;

  // Type guard for MoneyV2 discount
  const discountValue =
    firstDiscount?.__typename === 'MoneyV2'
      ? (firstDiscount as Extract<
          typeof firstDiscount,
          {__typename: 'MoneyV2'}
        >)
      : null;

  // Type guard for percentage discount
  const discountPercentage =
    firstDiscount?.__typename === 'PricingPercentageValue'
      ? (
          firstDiscount as Extract<
            typeof firstDiscount,
            {__typename: 'PricingPercentageValue'}
          >
        ).percentage
      : null;

  return {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
    canReview: isOrderDelivered(order),
    reviewerName: order.shippingAddress?.name ?? '',
  };
}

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
  if (title.length > 200 || authorName.length > 200 || body.length > 5000) {
    return {
      ok: false as const,
      error: 'Yorum çok uzun — başlık/ad en fazla 200, yorum 5000 karakter.',
    };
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

  let order: OrderQuery['order'] = null;
  try {
    const orderId = atob(params.id);
    const {
      data,
      errors,
    }: {data: OrderQuery; errors?: Array<{message: string}>} =
      await customerAccount.query(CUSTOMER_ORDER_QUERY, {
        variables: {orderId, language: customerAccount.i18n.language},
      });
    order = errors?.length ? null : data?.order;
  } catch (error) {
    console.error('order fetch failed in review action:', error);
  }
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

export default function OrderRoute() {
  const {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
    canReview,
    reviewerName,
  } = useLoaderData<typeof loader>();
  return (
    <div>
      <h2 className="font-display text-[20px] font-semibold">
        Sipariş {order.name}
      </h2>
      <p className="mt-1 font-sans text-[14px] text-folia-mist">
        {new Date(order.processedAt!).toLocaleDateString('tr-TR')} tarihinde
        verildi
      </p>
      {order.confirmationNumber && (
        <p className="font-sans text-[14px] text-folia-mist">
          Onay: {order.confirmationNumber}
        </p>
      )}
      <div className="mt-8">
        <table className="w-full border-collapse font-sans text-[14px]">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-[12px] uppercase tracking-wide text-folia-mist">
              <th scope="col" className="py-3 pr-4 font-medium">
                Ürün
              </th>
              <th scope="col" className="py-3 pr-4 font-medium">
                Fiyat
              </th>
              <th scope="col" className="py-3 pr-4 font-medium">
                Adet
              </th>
              <th scope="col" className="py-3 text-right font-medium">
                Toplam
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {lineItems.map((lineItem) => (
              <OrderLineRow
                key={lineItem.id}
                lineItem={lineItem}
                canReview={canReview}
                reviewerName={reviewerName}
              />
            ))}
          </tbody>
          <tfoot className="border-t border-neutral-200">
            {((discountValue && discountValue.amount) ||
              discountPercentage) && (
              <tr>
                <th scope="row" colSpan={3} className="py-2 text-left font-medium text-folia-mist">
                  İndirimler
                </th>
                <td className="py-2 text-right text-folia-terracotta">
                  {discountPercentage ? (
                    <span>-%{discountPercentage} İNDİRİM</span>
                  ) : (
                    discountValue && <Money data={discountValue!} />
                  )}
                </td>
              </tr>
            )}
            <tr>
              <th scope="row" colSpan={3} className="py-2 text-left font-medium text-folia-mist">
                Ara Toplam
              </th>
              <td className="py-2 text-right">
                <Money data={order.subtotal!} />
              </td>
            </tr>
            <tr>
              <th scope="row" colSpan={3} className="py-2 text-left font-medium text-folia-mist">
                Vergi
              </th>
              <td className="py-2 text-right">
                <Money data={order.totalTax!} />
              </td>
            </tr>
            <tr>
              <th scope="row" colSpan={3} className="py-3 text-left font-display text-[16px] font-semibold text-folia-ink">
                Toplam
              </th>
              <td className="py-3 text-right font-display text-[16px] font-semibold text-folia-ink">
                <Money data={order.totalPrice!} />
              </td>
            </tr>
          </tfoot>
        </table>
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-[16px] font-semibold">
              Teslimat Adresi
            </h3>
            {order?.shippingAddress ? (
              <address className="mt-2 font-sans text-[14px] not-italic text-folia-mist">
                <p>{order.shippingAddress.name}</p>
                {order.shippingAddress.formatted ? (
                  <p>{order.shippingAddress.formatted}</p>
                ) : (
                  ''
                )}
                {order.shippingAddress.formattedArea ? (
                  <p>{order.shippingAddress.formattedArea}</p>
                ) : (
                  ''
                )}
              </address>
            ) : (
              <p className="mt-2 font-sans text-[14px] text-folia-mist">
                Teslimat adresi tanımlı değil
              </p>
            )}
          </div>
          <div>
            <h3 className="font-display text-[16px] font-semibold">Durum</h3>
            <p className="mt-2 font-sans text-[14px] text-folia-mist">
              {fulfillmentStatus}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-10">
        <a
          target="_blank"
          href={order.statusPageUrl}
          rel="noreferrer"
          className="font-sans text-[14px] text-folia-teal hover:text-folia-teal-dark"
        >
          Sipariş Durumunu Görüntüle →
        </a>
      </p>
    </div>
  );
}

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
      <tr>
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
