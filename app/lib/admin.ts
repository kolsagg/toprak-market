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
