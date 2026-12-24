"use client"

import Image from "next/image"
import Link from "@/components/site-link"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { useState } from "react"
import type { CustomerCase } from "@/lib/customer-cases"

type Pair = Pick<CustomerCase, "title" | "before" | "after">

/** The workshop shots have different angles. Keep both frames intact, even on a phone. */
export function PairViewer({ pairs, total, href }: { pairs: Pair[]; total: number; href: string }) {
  const [current, setCurrent] = useState(0)
  const [instant, setInstant] = useState(true)
  const pair = pairs[current]

  function turn(direction: number, keyboard: boolean) {
    setInstant(keyboard)
    setCurrent(index => (index + direction + pairs.length) % pairs.length)
  }
  return <div className="pair-viewer" role="group" aria-labelledby="pair-title">
    <div className="pair-heading">
      <h3 id="pair-title">Önce ve sonra</h3>
      {pairs.length > 1 && <div className="pair-controls">
        <button type="button" aria-label="Önceki çift" onClick={event => turn(-1, !event.detail)}><ArrowLeft size={21} /></button>
        <button type="button" aria-label="Sonraki çift" onClick={event => turn(1, !event.detail)}><ArrowRight size={21} /></button>
      </div>}
    </div>
    <div className="pair-photos" key={pair.before.src} data-instant={instant}>
      {([pair.before, pair.after]).map((photo, i) => <figure key={photo.src}>
        <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 1240px) 585px, 48vw"/>
        <figcaption>{i ? "Sonra" : "Önce"}</figcaption>
      </figure>)}
    </div>
    <div className="pair-footer">
      <p aria-live="polite" aria-atomic="true"><span>{current + 1} / {pairs.length}</span> {pair.title}</p>
      <Link className="washing-case-link" href={href}>
        <span className="sr-only">Önce ve sonra </span>
        <span aria-hidden="true" className="pair-prints">
          {pairs.slice(0, 3).map(({after}) => <Image key={after.src} src={after.src} alt="" width={38} height={38} />)}
        </span>
        Dükkândan {total} çift <ArrowUpRight size={19} aria-hidden="true"/>
      </Link>
    </div>
  </div>
}
