import { pageMetadata } from "@/lib/discovery";
import { SiteShell } from "@/components/website/shared";
import { PartnersPage } from "@/components/website/partners";
export const metadata = pageMetadata(
  "İş Ortağı Ol | Yıkat",
  "Temizlik işletmeni Yıkat iş ortaklığı ağına taşı. Hizmetlerini anlat, iş ortaklığı için başvur.",
  "/partnerler",
);
export default function Partners() {
  return (
    <SiteShell>
      <PartnersPage />
    </SiteShell>
  );
}
