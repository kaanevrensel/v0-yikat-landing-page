// Public addresses of the legal texts on www.yikat.tech. One list drives the
// in-text cross-references (components/legal/legal-blocks.tsx) and the "other
// legal texts" navigation, so a document named in a contract always resolves to
// a page on this site. Never point these at app.yikat.tech.
//
// Sözleşme Seti v3.0 (9 Aralık 2026): three texts, one page each, every "Bölüm X"
// an in-page heading with the anchor #bolum-x. The KVKK application form is not
// part of the set and keeps its page. The retired pages answer 301 to the Bölüm
// that replaced them (next.config.mjs, from lib/legal-content.json `redirects`).

import legal from "@/lib/legal-content.json"

export type LegalRoute = {
  href: string
  /** Short label for navigation. */
  label: string
  /** Names the generated texts use when they refer to this document, longest first. */
  names: string[]
  /** Bölüm letters the text has (a, b, …); empty for a page without parts. */
  parts: string[]
}

type Slug = keyof typeof legal.texts

const textRoute = (slug: Slug, label: string): LegalRoute => ({
  href: `/${slug}`,
  label,
  names: [legal.texts[slug].heading],
  parts: legal.texts[slug].parts.map((part) => part.letter),
})

export const legalRoutes: LegalRoute[] = [
  textRoute("kullanim-kosullari", "Kullanım koşulları"),
  textRoute("on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi", "Ön bilgilendirme ve mesafeli hizmet sözleşmesi"),
  textRoute("gizlilik-ve-kvkk", "Gizlilik ve KVKK aydınlatma metni"),
  { href: "/kvkk-basvuru-formu", label: "KVKK başvuru formu", names: ["KVKK İlgili Kişi Başvuru Formu"], parts: [] },
]

/** Where a footer or a page links for one Bölüm: `/gizlilik-ve-kvkk#bolum-a`. */
export function legalSectionHref(slug: Slug, letter?: string): string {
  if (!letter) return `/${slug}`
  if (!legal.texts[slug].parts.some((part) => part.letter === letter)) throw new Error(`/${slug} has no Bölüm ${letter.toUpperCase()}`)
  return `/${slug}#bolum-${letter}`
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** Longest names first, so a long title wins over a shorter one inside it. */
const references = legalRoutes
  .flatMap((route) => route.names.map((name) => ({ name, route })))
  .sort((a, b) => b.name.length - a.name.length)

const SECTION = "Bölüm [A-F]\\b"
const referencePattern = new RegExp(`(${[...references.map((reference) => escape(reference.name)), SECTION].join("|")})`, "g")
const sectionPattern = new RegExp(`^${SECTION}$`)

/**
 * What may stand between a text's name and the Bölüm it names: a possessive ("'nin ", "’ndaki ",
 * "'nın " …) or a comma ("Kullanım Koşulları, Bölüm B, 7. madde" in Metin 2 Bölüm C madde 11).
 */
const POSSESSIVE = /^(['’][a-zçğıöşü]{1,6} |, )$/

export type LegalTextPart = { text: string; href?: string }

/**
 * Splits a legal sentence into plain text and references to other legal texts.
 * The wording is untouched. A text's name links to its page (not on its own page);
 * "Bölüm C" links to that Bölüm: of the text named just before it ("Gizlilik ve KVKK
 * Aydınlatma Metni'nin Bölüm C'si"), otherwise of the page being read, and only when
 * that text has such a Bölüm.
 */
export function splitLegalReferences(text: string, currentHref?: string): LegalTextPart[] {
  const current = legalRoutes.find((route) => route.href === currentHref)
  const pieces = text.split(referencePattern).filter(Boolean)
  const parts: LegalTextPart[] = []
  pieces.forEach((piece, i) => {
    if (sectionPattern.test(piece)) {
      const letter = piece.slice(-1).toLowerCase()
      const named = i >= 2 && POSSESSIVE.test(pieces[i - 1]) ? references.find((r) => r.name === pieces[i - 2])?.route : undefined
      const owner = named ?? current
      parts.push(owner?.parts.includes(letter) ? { text: piece, href: `${owner === current ? "" : owner.href}#bolum-${letter}` } : { text: piece })
      return
    }
    const route = references.find((reference) => reference.name === piece)?.route
    parts.push(route && route.href !== currentHref ? { text: piece, href: route.href } : { text: piece })
  })
  return parts
}
