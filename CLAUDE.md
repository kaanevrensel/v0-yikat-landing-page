# CLAUDE.md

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
- Only Bakırköy shoe cleaning is operating. Four textile services and courier collection are upcoming. Home has a concise local heading, address and hours, preserving the five service illustrations.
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

## Historical July implementation context

## What this is

Single-page marketing site for **YIKAT**, a physical shoe-washing store (ayakkabı yıkama dükkanı) at Sakızağacı Mahallesi İskele Caddesi No:15-B, Bakırköy, İstanbul (address corrected 2026-08-26; the old "Cevizlik Mah. İskele Cd. No: 15C" wording lives only in history docs). All UI copy is Turkish. The store is walk-in only with same-day turnaround — there is no app, no online ordering, and no forms. Every conversion path is "get directions" or "call," not app download.

## Business context: master plan vs. current pivot

**Master plan (long-term, paused):** an app-first aggregator routing door-to-door orders (kapıdan alım, kapıya teslim) to vetted partner dry cleaners, covering five services (kuru temizleme, çamaşır, ütü, ayakkabı, hacimli tekstil) across İstanbul Anadolu Yakası. That build was fully removed from the working tree (see history below) but is **not cancelled** — it's represented on-site only by `components/coming-soon-band.tsx`.

**ACTIVE SHORT-TERM PIVOT (implemented July 2026):** the site IS now the single-page site of the physical shoe-washing store at Sakızağacı Mahallesi İskele Caddesi No:15-B, Bakırköy (European side — all old "Anadolu Yakası" positioning is gone). Rules locked in the approved spec (`docs/superpowers/specs/2026-07-05-ayakkabi-pivot-design.md`):

- Walk-in only, same-day turnaround ("aynı gün teslim" is THE value prop), open every day 09:00–20:00, cash+card.
- Zero old data: no Çekmeköy, no laundry-era stats (1.500+ orders etc.). Trust is value-prop based until real shoe-order numbers accumulate.
- The old aggregator site was removed (full rebuild decision by owner) — old pages/components/API routes live only in git history; old routes 301 to /. Legal pages (/kvkk, /mesafeli-satis-sozlesmesi) stay live with outdated text until the owner delivers new legal copy.
- Prices are placeholders (`price: null` in lib/site.ts priceMenu) until the owner delivers the menu.
- Master plan (app + aggregator) is NOT cancelled; it is represented on-site only by the coming-soon band.

The full task-by-task history of the pivot is in `docs/superpowers/plans/2026-07-05-ayakkabi-pivot.md`; the design rationale is in `docs/superpowers/specs/2026-07-05-ayakkabi-pivot-design.md`. Treat those as the detail source — this file stays a map.

## Working method (mandatory)

- **Use superpowers skills for every task**: brainstorming before any creative/feature work, writing-plans → executing-plans for multi-step work, test-driven-development where applicable, verification-before-completion before claiming done, requesting-code-review after major steps.
- **Design language**: all UI/visual/motion work goes through the `design-motion-principles` and `impeccable` skills. Invoke them before designing or changing any interface or animation.

## Commands

Package manager is **pnpm** (both lockfiles exist, but node_modules is pnpm-installed).

- `pnpm dev` — dev server
- `pnpm build` — production build, including the Next.js TypeScript gate. `ignoreBuildErrors` was removed in the 2026-09-05 audit. Keep `pnpm typecheck` as the fast standalone check and CI gate.
- Kalite kapıları GitHub Actions'ta da koşar (`.github/workflows/quality.yml`: lint+typecheck+Playwright; push/PR). Yerelde: `pnpm lint` (ESLint 9 flat, next/core-web-vitals + jsx-a11y; `components/ui/**` bilinçle dışarıda; iki gerekçeli kural istisnası eslint.config.mjs'te), `pnpm typecheck`, `pnpm test` (Playwright smoke + axe, sistem Chrome `channel`, port 3210), `pnpm perf` (Lighthouse CI; `CHROME_PATH` ortam değişkeni ister; eşikler baseline-ratchet: LCP<5.5s, CLS<0.1, ağırlık<1MB, a11y≥95).

No env vars are required — the `RESEND_API_KEY`-backed `/api/partner` route and its dependency were removed in the pivot (verify: `grep -r RESEND .` and `grep resend package.json` both come back empty).

## Architecture

Next.js 16 App Router + React 19 + TypeScript (strict) + Tailwind CSS v4 + shadcn/ui (new-york) + framer-motion. Path alias `@/*` → repo root.

**Routes**: `/` (ana tek-sayfa) + 3 hizmet sayfası (`/sneaker-yikama`, `/suet-nubuk-temizleme`, `/deri-ayakkabi-bakimi` — 2026-07-12 sahip onayıyla Faz 6 erken açıldı; veri `lib/services.ts`, şablon `components/service-page.tsx`; içerik yalnız doğrulanmış beyanlar + dürüst/hedged genel bilgiler, Service+Breadcrumb JSON-LD, fiyat = genel aralık) + `/kvkk`, `/mesafeli-satis-sozlesmesi`, özel `not-found`. Navbar anchor'ları kök-mutlak (`/#fiyatlar`) — hizmet sayfalarından da çalışır. All pre-pivot routes (`/hizmetler`, `/nasil-calisir`, `/partnerlik`, `/sss`, `/iletisim`) and `/api/*` were deleted; `next.config.mjs` 308-redirects the five old routes to `/`. There are no API routes and no forms anywhere in the app.

**`lib/site.ts`** is the single source of truth for site data: `siteConfig` (phone/email/address/hours/Maps deep links/geo coords + boş `socialLinks` — dolunca JSON-LD `sameAs` otomatik üretilir), `valueProps` (3 trust-band items, no numbers), `priceMenu` (array of `{ category, note, price }`; `price: null` renders as "Menü yakında"; LocalBusiness `hasOfferCatalog` da buradan türer, fiyatsız) ve `faqs` (9 items — accordion + FAQPage JSON-LD'nin TAMAMI, slice yok). Sahip girdisi bekleyen her şey `docs/superpowers/plans/owner-blockers.md`'de. iOS'ta yol tarifi `hooks/use-directions-url.ts` ile Apple Haritalar'a gider (hydration-güvenli). `whatsappHref` (wa.me) footer+visit'te izlenen linklerle kullanılır; ziyaret bölümündeki harita kartı GERÇEK statik harita görselidir (`public/images/map/dukkan-harita.webp`, Carto/OSM render — atıf kartın üstünde; pin değişirse yeniden üret). Favicon seti `public/icons/` (16→512 + apple-touch; eski v0 placeholder ikonları silindi). `lib/analytics.ts` re-exports `track` from `@vercel/analytics` as the one shared analytics helper (no gtag/GA anywhere in the site).

**Section components** (`components/*.tsx`, one per homepage section, composed in `app/page.tsx`): `navbar`, `hero-scroll-story`, `value-band`, `how-it-works`, `price-menu`, `visit-section`, `faq-section`, `coming-soon-band`, `foam-divider`, `footer`. All are `"use client"` except `footer.tsx`. `components/motion-provider.tsx` wraps the whole page in `<MotionConfig reducedMotion="user">` (framer-motion respects the OS reduced-motion setting globally). Cila paketi (2026-07-06): `blur-text`/`magnet`/`circular-text`/`spotlight-card`/`shiny-text`/`bubble-cursor`/`scroll-float-text` temiz-oda motion yardımcıları (React Bits lisansı MIT+Commons Clause olduğundan kaynak kopyalanmadı — dosya başlarında ilham atfı). Başlık reveal'leri BlurText'le, ana CTA'lar Magnet+cta-ripple ile sarılıdır. `CardSpotlight` yalnız 4 kartta (how-it-works ×3 + coming-soon navy kartı), `ShinyText` yalnız coming-soon rozetinde — RB fit analizinin (2026-07-06, çift-mercek adversarial doğrulama) onayladığı yerleşimler; başka bölüme yaymayın. `BubbleCursor` sahip kararıyla eklenen tek imleç-efekti istisnası (imleç oyuncakları kategorisi analizde reddedilmişti; baloncuk marka kimliği olduğu için fısıltı dozunda, `app/page.tsx`'te site-geneli): ~90px imleç yolu başına 1 baloncuk, tavan 10, yalnız ince-imleç+gerçek fare, reduced-motion'da yok — dozunu artırmadan önce spec'e bakın (`docs/superpowers/specs/2026-07-06-imza-motion-paketi-design.md`). Gelecek-koşullu adaylar: Count Up (yalnız gerçek sipariş rakamları birikip sahibi onaylayınca, value-band'e); Carousel/Stack notu önce/sonra bölümüyle birlikte kalktı (bölüm geri gelirse yeniden değerlendirilir). `coming-soon-band` artık akan şerit değil, master-plan uygulama teaser kartı (navy gradyan + süzülen telefon açılış mockup'ı, form yok). `components/ui/marquee.tsx` (Magic UI, MIT) vendorlandı ama şu an bağlı değil — kullanılmayan shadcn/ui iskelesi gibi ileride kullanılmak üzere duruyor. Navbar (2026-07-07): yüzen liquid-glass hap (PillNav konsepti, temiz-oda) — "blur-first, lens-enhancement" mimarisi (spec: `docs/superpowers/specs/2026-07-07-liquid-glass-navbar-design.md`): temel frost+rim+sheen her motorda; GERÇEK lensing (`components/liquid-lens.tsx`, SDF displacement haritası + `backdrop-filter: url()`) yalnız Chromium md+ — Safari/Firefox backdrop'ta SVG filtre çizmez ve Safari `@supports`'ta yanlış-pozitif verdiğinden kapı `navigator.userAgentData` motor tespitidir. `.liquid-glass` sınıfı reduced-transparency/contrast kemerlerini taşır (globals.css). Link grubunun arkasında TEK kalıcı vurgu hapı ölçülen konuma (x/width) spring'le kayar — hover/klavye odağı/aktif bölüm ve tıklama (optimistic aktif) dahil her geçiş kesintisizdir (IntersectionObserver bölümü doğrular; hero'da vurgu sönük); jel basış `motion-reduce`'ta kapalı; mobil menü hapın altına kopuk cam kart olarak açılır.

**Hero (`hero-scroll-story.tsx`)**: the 4-scene story (sokak → çamur → yıkat → temiz) is told with real Higgsfield composite keyframe photography (`public/images/hero/`, desktop+mobile WebP pairs) and an AUTOPLAYING looped video (`components/hero-scrub-video.tsx` exports `HeroAutoVideo`, `public/videos/hero-scrub.mp4`, ~12s/9.2MB, faststart) that starts playing **as soon as it can** (`canplay`, not `canplaythrough` — tam dosyayı beklemek mobil ağda uzun görsel döngü gösteriyordu; sahip geri bildirimi 2026-07-12: "direk video oynasın") on **ALL viewports** — 2026-07-12 sahip kararı: mobil de keyframe döngüsü değil videoyu oynatır, eski `md+` matchMedia kapısı kaldırıldı; görünürlük fiili oynatmaya bağlı (`playing`), autoplay reddinde donmuş kare keyframe'lerin üstünü örtmez; dikey ekranda `object-cover` merkez kırpımı 16:9 karenin ~500px'lik orta kolonunu gösterir ve ön ayakkabı 4 sahnede de o bantta (ffmpeg kare doğrulaması aynı gün), `object-position` gerekmez. **2026-07-12 sahip kararı: scroll-scrub tamamen kaldırıldı, hero otomatik akar** — section tek `h-dvh` ekran; tek doğruluk kaynağı aktif sahne indeksi. Video oynarken saat videodur (`timeToScene`: metin, sahne anlarının [0/4/8/12s] ortasında değişir). Üç hero modu (sahip, 2026-07-12: "açar açmaz video oynasın"): "bekleme" (ilk kare SABİT poster — kareler dönmez), "video", "dongu" (4sn keyframe crossfade — YALNIZ autoplay reddi/medya hatası/8sn bekleme aşımı fallback'i). CTA'lar hep görünür (son sahne beklenmez). `StaticHero` (reduced-motion fallback) renders the clean-shoe ("temiz") photo statically — autoplay da bu kapıya tabidir. `scroll-float-text.tsx` bu refaktörle bağsız kaldı (circular-text/marquee gibi vendored bekliyor). The Higgsfield asset phase is complete (plan: `docs/superpowers/plans/2026-07-05-hero-scrub-video.md`, production manifest: `docs/superpowers/plans/2026-07-05-hero-scrub-video-assets.md`).

## SEO layout

- Metadata lives in `app/layout.tsx`: Bakırköy-targeted title/description/keywords, OG/Twitter tags (`og:image` now set to `public/images/og.jpg`, a 1200×630 export of the keyframe-temiz hero photo), Google verification token, self-canonical to the homepage.
- `app/layout.tsx` also inlines a `LocalBusiness` JSON-LD block (with `@id`, `hasMap`, `address`, `openingHoursSpecification`, and `geo` coordinates) on every page. **The `geo` lat/long in `lib/site.ts` is an approximation — verify it against the store's real Google Maps pin before launch.**
- `app/page.tsx` inlines a separate `FAQPage` JSON-LD (`faqs`'ın TAMAMI, 9 madde) — homepage-only, not in the root layout. LocalBusiness şeması `paymentAccepted`/`currenciesAccepted`/`hasOfferCatalog` (fiyatsız) taşır; `sameAs` yalnız `socialLinks` dolunca üretilir. CWV telemetrisi `components/web-vitals-reporter.tsx` → `track()`.
- `app/robots.ts` and `app/sitemap.ts` are dynamic (no more static hand-maintained `public/robots.txt`/`public/sitemap.xml`); the sitemap lists `/`, `/kvkk`, `/mesafeli-satis-sozlesmesi`.
- `/kvkk` and `/mesafeli-satis-sozlesmesi` each set their own `alternates.canonical` (self-canonical, not inherited from root).

## Kopya sesi (sahip kuralı, 2026-07-11 — İHLAL ETME)

**"yıkat" marka adı bilinçli olarak emir kipinden seçildi** — kopyada YÜKLEM/eylem olarak kullanılır ("Sen yıkama, yıkat."). Marka adını özne-isim yapan kalıplar ("YIKAT yıkar", "YIKAT sizin için…") **yasak**; özne gerekiyorsa "biz/dükkânımız" kullanılır. Bu kural site, GBP, post — her kopya için geçerli.

## Design system

Active stylesheet is **`app/globals.css`** (Tailwind v4 CSS-first: `@theme inline`, no tailwind.config). **`styles/globals.css` is a dead legacy file — editing it does nothing.**

- Brand palette: primary `#4A8CFF`, navy `#042C53` (custom `bg-navy`/`text-navy-foreground` tokens — used by `footer.tsx`), accent `#E6F1FB`, muted/band `#F3F4F6`, text `#1F2937`, amber `#BA7517`. Radius base `0.875rem`. Light-only — no `.dark` palette is defined.
- Typography (2026-07-10, sahip kararı): **Bricolage Grotesque** her yerde — `next/font/google` (`latin-ext`), değişken font (opsz/wdth/wght), `--font-bricolage` → `--font-sans`. SIL OFL 1.1 (lisans temiz). Inter kaldırıldı; gövde letter-spacing 0, h1–h4 600/-0.02em.
- MADE Okine Sans dosyaları SİLİNDİ (2026-07-12 sahip onayı; PERSONAL USE lisanslıydı ve public URL'den erişilebiliyordu — git geçmişinde durur). Site yüzü Bricolage Grotesque.
- Recurring visuals: rounded-full pill CTAs, rounded-2xl/3xl cards, the hero's 4-scene Higgsfield keyframe photography + autoplay hero video (tüm ekranlar), amber-accented value-band icons. globals.css ayrıca marquee keyframe'lerini ve `.cta-ripple` utility'sini içerir.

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
- `priceMenu` prices in `lib/site.ts` are all `price: null` placeholders ("Menü yakında") until the owner delivers the real price list.
- Önce/sonra bölümü ("Farkı kendin gör", #sonuclar) SAHİP KARARIYLA TAMAMEN KALDIRILDI (2026-07-11): bileşen+AI görselleri silindi, nav linki çıkarıldı. Gerçek müşteri fotoğrafları birikirse bölüm sıfırdan tasarlanır (owner-blockers #6). `circular-text.tsx` bu yüzden bağsız — marquee gibi vendored bekliyor.
- `images.unoptimized: true` in next.config.mjs is deliberate (kept from the pre-pivot config). Hero sahne görselleri `<picture>` art-direction ile tek varyant indirir. Hero videosu ORİJİNAL kalitede (1920×1080, 9.2MB — sahip kararı 2026-07-08: kalite > ağırlık; sıkıştırma denemesi geri alındı), `src` SSR HTML'de gömülüdür — indirme HTML parse'ta başlar, hydration/`load` beklenmez (eski window-load kapısı sahip kararıyla kaldırıldı, 2026-07-12: video LCP'den öncelikli) ve video MOBİLDE DE oynar (9.2MB mobil veri maliyeti bilinçli kabul — video oynayana dek ilk keyframe SABİT poster, dosya faststart olduğundan `canplay` ilk saniyeler inince gelir; ayrı 9:16 mobil video varyantı YOK, merkez kırpım yeterli). `/videos/*` next.config.mjs `headers()` ile immutable+1yıl cache'lidir: video İÇERİĞİ değişirse dosya ADI da değişmeli (yoksa istemciler 1 yıl eskisini oynatır). Mobil keyframe'ler Higgsfield outpaint+downscale ile 9:16 1170×2096 (ayakkabı kadraja tam sığar, retina-net) — video devreye girince kadraj outpaint görsele göre bir kez daralır (kabul edilen geçiş); sahne metni okunabilirliğini her ekranda sahne-bazlı yumuşak text-shadow ışıması taşır (2026-07-12: cam kart çerçevesi de harf konturu da denendi, ikisi de sahip kararıyla geri alındı — yeniden önermeyin).
- `components/ui/` budandı (2026-07-08): yalnız `button`/`accordion` kullanımda + `marquee` bilinçli vendorlu; `styles/globals.css`, `use-toast`, `theme-provider` ve ~25 kullanılmayan paket silindi, npm lockfile kaldırıldı (pnpm tek yönetici).
- Marka mavisi `#4A8CFF` + beyaz, 18px altı metinde WCAG AA'yı geçemez — küçük metinli dolgularda `#1f5eb8` kullanılır (owner-blockers #8'de sistemik karar bekliyor).
