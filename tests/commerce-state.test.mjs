import test from 'node:test';
import assert from 'node:assert/strict';
import { COURIER_REVALIDATE_SECONDS, readCourierEnabled } from '../lib/commerce-state-server.mjs';
import { importTs } from './helpers/import-ts.mjs';

const jwt = role => `e30.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.test-signature`;
const production = { VERCEL_ENV: 'production', YIKAT_PARTNER_SUPABASE_URL: 'https://dbannpdbhdvrxxxdbccj.supabase.co', YIKAT_PARTNER_ANON_KEY: jwt('anon') };
const answering = (body, status = 200) => {
  const calls = [];
  return { calls, fetcher: async (...args) => { calls.push(args); return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }); } };
};

test('production reads the live switch from get_commerce_capabilities on the PROD project, cached for ISR', async () => {
  for (const value of [true, false]) {
    const transport = answering({ ok: true, data: { courierEnabled: value, phoneOtpEnabled: true } });
    assert.equal(await readCourierEnabled(production, transport.fetcher), value);
    const [url, init] = transport.calls[0];
    assert.equal(url, 'https://dbannpdbhdvrxxxdbccj.supabase.co/rest/v1/rpc/get_commerce_capabilities');
    assert.equal(init.method, 'POST');
    assert.equal(init.body, '{}');
    assert.deepEqual(Object.keys(init.headers).sort(), ['Authorization', 'Content-Type', 'apikey']);
    assert.ok(init.signal instanceof AbortSignal);
    assert.deepEqual(init.next, { revalidate: COURIER_REVALIDATE_SECONDS });
    assert.equal(COURIER_REVALIDATE_SECONDS, 300);
  }
});

test('previews read the TEST project', async () => {
  const transport = answering({ ok: true, data: { courierEnabled: false } });
  const preview = { ...production, VERCEL_ENV: 'preview', YIKAT_PARTNER_SUPABASE_URL: 'https://lgfadqhnabuzdcwnsltx.supabase.co' };
  assert.equal(await readCourierEnabled(preview, transport.fetcher), false);
  assert.equal(transport.calls[0][0], 'https://lgfadqhnabuzdcwnsltx.supabase.co/rest/v1/rpc/get_commerce_capabilities');
});

test('local, unknown and mismatched environments or a privileged key never call the database', async () => {
  for (const overrides of [
    { VERCEL_ENV: undefined }, { VERCEL_ENV: 'development' }, { VERCEL_ENV: 'constructor' },
    { VERCEL_ENV: 'preview' }, // preview pointed at the PROD project
    { YIKAT_PARTNER_SUPABASE_URL: 'https://evil.example' }, { YIKAT_PARTNER_ANON_KEY: '' },
    { YIKAT_PARTNER_ANON_KEY: jwt('service_role') }, { YIKAT_PARTNER_ANON_KEY: 'not-a-jwt' },
  ]) {
    const transport = answering({ ok: true, data: { courierEnabled: true } });
    assert.equal(await readCourierEnabled({ ...production, ...overrides }, transport.fetcher), null, JSON.stringify(overrides));
    assert.equal(transport.calls.length, 0);
  }
});

test('no answer, an error status or an unexpected shape means unknown (null)', async () => {
  for (const [body, status] of [
    [{ ok: true, data: { courierEnabled: true } }, 500],
    [{ ok: false, data: { courierEnabled: true } }, 200],
    [{ ok: true, data: {} }, 200],
    [{ ok: true, data: { courierEnabled: 'true' } }, 200],
    [{ ok: true, data: null }, 200],
    [{ courierEnabled: true }, 200],
    ['not json', 200],
    ['null', 200],
  ]) {
    assert.equal(await readCourierEnabled(production, answering(body, status).fetcher), null, JSON.stringify(body));
  }
  const timeout = async () => { throw new DOMException('The operation was aborted due to timeout', 'TimeoutError'); };
  assert.equal(await readCourierEnabled(production, timeout), null);
});

test('the unknown wording claims neither state', async () => {
  const { byCourier, courierCopy } = await importTs('lib/courier-copy.ts');
  assert.equal(byCourier(true, 'on', 'off', 'unknown'), 'on');
  assert.equal(byCourier(false, 'on', 'off', 'unknown'), 'off');
  assert.equal(byCourier(null, 'on', 'off', 'unknown'), 'unknown');
  const text = value => (Array.isArray(value) ? value.join(courierCopy.androidAppLink) : value);
  for (const [name, copy] of Object.entries(courierCopy)) {
    if (typeof copy === 'string') continue;
    const [on, off, unknown] = [text(copy.on), text(copy.off), text(copy.unknown)];
    // Off says the courier is closed, unless the sentence is one that holds in both states (off === unknown).
    if (off !== unknown) assert.match(off, /Şu an kuryeyle alım ve teslim yapmıyoruz/, `${name}: the off wording says the courier is closed`);
    for (const claim of [/yapmıyoruz/, /kapından al/, /kapına getir/, /4–5 gün/, /henüz başlamadı/, /sipariş verebilirsin/]) {
      assert.doesNotMatch(unknown, claim, `${name}: unknown wording must not claim a state`);
    }
    assert.doesNotMatch(on, /yapmıyoruz|henüz başlamadı/, `${name}: on wording`);
    // Districts, fees, windows, dates and same-day promises are the founder's to change, so the copy names none.
    for (const variant of [on, off, unknown]) assert.doesNotMatch(variant, /\d{1,2}[.:]\d{2}|\bTL\b|₺|[Aa]ynı gün|Kadıköy|Beşiktaş|Ataköy|Yeşilköy|[Üü]cretsiz/, `${name}`);
  }
});
