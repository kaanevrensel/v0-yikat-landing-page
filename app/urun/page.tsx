import { SiteShell } from "@/components/website/shared";
import { ProductPage } from "@/components/website/product";
import { ORGANIZATION_ID, WEBSITE_ID, discoveryMetadata } from "@/lib/discovery";
import { siteConfig } from "@/lib/site";
import { getCourierState } from "@/lib/commerce-state";

const description = "Yıkat’ı Android için Google Play’den, iPhone için App Store’dan indir. Ayakkabı temizleme hizmetini incele, siparişini uygulamadan takip et.";
export const metadata = discoveryMetadata("Yıkat Uygulaması: iPhone ve Android", description, "/urun");

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${siteConfig.url}/urun#webpage`,
  url: `${siteConfig.url}/urun`,
  name: "Yıkat Uygulaması: iPhone ve Android",
  description,
  inLanguage: "tr-TR",
  isPartOf: { "@id": WEBSITE_ID },
  publisher: { "@id": ORGANIZATION_ID },
  about: { "@id": ORGANIZATION_ID },
  significantLink: [siteConfig.iosApp.storeUrl, siteConfig.androidApp.storeUrl],
  // Official links identify the app without claiming a software rich result
  // (which would require a visible, rights-cleared app review or rating).
};
// Static page regenerated every five minutes: courier sentences follow the live switch.
export const revalidate = 300;

export default async function Product() {
  const courier = await getCourierState();
  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd).replace(/</g, "\\u003c") }} />
      <ProductPage courier={courier} />
    </SiteShell>
  );
}
