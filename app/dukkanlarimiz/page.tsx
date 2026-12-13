import { JsonLd } from "@/components/discovery/shared";
import { siteConfig } from "@/lib/site";
import { pageMetadata, ORGANIZATION_ID, BUSINESS_ID, WEBSITE_ID } from "@/lib/discovery";
import { SiteShell } from "@/components/website/shared";
import { Shops } from "@/components/website/shops";
import { isGoogleReviewsDisplayEnabled } from "@/lib/server/google-reviews";

export const metadata = pageMetadata(
  "Dükkânlarımız | Yıkat",
  "Bakırköy dükkânımızın adresi, çalışma saatleri ve meydandan yürüyüş rotası. Caddebostan yakında.",
  "/dukkanlarimiz",
);

export default function ShopDirectory() {
  return (
    <SiteShell>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage",
        "@id": `${siteConfig.url}/dukkanlarimiz#webpage`,
        url: `${siteConfig.url}/dukkanlarimiz`, name: "Dükkânlarımız", inLanguage: "tr-TR",
        isPartOf: { "@id": WEBSITE_ID }, publisher: { "@id": ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList", numberOfItems: 1,
          itemListElement: [{ "@type": "ListItem", position: 1, item: { "@id": BUSINESS_ID } }],
        },
      }}/>
      <Shops googleReviewsEnabled={isGoogleReviewsDisplayEnabled()} />
    </SiteShell>
  );
}
