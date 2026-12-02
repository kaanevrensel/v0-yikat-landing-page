// Whether the courier is switched on, read from the public RPC the app and the
// WhatsApp assistant already follow: get_commerce_capabilities() → data.courierEnabled.
// The founder switches the courier in the admin panel, so no page may type the state.
// Import it through lib/commerce-state.ts (server-only); this file stays free of
// Next.js imports so `node --test` can check it.

const PROJECTS = { production: 'dbannpdbhdvrxxxdbccj', preview: 'lgfadqhnabuzdcwnsltx' };

/** Pages that show courier copy regenerate (ISR) at this interval; the fetch is cached for the same time. */
export const COURIER_REVALIDATE_SECONDS = 300;

/** Same guard as the contact counter: production reads PROD, previews read TEST, anything else reads nothing. */
function configuration(env) {
  if (!Object.hasOwn(PROJECTS, env.VERCEL_ENV ?? '')) return null;
  const endpoint = `https://${PROJECTS[env.VERCEL_ENV]}.supabase.co`;
  if (env.YIKAT_PARTNER_SUPABASE_URL !== endpoint || !env.YIKAT_PARTNER_ANON_KEY) return null;
  // A privileged key must never be used for a public read.
  try {
    if (JSON.parse(Buffer.from(env.YIKAT_PARTNER_ANON_KEY.split('.')[1], 'base64url').toString()).role !== 'anon') return null;
  } catch { return null; }
  return { endpoint, key: env.YIKAT_PARTNER_ANON_KEY };
}

/**
 * @param {Record<string, string | undefined>} env
 * @param {typeof fetch} [fetcher]
 * @returns {Promise<boolean | null>} true or false from the RPC; null when there is no answer
 *   (no configuration, timeout, error status or an unexpected shape), so copy claims neither state.
 */
export async function readCourierEnabled(env, fetcher = fetch) {
  const config = configuration(env);
  if (!config) return null;
  try {
    const response = await fetcher(`${config.endpoint}/rest/v1/rpc/get_commerce_capabilities`, {
      method: 'POST',
      headers: { apikey: config.key, Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(3000),
      // Next.js data cache: keeps the pages static (ISR) instead of making them dynamic.
      next: { revalidate: COURIER_REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;
    const receipt = await response.json();
    const value = receipt?.ok === true ? receipt.data?.courierEnabled : undefined;
    return typeof value === 'boolean' ? value : null;
  } catch { return null; }
}
