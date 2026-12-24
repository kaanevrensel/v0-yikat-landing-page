import { test, expect, type Page } from "@playwright/test"

// components/site-link.tsx decides when a page is fetched before anybody opens it. next/link on its own does it for
// every link that comes into view, footer included.

/** Paths of the pages the browser asks for from inside the page, in order: ahead of a visit or for one. */
function pageRequests(page: Page) {
  const paths: string[] = []
  page.on("request", request => {
    if (request.headers()["rsc"]) paths.push(new URL(request.url()).pathname)
  })
  return paths
}

const footerLink = (page: Page, name: string) => page.locator("footer").getByRole("link", { name, exact: true })

test("a page is fetched when somebody means to open it, not when its link comes into view", async ({ page }) => {
  const asked = pageRequests(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await page.waitForTimeout(1500)
  expect(asked, "on opening").toEqual([])
  await footerLink(page, "Bakım rehberi").scrollIntoViewIfNeeded()
  await page.waitForTimeout(1500)
  expect(asked, "at the end of the page").toEqual([])

  await page.mouse.move(0, 0) // the mouse comes from somewhere
  await footerLink(page, "Bakım rehberi").hover()
  await expect.poll(() => asked).toContain("/rehber")
  await page.waitForTimeout(1000)
  const once = asked.length
  expect(new Set(asked)).toEqual(new Set(["/rehber"]))
  await page.mouse.move(0, 0)
  await footerLink(page, "Bakım rehberi").hover()
  await page.waitForTimeout(500)
  expect(asked, "a second time over the same link").toHaveLength(once)

  await footerLink(page, "İş ortakları").focus()
  asked.length = 0
  await page.keyboard.press("Tab")
  await expect(footerLink(page, "Bakırköy dükkânı")).toBeFocused()
  await expect.poll(() => asked).toContain("/bakirkoy-ayakkabi-temizleme")

  await footerLink(page, "Bakım rehberi").click()
  await expect(page).toHaveURL("/rehber")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Yıkamadan önce")
})

test("a link to the page itself fetches nothing", async ({ page }) => {
  const asked = pageRequests(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await page.mouse.move(0, 0)
  await page.locator(".desktop-nav").getByRole("link", { name: "Ana sayfa", exact: true }).hover()
  await page.waitForTimeout(800)
  expect(asked).toEqual([])
})

test("a link that slides under a still mouse fetches nothing", async ({ page }) => {
  const asked = pageRequests(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/rehber")
  const card = page.locator(".guide-collection a").first()
  const box = (await card.boundingBox())!
  const x = box.x + box.width / 2
  await page.mouse.move(x, 450)
  await page.mouse.wheel(0, box.y + box.height / 2 - 450)
  await expect.poll(() => card.evaluate(link => link.matches(":hover"))).toBe(true)
  // Safari reports a move after every scroll step although the mouse is where it was, and a hand on the wheel trembles.
  for (const off of [0, 1, 2, 0, 2, 1, 0, 2, 0, 1, 2, 0]) await page.mouse.move(x + off, 450)
  await page.waitForTimeout(800)
  expect(asked).toEqual([])
  await expect(async () => {
    await page.mouse.move(x + 10, 450)
    await page.mouse.move(x, 450)
    expect(asked).toContain(await card.getAttribute("href"))
  }).toPass()
})

test("the keyboard passing over links fetches only the one it stops at", async ({ page }) => {
  const asked = pageRequests(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/rehber")
  await page.keyboard.press("Tab")
  const last = await page.locator(".guide-collection a").evaluateAll(links => {
    const passed = links.slice(0, 10) as HTMLAnchorElement[]
    passed.forEach(link => link.focus())
    return passed.at(-1)!.getAttribute("href")
  })
  await expect.poll(() => asked).toContain(last)
  await page.waitForTimeout(500)
  expect(new Set(asked)).toEqual(new Set([last]))
})

test("links are plain links in the server's HTML", async ({ request }) => {
  const html = await (await request.get("/")).text()
  for (const path of ["/urun", "/dukkanlarimiz", "/partnerler", "/rehber", "/iletisim"]) {
    expect(html).toMatch(new RegExp(`<a [^>]*href="${path}"`))
  }
})

test.describe("on a touch screen", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test("a main button's page is there before the tap; other links wait for it", async ({ page }) => {
    const asked = pageRequests(page)
    await page.goto("/")
    await page.waitForTimeout(1500)
    expect(asked, "on opening").toEqual([])
    await footerLink(page, "Bakım rehberi").evaluate(link => link.scrollIntoView({ block: "center", behavior: "instant" }))
    await page.waitForTimeout(1500)
    // The partner button stands right above the footer.
    expect(asked.filter(path => path !== "/partnerler"), "with the footer in view").toEqual([])

    const button = page.getByRole("link", { name: "Uygulamayı keşfet" })
    asked.length = 0
    await button.evaluate(link => link.scrollIntoView({ block: "center", behavior: "instant" }))
    await expect.poll(() => asked).toContain("/urun")
    await page.waitForTimeout(1000)
    expect(new Set(asked)).toEqual(new Set(["/urun"]))
    asked.length = 0
    await button.tap()
    await expect(page).toHaveURL("/urun")
    await page.waitForTimeout(500)
    expect(asked, "the tap itself").toEqual([])

    await footerLink(page, "Bakım rehberi").tap()
    await expect(page).toHaveURL("/rehber")
    expect(asked).toEqual(["/rehber"])
  })

  test("a guide has the next guides ready once their list is in view", async ({ page }) => {
    const asked = pageRequests(page)
    await page.goto("/rehber/ayakkabi-makinede-yikanir-mi")
    const list = page.locator(".discovery-related")
    const next = await list.getByRole("link").evaluateAll(links => links.map(link => link.getAttribute("href")))
    expect(next.length).toBeGreaterThan(1)
    await page.waitForTimeout(1500)
    expect(asked, "on opening").toEqual([])
    await list.evaluate(section => section.scrollIntoView({ block: "center", behavior: "instant" }))
    await expect.poll(() => next.filter(path => !asked.includes(path!))).toEqual([])
  })

  test("the open menu has its pages ready", async ({ page }) => {
    const asked = pageRequests(page)
    await page.goto("/")
    await page.getByRole("button", { name: "Menüyü aç" }).tap()
    await expect.poll(() => new Set(asked)).toEqual(new Set(["/urun", "/dukkanlarimiz", "/partnerler"]))
  })
})
