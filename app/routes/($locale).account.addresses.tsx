import type {CustomerAddressInput} from '@shopify/hydrogen/customer-account-api-types';
import type {
  AddressFragment,
  CustomerFragment,
} from 'customer-accountapi.generated';
import {
  data,
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
  type Fetcher,
} from 'react-router';
import type {Route} from './+types/($locale).account.addresses';
import {
  UPDATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  CREATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';

export type ActionResponse = {
  addressId?: string | null;
  createdAddress?: AddressFragment;
  defaultAddress?: string | null;
  deletedAddress?: string | null;
  error: Record<AddressFragment['id'], string> | null;
  updatedAddress?: AddressFragment;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'Toprak Market | Adreslerim'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  try {
    const form = await request.formData();

    const addressId = form.has('addressId')
      ? String(form.get('addressId'))
      : null;
    if (!addressId) {
      throw new Error('Adres kimliği eksik.');
    }

    // this will ensure redirecting to login never happen for mutatation
    const isLoggedIn = await customerAccount.isLoggedIn();
    if (!isLoggedIn) {
      return data(
        {error: {[addressId]: 'Oturum açman gerekiyor'}},
        {
          status: 401,
        },
      );
    }

    const defaultAddress = form.has('defaultAddress')
      ? String(form.get('defaultAddress')) === 'on'
      : false;
    const address: CustomerAddressInput = {};
    const keys: (keyof CustomerAddressInput)[] = [
      'address1',
      'address2',
      'city',
      'company',
      'territoryCode',
      'firstName',
      'lastName',
      'phoneNumber',
      'zoneCode',
      'zip',
    ];

    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === 'string') {
        address[key] = value;
      }
    }

    switch (request.method) {
      case 'POST': {
        // handle new address creation
        try {
          const {data, errors} = await customerAccount.mutate(
            CREATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressCreate?.userErrors?.length) {
            throw new Error(data?.customerAddressCreate?.userErrors[0].message);
          }

          if (!data?.customerAddressCreate?.customerAddress) {
            throw new Error('Adres eklenemedi. Lütfen tekrar dene.');
          }

          return {
            error: null,
            createdAddress: data?.customerAddressCreate?.customerAddress,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'PUT': {
        // handle address updates
        try {
          const {data, errors} = await customerAccount.mutate(
            UPDATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                addressId: decodeURIComponent(addressId),
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressUpdate?.userErrors?.length) {
            throw new Error(data?.customerAddressUpdate?.userErrors[0].message);
          }

          if (!data?.customerAddressUpdate?.customerAddress) {
            throw new Error('Adres güncellenemedi. Lütfen tekrar dene.');
          }

          return {
            error: null,
            updatedAddress: address,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'DELETE': {
        // handles address deletion
        try {
          const {data, errors} = await customerAccount.mutate(
            DELETE_ADDRESS_MUTATION,
            {
              variables: {
                addressId: decodeURIComponent(addressId),
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressDelete?.userErrors?.length) {
            throw new Error(data?.customerAddressDelete?.userErrors[0].message);
          }

          if (!data?.customerAddressDelete?.deletedAddressId) {
            throw new Error('Adres silinemedi. Lütfen tekrar dene.');
          }

          return {error: null, deletedAddress: addressId};
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      default: {
        return data(
          {error: {[addressId]: 'Geçersiz istek yöntemi'}},
          {
            status: 405,
          },
        );
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      return data(
        {error: error.message},
        {
          status: 400,
        },
      );
    }
    return data(
      {error},
      {
        status: 400,
      },
    );
  }
}

export default function Addresses() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  const {defaultAddress, addresses} = customer;

  return (
    <div className="max-w-[680px]">
      <h2 className="font-display text-[20px] font-semibold">Adreslerim</h2>
      <div className="mt-6">
        <div>
          <h3 className="font-display text-[16px] font-semibold">
            Yeni Adres Ekle
          </h3>
          <div className="mt-4">
            <NewAddressForm key={addresses.nodes.length} />
          </div>
        </div>
        <hr className="my-10 border-neutral-200" />
        {!addresses.nodes.length ? (
          <p className="font-sans text-[14px] text-folia-mist">
            Kayıtlı adresin yok.
          </p>
        ) : (
          <ExistingAddresses
            addresses={addresses}
            defaultAddress={defaultAddress}
          />
        )}
      </div>
    </div>
  );
}

function NewAddressForm() {
  const newAddress = {
    address1: '',
    address2: '',
    city: '',
    company: '',
    territoryCode: '',
    firstName: '',
    id: 'new',
    lastName: '',
    phoneNumber: '',
    zoneCode: '',
    zip: '',
  } as CustomerAddressInput;

  return (
    <AddressForm
      addressId={'NEW_ADDRESS_ID'}
      address={newAddress}
      defaultAddress={null}
    >
      {({stateForMethod}) => (
        <div className="mt-2">
          <button
            disabled={stateForMethod('POST') !== 'idle'}
            formMethod="POST"
            type="submit"
            className="bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-[0.18em] text-white transition hover:bg-folia-teal-dark disabled:opacity-50"
          >
            {stateForMethod('POST') !== 'idle' ? 'EKLENİYOR' : 'EKLE'}
          </button>
        </div>
      )}
    </AddressForm>
  );
}

function ExistingAddresses({
  addresses,
  defaultAddress,
}: Pick<CustomerFragment, 'addresses' | 'defaultAddress'>) {
  return (
    <div>
      <h3 className="font-display text-[16px] font-semibold">
        Kayıtlı Adreslerim
      </h3>
      <div className="mt-4 space-y-10">
        {addresses.nodes.map((address) => (
          <AddressForm
            key={address.id}
            addressId={address.id}
            address={address}
            defaultAddress={defaultAddress}
          >
            {({stateForMethod}) => (
              <div className="mt-2 flex gap-3">
                <button
                  disabled={stateForMethod('PUT') !== 'idle'}
                  formMethod="PUT"
                  type="submit"
                  className="bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-[0.18em] text-white transition hover:bg-folia-teal-dark disabled:opacity-50"
                >
                  {stateForMethod('PUT') !== 'idle' ? 'KAYDEDİLİYOR' : 'KAYDET'}
                </button>
                <button
                  disabled={stateForMethod('DELETE') !== 'idle'}
                  formMethod="DELETE"
                  type="submit"
                  className="border border-neutral-300 px-6 py-3 font-sans text-[13px] font-semibold tracking-[0.1em] text-folia-terracotta transition hover:bg-neutral-50 disabled:opacity-50"
                >
                  {stateForMethod('DELETE') !== 'idle' ? 'SİLİNİYOR' : 'SİL'}
                </button>
              </div>
            )}
          </AddressForm>
        ))}
      </div>
    </div>
  );
}

export function AddressForm({
  addressId,
  address,
  defaultAddress,
  children,
}: {
  addressId: AddressFragment['id'];
  address: CustomerAddressInput;
  defaultAddress: CustomerFragment['defaultAddress'];
  children: (props: {
    stateForMethod: (method: 'PUT' | 'POST' | 'DELETE') => Fetcher['state'];
  }) => React.ReactNode;
}) {
  const {state, formMethod} = useNavigation();
  const action = useActionData<ActionResponse>();
  const error = action?.error?.[addressId];
  const isDefaultAddress = defaultAddress?.id === addressId;
  const labelClass =
    'mb-1 block font-sans text-[13px] font-medium text-folia-mist';
  const inputClass =
    'w-full border border-neutral-300 bg-white px-3 py-2.5 font-sans text-base outline-none focus:border-folia-teal';
  return (
    <Form id={addressId}>
      <fieldset className="m-0 grid grid-cols-1 gap-4 border-0 p-0 sm:grid-cols-2">
        <input type="hidden" name="addressId" defaultValue={addressId} />
        <div>
          <label htmlFor="firstName" className={labelClass}>
            Ad*
          </label>
          <input
            aria-label="Ad"
            autoComplete="given-name"
            defaultValue={address?.firstName ?? ''}
            id="firstName"
            name="firstName"
            placeholder="Ad"
            required
            type="text"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Soyad*
          </label>
          <input
            aria-label="Soyad"
            autoComplete="family-name"
            defaultValue={address?.lastName ?? ''}
            id="lastName"
            name="lastName"
            placeholder="Soyad"
            required
            type="text"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="company" className={labelClass}>
            Firma
          </label>
          <input
            aria-label="Firma"
            autoComplete="organization"
            defaultValue={address?.company ?? ''}
            id="company"
            name="company"
            placeholder="Firma"
            type="text"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="address1" className={labelClass}>
            Adres satırı*
          </label>
          <input
            aria-label="Adres satırı 1"
            autoComplete="address-line1"
            defaultValue={address?.address1 ?? ''}
            id="address1"
            name="address1"
            placeholder="Adres satırı 1*"
            required
            type="text"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="address2" className={labelClass}>
            Adres satırı 2
          </label>
          <input
            aria-label="Adres satırı 2"
            autoComplete="address-line2"
            defaultValue={address?.address2 ?? ''}
            id="address2"
            name="address2"
            placeholder="Adres satırı 2"
            type="text"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="city" className={labelClass}>
            Şehir*
          </label>
          <input
            aria-label="Şehir"
            autoComplete="address-level2"
            defaultValue={address?.city ?? ''}
            id="city"
            name="city"
            placeholder="Şehir"
            required
            type="text"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="zoneCode" className={labelClass}>
            İl / Bölge*
          </label>
          <input
            aria-label="İl/Bölge"
            autoComplete="address-level1"
            defaultValue={address?.zoneCode ?? ''}
            id="zoneCode"
            name="zoneCode"
            placeholder="İl / Bölge"
            required
            type="text"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="zip" className={labelClass}>
            Posta Kodu*
          </label>
          <input
            aria-label="Posta kodu"
            autoComplete="postal-code"
            defaultValue={address?.zip ?? ''}
            id="zip"
            name="zip"
            placeholder="Posta Kodu"
            required
            type="text"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="territoryCode" className={labelClass}>
            Ülke Kodu*
          </label>
          <input
            aria-label="Ülke kodu"
            autoComplete="country"
            defaultValue={address?.territoryCode ?? ''}
            id="territoryCode"
            name="territoryCode"
            placeholder="Ülke"
            required
            type="text"
            maxLength={2}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="phoneNumber" className={labelClass}>
            Telefon
          </label>
          <input
            aria-label="Telefon Numarası"
            autoComplete="tel"
            defaultValue={address?.phoneNumber ?? ''}
            id="phoneNumber"
            name="phoneNumber"
            placeholder="+905555555555"
            pattern="^\+?[1-9]\d{3,14}$"
            type="tel"
            className={inputClass}
          />
        </div>
        <div className="flex items-center gap-2 sm:col-span-2">
          <input
            defaultChecked={isDefaultAddress}
            id="defaultAddress"
            name="defaultAddress"
            type="checkbox"
            className="h-4 w-4 accent-folia-teal"
          />
          <label
            htmlFor="defaultAddress"
            className="font-sans text-[14px] text-folia-ink"
          >
            Varsayılan adres olarak ayarla
          </label>
        </div>
        {error ? (
          <p className="font-sans text-[14px] text-folia-terracotta sm:col-span-2">
            {error}
          </p>
        ) : null}
        <div className="sm:col-span-2">
          {children({
            stateForMethod: (method) =>
              formMethod === method ? state : 'idle',
          })}
        </div>
      </fieldset>
    </Form>
  );
}
