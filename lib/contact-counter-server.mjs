import { validCounterPayload } from './contact-counter.mjs';

import { boundedJson, publicProject } from './public-project-server.mjs';
const BOT = /bot\b|crawler|spider|headless|playwright|puppeteer|lighthouse|yikatpublicsearchaudit/i;
const result = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

// Never logs/forwards request IPs, user agent, referrer, cookies or arbitrary body.
// Browser-origin checks reduce accidental/cross-site writes, not anonymous fraud.
export async function handleContactCounter(request, env, fetcher = fetch) {
  if (request.method !== 'POST') return result(405);
  const config = env.YIKAT_CONTACT_COUNTER_ENABLED === 'true' ? publicProject(env) : null;
  if (!config) return result(503);
  const origin = new URL(request.url).origin;
  const hostAllowed = env.VERCEL_ENV === 'production'
    ? ['https://www.yikat.tech', 'https://yikat.tech'].includes(origin)
    : /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin);
  if (!hostAllowed || request.headers.get('origin') !== origin || request.headers.get('sec-fetch-site') !== 'same-origin') return result(403);
  const userAgent = request.headers.get('user-agent') || '';
  if (!userAgent || BOT.test(userAgent)) return result(204);
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get('content-type') || '')) return result(415);
  const body = await boundedJson(request, 512);
  if (body.status) return result(body.status);
  if (!validCounterPayload(body.value)) return result(400);
  try {
    const response = await fetcher(`${config.endpoint}/rest/v1/rpc/record_website_contact`, {
      method: 'POST', headers: { apikey: config.key, Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_action: body.value.action, p_page: body.value.page, p_referrer: body.value.referrer }),
      signal: AbortSignal.timeout(3000), cache: 'no-store',
    });
    if (!response.ok) return result(503);
    const receipt = await response.json();
    if (receipt?.ok !== true) return result(receipt?.error === 'daily_limit' ? 429 : 503);
    return result(204);
  } catch { return result(503); }
}
