"use client"

import { useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, Search, X } from "lucide-react"

type Entry = { title: string; slug: string; topic: string }

// Match dotted and dotless I, including queries from keyboards without Turkish keys.
function normalize(value: string) {
  return value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i")
}

export function GuideDirectory({ entries, intro, art, children }: {
  entries: Entry[]
  intro: ReactNode
  art: ReactNode
  children: ReactNode
}) {
  const [query, setQuery] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const words = normalize(query.trim()).split(/\s+/)
  const results = query.trim() ? entries.filter(({ title, topic }) => {
    const text = normalize(title + " " + topic)
    return words.every(word => text.includes(word))
  }) : null

  function reset() {
    setQuery("")
    input.current?.focus()
  }

  return <>
    <header className="discovery-heading care-cover guide-shelf">
      <div>
        {intro}
        <search className="guide-finder">
          <Search aria-hidden="true" size={23} />
          <input ref={input} type="search" value={query} aria-label="Rehberlerde ara" placeholder="Rehberlerde ara"
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => { if (event.key === "Escape") reset() }} />
          {query && <button type="button" aria-label="Aramayı temizle" onClick={reset}><X size={20} aria-hidden="true"/></button>}
          <span aria-hidden="true">{results?.length ?? entries.length} rehber</span>
        </search>
        <p role="status" className="sr-only">{results && `${results.length} rehber bulundu.`}</p>
      </div>
      {art}
    </header>
    {results ? <section className="guide-collection guide-results">
      <h2>{results.length ? "Arama sonuçları" : "Eşleşen rehber bulunamadı."}</h2>
      {results.length ? <ul>{results.map(g => <li key={g.slug}>
        <Link href={`/rehber/${g.slug}`} prefetch={false}>
          <div><h3>{g.title}</h3><p>{g.topic}</p></div><ArrowUpRight size={22} aria-hidden="true"/>
        </Link>
      </li>)}</ul> : <button type="button" className="discovery-inline-link" onClick={reset}>Tüm rehberlere dön</button>}
    </section> : children}
  </>
}
