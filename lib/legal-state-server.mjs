// Sözleşme Seti v3.0 (Kaan, 9 Dec 2026): the one switch the app, the WhatsApp page and this site follow,
// AppConfig `legal_v3_enabled` (yikat-app migration 330). Off ('false', missing or unreadable) means the site
// behaves exactly as before; 'true' turns on the cookie bar, and measurement then waits for "Kabul et".
// Read through the public AppConfig table (anon read) with the same project guard as the courier switch.
// This file stays free of Next.js imports so `node --test` can check it.

const PROJECTS = { production: 'dbannpdbhdvrxxxdbccj', preview: 'lgfadqhnabuzdcwnsltx' };

/** The API route answering the bar is cached for this long; Kaan's switch reaches the site within minutes. */
export const LEGAL_STATE_REVALIDATE_SECONDS = 300;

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
 * @returns {Promise<boolean | null>} true only for exactly 'true'; false for any other value, a missing row or a
 *   local build; null when a deployment gets no answer (configuration, timeout, error status, unexpected shape).
 */
export async function readLegalV3Enabled(env, fetcher = fetch) {
  // A local or `vercel dev` build has no switch to read: the site as it is today, measurement as before.
  // A deployment (production, preview) that cannot read it answers null, and nothing measures without a choice.
  if (env.VERCEL_ENV !== 'production' && env.VERCEL_ENV !== 'preview') return false;
  const config = configuration(env);
  if (!config) return null;
  try {
    const response = await fetcher(`${config.endpoint}/rest/v1/AppConfig?select=value&key=eq.legal_v3_enabled`, {
      method: 'GET',
      headers: { apikey: config.key, Authorization: `Bearer ${config.key}` },
      signal: AbortSignal.timeout(3000),
      next: { revalidate: LEGAL_STATE_REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;
    const rows = await response.json();
    if (!Array.isArray(rows)) return null;
    return rows.length === 1 && rows[0]?.value === 'true';
  } catch { return null; }
}
