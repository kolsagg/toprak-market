import {
  data as remixData,
  Form,
  NavLink,
  Outlet,
  useLoaderData,
} from 'react-router';
import type {Route} from './+types/($locale).account';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';

export function shouldRevalidate() {
  return true;
}

export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const {data, errors} = await customerAccount.query(CUSTOMER_DETAILS_QUERY, {
    variables: {
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw new Error('Customer not found');
  }

  return remixData(
    {customer: data.customer},
    {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}

export default function AccountLayout() {
  const {customer} = useLoaderData<typeof loader>();

  const heading = customer
    ? customer.firstName
      ? `Hoş geldin, ${customer.firstName}`
      : `Hesabıma hoş geldin.`
    : 'Hesabım';

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-12 md:px-12">
      <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
        {heading}
      </h1>
      <AccountMenu />
      <div className="mt-10">
        <Outlet context={{customer}} />
      </div>
    </div>
  );
}

function AccountMenu() {
  function navLinkClass({isActive}: {isActive: boolean; isPending: boolean}) {
    return [
      'pb-2 font-sans text-[14px] transition',
      isActive
        ? 'border-b-2 border-folia-teal font-semibold text-folia-ink'
        : 'text-folia-mist hover:text-folia-ink',
    ].join(' ');
  }

  return (
    <nav
      role="navigation"
      className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-neutral-200"
    >
      <NavLink to="/account/orders" className={navLinkClass}>
        Siparişlerim
      </NavLink>
      <NavLink to="/account/profile" className={navLinkClass}>
        Profil
      </NavLink>
      <NavLink to="/account/addresses" className={navLinkClass}>
        Adreslerim
      </NavLink>
      <Logout />
    </nav>
  );
}

function Logout() {
  return (
    <Form
      className="ml-auto"
      method="POST"
      action="/account/logout"
    >
      <button
        type="submit"
        className="pb-2 font-sans text-[14px] text-folia-terracotta transition hover:text-folia-terracotta-deep"
      >
        Çıkış Yap
      </button>
    </Form>
  );
}
