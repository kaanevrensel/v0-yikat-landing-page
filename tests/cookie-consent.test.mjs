import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ACCEPT_LABEL, DECISION_KEY, MEASUREMENT_SENTENCE, MEASUREMENT_VERSION, REFUSE_LABEL,
  barDue, measurementAllowed, parseDecision, resolveSwitch, serializeDecision,
} from '../lib/cookie-consent.mjs';
import { LEGAL_STATE_REVALIDATE_SECONDS, readLegalV3Enabled } from '../lib/legal-state-server.mjs';

// Sözleşme Seti v3.0 (Kaan, 9 Dec 2026): "Sitede çerez çubuğu ... 'Kabul et' ve 'Reddet' aynı görünürlükte.
// PostHog ve Meta reklam ölçümü yalnız izin verene çalışsın."

const jwt = role => `e30.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.test-signature`;
const production = { VERCEL_ENV: 'production', YIKAT_PARTNER_SUPABASE_URL: 'https://dbannpdbhdvrxxxdbccj.supabase.co', YIKAT_PARTNER_ANON_KEY: jwt('anon') };
const answering = (body, status = 200) => {
  const calls = [];
  return { calls, fetcher: async (...args) => { calls.push(args); return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }); } };
};
const yes = { granted: true, version: MEASUREMENT_VERSION, decidedAt: '2026-12-09T10:00:00.000Z' };
const no = { ...yes, granted: false };

test('the sentence and the two answers are Kaan\'s, word for word, and the app\'s', () => {
  assert.equal(MEASUREMENT_SENTENCE, "Uygulamayı ve siteyi nasıl kullandığımın ölçülmesine ve verdiğim siparişin, beni Yıkat'a getiren reklamla eşleştirilmesine izin veriyorum.");
  assert.deepEqual([ACCEPT_LABEL, REFUSE_LABEL], ['Kabul et', 'Reddet']);
  assert.equal(MEASUREMENT_VERSION, 'MEASUREMENT_V3_0');
});

test('a choice made in this browser decides, whatever the switch says', () => {
  for (const sw of [{ enabled: true, source: 'read' }, { enabled: false, source: 'read' }, { enabled: true, source: 'cache' }, { enabled: false, source: 'none' }]) {
    assert.equal(measurementAllowed(sw, yes), true);
    assert.equal(measurementAllowed(sw, no), false);
    assert.equal(barDue(sw, yes), false);
  }
});

test('without a choice the site measures as before only while the switch is known to be off', () => {
  assert.equal(measurementAllowed({ enabled: false, source: 'read' }, null), true);
  assert.equal(measurementAllowed({ enabled: false, source: 'cache' }, null), true);
  assert.equal(measurementAllowed({ enabled: false, source: 'none' }, null), false);
  assert.equal(measurementAllowed({ enabled: true, source: 'read' }, null), false);
  assert.equal(barDue({ enabled: true, source: 'read' }, null), true);
  assert.equal(barDue({ enabled: false, source: 'read' }, null), false);
});

test('the switch: this visit\'s answer, else the last one this browser saw, else off and unknown', () => {
  assert.deepEqual(resolveSwitch(true, 'false'), { enabled: true, source: 'read' });
  assert.deepEqual(resolveSwitch(null, 'true'), { enabled: true, source: 'cache' });
  assert.deepEqual(resolveSwitch(null, 'junk'), { enabled: false, source: 'none' });
});

test('a stored choice counts only for this sentence\'s version', () => {
  assert.deepEqual(parseDecision(serializeDecision(true, new Date('2026-12-09T10:00:00Z'))), yes);
  assert.equal(parseDecision(JSON.stringify({ ...yes, version: 'OLD' })), null);
  assert.equal(parseDecision(JSON.stringify({ ...yes, granted: 'yes' })), null);
  assert.equal(parseDecision('{'), null);
  assert.equal(parseDecision(null), null);
  assert.equal(DECISION_KEY, 'yikat:cerez:v3');
});

test('the switch is read from AppConfig on the PROD project in production, cached for five minutes', async () => {
  for (const [rows, expected] of [[[{ value: 'true' }], true], [[{ value: 'false' }], false], [[{ value: 'TRUE' }], false], [[], false]]) {
    const transport = answering(rows);
    assert.equal(await readLegalV3Enabled(production, transport.fetcher), expected);
    const [url, init] = transport.calls[0];
    assert.equal(url, 'https://dbannpdbhdvrxxxdbccj.supabase.co/rest/v1/AppConfig?select=value&key=eq.legal_v3_enabled');
    assert.deepEqual(Object.keys(init.headers).sort(), ['Authorization', 'apikey']);
    assert.deepEqual(init.next, { revalidate: LEGAL_STATE_REVALIDATE_SECONDS });
  }
  assert.equal(LEGAL_STATE_REVALIDATE_SECONDS, 300);
});

test('a deployment without an answer is null; mismatched or privileged configurations never call the database', async () => {
  for (const [body, status] of [['{"code":"x"}', 500], ['not json', 200], [{ value: 'true' }, 200]]) {
    assert.equal(await readLegalV3Enabled(production, answering(body, status).fetcher), null);
  }
  for (const overrides of [{ VERCEL_ENV: 'preview' }, { YIKAT_PARTNER_SUPABASE_URL: 'https://evil.example' }, { YIKAT_PARTNER_ANON_KEY: jwt('service_role') }, { YIKAT_PARTNER_ANON_KEY: '' }, { YIKAT_PARTNER_ANON_KEY: 'not-a-jwt' }]) {
    const transport = answering([{ value: 'true' }]);
    assert.equal(await readLegalV3Enabled({ ...production, ...overrides }, transport.fetcher), null);
    assert.equal(transport.calls.length, 0);
  }
});

test('a local or vercel-dev build has no switch: off, the site as it is today, no database call', async () => {
  for (const VERCEL_ENV of [undefined, '', 'development', 'constructor']) {
    const transport = answering([{ value: 'true' }]);
    assert.equal(await readLegalV3Enabled({ ...production, VERCEL_ENV }, transport.fetcher), false);
    assert.equal(transport.calls.length, 0);
  }
});

test('the layout mounts every measurement only inside the cookie bar', () => {
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  const inside = layout.slice(layout.indexOf('<CookieConsent>'), layout.indexOf('</CookieConsent>'));
  for (const tag of ['<Analytics />', '<ContactMeasurement', '<WebVitalsReporter />']) {
    assert.ok(inside.includes(tag), tag);
    assert.equal(layout.split(tag).length, 2, `${tag} once, inside the bar`);
  }
});
