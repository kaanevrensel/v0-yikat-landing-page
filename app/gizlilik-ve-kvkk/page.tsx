import { LegalTextPage, legalTextMetadata } from "@/components/legal/legal-text-page"

// Metin 3 (Sözleşme Seti v3.0). Bölüm A Gizlilik Politikası (footer "Gizlilik"; the
// privacy URL registered at App Store Connect and Google Play redirects here),
// B KVKK Aydınlatma Metni, C İzne Bağlı İşlemler, D Uygulama İzinleri ve Çerezler,
// E Kısa sürümler. It covers www.yikat.tech too (Bölüm B madde 1 and 12), so the
// site-only notice the old /kvkk page carried is gone.

export const metadata = legalTextMetadata(
  "gizlilik-ve-kvkk",
  "Yıkat Gizlilik ve KVKK Aydınlatma Metni: gizlilik politikası, KVKK aydınlatma metni, izne bağlı işlemler, uygulama izinleri ve çerezler.",
)

export default function GizlilikVeKvkkPage() {
  return <LegalTextPage slug="gizlilik-ve-kvkk" />
}
