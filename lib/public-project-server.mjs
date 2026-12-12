// Website RPCs share the same project boundary. The server must never send
// application details to a preview database or preview writes to production.
const PROJECTS = { production: 'dbannpdbhdvrxxxdbccj', preview: 'lgfadqhnabuzdcwnsltx' };

export function publicProject(env) {
  if (!Object.hasOwn(PROJECTS, env.VERCEL_ENV ?? '')) return null;
  const endpoint = `https://${PROJECTS[env.VERCEL_ENV]}.supabase.co`;
  if (env.YIKAT_PARTNER_SUPABASE_URL !== endpoint || !env.YIKAT_PARTNER_ANON_KEY) return null;
  // A privileged key must never be accidentally used by this public endpoint.
  try {
    const parts = env.YIKAT_PARTNER_ANON_KEY.split('.');
    if (parts.length !== 3 || parts.some(part => !part)) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    if (payload.role !== 'anon' || (payload.ref && payload.ref !== PROJECTS[env.VERCEL_ENV])) return null;
  } catch { return null; }
  return { endpoint, key: env.YIKAT_PARTNER_ANON_KEY };
}

export async function boundedJson(request, byteLimit) {
  const advertised = request.headers.get('content-length');
  if (advertised && (!/^\d+$/.test(advertised) || Number(advertised) > byteLimit)) return { status: 413 };
  if (!request.body) return { status: 400 };
  const reader = request.body.getReader(), parts = []; let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > byteLimit) { await reader.cancel(); return { status: 413 }; }
      parts.push(Buffer.from(value));
    }
    return { value: JSON.parse(Buffer.concat(parts).toString('utf8')) };
  } catch { return { status: 400 }; }
  finally { reader.releaseLock(); }
}
