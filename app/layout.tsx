import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { WebVitalsReporter } from "@/components/web-vitals-reporter"
import { ContactMeasurement } from "@/components/contact-measurement"
import { CookieConsent } from "@/components/cookie-consent"
import { contactPagePaths } from "@/lib/contact-measurement"
import { careGuides } from "@/lib/care-guides"
import { liveCasePaths } from "@/lib/customer-cases"
import { priceMenu, siteConfig } from "@/lib/site"
import { BUSINESS_ID, ORGANIZATION_ID, WEBSITE_ID } from "@/lib/discovery"
import legal from "@/lib/legal-content.json"
import "./globals.css"
import "./marketing.css"
import "./centered.css"
import "./editorial.css"
import "./objects.css"
import "./craft.css"
import "./experiences.css"
import "./discovery.css"
import "./waterline.css"

// Site yüzü: Bricolage Grotesque (SIL OFL 1.1, sahip kararı 2026-07-10 — her yerde).
// Değişken font: opsz ekseni küçük boyutlarda metin-optik kesim sağlar; latin-ext Türkçe için.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Yıkat | Ayakkabı temizliği ve bakım",
  description:
    "Yıkat’ın ayakkabı temizliği ve bakım hizmetlerini, uygulamasını ve dükkânlarını keşfet. Sneaker, süet, nubuk ve deri ayakkabılar için bakım önerilerine göz at.",
  keywords: [
    "ayakkabı yıkama bakırköy",
    "ayakkabı temizleme",
    "sneaker yıkama",
    "sneaker temizleme istanbul",
    "süet ayakkabı temizliği",
    "deri ayakkabı bakımı",
    "Yıkat",
  ],
  icons: {
    icon: [
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  alternates: { canonical: siteConfig.url },
  robots: { index: true, follow: true },
  verification: {
    google: [
      "STVQceqys-HuTc9IuB8MElUcaltLIoRKCwBQ-FkwUYA",
      "rJEiugQDezmZLCEBY3hXbFkFKyIcQW3heWUz3njtwos",
    ],
    other: { "msvalidate.01": "6573F2E41E63FCBCB097E4CCBBB288F7" },
  },
  openGraph: {
    type: "website",
    url: siteConfig.url,
    siteName: "Yıkat",
    locale: "tr_TR",
    title: "Yıkat | Ayakkabı temizliği ve bakım",
    description: "Yıkat’ın ayakkabı temizliği ve bakım hizmetlerini, uygulamasını ve dükkânlarını keşfet.",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Yıkat, Ayakkabı Yıkama Bakırköy" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yıkat | Ayakkabı temizliği ve bakım",
    description: "Yıkat’ın ayakkabı temizliği ve bakım hizmetlerini, uygulamasını ve dükkânlarını keşfet.",
    images: ["/images/og.jpg"],
  },
}

export const viewport: Viewport = {
  themeColor: "#269AFF",
  width: "device-width",
  initialScale: 1,
}

// The brand publishes the website and care guides. Only the operating branch
// owns the map, hours and local services. Keep the original branch ID stable.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: siteConfig.name,
  alternateName: ["Yikat", "Yıkat Ayakkabı Yıkama"],
  legalName: legal.company.legalName,
  url: siteConfig.url,
  logo: `${siteConfig.url}/images/yikat-logo-blue.png`,
  email: siteConfig.email,
  ...(siteConfig.socialLinks.instagram ? { sameAs: [siteConfig.socialLinks.instagram] } : {}),
}

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": BUSINESS_ID,
  parentOrganization: { "@id": ORGANIZATION_ID },
  name: `${siteConfig.name} ${siteConfig.address.district}`,
  alternateName: "Yıkat Ayakkabı Yıkama",
  legalName: legal.company.legalName,
  description:
    "Bakırköy Sakızağacı’nda sneaker, deri, süet ve nubuk ayakkabılar için temizlik ve bakım.",
  url: `${siteConfig.url}/bakirkoy-ayakkabi-temizleme`,
  telephone: siteConfig.phoneE164,
  email: siteConfig.email,
  image: `${siteConfig.url}/images/shop/bakirkoy-owner-202608.webp`,
  logo: `${siteConfig.url}/images/yikat-logo-blue.png`,
  // The visible menu lists dated base tariffs; no universal final quote is implied.
  hasMap: siteConfig.mapsPlaceUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.street,
    addressLocality: siteConfig.address.district,
    addressRegion: siteConfig.address.city,
    postalCode: siteConfig.address.postalCode,
    addressCountry: "TR",
  },
  openingHoursSpecification: siteConfig.hours.schedule.map((slot) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: slot.days,
    opens: slot.opens,
    closes: slot.closes,
  })),
  geo: {
    "@type": "GeoCoordinates",
    latitude: siteConfig.geo.latitude,
    longitude: siteConfig.geo.longitude,
  },
  // A physical shop is not a promise of city-wide collection.
  areaServed: { "@type": "AdministrativeArea", name: "Bakırköy" },
  // Kaynağı SSS'teki gerçek beyan ("Nakit ve kart geçerli") — uydurma veri değil.
  paymentAccepted: "Cash, Credit Card",
  currenciesAccepted: "TRY",
  // Categories come from the verified base menu. Numeric Offers remain omitted;
  // the final scope and charged amount are confirmed at acceptance.
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Ayakkabı Yıkama Hizmetleri",
    itemListElement: priceMenu.map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: `${p.category} Yıkama`, description: p.note },
    })),
  },
  ...(siteConfig.socialLinks.googleBusinessProfile ? { sameAs: [siteConfig.socialLinks.googleBusinessProfile] } : {}),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={`${bricolage.variable} font-sans antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c") }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "WebSite", "@id": WEBSITE_ID,
          name: "Yıkat", alternateName: ["Yikat", "yikat.tech"], url: siteConfig.url, inLanguage: "tr-TR",
          publisher: { "@id": ORGANIZATION_ID },
        }).replace(/</g, "\\u003c") }} />
        {children}
        {/* Sözleşme Seti v3.0: measurement runs only as the cookie bar allows (as before while legal_v3_enabled is off). */}
        <CookieConsent>
          <Analytics />
          <ContactMeasurement publicPaths={contactPagePaths(careGuides.map(guide => guide.slug), liveCasePaths())} />
          <WebVitalsReporter />
        </CookieConsent>
      </body>
    </html>
  )
}
