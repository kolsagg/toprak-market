import {redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/($locale).account.orders.$id';
import {Money, Image} from '@shopify/hydrogen';
import type {
  OrderLineItemFullFragment,
  OrderQuery,
} from 'customer-accountapi.generated';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `3A Tarım | Sipariş ${data?.order?.name}`}];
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
    throw new Error('Order not found');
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
  };
}

export default function OrderRoute() {
  const {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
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
            {lineItems.map((lineItem, lineItemIndex) => (
              // eslint-disable-next-line react/no-array-index-key
              <OrderLineRow key={lineItemIndex} lineItem={lineItem} />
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

function OrderLineRow({lineItem}: {lineItem: OrderLineItemFullFragment}) {
  return (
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
              <small className="text-folia-mist">{lineItem.variantTitle}</small>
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
  );
}
