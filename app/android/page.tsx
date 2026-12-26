import type { Metadata } from "next"
import Link from "@/components/site-link"
import Image from "next/image"
import { Mail } from "lucide-react"
import { DiscoveryShell } from "@/components/discovery/shared"
import { siteConfig } from "@/lib/site"
import { getCourierState } from "@/lib/commerce-state"
import { byCourier, courierCopy } from "@/lib/courier-copy"
import "@/app/local-growth.css"

// The printed card stays a utility. The indexed app description lives on /urun.
export const metadata: Metadata = {
  title: "Android için Yıkat’ı indir | Yıkat",
  description: "Yıkat’ı Google Play’den indir. Ayakkabı temizleme hizmetini, fiyatları ve siparişinin durumunu Android telefonundan takip et.",
  alternates: { canonical: "/android" },
  robots: { index: false, follow: true },
}

// Static page regenerated every five minutes: the courier sentence follows the live switch.
export const revalidate = 300

// Every external link opens a new tab; one shared visually hidden note tells
// screen-reader users so without changing the links' accessible names.
const newTabNote = "android-yeni-sekme"
const external = { target: "_blank", rel: "noopener noreferrer", "aria-describedby": newTabNote } as const

export default async function AndroidDownloadPage() {
  const { androidApp, iosApp } = siteConfig
  const courier = await getCourierState()
  const [beforeShopLink, afterShopLink] = byCourier(courier, courierCopy.androidApp.on, courierCopy.androidApp.off, courierCopy.androidApp.unknown)
  return <DiscoveryShell crumbs={[{ name: "Android uygulaması", path: "/android" }]}>
    <header className="discovery-heading android-heading">
      <h1>Android için Yıkat’ı indir</h1>
      <p className="discovery-answer">Ayakkabının fotoğrafını ekle, fiyatını gör ve siparişini telefonundan takip et.</p>
      <span id={newTabNote} className="sr-only">Bağlantı yeni sekmede açılır.</span>
      <a className="android-get" href={androidApp.storeUrl} {...external}>
        <Image unoptimized src="/images/app/google-play-tr.svg" alt="Google Play’den indir" width={239} height={71}/>
      </a>
      <p>iPhone kullanıyorsan <a className="android-ios" href={iosApp.storeUrl} {...external}>App Store’dan indir</a>.</p>
    </header>

    <section className="discovery-narrow android-section" aria-labelledby="neler-var">
      <h2 id="neler-var">Uygulamada neler var?</h2>
      <p>{beforeShopLink}<Link href="/bakirkoy-ayakkabi-temizleme">{courierCopy.androidAppLink}</Link>{afterShopLink}</p>
    </section>

    <section className="discovery-narrow android-section" aria-labelledby="destek">
      <h2 id="destek">Uygulama desteği</h2>
      <p>İndirirken ya da giriş yaparken takılırsan bize yazabilirsin.</p>
      <div className="discovery-actions">
        <a className="button secondary" href={`mailto:${siteConfig.email}?subject=${encodeURIComponent("Android uygulaması")}`}><Mail size={18} aria-hidden="true"/> E-postayla yaz</a>
      </div>
      <p><Link href="/gizlilik-ve-kvkk#bolum-a">Gizlilik Politikası</Link> ve <Link href="/gizlilik-ve-kvkk#bolum-b">KVKK Aydınlatma Metni</Link> üzerinden kişisel verilerinle ilgili bilgilere ulaşabilirsin.</p>
    </section>

    <section className="android-card" aria-labelledby="kart">
      <div className="android-qr">
        <Image src={androidApp.qr} alt="Bu sayfayı telefonda açan QR kod" width={240} height={240} unoptimized/>
      </div>
      <div>
        <h2 id="kart">Bilgisayardan mı bakıyorsun?</h2>
        <p>Telefonunun kamerasıyla bu kodu okut, sayfa telefonunda açılsın.</p>
        <a className="discovery-inline-link" href={androidApp.pdf} download>Tezgâh için indirme kartını al (PDF)</a>
      </div>
    </section>
  </DiscoveryShell>
}
