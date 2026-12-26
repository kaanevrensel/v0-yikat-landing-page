import type { ReactNode } from "react"
import Link from "@/components/site-link"
import { splitLegalReferences } from "@/lib/legal-routes"

// Yasal metin blokları — lib/legal-content.json'daki (yikat-app docs.ts'ten
// üretilen) tipli blokları /kvkk sayfasının görsel diline çevirir. Metin
// İÇERİĞİ burada asla yazılmaz/değiştirilmez: tek kaynak uygulamadaki
// docs.ts'tir, bu bileşen yalnız render eder. Metinde adı geçen diğer yasal
// belgeler (ör. "Kullanım Koşulları §7") bu sitedeki sayfalarına bağlanır;
// kelimeler değişmez (lib/legal-routes.ts).

export type LegalBlock =
  | { type: "part"; id: string; text: string }
  | { type: "section"; text: string; id?: string }
  | { type: "paragraph"; text: string; lead?: string }
  | { type: "label"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "steps"; items: { lead?: string; text: string }[] }
  | { type: "table"; columns: string[]; rows: string[][] }
  | { type: "rows"; rows: { label: string; value: string; field?: string }[] }
  | { type: "note"; text: string }
  | { type: "checklist"; items: string[] }

export function LegalBlocks({ blocks, currentHref }: { blocks: LegalBlock[]; currentHref?: string }) {
  return (
    <>
      {blocks.map((b, i) => (
        <LegalBlockView key={i} block={b} currentHref={currentHref} />
      ))}
    </>
  )
}

function LegalText({ text, currentHref }: { text: string; currentHref?: string }): ReactNode {
  return splitLegalReferences(text, currentHref).map((part, i) =>
    part.href ? (
      <Link key={i} href={part.href} className="font-medium text-foreground underline underline-offset-4">
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  )
}

function LegalBlockView({ block, currentHref }: { block: LegalBlock; currentHref?: string }): ReactNode {
  const text = (value: string) => <LegalText text={value} currentHref={currentHref} />
  switch (block.type) {
    case "part":
      // Sözleşme Seti v3.0: "Bölüm X" is the page's top-level heading and its anchor (#bolum-x).
      return (
        <h2 id={block.id} className="mt-16 scroll-mt-24 border-t border-border pt-8 text-2xl font-bold text-foreground sm:text-3xl">
          <a href={`#${block.id}`} className="hover:underline">
            {block.text}
          </a>
        </h2>
      )
    case "section":
      return block.id ? (
        <h3 id={block.id} className="mt-10 scroll-mt-24 text-lg font-semibold text-foreground sm:text-xl">
          {block.text}
        </h3>
      ) : (
        <h2 className="mt-10 text-xl font-semibold text-foreground sm:text-2xl">{block.text}</h2>
      )
    case "label":
      return <p className="mt-6 font-semibold text-foreground">{text(block.text)}</p>
    case "paragraph":
      return (
        <p className="mt-4">
          {block.lead ? <strong className="text-foreground">{block.lead} </strong> : null}
          {text(block.text)}
        </p>
      )
    case "steps":
      return (
        <ol className="mt-4 list-decimal space-y-2 pl-5">
          {block.items.map((item, i) => (
            <li key={i}>
              {item.lead ? <strong className="text-foreground">{item.lead} </strong> : null}
              {text(item.text)}
            </li>
          ))}
        </ol>
      )
    case "table":
      return (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead className="bg-card text-xs font-semibold tracking-wide text-foreground">
              <tr>
                {block.columns.map((column, i) => (
                  <th key={i} scope="col" className="border-b border-border px-3 py-2 align-bottom">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-b border-border last:border-b-0">
                  {row.map((cell, j) => (
                    <td key={j} className={`px-3 py-2 align-top${j === 0 ? " font-medium text-foreground" : ""}`}>
                      {j === 0 && block.columns[0] === "BÖLÜM" && /^[A-F]$/.test(cell) ? (
                        <a href={`#bolum-${cell.toLowerCase()}`} className="underline underline-offset-4">
                          {cell}
                        </a>
                      ) : (
                        text(cell)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case "bullets":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5">
          {block.items.map((item, i) => (
            <li key={i}>{text(item)}</li>
          ))}
        </ul>
      )
    case "rows":
      return (
        <div className="mt-4 space-y-1.5">
          {block.rows.map((row, i) => (
            <p key={i}>
              <strong className="text-foreground">{row.label}:</strong> {row.value}
            </p>
          ))}
        </div>
      )
    case "note":
      return (
        <div className="mt-4 rounded-xl border border-border bg-card p-4">
          <p>{text(block.text)}</p>
        </div>
      )
    case "checklist":
      return (
        <ul className="mt-4 space-y-2">
          {block.items.map((item, i) => (
            <li key={i}>{"☐ "}{text(item)}</li>
          ))}
        </ul>
      )
  }
}
