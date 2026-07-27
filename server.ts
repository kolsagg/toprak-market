import * as serverBuild from 'virtual:react-router/server-build';
import {createRequestHandler, storefrontRedirect} from '@shopify/hydrogen';
import {createHydrogenRouterContext} from '~/lib/context';

/**
 * Pre-launch password gate. Active only while `STOREFRONT_PASSWORD` is set on
 * the environment — unset (local dev, production) every request passes through
 * untouched, so going live means deleting the variable, not editing code.
 *
 * Returns the 401 challenge when the request should be blocked, `null` when it
 * should continue.
 *
 * PROD'DA KALDIRILACAK — see docs/PROD-CHECKLIST.md #1.
 */
function passwordGate(request: Request, env: Env): Response | null {
  const password = env.STOREFRONT_PASSWORD;
  if (!password) return null;

  const [scheme, encoded] =
    (request.headers.get('Authorization') ?? '').split(' ');
  if (scheme === 'Basic' && encoded) {
    try {
      // "user:password" — the user part is ignored, any value works.
      const supplied = atob(encoded).split(':').slice(1).join(':');
      if (supplied === password) return null;
    } catch {
      // Malformed base64 — fall through to the challenge.
    }
  }

  return new Response('Bu site henüz yayında değil.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Toprak Market", charset="UTF-8"',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Export a fetch handler in module format.
 */
export default {
  async fetch(
    request: Request,
    env: Env,
    executionContext: ExecutionContext,
  ): Promise<Response> {
    try {
      const gate = passwordGate(request, env);
      if (gate) return gate;

      const hydrogenContext = await createHydrogenRouterContext(
        request,
        env,
        executionContext,
      );

      /**
       * Create a Hydrogen request handler that internally
       * delegates to React Router for routing and rendering.
       */
      const handleRequest = createRequestHandler({
        build: serverBuild,
        mode: process.env.NODE_ENV,
        getLoadContext: () => hydrogenContext,
      });

      const response = await handleRequest(request);

      if (hydrogenContext.session.isPending) {
        response.headers.set(
          'Set-Cookie',
          await hydrogenContext.session.commit(),
        );
      }

      if (response.status === 404) {
        /**
         * Check for redirects only when there's a 404 from the app.
         * If the redirect doesn't exist, then `storefrontRedirect`
         * will pass through the 404 response.
         */
        return storefrontRedirect({
          request,
          response,
          storefront: hydrogenContext.storefront,
        });
      }

      return response;
    } catch (error) {
      console.error(error);
      return new Response('Beklenmeyen bir hata oluştu', {status: 500});
    }
  },
};
