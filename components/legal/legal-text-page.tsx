import type { Metadata } from "next"

import { LegalBlocks, type LegalBlock } from "@/components/legal/legal-blocks"
import { LegalPageShell } from "@/components/legal/legal-page-shell"
import legal from "@/lib/legal-content.json"

// Sözleşme Seti v3.0 (9 Aralık 2026): one page per text. The words come from
// lib/legal-content.json (generated from yikat-app docs.ts); nothing here writes
// legal wording. Every "Bölüm X" renders as an <h2 id="bolum-x">, every madde as an
// <h3 id="bolum-x-n">, so footers, messages and old addresses can link to a Bölüm.

export type LegalTextSlug = keyof typeof legal.texts

export function legalTextMetadata(slug: LegalTextSlug, description: string): Metadata {
  return {
    title: `${legal.texts[slug].heading} - Yıkat`,
    description,
    alternates: { canonical: `https://www.yikat.tech/${slug}` },
  }
}

export function LegalTextPage({ slug }: { slug: LegalTextSlug }) {
  const doc = legal.texts[slug]
  const path = `/${slug}`
  return (
    <LegalPageShell title={doc.heading} subtitle={doc.subtitle} currentHref={path}>
      <nav aria-label="Bölümler" className="rounded-xl border border-border bg-card p-4">
        <h2 className="font-semibold text-foreground">{"Bölümler"}</h2>
        <ul className="mt-2 space-y-1">
          {doc.parts.map((part) => (
            <li key={part.id}>
              <a href={`#${part.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-foreground">
                {part.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <LegalBlocks blocks={doc.blocks as LegalBlock[]} currentHref={path} />
    </LegalPageShell>
  )
}
