/**
 * Every website sentence that depends on the courier, in three wordings (same rule as
 * the app's courierCopy.ts): `on` while the courier runs, `off` while it does not, and
 * `unknown` when the switch could not be read, which claims neither state.
 * The state comes from lib/commerce-state.ts on the server; client components get it as a prop.
 *
 * On-state facts we may state: the courier picks up from the door and brings back in the
 * neighbourhoods we serve; the app says right away whether the courier can come to an
 * address; estimated delivery 4–5 days; app orders are paid by card. Never name districts,
 * fees, time windows or dates (the founder changes them in the admin panel), and never
 * promise same-day. Anyone can still bring shoes to the Bakırköy counter.
 */
export type CourierState = boolean | null

export function byCourier<T>(state: CourierState, on: T, off: T, unknown: T): T {
  return state === true ? on : state === false ? off : unknown
}

const OFF = "Şu an kuryeyle alım ve teslim yapmıyoruz."
const UNKNOWN = "Kuryeyle alım ve teslim şu an açık mı, uygulamada görebilirsin."
const ADDRESS_CHECK = "Adresini girdiğinde kuryenin gelip gelemeyeceğini uygulama hemen söyler."
const ESTIMATE = "Tahmini teslim 4–5 gün."

type Variants<T = string> = { on: T; off: T; unknown: T }

export const courierCopy = {
  /** /android "Uygulamada şimdilik neler var?": text before and after the "Bakırköy dükkânına" link. */
  androidApp: {
    on: [`Hizmetlere ve fiyatlara bakabilir, giriş yapıp uygulamayı gezebilirsin. Ayakkabı temizliği için uygulamadan sipariş de verebilirsin: kurye, hizmet verdiğimiz mahallelerde ayakkabılarını kapından alıyor, kapına getiriyor. ${ADDRESS_CHECK} İstersen ayakkabını `, " da getirebilirsin."],
    off: [`Hizmetlere ve fiyatlara bakabilir, giriş yapıp uygulamayı gezebilirsin. ${OFF} Ayakkabı temizliği için `, " gelebilirsin."],
    unknown: [`Hizmetlere ve fiyatlara bakabilir, giriş yapıp uygulamayı gezebilirsin. ${UNKNOWN} Ayakkabı temizliği için `, " da gelebilirsin."],
  } satisfies Variants<[string, string]>,
  androidAppLink: "Bakırköy dükkânına",

  /** /ayakkabi-temizleme FAQ "İstanbul’un her yerinden teslim alıyor musunuz?" */
  shoeHubFaq: {
    on: `Kurye, hizmet verdiğimiz mahallelerde ayakkabını kapından alıp kapına getiriyor. Siparişi uygulamadan verirsin; adresini girdiğinde kuryenin gelip gelemeyeceğini uygulama hemen söyler. ${ESTIMATE} İstersen ayakkabını Bakırköy Sakızağacı’ndaki dükkâna bırakıp buradan da teslim alabilirsin. Kargo göndermeden önce kabul koşullarını doğrudan dükkânla netleştir.`,
    off: `${OFF} Ayakkabını Bakırköy Sakızağacı’ndaki dükkâna bırakıp buradan teslim alabilirsin. Kargo göndermeden önce kabul koşullarını doğrudan dükkânla netleştir.`,
    unknown: `${UNKNOWN} Ayakkabını Bakırköy Sakızağacı’ndaki dükkâna bırakıp buradan da teslim alabilirsin. Kargo göndermeden önce kabul koşullarını doğrudan dükkânla netleştir.`,
  } satisfies Variants,

  /** /bakirkoy-ayakkabi-temizleme FAQ "Kapıdan alım veya kargo ile gönderebilir miyim?" */
  bakirkoyFaq: {
    on: `Kapıdan alım var. Uygulamadan sipariş verdiğinde kurye, hizmet verdiğimiz mahallelerde ayakkabını kapından alıp kapına getiriyor. ${ADDRESS_CHECK} ${ESTIMATE} Dükkâna bırakıp dükkândan teslim almak da olur. Kargo göndermeden önce kabul koşullarını WhatsApp’tan netleştir.`,
    off: `${OFF} Ayakkabını dükkâna bırakıp dükkândan teslim alabilirsin. Kargo göndermeden önce kabul koşullarını WhatsApp’tan netleştir.`,
    unknown: `${UNKNOWN} Ayakkabını dükkâna bırakıp dükkândan teslim almak da olur. Kargo göndermeden önce kabul koşullarını WhatsApp’tan netleştir.`,
  } satisfies Variants,

  /** /bakirkoy-ayakkabi-temizleme walking-route section, the sentence after the address. */
  bakirkoyRoute: {
    on: "Gelmen zorsa uygulamadan sipariş verebilirsin; kurye, hizmet verdiğimiz mahallelerde ayakkabını kapından alıp kapına getiriyor.",
    off: "Şu an kuryeyle alım ve teslim yapmıyoruz; ayakkabını dükkâna bırakıp buradan teslim alabilirsin.",
    unknown: "Ayakkabını dükkâna bırakıp buradan teslim alabilirsin.",
  } satisfies Variants,

  /** /urun phone walkthrough (components/website/app-stage.tsx). */
  productAvailability: {
    on: "Fiyatı gör, alım saatini seç. Hizmet verdiğimiz mahallelerde ayakkabını kapından alıp temizleyelim, yine kapına getirelim.",
    off: `${OFF} Fiyatları uygulamada inceleyip ayakkabını Bakırköy dükkânına getirebilirsin.`,
    unknown: "Ayakkabının fiyatını gör, adresine kurye gelip gelmediğini kontrol et. Temizlenince ilk fotoğrafınla karşılaştır.",
  } satisfies Variants,

  /** Shoe ticket on the homepage. */
  homeShoeNote: {
    on: "Uygulamadan sipariş verirsen kurye, hizmet verdiğimiz mahallelerde ayakkabını kapından alıp kapına getiriyor. İstersen Bakırköy dükkânına da getirebilirsin.",
    off: `Ayakkabını Bakırköy dükkânına getirebilirsin. ${OFF}`,
    unknown: `Ayakkabını Bakırköy dükkânına getirebilirsin. ${UNKNOWN}`,
  } satisfies Variants,

  /** /urun FAQ "Adresime hizmet geliyor mu?" */
  productAddressFaq: {
    on: `Hizmet verdiğimiz mahallelerde kurye ayakkabını kapından alıp kapına getiriyor. ${ADDRESS_CHECK} ${ESTIMATE} Kuru temizleme, ütü, çamaşır ve yorgan hizmetleri hazırlanıyor.`,
    off: `${OFF} Ayakkabı temizliği için Bakırköy dükkânına gelebilirsin. Kuru temizleme, ütü, çamaşır ve yorgan hizmetleri hazırlanıyor.`,
    unknown: `${UNKNOWN} Ayakkabı temizliği için Bakırköy dükkânına da gelebilirsin. Kuru temizleme, ütü, çamaşır ve yorgan hizmetleri hazırlanıyor.`,
  } satisfies Variants,

  /** /urun FAQ "Üye olmadan inceleyebilir miyim?" (app orders are courier orders). */
  productBrowseFaq: {
    on: "Evet. Hizmetlere ve fiyatlara üye olmadan göz atabilirsin. Sipariş vermek ve siparişlerini takip etmek için giriş yapman yeterli.",
    off: "Evet. Hizmetlere ve fiyatlara üye olmadan göz atabilirsin. Mevcut siparişlerini giriş yaparak takip edebilirsin.",
    unknown: "Evet. Hizmetlere ve fiyatlara üye olmadan göz atabilirsin. Mevcut siparişlerini giriş yaparak takip edebilirsin.",
  } satisfies Variants,

  /** /urun FAQ "Alım ve teslim zamanı nasıl belirleniyor?" */
  productTimingFaq: {
    on: `Alım gününü ve saat aralığını sipariş verirken uygulamadan seçersin; gün ve saatler adresine göre gösterilir. ${ESTIMATE} Sayfadaki akış, uygulamanın işleyişini anlatan bir örnektir.`,
    off: `${OFF} Ayakkabını Bakırköy dükkânına getirdiğinde teslim zamanını birlikte netleştiririz. Sayfadaki akış, uygulamanın işleyişini anlatan bir örnektir.`,
    unknown: "Kuryeyle alımda gün ve saat aralığını uygulamadan seçersin; dükkâna getirdiğinde teslim zamanını birlikte netleştiririz. Sayfadaki akış, uygulamanın işleyişini anlatan bir örnektir.",
  } satisfies Variants,
}
