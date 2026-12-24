# CLAUDE.md

## What is true now, December 22 2026

The public website of **Yıkat**: the Bakırköy shoe-cleaning shop and its app. All UI copy is Turkish.

- Only shoe care is available; the other four services are marked as coming soon. Customers walk into the shop, or order in the app with courier pickup (live since December 2). The site takes no orders. It leads to the app stores, WhatsApp, directions and the partner application.
- The shop: Sakızağacı Mahallesi İskele Caddesi No:15-B, Bakırköy. Monday to Saturday 08:30–20:30, Sunday 10:00–20:30. `lib/site.ts` holds the address, hours, pin, links and base prices (`priceMenu`: Bez 400, Deri 650, Süet 750, Bot 900 TL). Change a shop fact there, never in a page.
- Navigation: Ana sayfa `/`, Ürün `/urun`, Dükkânlarımız `/dukkanlarimiz`, İş ortakları `/partnerler`.
- `PRODUCT.md` is the current brief. The dated sections below record how the site got here. Where one disagrees with this section, `PRODUCT.md` or the code, it is history.

## Courier copy follows the live switch, December 2 2026

The courier went live on 2 Dec 2026: app orders are courier-only, and the Bakırköy counter still takes walk-ins. Every courier sentence lives in `lib/courier-copy.ts` in three wordings: on, off, and unknown (claims neither state). Server pages read the switch with `getCourierState()` from `lib/commerce-state.ts`: the public RPC `get_commerce_capabilities` → `data.courierEnabled`, PROD in production, TEST in previews, `null` locally and in tests. These pages export `revalidate = 300`, so they stay ISR. Client components get the state as a prop. Never type the state into a page. Never name districts, fees, time windows or dates (the founder changes them in the admin panel), and never promise same-day. Two guides (`ayakkabi-kuru-temizlemeye-verilir-mi`, `ayakkabi-temizleme-fiyati-neye-gore-belirlenir`) still say doorstep pickup has not started; fix them through the content converter, not by hand. `node --test tests/commerce-state.test.mjs` checks the helper and the wordings.

## Guide content batch, November 2 2026

Read [docs/seo/2026-11-02-rehber-content-batch.md](docs/seo/2026-11-02-rehber-content-batch.md). Guides live one per file in `lib/guides/`, generated with `lib/guides/index.ts` and `lib/care-sources.ts` by the content converter from reviewed JSON; never edit their text by hand. Every guide has a topic; /rehber is one URL with topic sections and anchors, no topic/tag/category URLs, nothing above the H1. Guide lastmod is `updated ?? published`, with no sitewide floor; link-only edits move no dates. `node --test tests/*.test.mjs` checks the guide data without a browser.

## Android public distribution, December 15, 2026

Google Play now serves the public Android app. Use siteConfig.androidApp.storeUrl for the unmodified com.yikat.tech listing and siteConfig.iosApp.storeUrl for iPhone. The shared download dialog, product FAQ, contact links, social metadata and server-rendered WebPage and ContactPage records must agree. Preserve both direct destinations without JavaScript on the help and product pages. The site does not link to the customer web app.

Keep /android as a direct Google Play download page for the QR cards in circulation. The permanent address and historical asset paths are in lib/android.ts. The printed code points to the site. Do not add group registration or opt-in back. The page stays noindex because /urun is the indexed product page. The courier sentence remains linked to the public switch. The website serves the unmodified Turkish digital badge from Google's Partner Marketing Hub, asset 781efdeb-ebfc-4eb2-ad84-49c87180e9f5.

## Search growth, October 15 2026

The main cleaning hub includes an accessible, local-only material/condition guide. The printable care card is generated from checked-in licensed fonts, the actual logo and `lib/site.ts`; see `docs/seo/2026-10-15-care-card.md`. Preserve its source boundaries and regenerate it when shop facts change.

Search audit/scorecard commands and interpretation limits are in `docs/seo/2026-10-15-search-measurement.md`. Run `node --test tests/search-tools.test.mjs` for their independent Node tests. Keep raw Search Console exports and provider receipts outside git. Published source, provider acceptance, indexing and ranking remain separate states.

## Google reviews foundation, October 15, 2026

Read [docs/seo/2026-10-15-google-reviews-plan.md](docs/seo/2026-10-15-google-reviews-plan.md) before activating the review panel. It is disabled by default. API approval, authorized offline OAuth, exact API location/Place ID verification and public-display rights are all required. The current Google link remains unchanged while off. Credentials stay server-only; no review data is stored persistently, no review responses are posted and no own-business AggregateRating schema is generated. API access approval alone is not public-display clearance.

## Current release context, October 15, 2026

The isolated `feat/visibility-20261015` branch implements Kaan’s October 12 corrections and Emre’s October 15 visibility brief. Read [docs/seo/2026-10-15-visibility-plan.md](docs/seo/2026-10-15-visibility-plan.md) for scope and evidence. Historical sections below describe older designs; current code and PRODUCT.md govern active surfaces.

- Public brand is Yıkat. Hours: Monday–Saturday 08:30–20:30; Sunday 10:00–20:30. Tax number: 3830369314, sourced from the canonical app legal document.
- Only Bakırköy shoe cleaning is operating. Four textile services are upcoming (courier collection was too, until December 2). Home has a concise local heading, address and hours, preserving the five service illustrations.
- Legal pages are generated with `node scripts/generate-legal-content.mjs /absolute/path/to/yikat-app/mobile/src/features/legal/docs.ts`. This includes KVKK and all named legal references; the website-specific KVKK section describes actual site processing. Cancellation and wallet rules remain unchanged.
- Google Maps and Instagram identities are verified in the managed business profile. Do not fabricate reviews, ratings or customer photo permission.
- `IMG_2785.MOV` is the verified drying cabinet footage. Its immutable derivative is documented in `docs/design/2026-10-15-care-assets.md`.
- The discovery hub has 19 sourced guides. New guides use their actual publication dates. Do not create location permutations for services we do not provide.
- Tests use a freshly built production server, with `YIKAT_TEST_PORT=3216 pnpm test --workers=2` for this isolated checkout. They deliberately refuse to reuse an unknown server.


This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Search discovery expansion — October 10, 2026

- Owner requested local/general SEO and AI discovery. Implementation and research:
  `docs/seo/2026-10-10-search-program.md` and the adjacent priority keyword CSV.
- New public destinations: `/bakirkoy-ayakkabi-temizleme`, `/ayakkabi-temizleme`,
  `/rehber` and nineteen statically generated `/rehber/[slug]` guides (eight added October 15). Three existing
  material-service URLs use the same current shell. Preserve the three primary nav links.
- Kaan corrected the earlier hours on October 12, reconfirmed October 15: **Monday–Saturday 08:30–20:30, Sunday 10:00–20:30**. Older daily 10:00–22:00 notes are superseded. Google Maps identity and exact pin were checked
  live. Collection zones remain paused; no blanket same-day or citywide promises.
- Discovery content lives in `lib/care-guides.ts`, `lib/discovery.ts`,
  `components/discovery/`, `lib/services.ts` and scoped `app/discovery.css`.
  Keep visible answers/citations/server HTML, distinct self-canonicals, accurate
  dates and schema parity. Do not invent prices, reviews or service availability.
- Both Google URL-prefix Search Console and Bing Webmaster ownership are verified.
  Existing Google profile management and Apple Business sign-in await Kaan's help.
  Never create a duplicate place or call a submission proof of indexing/ranking.
- IndexNow: `node scripts/submit-indexnow.mjs /changed/path` checks live URLs/key
  without submission; add `--submit` only after the actual release is verified.
- Discovery photos use responsive Next image delivery. Existing Home/Product
  artwork and app screens retain explicit `unoptimized` props to preserve the
  approved source delivery. This supersedes the historical global image setting.
  See `docs/seo/2026-10-10-mobile-media.md`.
- Quality: lint/typecheck/build pass; full CI now has 48 passing tests. CI retains
  the two-worker gate; local multiworker teardown can hang for five minutes.

## Discovery layout refinement — October 10, 2026

- Owner requested no visible breadcrumb trails or repeated labels on search pages.
  Keep the hero near the navigation and prose/FAQ/related sections on one left edge.
- Photo enquiries carry only the public page URL in the editable WhatsApp message.
  Preserve accurate shop details, source citations and search metadata.
- All 17 discovery routes have phone/tablet/desktop alignment and accessibility
  checks, including label-in-name. See `docs/seo/2026-10-10-discovery-layout.md`.

## Active website redesign — October 10, 2026

This section supersedes the July pivot descriptions below. The owner explicitly authorized committing, pushing and publishing the reviewed redesign on October 10. The user requested a website version of the current app with Home, Product and Partners pages; the iOS app is live and Android has no announced date. App collection is currently paused; keep WhatsApp and shop directions usable.

- Local checkout: `/Users/emrebenian/Developer/yikat-website-local`, branch `design/website-20261007`. The cloud-backed original was preserved because several files were offloaded.
- Run `pnpm dev:local` for `http://127.0.0.1:3210`. Tests build into `.next-test` and serve on port 3211, independently of the preview.
- Main routes: `/`, `/urun`, `/partnerler`. Shared navigation contains only those three. Existing service, legal, contact and account-deletion routes remain accessible.
- Active website components: `components/website/*`. Styling loads `globals.css`, `marketing.css`, `centered.css`, `editorial.css`, `objects.css`, `craft.css`, then `experiences.css`. Original app artwork is in `public/images/services/`.
- Latest copy direction: no visible homepage slogan; service choices lead. Center the marketing text. Use natural Turkish sentences, not successive one-word slogans separated by periods. Keep “yıkat” as an action.
- October 9 steering: text adds friction. Home now starts with the five original service images as working buttons; all choices fit in the first screen. A selection opens a short native action sheet. The earlier illustrated cleaning-scene demonstration is preserved in source but unmounted; the later owner request adds a separate real workshop process section. Keep Home copy brief and preserve the original liquid-glass navbar and the three page routes.
- October 10 refinement: service labels are visibly raised button pills with a next-step chevron. Partner hero uses the owner's supplied “Verdiğin hizmeti…” copy; remove the old headline, panel caption and three-step introduction. The form heading is “Başvur”, without the paragraph or preview banner. Development receipts explain local-only storage; published receipts confirm submission only after the intake system returns an application ID.
- Latest October 10 steering supersedes the finite/pointer-only background: Home now has continuously deforming water and rising soap lenses, also on touch. Canvas is capped at 30fps and 1.5 DPR; reduced motion is still, hidden/offscreen work pauses, and SVG remains the no-JS/context fallback. New original artwork and components: seven care glyphs, storefront, folded real map, perforated service ticket, time dial, care-stage rail, and asymmetric partner map/workboard/calendar. See `app/craft.css`, `components/website/brand-art.tsx`, `partner-art.tsx` and `docs/design/2026-10-10-living-water-and-brand-components.md`. Keep copy sparse.
- Latest owner feedback: removed “Boşver, yıkat” from Home, Product closing, footer and metadata. Home has five new image_gen hero sculptures (`public/images/services/hero-v2/`); small-format original SVG service illustrations are in `service-art.tsx`, used for tickets, the Product page and Partners. Phone previews retain original app artwork. Home shop section uses an actual owner-uploaded August 2026 shop photograph; provenance is in `public/images/shop/SOURCE.md`. Contact links have raised surfaces and pressed states. Plan and prompt manifest: `docs/design/2026-10-10-service-art-families.md`, `assets-2026-10-10.json`.
- October 10 expansion supersedes visible Product/Partner opening headlines: both now lead with illustrated controls. Home has five sections: wider service hero with lower desktop contact buttons, a blue app pocket with a genuine published app screen, washing process with real shop footage, actual shop/map, and a separate partnership invitation. New camera/print, care parcel/tag and hanging rail mechanisms animate continuously while visible. Mobile Product controls sit above the phone. Kaan's shared Drive supplied a night shop photo and the walking-route film; the film loads only on request and pauses on close/hidden tab. Keep source/provenance in `public/images/shop/SOURCE.md`, and implementation notes in `docs/design/2026-10-10-visual-sections.md`. Do not add hero paragraphs back.
- Design history: `docs/design/2026-10-07-editorial-reset.md` and `docs/design/2026-10-07-centered-direction.md`. Product context: `PRODUCT.md`.
- `/api/partner-applications` validates same-origin requests, consent, contact fields, service choices and a honeypot. Local development saves isolated receipts under ignored `.local-data/partner-applications/`. Published environments call the existing `submit_partner_application` RPC using server-only `YIKAT_PARTNER_SUPABASE_URL` and `YIKAT_PARTNER_ANON_KEY`; never use a privileged key. Production targets the live system, Vercel previews target TEST. The RPC enforces duplicate/cooldown limits. No new database schema or email integration. See `docs/design/2026-10-10-production-release.md`.
- Preserve generated legal content and business contact data. No invented reviews, statistics, prices, guaranteed service areas or partner earnings. App download target is stored in `components/website/shared.tsx`.
- Quality gates: `pnpm lint`, `pnpm typecheck`, `pnpm test --workers=2`, plus browser inspection of the three new routes and local partner form. Test output and screenshots stay ignored.
- October 10 playback correction: the care film plays once with replay, resumes user-requested playback after an offscreen pause, and preserves manual pause. Product's four steps advance every 1.5 seconds with short transitions and an animated washer drum; the illustration itself controls visibility. Partner sequence timing stays unchanged. Home partnership CTA is “İşini büyüt”. See `docs/design/2026-10-10-playback-fixes.md`.

## The July 2026 shop page (history)

In July the site was a single page for the walk-in shop. The October redesign replaced it. The reasoning is in `docs/superpowers/specs/2026-07-05-ayakkabi-pivot-design.md` and `docs/superpowers/plans/2026-07-05-ayakkabi-pivot.md`; the hours, prices and "no app" rules in them no longer hold.

These files from that page are still in the repo, but nothing under `app/` imports them, so editing them changes nothing on the site: `blur-text`, `bubble-cursor`, `circular-text`, `coming-soon-band`, `faq-section`, `foam-divider`, `footer`, `footer-directions-link`, `hero-scroll-story`, `hero-scrub-video`, `how-it-works`, `magnet`, `motion-provider`, `navbar`, `price-menu`, `scroll-float-text`, `shiny-text`, `spotlight-card`, `value-band`, `visit-section`, `ui/accordion`, `ui/marquee`, `website/cleaning-scene`, `website/garment-scene` (all in `components/`).

## Working method (mandatory)

- **Use superpowers skills for every task**: brainstorming before any creative/feature work, writing-plans → executing-plans for multi-step work, test-driven-development where applicable, verification-before-completion before claiming done, requesting-code-review after major steps.
- **Design language**: all UI/visual/motion work goes through the `design-motion-principles` and `impeccable` skills. Invoke them before designing or changing any interface or animation.

## Commands

Package manager is **pnpm** (both lockfiles exist, but node_modules is pnpm-installed).

- `pnpm dev` — dev server
- `pnpm build` — production build, including the Next.js TypeScript gate. `ignoreBuildErrors` was removed in the 2026-09-05 audit. Keep `pnpm typecheck` as the fast standalone check and CI gate.
- Kalite kapıları GitHub Actions'ta da koşar (`.github/workflows/quality.yml`: lint+typecheck+node testleri+Playwright+yorum paneli testleri; push/PR). Yerelde: `pnpm lint` (ESLint 9 flat, next/core-web-vitals + jsx-a11y; `components/ui/**` bilinçle dışarıda; iki gerekçeli kural istisnası eslint.config.mjs'te), `pnpm typecheck`, `node --test tests/*.test.mjs`, `pnpm test` (Playwright + axe, sistem Chrome `channel`, port 3211 veya `YIKAT_TEST_PORT`; kendi `.next-test` derlemesini açar), `pnpm perf` (Lighthouse CI; `CHROME_PATH` ortam değişkeni ister; eşikler baseline-ratchet: LCP<5.5s, CLS<0.1, ağırlık<1MB, a11y≥95).

No env vars are needed to run the site locally. Published environments use server-only ones: `YIKAT_PARTNER_SUPABASE_URL` and `YIKAT_PARTNER_ANON_KEY` for the partner form, and the Google review settings, which stay off (see the October 15 section).

## Architecture

Next.js 16 App Router + React 19 + TypeScript (strict) + Tailwind CSS v4 + framer-motion. Path alias `@/*` → repo root.

- **Pages** are composed from `components/website/*` inside `SiteShell` (`components/website/shared.tsx`: navigation, footer, download dialog). Service pages use `components/service-page.tsx` with `lib/services.ts`; guides live in `lib/guides/`; legal pages are generated (see Known gotchas).
- **Internal links** use `components/site-link.tsx`, never `next/link` itself (`tests/site-link.test.mjs`): a page is fetched when somebody means to open it, not when its link comes into view. Give a page's main buttons `prefetch="auto"`: on a phone their pages are then there before the tap.
- **Data** comes from `lib/site.ts`. Directions, WhatsApp and phone links are measured through `lib/analytics.ts` and `lib/contact-measurement.ts`. The map image `public/images/map/dukkan-harita.webp` is a render of the real pin: make a new one if the pin moves, and keep its attribution.
- **API routes**: `/api/partner-applications` (the partner form), `/api/contact-counts` and `/api/legal-state`.
- **Old addresses** redirect in `next.config.mjs`; the legal ones come from `lib/legal-content.json`.

## SEO layout

- `app/layout.tsx` holds the default metadata, the OG image and the Organization, WebSite and `LocalBusiness` JSON-LD. `LocalBusiness` reads hours, pin and price categories from `lib/site.ts` and states no numeric offer: the final price is confirmed at acceptance.
- `geo` in `lib/site.ts` is the shop's real Google Maps pin, shared by the owner on July 11.
- `app/robots.ts` and `app/sitemap.ts` are dynamic. The sitemap's dates are kept by hand: change a page's date when its content really changes, never to the build date.
- Every page sets its own canonical, mostly through `pageMetadata()` in `lib/discovery.ts`. The home page uses the default in `app/layout.tsx`.

## Kopya sesi (sahip kuralı, 2026-07-11 — İHLAL ETME)

**"yıkat" marka adı bilinçli olarak emir kipinden seçildi** — kopyada YÜKLEM/eylem olarak kullanılır ("Sen yıkama, yıkat."). Marka adını özne-isim yapan kalıplar ("YIKAT yıkar", "YIKAT sizin için…") **yasak**; özne gerekiyorsa "biz/dükkânımız" kullanılır. Bu kural site, GBP, post — her kopya için geçerli.

## Design system

The live pages use the `--y-*` tokens in **`app/marketing.css`** and the stylesheets `app/layout.tsx` imports after it, in that order. Light-only.

- Palette: blue `#269AFF` (the app's brand blue) for fills and artwork, `#1A68C1` for actions and blue text, ink `#102C42`, muted `#526777`, cloud `#F3F8FF`, line `#DCE7EE`. The guide pages (`app/discovery.css`) set small blue text in `#1F5EB8`.
- `app/globals.css` (Tailwind v4 CSS-first: `@theme inline`, no tailwind.config) still carries the July palette: primary `#4A8CFF`, a `navy` token that is now `#2563EB`, accent `#E6F1FB`, radius base `0.875rem`. Only the legal pages' shell, the cookie bar, the payment band, the 404 page and `ui/button` still use it. New work takes the `--y-*` tokens.
- Typography (2026-07-10, sahip kararı): **Bricolage Grotesque** her yerde — `next/font/google` (`latin-ext`), değişken font (opsz/wdth/wght), `--font-bricolage` → `--font-sans`. SIL OFL 1.1 (lisans temiz). Inter kaldırıldı; gövde letter-spacing 0, h1–h4 600/-0.02em.
- MADE Okine Sans dosyaları SİLİNDİ (2026-07-12 sahip onayı; PERSONAL USE lisanslıydı ve public URL'den erişilebiliyordu — git geçmişinde durur). Site yüzü Bricolage Grotesque.

## Known gotchas

- **Account deletion (2026-09-05):** `/hesap-silme` is a public support-request page for Yıkat Gitsin / Yıkat, linked from the footer and sitemap. It opens an email to the support mailbox; it performs no privileged write. Handling and verification requirements are in `docs/account-deletion-support.md`. Preserve the distinction between requesting deletion, the 30-day cancellation window, and retained legal records.
- **Legal pages (Sözleşme Seti v3.0, 2026-12-09; replaces the 2026-08-27 setup):** three pages,
  `/kullanim-kosullari`, `/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi` and `/gizlilik-ve-kvkk`
  (`components/legal/legal-text-page.tsx`), plus the unchanged `/kvkk-basvuru-formu`, `/hesap-silme`
  and `/iletisim`. Every "Bölüm X" is an `<h2 id="bolum-x">`, every madde an `<h3 id="bolum-x-n">`.
  The words are **generated**: `node scripts/generate-legal-content.mjs <yikat-app checkout>` writes
  `lib/legal-content.json` from yikat-app `mobile/src/features/legal/docs.ts` (`LEGAL_TEXTS`); `--check`
  fails when they differ. NEVER edit legal text here. The retired pages (`/gizlilik-politikasi`, `/kvkk`,
  `/mesafeli-satis-sozlesmesi`, `/teslimat-ve-iade`, `/odeme-ve-guvenli-alisveris`, `/acik-riza-metni`,
  `/kart-saklama-metni`, `/gizlilik`, `/privacy`) answer 301 to their Bölüm; the list comes from docs.ts
  `LEGACY_SITE_TARGETS` through the JSON's `redirects` into `next.config.mjs`. App Store, Google Play
  and iyzico still hold some of those old URLs. Footer: Gizlilik = `/gizlilik-ve-kvkk#bolum-a`,
  Teslimat ve iade = `…sozlesmesi#bolum-e`, Ödeme = `…sozlesmesi#bolum-f` (Kaan). The künye (address,
  "Bakırköy V.D.") comes from docs.ts `COMPANY`, equal to `siteConfig.address.full`. The footer carries
  the "iyzico ile Öde" + Visa + Mastercard band (`components/payment-band.tsx`).
- `priceMenu` fiyatları canlı katalogla karşılaştırılmış baz ücretlerdir (`priceMenuVerifiedAt`); çocuk indirimi ve kampanya içermez. Katalog değişirse ikisini birlikte güncelle.
- Önce/sonra galerisi yalnız yayın izni incelenmiş gerçek vakalarla çalışır (`lib/customer-cases.ts`, `docs/seo/2026-11-06-before-after-gallery.md`). Yapay görsel kullanılmaz (sahip kararı, 2026-07-11).
- `images.unoptimized` artık `false`: Next görselleri optimize eder. Onaylı uygulama çizimleri kendi `unoptimized` ayarını korur.
- `/videos/*` bir yıl önbellekte kalır (`next.config.mjs` `headers()`): video değişirse dosya adı da değişmeli.
- `components/ui/` içinde yalnız `button` kullanılıyor. Paket yöneticisi yalnız pnpm.
- Mavi dolgu üstünde beyaz (`#269AFF`, eski `#4A8CFF`) 18px altı metinde WCAG AA'yı geçemez: küçük metinli dolgularda `#1A68C1` veya `#1F5EB8` kullanılır (owner-blockers #8'de sistemik karar bekliyor).
