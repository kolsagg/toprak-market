import {
  Link,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import type {Route} from './+types/($locale).account.orders._index';
import {useRef} from 'react';
import {
  Money,
  getPaginationVariables,
  flattenConnection,
} from '@shopify/hydrogen';
import {
  buildOrderSearchQuery,
  parseOrderFilters,
  ORDER_FILTER_FIELDS,
  type OrderFilterParams,
} from '~/lib/orderFilters';
import {CUSTOMER_ORDERS_QUERY} from '~/graphql/customer-account/CustomerOrdersQuery';
import type {
  CustomerOrdersFragment,
  OrderItemFragment,
} from 'customer-accountapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';

type OrdersLoaderData = {
  customer: CustomerOrdersFragment;
  filters: OrderFilterParams;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'Toprak Market | Siparişlerim'}];
};

export async function loader({request, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 20,
  });

  const url = new URL(request.url);
  const filters = parseOrderFilters(url.searchParams);
  const query = buildOrderSearchQuery(filters);

  const {data, errors} = await customerAccount.query(CUSTOMER_ORDERS_QUERY, {
    variables: {
      ...paginationVariables,
      query,
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw Error('Siparişler bulunamadı');
  }

  return {customer: data.customer, filters};
}

export default function Orders() {
  const {customer, filters} = useLoaderData<OrdersLoaderData>();
  const {orders} = customer;

  return (
    <div>
      <h2 className="font-display text-[20px] font-semibold">Siparişlerim</h2>
      <div className="mt-6">
        <OrderSearchForm currentFilters={filters} />
        <OrdersTable orders={orders} filters={filters} />
      </div>
    </div>
  );
}

function OrdersTable({
  orders,
  filters,
}: {
  orders: CustomerOrdersFragment['orders'];
  filters: OrderFilterParams;
}) {
  const hasFilters = !!(filters.name || filters.confirmationNumber);

  return (
    <div className="mt-8" aria-live="polite">
      {orders?.nodes.length ? (
        <div className="divide-y divide-neutral-200 border-y border-neutral-200">
          <PaginatedResourceSection connection={orders}>
            {({node: order}) => <OrderItem key={order.id} order={order} />}
          </PaginatedResourceSection>
        </div>
      ) : (
        <EmptyOrders hasFilters={hasFilters} />
      )}
    </div>
  );
}

function EmptyOrders({hasFilters = false}: {hasFilters?: boolean}) {
  return (
    <div className="font-sans text-[14px]">
      {hasFilters ? (
        <>
          <p className="text-folia-mist">
            Aramanızla eşleşen sipariş bulunamadı.
          </p>
          <p className="mt-3">
            <Link
              to="/account/orders"
              className="text-folia-teal hover:text-folia-teal-dark"
            >
              Filtreleri temizle →
            </Link>
          </p>
        </>
      ) : (
        <>
          <p className="text-folia-mist">Henüz siparişin yok.</p>
          <p className="mt-3">
            <Link
              to="/collections"
              className="text-folia-teal hover:text-folia-teal-dark"
            >
              Alışverişe başla →
            </Link>
          </p>
        </>
      )}
    </div>
  );
}

function OrderSearchForm({
  currentFilters,
}: {
  currentFilters: OrderFilterParams;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const isSearching =
    navigation.state !== 'idle' &&
    navigation.location?.pathname?.includes('orders');
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const name = formData.get(ORDER_FILTER_FIELDS.NAME)?.toString().trim();
    const confirmationNumber = formData
      .get(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER)
      ?.toString()
      .trim();

    if (name) params.set(ORDER_FILTER_FIELDS.NAME, name);
    if (confirmationNumber)
      params.set(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER, confirmationNumber);

    setSearchParams(params);
  };

  const hasFilters = currentFilters.name || currentFilters.confirmationNumber;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-label="Siparişleri ara"
    >
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-3 font-sans text-[12px] font-semibold tracking-wide text-folia-mist uppercase">
          Siparişleri Filtrele
        </legend>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            name={ORDER_FILTER_FIELDS.NAME}
            placeholder="Sipariş No"
            aria-label="Sipariş numarası"
            defaultValue={currentFilters.name || ''}
            className="w-full border border-neutral-300 bg-white px-3 py-2.5 font-sans text-base outline-none focus:border-folia-teal sm:max-w-[220px]"
          />
          <input
            type="search"
            name={ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER}
            placeholder="Onay Numarası"
            aria-label="Onay numarası"
            defaultValue={currentFilters.confirmationNumber || ''}
            className="w-full border border-neutral-300 bg-white px-3 py-2.5 font-sans text-base outline-none focus:border-folia-teal sm:max-w-[220px]"
          />
        </div>

        <div className="mt-3 flex gap-3">
          <button
            type="submit"
            disabled={isSearching}
            className="bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-[0.18em] text-white transition hover:bg-folia-teal-dark disabled:opacity-50"
          >
            {isSearching ? 'ARANIYOR' : 'ARA'}
          </button>
          {hasFilters && (
            <button
              type="button"
              disabled={isSearching}
              onClick={() => {
                setSearchParams(new URLSearchParams());
                formRef.current?.reset();
              }}
              className="border border-neutral-300 px-6 py-3 font-sans text-[13px] font-semibold tracking-[0.1em] transition hover:bg-neutral-50 disabled:opacity-50"
            >
              Temizle
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}

function OrderItem({order}: {order: OrderItemFragment}) {
  const fulfillmentStatus = flattenConnection(order.fulfillments)[0]?.status;
  return (
    <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="font-sans text-[14px]">
        <Link
          to={`/account/orders/${btoa(order.id)}`}
          className="font-display text-[16px] font-semibold text-folia-ink hover:text-folia-teal"
        >
          Sipariş No #{order.number}
        </Link>
        <p className="mt-1 text-folia-mist">
          {new Date(order.processedAt).toLocaleDateString('tr-TR')}
        </p>
        {order.confirmationNumber && (
          <p className="text-folia-mist">Onay: {order.confirmationNumber}</p>
        )}
        <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-folia-mist">
          <span>{order.financialStatus}</span>
          {fulfillmentStatus && <span>{fulfillmentStatus}</span>}
        </p>
      </div>
      <div className="flex items-center gap-6 font-sans text-[14px]">
        <span className="font-semibold text-folia-ink">
          <Money data={order.totalPrice} />
        </span>
        <Link
          to={`/account/orders/${btoa(order.id)}`}
          className="text-folia-teal hover:text-folia-teal-dark"
        >
          Detay →
        </Link>
      </div>
    </div>
  );
}
