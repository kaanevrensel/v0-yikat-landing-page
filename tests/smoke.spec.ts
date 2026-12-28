import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { siteConfig } from "../lib/site"
import { services } from "../lib/services"
import { legalRoutes } from "../lib/legal-routes"

// Preserve contact destinations, legacy routes, business schema and accessibility
// while the three-page website replaces the previous single-page shop layout.

test("ana sayfa: h1 ve ana CTA'lar görünür", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Yıkattın mı bro?")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page.locator(`a[href='${siteConfig.phoneHref}']`).first()).toBeAttached()
})

test("tüm tel: linkleri siteConfig telefonuna gider", async ({ page }) => {
  await page.goto("/")
  const telHrefs = await page.$$eval("a[href^='tel:']", (as) => as.map((a) => a.getAttribute("href")))
  expect(telHrefs.length).toBeGreaterThanOrEqual(1)
  for (const href of telHrefs) expect(href).toBe(siteConfig.phoneHref)
})

test("yol tarifi CTA'ları Google Maps directions hedefine gider (masaüstü Chrome)", async ({ page }) => {
  await page.goto("/")
  await page.locator(".shops-invitation").getByRole("link", { name: "Dükkânlarımız", exact: true }).click()
  await expect(page).toHaveURL(/\/dukkanlarimiz$/)
  const dirHrefs = await page.$$eval("a[target='_blank'][href*='maps']", (as) => as.map((a) => a.getAttribute("href")))
  const directions = dirHrefs.filter((h) => h === siteConfig.directionsUrl)
  expect(directions.length).toBeGreaterThanOrEqual(3)
  for (const href of dirHrefs) expect(href).not.toContain("undefined")
})

test("eski aggregator rotaları ana sayfaya 308 döner", async ({ request }) => {
  // /iletisim listede DEĞİL (2026-08-27): iyzico incelemesi için yeniden gerçek sayfa.
  for (const path of ["/hizmetler", "/nasil-calisir", "/sss"]) {
    const res = await request.get(path, { maxRedirects: 0 })
    expect(res.status(), path).toBe(308)
    expect(res.headers()["location"], path).toBe("/")
  }
})

// Sözleşme Seti v3.0 (2026-12-09, spec change): 13 legal texts became 3 pages. Every retired
// address, including the ones App Store, Google Play and iyzico hold, answers 301 to its Bölüm.
test("eski yasal adresler yeni metnin ilgili bölümüne 301 ile gider", async ({ request }) => {
  const expected: [string, string][] = [
    ["/gizlilik-politikasi", "/gizlilik-ve-kvkk#bolum-a"],
    ["/gizlilik", "/gizlilik-ve-kvkk#bolum-a"],
    ["/privacy", "/gizlilik-ve-kvkk#bolum-a"],
    ["/kvkk", "/gizlilik-ve-kvkk#bolum-b"],
    ["/acik-riza-metni", "/gizlilik-ve-kvkk#bolum-c"],
    ["/kart-saklama-metni", "/gizlilik-ve-kvkk#bolum-c-4"],
    ["/mesafeli-satis-sozlesmesi", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-b"],
    ["/teslimat-ve-iade", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-e"],
    ["/odeme-ve-guvenli-alisveris", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-f"],
    // Fiş karekodu ve dükkânın hazır mesajı (OPS F12): Kullanım Koşulları, Bölüm B.
    ["/dukkan-kosullari", "/kullanim-kosullari#bolum-b"],
  ]
  for (const [path, location] of expected) {
    const res = await request.get(path, { maxRedirects: 0 })
    expect(res.status(), path).toBe(301)
    expect(res.headers()["location"], path).toBe(location)
  }
})

test("legal + iletişim sayfaları canlı (iyzico eksik-belge listesi)", async ({ page }) => {
  for (const path of ["/iletisim", "/hesap-silme", ...legalRoutes.map((route) => route.href)]) {
    const res = await page.goto(path)
    expect(res?.status(), path).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  }
  // Each text’s version and date stand under every title; every Bölüm is an anchored heading.
  for (const [path, parts] of [
    ["/kullanim-kosullari", ["a", "b"]],
    ["/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi", ["a", "b", "c", "d", "e", "f"]],
    ["/gizlilik-ve-kvkk", ["a", "b", "c", "d", "e"]],
  ] as const) {
    await page.goto(path)
    await expect(page.locator("main"), path).toContainText(
      path === "/gizlilik-ve-kvkk"
        ? "Sürüm 3.3 · Hazırlanma tarihi: 28 Aralık 2026"
        : "Sürüm 3.1 · Hazırlanma tarihi: 23 Aralık 2026",
    )
    if (path === "/gizlilik-ve-kvkk") {
      await expect(page.locator("main")).toContainText("Meta SDK")
      await expect(page.locator("main")).toContainText("Apple'ın takip penceresi")
      await expect(page.locator("main")).toContainText("Gizlilik Tercihleri")
    }
    for (const part of parts) await expect(page.locator(`main h2#bolum-${part}`), `${path}#bolum-${part}`).toContainText(`Bölüm ${part.toUpperCase()}:`)
  }
})

// Every legal text another one cites by name, and every Bölüm it cites, must resolve on this site.
test("yasal metinlerdeki atıflar sitedeki sayfalara ve bölümlere bağlanır", async ({ page }) => {
  await page.goto("/kullanim-kosullari")
  await expect(page.locator("main a[href='/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi']").first()).toContainText("Ön Bilgilendirme ve Mesafeli Hizmet Sözleşmesi")
  await expect(page.locator("main a[href='/gizlilik-ve-kvkk#bolum-c']").first()).toContainText("Bölüm C")
  await page.goto("/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi")
  await expect(page.locator("main a[href='#bolum-d']").first()).toContainText("Bölüm D")
  // "(Kullanım Koşulları, Bölüm B, 7. madde)" names Metin 1's Bölüm B, not this page's.
  await expect(page.locator("main a[href='/kullanim-kosullari#bolum-b']").first()).toContainText("Bölüm B")
  await page.goto("/gizlilik-ve-kvkk")
  const main = page.locator("main")
  await expect(main.locator("a[href='#bolum-b']").first()).toContainText("Bölüm B")
  await expect(main).not.toContainText("Web Sitesi (www.yikat.tech)")
  await expect(main).not.toContainText("T.C. Kimlik No")
  for (const route of legalRoutes) {
    const res = await page.goto(route.href)
    expect(res?.status(), route.href).toBe(200)
    const hrefs = await page.$$eval("main a[href^='/']", (links) => links.map((link) => link.getAttribute("href")!))
    for (const href of new Set(hrefs)) {
      const [target, anchor] = href.split("#")
      expect((await page.request.get(target)).status(), `${route.href} → ${href}`).toBe(200)
      if (anchor) expect(await page.request.get(target).then((r) => r.text()), `${route.href} → ${href}`).toContain(`id="${anchor}"`)
    }
    for (const anchor of await page.$$eval("main a[href^='#']", (links) => links.map((link) => link.getAttribute("href")!.slice(1)))) {
      await expect(page.locator(`[id="${anchor}"]`), `${route.href} #${anchor}`).toHaveCount(1)
    }
  }
})

test("footer yasal bağlantıları ilgili bölüme gider", async ({ page }) => {
  await page.goto("/")
  const links = page.locator("footer .legal-links")
  await expect(links.getByRole("link", { name: "Gizlilik", exact: true })).toHaveAttribute("href", "/gizlilik-ve-kvkk#bolum-a")
  await expect(links.getByRole("link", { name: "Teslimat ve iade", exact: true })).toHaveAttribute("href", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-e")
  await expect(links.getByRole("link", { name: "Ödeme", exact: true })).toHaveAttribute("href", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi#bolum-f")
})

// Owner rule (2026-10-12): no page of the website links or redirects to app.yikat.tech.
test("hiçbir sayfa app.yikat.tech'e yönlendirmez", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const paths = [...sitemap.matchAll(/<loc>https:\/\/www\.yikat\.tech([^<]*)<\/loc>/g)].map((m) => m[1] || "/")
  expect(paths.length).toBeGreaterThan(20)
  for (const path of paths) {
    const res = await request.get(path)
    expect(res.status(), path).toBe(200)
    const html = await res.text()
    expect(html, path).not.toMatch(/href="https?:\/\/app\.yikat\.tech/)
    // Metin 3 B 1 names the Google Play publisher. Permit precisely that disclosure
    // on the privacy page (rendered paragraph and React payload), never a CTA.
    let marketing = html
    if (path === "/gizlilik-ve-kvkk") {
      const disclosure = "Yıkat Gitsin Android uygulaması Google Play'de Cognia AI LLC (Google Play'deki geliştirici adı: Emre Benian) tarafından Yıkat adına yayınlanır; hizmeti veren, ödemeyi alan ve kişisel verilerin sorumlusu Yıkat'tır."
      const paragraph = disclosure.replaceAll("'", "&#x27;")
      expect(html).toContain(`>${paragraph}</p>`)
      marketing = html.replace(`>${paragraph}</p>`, "></p>").replace(`["${disclosure}"]`.replaceAll('"', '\\"'), "")
    }
    expect(marketing, path).not.toContain("Yıkat Gitsin")
  }
})

test("iyzico ile Öde + Visa + Mastercard markaları footer'da", async ({ page }) => {
  await page.goto("/")
  const footer = page.locator("footer")
  await expect(footer.getByText("iyzico ile Öde")).toBeVisible()
  for (const alt of ["iyzico", "Visa", "Mastercard"]) {
    await expect(footer.locator(`img[alt='${alt}']`), alt).toBeAttached()
  }
})

test("JSON-LD: business data is preserved without invisible FAQ content", async ({ page }) => {
  await page.goto("/")
  const blocks = await page.$$eval("script[type='application/ld+json']", (s) => s.map((x) => x.textContent ?? ""))
  const parsed = blocks.map((b) => JSON.parse(b))
  const lb = parsed.find((p) => p["@type"] === "LocalBusiness")
  const faq = parsed.find((p) => p["@type"] === "FAQPage")
  expect(lb?.telephone).toBe(siteConfig.phoneE164)
  expect(lb?.priceRange).toBeUndefined()
  expect(lb?.openingHoursSpecification).toEqual(
    siteConfig.hours.schedule.map((slot) => expect.objectContaining({ dayOfWeek: [...slot.days], opens: slot.opens, closes: slot.closes })),
  )
  expect(lb?.openingHoursSpecification?.[0]).toMatchObject({ opens: "08:30", closes: "20:30" })
  expect(lb?.openingHoursSpecification?.[1]).toMatchObject({ dayOfWeek: ["Sunday"], opens: "10:00", closes: "20:30" })
  expect(lb?.hasOfferCatalog?.itemListElement?.length).toBeGreaterThan(0)
  // Kesin menü gelene dek Offer'larda fiyat alanı sızmamalı; kendi siteye yıldız şeması ASLA
  // (Google: kendi yorumunu kontrol eden varlığa review/aggregateRating uygunsuz).
  expect(JSON.stringify(lb)).not.toContain('"price"')
  expect(JSON.stringify(lb)).not.toContain("aggregateRating")
  expect(JSON.stringify(lb)).not.toContain('"review"')
  expect(faq).toBeUndefined()
  const brand = parsed.find(p => p["@type"] === "Organization")
  expect(brand?.sameAs).toContain("https://www.instagram.com/yikat.app/")
  expect(lb?.parentOrganization).toEqual({ "@id": brand["@id"] })
  expect(lb?.sameAs).toContain(siteConfig.socialLinks.googleBusinessProfile)
  expect(parsed.find((p) => p["@type"] === "WebSite")).toMatchObject({ name: "Yıkat" })
})

test("tax identity and the real drying cabinet are consistent", async ({ request }) => {
  for (const path of ["/iletisim", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi"]) {
    expect(await (await request.get(path)).text(), path).toContain("3830369314")
  }
  for (const path of ["/", "/ayakkabi-temizleme"]) {
    const html = await (await request.get(path)).text()
    expect(html, path).toContain("/videos/care/drying-cabinet-20261015.mp4")
    expect(html, path).not.toContain("/videos/care/drying-20261010.mp4")
  }
})

test("hizmet sayfaları canlı: 200 + doğru h1 + tel CTA", async ({ page }) => {
  for (const s of services) {
    const res = await page.goto(`/${s.slug}`)
    expect(res?.status(), s.slug).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(s.h1.slice(0, 20))
    await expect(page.locator(`a[href='${siteConfig.phoneHref}']`).first()).toBeAttached()
  }
})

test("404 sayfası Türkçe ve dönüşüm çıkışlı", async ({ page }) => {
  const res = await page.goto("/olmayan-bir-sayfa")
  expect(res?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toContainText("köpüklerin arasında")
  await expect(page.locator(`a[href='${siteConfig.phoneHref}']`)).toBeAttached()
})

async function expectNoSeriousAxe(page: import("@playwright/test").Page, label: string) {
  // Paralel worker yükü altında analiz, framer-motion girişleri otururken araya girebiliyor;
  // yarı saydam animasyon anları sahte color-contrast düğümleri üretir. Gerçek ihlal kalıcıdır:
  // ihlal görürsek animasyonlar bitsin diye bekleyip yeniden ölçüyoruz (en fazla 3 deneme).
  let bad: string[] = []
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await page.waitForTimeout(1500)
    const results = await new AxeBuilder({ page }).analyze()
    bad = results.violations
      .filter((v) => v.impact === "critical" || v.impact === "serious")
      .map((v) => `${label} → ${v.id}: ${v.nodes.length} node — ${v.help}; ${v.nodes.map(node => node.target.join(" ")).join(", ")}`)
    if (bad.length === 0) break
  }
  expect(bad).toEqual([])
}

// whileInView blokları scroll 0'da opacity:0 kalır ve axe görsel kuralları (color-contrast)
// görünmez düğümde atlar — taramadan önce sayfayı sonuna dek kaydırıp girişleri tetikliyoruz.
async function scrollThrough(page: import("@playwright/test").Page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 120))
    }
  })
  await page.waitForTimeout(800) // son girişler otursun
}

test("axe: critical/serious ihlal yok (ana sayfa, tam scroll)", async ({ page }) => {
  await page.goto("/")
  await scrollThrough(page)
  await expectNoSeriousAxe(page, "/")
})

test("axe: mobil viewport + menü açıkken ihlal yok", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await scrollThrough(page)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.click("header button[aria-controls='mobile-menu']")
  await page.waitForTimeout(500)
  await expectNoSeriousAxe(page, "mobil+menü")
})

test("axe: 404 ve legal sayfalar", async ({ page }) => {
  // Canonical legal pages are longer and the route set includes the new references.
  test.setTimeout(120_000)
  for (const path of [
    "/olmayan-bir-sayfa",
    "/iletisim",
    ...legalRoutes.map((route) => route.href),
    ...services.map((s) => `/${s.slug}`),
  ]) {
    await page.goto(path)
    await page.waitForTimeout(800)
    await expectNoSeriousAxe(page, path)
  }
})
