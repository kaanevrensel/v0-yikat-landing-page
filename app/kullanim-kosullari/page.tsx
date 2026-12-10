import { LegalTextPage, legalTextMetadata } from "@/components/legal/legal-text-page"

// Metin 1 (Sözleşme Seti v3.0). Bölüm A: Üyelik ve Uygulama Kullanımı (#bolum-a),
// Bölüm B: Dükkân Hizmet Koşulları (#bolum-b; the receipt QR and the shop's
// WhatsApp order message link here).

export const metadata = legalTextMetadata(
  "kullanim-kosullari",
  "Yıkat Kullanım Koşulları: uygulama üyeliği ve kullanımı (Bölüm A) ile dükkân hizmet koşulları (Bölüm B).",
)

export default function KullanimKosullariPage() {
  return <LegalTextPage slug="kullanim-kosullari" />
}
