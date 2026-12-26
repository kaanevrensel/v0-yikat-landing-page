import Link from "@/components/site-link"
import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import { SiteShell } from "@/components/website/shared"
import { ShopActions } from "./actions"
import { breadcrumbJson, CONTENT_DATE, careSources, formatContentDate } from "@/lib/discovery"
import { guideBySlug } from "@/lib/care-guides"
import { serviceGuideLinks } from "@/lib/service-guide-links"
import { siteConfig } from "@/lib/site"

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
}

export function ScrollableTable({ label, children }: { label: string; children: ReactNode }) {
  // A named, focusable scroll region lets keyboard users pan wide tables on small screens.
  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
  return <div className="discovery-table-wrap" role="region" aria-label={label} tabIndex={0}>{children}</div>
}

export function DiscoveryShell({ children, crumbs }: { children: ReactNode; crumbs: { name: string; path: string }[] }) {
  return <SiteShell><main id="main" className="discovery">
    <JsonLd data={breadcrumbJson(crumbs)}/>
    {children}
  </main></SiteShell>
}

export function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return <section className="discovery-faq" aria-labelledby="faq-title"><h2 id="faq-title">Merak ettiklerin</h2>{faqs.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</section>
}

export function SourceList({ ids, updated, published = CONTENT_DATE }: { ids: string[]; updated?: string; published?: string }) {
  return <section className="discovery-sources" id="kaynaklar" aria-labelledby="sources-title"><h2 id="sources-title">Kaynaklar ve içerik notu</h2><p>Bu rehber, aşağıdaki üretici ve bakım kuruluşlarının yayımladığı bilgilerden yararlanır. Kendi ürününün güncel bakım talimatı önceliklidir.</p><ul>{ids.map(id => <li key={id} id={`kaynak-${id}`}><a href={careSources[id].url} target="_blank" rel="noopener noreferrer">{careSources[id].title}<ArrowUpRight size={15} aria-hidden="true"/></a></li>)}</ul><p>Yayınlayan: <Link href="/iletisim">Yıkat</Link> · <time dateTime={published}>{formatContentDate(published)}</time>{updated && <>, güncelleme <time dateTime={updated}>{formatContentDate(updated)}</time></>}. Bir düzeltme için <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p></section>
}

export function ShopInvitation() {
  return <section className="discovery-invitation"><div><h2>Ayakkabını birlikte değerlendirelim.</h2><p>{siteConfig.hours.label}. Fotoğrafını WhatsApp’tan paylaşabilir veya İskele Caddesi No:15-B’deki dükkâna getirebilirsin.</p><Link className="discovery-inline-link" href="/bakirkoy-ayakkabi-temizleme" prefetch="auto">Dükkân ve ulaşım bilgileri <ArrowUpRight size={17} aria-hidden="true"/></Link></div><ShopActions/></section>
}

export function RelatedLinks({ links, title = "Buradan devam et", prefetch }: { links: { href: string; title: string; text?: string }[]; title?: string; prefetch?: "auto" }) {
  return <section className="discovery-related"><h2>{title}</h2><ul>{links.map(link => <li key={link.href}><Link href={link.href} prefetch={prefetch}><span><strong>{link.title}</strong>{link.text && <span>{link.text}</span>}</span><ArrowUpRight size={22} aria-hidden="true"/></Link></li>)}</ul></section>
}

/**
 * Plain, crawlable reading links to other guides (not calls to action), as quiet as the source line.
 * A list rather than a sentence with separators, so long titles wrap whole on narrow screens.
 */
export function GuideLinks({ links, lead }: { links: { href: string; label: string }[]; lead?: string }) {
  if (!links.length) return null
  return <div className="discovery-guide-links"><p>{lead ?? (links.length === 1 ? "İlgili rehber:" : "İlgili rehberler:")}</p><ul>{links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul></div>
}

/** A service page's guide row (lib/service-guide-links.ts): guide titles as anchors, released guides only. */
export function ServiceGuideLinks({ path, lead, exclude = [] }: { path: string; lead: string; exclude?: string[] }) {
  const links = (serviceGuideLinks[path] ?? []).filter(slug => !exclude.includes(slug)).flatMap(slug => guideBySlug(slug) ?? []).map(guide => ({ href: `/rehber/${guide.slug}`, label: guide.title }))
  return <GuideLinks links={links} lead={lead}/>
}
