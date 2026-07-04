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

// Dev Dashboard apps don't expose a static Admin token; short-lived tokens
// are minted via the OAuth client credentials grant (24h TTL) and cached at
// module level until shortly before expiry.
let cachedToken: {value: string; expiresAt: number} | null = null;

async function getAdminAccessToken(env: Env): Promise<string> {
  const clientId = env.PRIVATE_ADMIN_CLIENT_ID;
  const clientSecret = env.PRIVATE_ADMIN_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(
      'PRIVATE_ADMIN_CLIENT_ID / PRIVATE_ADMIN_CLIENT_SECRET is not set',
    );
  }
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const response = await fetch(
    `https://${env.PUBLIC_STORE_DOMAIN}/admin/oauth/access_token`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Admin token exchange HTTP ${response.status}`);
  }
  const json = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!json.access_token) {
    throw new Error('Admin token exchange returned no token');
  }
  cachedToken = {
    value: json.access_token,
    // Refresh 5 minutes before the token actually expires.
    expiresAt: Date.now() + Math.max(0, (json.expires_in ?? 0) - 300) * 1000,
  };
  return cachedToken.value;
}

/**
 * Writes a customer review as a pending `review` metaobject via the Admin
 * API. Requires the Dev Dashboard app's client credentials (write_metaobjects
 * scope) in PRIVATE_ADMIN_CLIENT_ID / PRIVATE_ADMIN_CLIENT_SECRET —
 * server-side only.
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
  const token = await getAdminAccessToken(env);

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
        variables: {
          metaobject: {
            type: 'review',
            fields,
            // Publish immediately: the Storefront API never returns DRAFT
            // entries, and moderation is enforced by the custom `status`
            // field (pending entries stay hidden until approved).
            capabilities: {publishable: {status: 'ACTIVE'}},
          },
        },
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
