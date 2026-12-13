import Image from "next/image"
import { ServiceArt } from "@/components/website/service-art"
import type { CareGuide } from "@/lib/discovery"
import { serviceBySlug } from "@/lib/services"

// Decorative material samples. Customer before/after cases remain separate and captioned.
export function CarePrint({ photo, guide }: { photo?: string; guide?: CareGuide }) {
  const textile = guide?.category === "Tekstil"
  const bedding = guide?.topic === "Ev tekstili"
  const service = guide?.service && serviceBySlug(guide.service.href.slice(1).split("#")[0])
  const kind = textile ? (bedding ? "hacimli" : "kiloyla") : "ayakkabi"
  const src = textile
    ? `/images/services/${kind}.png`
    : photo ?? service?.heroImg ?? "/images/services/sneaker-hero.webp"

  return <div className="care-print" aria-hidden="true">
    <div className="care-print-paper">
      <div className={textile ? "care-print-photo textile" : "care-print-photo"}>
        <Image src={src} alt="" fill loading="eager" sizes="(max-width: 680px) 48vw, (max-width: 1240px) 32vw, 390px" />
      </div>
      <svg viewBox="0 0 104 32" fill="none">
        <path d="M1 15q13-10 26 0t26 0 26 0 24 0M1 24q13-10 26 0t26 0 26 0 24 0" stroke="currentColor" strokeWidth="3" />
      </svg>
    </div>
    <div className="care-print-seal">
      <ServiceArt kind={kind}/>
    </div>
    <span className="care-lens" />
  </div>
}
