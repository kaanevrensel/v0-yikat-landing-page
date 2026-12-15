import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { courierCopy } from "../lib/courier-copy"

const origin = "https://www.yikat.tech"
const play = "https://play.google.com/store/apps/details?id=com.yikat.tech"
const store = "https://apps.apple.com/tr/app/id6806875753"

test("the brand publishes the app and the site, with one distinct Bakırköy branch", async ({ request }) => {
  for (const path of ["/", "/urun", "/iletisim", "/dukkanlarimiz", "/bakirkoy-ayakkabi-temizleme"]) {
    const res = await request.get(path)
    expect(res.status()).toBe(200)
    const html = await res.text()
    const url = path === "/" ? origin : origin + path
    expect(html).toContain(`rel="canonical" href="${url}"`)
    expect(html).toContain(`property="og:url" content="${url}"`)
    const title = html.match(/<title>(.*?)<\/title>/)![1]
    expect(html).toContain(`property="og:title" content="${title}"`)
    expect(html).toContain(`name="twitter:title" content="${title}"`)
    const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]))
    const business = graph.filter(item => item["@type"] === "LocalBusiness")
    expect(business).toHaveLength(1)
    expect(business[0].legalName).toBe("Ahmet Kaan Evrensel (şahıs işletmesi)")
    const organization = graph.filter(item => item["@type"] === "Organization")
    expect(organization).toHaveLength(1)
    expect(organization[0]).toMatchObject({
      "@id": origin + "/#organization", name: "Yıkat", url: origin,
      legalName: business[0].legalName, sameAs: ["https://www.instagram.com/yikat.app/"],
    })
    for (const field of ["hasMap", "geo", "address", "openingHoursSpecification"]) {
      expect(organization[0]).not.toHaveProperty(field)
      expect(business[0]).toHaveProperty(field)
    }
    expect(business[0]).toMatchObject({
      "@id": origin + "/#business", parentOrganization: { "@id": organization[0]["@id"] },
      url: origin + "/bakirkoy-ayakkabi-temizleme", name: "Yıkat Bakırköy",
      sameAs: ["https://www.google.com/maps?cid=11452704591158275657"],
    })
    expect(graph.some(item => item["@type"] === "DryCleaningOrLaundry")).toBe(false)
    const website = graph.filter(item => item["@type"] === "WebSite")
    expect(website).toHaveLength(1)
    expect(website[0].alternateName).toContain("yikat.tech")
    expect(website[0].publisher["@id"]).toBe(organization[0]["@id"])
    if (path === "/dukkanlarimiz") {
      const directory = graph.find(item => item["@type"] === "CollectionPage")
      expect(directory.publisher["@id"]).toBe(organization[0]["@id"])
      expect(directory.mainEntity).toEqual({
        "@type": "ItemList", numberOfItems: 1,
        itemListElement: [{ "@type": "ListItem", position: 1, item: { "@id": business[0]["@id"] } }],
      })
      expect(JSON.stringify(graph)).not.toContain("Caddebostan")
    }
    if (path === "/bakirkoy-ayakkabi-temizleme") {
      const page = graph.find(item => item["@type"] === "WebPage")
      expect(page.mainEntity["@id"]).toBe(business[0]["@id"])
      expect(page.publisher["@id"]).toBe(organization[0]["@id"])
    }
    if (path === "/iletisim") expect(graph.find(item => item["@type"] === "ContactPage").significantLink).toEqual([store, play])
    if (path === "/urun") {
      const product = graph.find(item => item["@type"] === "WebPage")
      expect(product).toMatchObject({ significantLink: [store, play], publisher: { "@id": organization[0]["@id"] }, about: { "@id": organization[0]["@id"] } })
      expect(graph.some(item => ["MobileApplication", "SoftwareApplication"].includes(item["@type"]))).toBe(false)
    }
    if (path === "/iletisim") expect(graph.find(item => item["@type"] === "ContactPage").mainEntity["@id"]).toBe(business[0]["@id"])
    expect(html).not.toContain("yikatapp.com")
    // Distribution is public. Allow only the exact listing, never a test or other package.
    const destinations = [...html.matchAll(/href="(https:\/\/play\.google\.com[^"]*)"/g)].map(m => m[1])
    expect(destinations.every(href => href === play), path).toBe(true)
    expect(destinations, path).toContain(play)
    expect(html, path).not.toMatch(/play\.google\.com\/apps\/testing|groups\.google\.com|Android çok yakında|Android uygulaması henüz genel kullanıma açılmadı/)
  }
})

test("shop directory, partners and legal pages have route-specific social metadata", async ({ request }) => {
  for (const path of ["/dukkanlarimiz", "/partnerler", "/hesap-silme", "/kvkk-basvuru-formu",
    "/gizlilik-ve-kvkk", "/kullanim-kosullari", "/on-bilgilendirme-ve-mesafeli-hizmet-sozlesmesi"]) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    const html = await response.text()
    const title = html.match(/<title>(.*?)<\/title>/)![1]
    const description = html.match(/name="description" content="([^"]+)"/)![1]
    expect(html, path).toContain(`rel="canonical" href="${origin + path}"`)
    expect(html, path).toContain(`property="og:url" content="${origin + path}"`)
    expect(html, path).toContain(`property="og:title" content="${title}"`)
    expect(html, path).toContain(`property="og:description" content="${description}"`)
    expect(html, path).toContain(`name="twitter:title" content="${title}"`)
    expect(html, path).toContain(`name="twitter:description" content="${description}"`)
  }
})

test("official app links and honest availability work on a small screen without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } })
  const page = await context.newPage()
  await page.goto("/urun")
  // Courier copy follows the live switch; without Supabase configuration the test server shows the unknown wording.
  await expect(page.locator(".product-availability")).toHaveText(courierCopy.productAvailability.unknown)
  await page.locator("summary").filter({ hasText: "Yıkat uygulamasını nereden indirebilirim?" }).click()
  await expect(page.locator("main").getByRole("link", { name: "Yıkat’ı App Store’dan indir" })).toHaveAttribute("href", store)
  await expect(page.locator("main").getByRole("link", { name: "Yıkat’ı Google Play’den indir" })).toHaveAttribute("href", play)
  await expect(page.locator(".faq-list")).not.toContainText("henüz bir yayın tarihi")
  await expect(page.locator(".faq-list")).toContainText("AHMET KAAN EVRENSEL")
  await page.getByRole("link", { name: "iletişim sayfamıza" }).click()
  await expect(page).toHaveURL(/\/iletisim$/)
  await expect(page.locator("main")).toContainText("Google Play")
  await expect(page.locator("main")).not.toContainText("henüz genel kullanıma açılmadı")
  await expect(page.locator("main").getByRole("link", { name: "Yıkat’ı Google Play’den indir" })).toHaveAttribute("href", play)
  await expect(page.locator("main").getByRole("link", { name: "Yıkat’ı App Store’dan indir" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Instagram: @yikat.app" })).toHaveAttribute("href", "https://www.instagram.com/yikat.app/")
  const width = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: innerWidth }))
  expect(width.document).toBeLessThanOrEqual(width.viewport + 1)
  await page.screenshot({ path: "test-results/brand-contact-320.png", fullPage: true })
  await context.close()
})

test("updated app and contact content remains accessible on desktop and mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ["/urun", "/iletisim"]) {
      await page.goto(path)
      if (path === "/urun") await page.locator("summary").filter({ hasText: "Yıkat uygulamasını nereden indirebilirim?" }).click()
      const violations = (await new AxeBuilder({ page }).include("main").analyze()).violations.filter(v => ["serious", "critical"].includes(v.impact ?? ""))
      expect(violations.map(v => v.id), `${path} at ${width}`).toEqual([])
      if (path === "/urun") await page.locator(".faq-section").screenshot({ path: `test-results/brand-app-faq-${width}.png` })
    }
  }
})

test("visitors reach the operating shop from home and the locator without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  for (const path of ["/", "/dukkanlarimiz"]) {
    await page.goto(path)
    const shop = page.locator("main a[href='/bakirkoy-ayakkabi-temizleme']").first()
    await expect(shop).toBeVisible()
    await expect(shop).toContainText("Bakırköy")
    await shop.click()
    await expect(page.locator(".discovery-local-hero .discovery-answer")).toContainText("Sakızağacı Mahallesi İskele Caddesi No:15-B")
    await expect(page.locator(".discovery-local-hero .discovery-answer")).toContainText("randevusuz")
  }
  await context.close()
})
