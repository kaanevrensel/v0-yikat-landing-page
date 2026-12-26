import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Sözleşme Seti v3.0 (2026-12-09): the generated legal content, the 301s built from it and the
// footer links that point into it. The wording itself is checked in yikat-app (docs.v3.test.ts);
// here only the site's side: three pages, anchors that exist, retired texts gone.

const legal = JSON.parse(readFileSync(new URL('../lib/legal-content.json', import.meta.url), 'utf8'));
const anchors = (slug) => legal.texts[slug].blocks.filter((b) => b.id).map((b) => b.id);
const exists = (href) => {
  const [path, anchor] = href.split('#');
  const slug = path.slice(1);
  if (!legal.texts[slug]) return false;
  return !anchor || anchors(slug).includes(anchor);
};

test('only the privacy text moves to 3.2, with its own date', () => {
  assert.deepEqual(legal.order, ['kullanim-kosullari', 'on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi', 'gizlilik-ve-kvkk']);
  assert.equal(legal.version, '3.1');
  assert.equal(legal.date, '23 Aralık 2026');
  for (const slug of legal.order) {
    const [version, date] = slug === 'gizlilik-ve-kvkk' ? ['3.2', '26 Aralık 2026'] : ['3.1', '23 Aralık 2026'];
    assert.equal(legal.texts[slug].version, version);
    assert.equal(legal.texts[slug].date, date);
    assert.equal(legal.texts[slug].subtitle, `Sürüm ${version} · Hazırlanma tarihi: ${date} · Yürürlük: yayımlandığı gün`);
    assert.deepEqual(legal.texts[slug].parts.map((p) => p.id), anchors(slug).filter((id) => /^bolum-[a-f]$/.test(id)));
  }
  assert.deepEqual(Object.keys(legal.docs), ['kvkkBasvuru']);
});

test('the retired payment model is gone from every published text', () => {
  const all = JSON.stringify({ texts: legal.texts, docs: legal.docs });
  assert.doesNotMatch(all, /provizyon/i);
  assert.doesNotMatch(all, /30 dakika/i);
  assert.deepEqual(all.match(/[Kk]apıda öde[^.]*\./g), ['Kapıda ödeme yoktur.']);
});

test('every retired page answers 301 to an anchor that exists', async () => {
  const sources = legal.redirects.map((r) => r.source).sort();
  // Spec change (OPS F12, 2026-12-09): /dukkan-kosullari is the short address on counter receipts and ready messages.
  assert.deepEqual(sources, ['/acik-riza-metni', '/dukkan-kosullari', '/gizlilik', '/gizlilik-politikasi', '/kart-saklama-metni', '/kvkk', '/mesafeli-satis-sozlesmesi', '/odeme-ve-guvenli-alisveris', '/privacy', '/teslimat-ve-iade']);
  for (const { source, destination } of legal.redirects) assert.ok(exists(destination), `${source} → ${destination}`);
  const { default: config } = await import('../next.config.mjs');
  const redirects = await config.redirects();
  for (const { source, destination } of legal.redirects) {
    assert.deepEqual(redirects.filter((r) => r.source === source), [{ source, destination, statusCode: 301 }]);
  }
});

test('footer legal links open the Bölüm Kaan named, and every anchor exists', () => {
  const footer = readFileSync(new URL('../components/website/shared.tsx', import.meta.url), 'utf8');
  const block = footer.slice(footer.indexOf('<div className="legal-links">'), footer.indexOf('</div>', footer.indexOf('<div className="legal-links">')));
  const links = Object.fromEntries([...block.matchAll(/<Link href="([^"]+)">([^<]+)<\/Link>/g)].map((m) => [m[2], m[1]]));
  assert.equal(links['Gizlilik'], '/gizlilik-ve-kvkk#bolum-a');
  assert.equal(links['Teslimat ve iade'], '/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-e');
  assert.equal(links['Ödeme'], '/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-f');
  for (const [name, href] of Object.entries(links)) {
    if (['/hesap-silme', '/iletisim'].includes(href)) continue;
    assert.ok(exists(href), `${name} → ${href}`);
  }
});

// The go-live gate (kaan-1210, TRAINB-GOLIVE.md): run with YIKAT_LEGAL_V3_GO_LIVE=1 before the PR is merged; it fails
// while the generated texts still carry one of Kaan's bracketed notes (Metin 3 Bölüm B madde 7 until the KVKK standard
// contracts are done).
test('go-live: no bracketed note is published', { skip: process.env.YIKAT_LEGAL_V3_GO_LIVE !== '1' }, () => {
  assert.deepEqual(JSON.stringify(legal.texts).match(/\[[A-ZÇĞİÖŞÜ][^\]]*\]/g), null);
});
