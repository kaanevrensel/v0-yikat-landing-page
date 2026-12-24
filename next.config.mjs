import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

// Sözleşme Seti v3.0 (9 Aralık 2026): the retired legal pages and where each one went
// (yikat-app docs.ts LEGACY_SITE_TARGETS, written into lib/legal-content.json by
// scripts/generate-legal-content.mjs).
const legalRedirects = JSON.parse(readFileSync(new URL("./lib/legal-content.json", import.meta.url), "utf8")).redirects

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  distDir: process.env.YIKAT_BUILD_DIR || ".next",
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  // Discovery pages use responsive delivery. Existing artwork and app screens
  // opt out per image to retain the owner's previously approved source quality.
  images: {
    unoptimized: false,
    // Keep a genuinely phone-sized candidate; Next's default starts at 640px.
    deviceSizes: [384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
  async redirects() {
    // Pivot: agregatör dönemi rotaları ana sayfaya (kalıcı — Next 308 döner, SEO'da 301 ile eşdeğer).
    // /iletisim listeden ÇIKTI (2026-08-27): iyzico üye işyeri incelemesi sitede iletişim
    // sayfası istiyor — artık gerçek bir sayfa (app/iletisim).
    const pivot = ["/hizmetler", "/nasil-calisir", "/sss"].map((source) => ({
      source,
      destination: "/",
      permanent: true,
    }))
    // Sözleşme Seti v3.0 (2026-12-09): 13 eski yasal metin 3 sayfaya indi. Eski adresler
    // (App Store, Google Play ve iyzico'da kayıtlı olanlar dahil: /gizlilik-politikasi, /kvkk,
    // /mesafeli-satis-sozlesmesi, /teslimat-ve-iade, /odeme-ve-guvenli-alisveris; ayrıca
    // /gizlilik ve /privacy) yeni metnin ilgili bölümüne 301 ile gider. Liste docs.ts'ten
    // üretilir (lib/legal-content.json `redirects`); burada elle adres yazılmaz.
    const legal = legalRedirects.map(({ source, destination }) => ({ source, destination, statusCode: 301 }))
    return [...pivot, ...legal, { source: "/partnerlik", destination: "/partnerler", permanent: true }, { source: "/partner-ol", destination: "/partnerler", permanent: true }]
  },
  async headers() {
    // Hero videosu yenilemede yeniden inmesin: immutable + 1 yıl (sahip şikayeti 2026-07-12:
    // refresh sonrası görsel döngü). public/ dosyaları hash'siz — video İÇERİĞİ değişirse
    // dosya ADI da değişmeli (örn. hero-scrub-v2.mp4), yoksa istemciler 1 yıl eskisini oynatır.
    return [
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Müşteri önce/sonra filmi izinle yayında: izin geri çekilirse dosya kaldırılır, bu yüzden
        // paylaşılan önbelleklerde 1 yıl kalmasın. Aynı anahtarı taşıyan sonraki kural öncekini ezer.
        source: "/videos/cases/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
      {
        // Aynı ziyaretçi görselleri her açılışta yeniden sormasın. Yayında görsel adresleri sürüm numarası
        // taşır (?dpl=…): değişen görsel yeni adresle gelir. Numarasız adresler (film posteri) bir günde yenilenir.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ]
  },
}

export default nextConfig
