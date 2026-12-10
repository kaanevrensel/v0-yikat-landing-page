import { LegalTextPage, legalTextMetadata } from "@/components/legal/legal-text-page"

// Metin 2 (Sözleşme Seti v3.0), approved before every order. Bölüm A Ön Bilgilendirme
// Formu, B Mesafeli Hizmet Sözleşmesi, C Hasar, Kayıp ve Tazmin Kuralları, D Ücret
// Tablosu, E Teslimat, İptal ve İade (footer "Teslimat ve İade"), F Ödeme ve Güvenli
// Alışveriş (footer "Ödeme"). The old /mesafeli-satis-sozlesmesi, /teslimat-ve-iade
// and /odeme-ve-guvenli-alisveris answer 301 to its Bölüm B, E and F.

export const metadata = legalTextMetadata(
  "on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi",
  "Yıkat Ön Bilgilendirme ve Mesafeli Hizmet Sözleşmesi: ön bilgilendirme formu, sözleşme, hasar ve tazmin kuralları, ücret tablosu, teslimat, iptal ve iade, ödeme ve güvenli alışveriş.",
)

export default function OnBilgilendirmeVeMesafeliHizmetSozlesmesiPage() {
  return <LegalTextPage slug="on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi" />
}
