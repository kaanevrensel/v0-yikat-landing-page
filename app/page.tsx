import { SiteShell } from "@/components/website/shared";
import { HomePage } from "@/components/website/home";
import { CaseProofLink } from "@/components/website/case-proof-link";
import { getCourierState } from "@/lib/commerce-state";

// Static page regenerated every five minutes: the shoe note follows the live courier switch.
export const revalidate = 300;

export default async function Home() {
  const courier = await getCourierState();
  return (
    <SiteShell home>
      <HomePage caseLink={<CaseProofLink />} courier={courier} />
    </SiteShell>
  );
}
