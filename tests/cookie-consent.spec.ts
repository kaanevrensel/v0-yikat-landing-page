import { test, expect, type Page } from "@playwright/test"

// Sözleşme Seti v3.0 (Kaan, 9 Dec 2026): "Sitede çerez çubuğu ... 'Kabul et' ve 'Reddet' aynı görünürlükte.
// PostHog ve Meta reklam ölçümü yalnız izin verene çalışsın." The switch (AppConfig legal_v3_enabled) is answered
// locally here; Vercel Analytics is observed through window.vam and its script requests, never sent anywhere.

const SENTENCE = "Uygulamayı ve siteyi nasıl kullandığımın ölçülmesine ve verdiğim siparişin, beni Yıkat'a getiren reklamla eşleştirilmesine izin veriyorum."

async function site(page: Page, legalV3Enabled: boolean | null, status = 200) {
  const insights: string[] = []
  await page.route("**/_vercel/insights/**", route => { insights.push(route.request().url()); return route.fulfill({ status: 200, contentType: "application/javascript", body: "" }) })
  await page.route("**/api/legal-state", route => route.fulfill({ status, contentType: "application/json", body: JSON.stringify({ legalV3Enabled }) }))
  return insights
}
const measuring = (page: Page) => page.evaluate(() => (window as unknown as { vam?: string }).vam ?? null)
const bar = (page: Page) => page.getByTestId("cookie-bar")

test("switch on: the bar asks first, both answers look the same, and nothing measures before an answer", async ({ page }) => {
  const insights = await site(page, true)
  await page.goto("/")
  await expect(bar(page)).toBeVisible()
  await expect(bar(page)).toContainText(SENTENCE)
  await expect(bar(page).getByRole("link", { name: "Ayrıntılar" })).toHaveAttribute("href", "/gizlilik-ve-kvkk#bolum-d")
  const refuse = bar(page).getByRole("button", { name: "Reddet", exact: true })
  const accept = bar(page).getByRole("button", { name: "Kabul et", exact: true })
  await expect(refuse).toBeVisible()
  await expect(accept).toBeVisible()
  const [r, a] = [await refuse.boundingBox(), await accept.boundingBox()]
  expect(r && a && Math.abs(r.width - a.width) < 1 && Math.abs(r.height - a.height) < 1).toBe(true)
  expect(await refuse.getAttribute("class")).toBe(await accept.getAttribute("class"))
  await page.waitForTimeout(1500)
  expect(await measuring(page)).toBeNull()
  expect(insights).toEqual([])
})

test("Reddet: the bar goes, nothing measures, and the choice holds on the next visit", async ({ page }) => {
  const insights = await site(page, true)
  await page.goto("/")
  await bar(page).getByRole("button", { name: "Reddet", exact: true }).click()
  await expect(bar(page)).toBeHidden()
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem("yikat:cerez:v3")))!)).toMatchObject({ granted: false, version: "MEASUREMENT_V3_0" })
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(bar(page)).toBeHidden()
  expect(await measuring(page)).toBeNull()
  expect(insights).toEqual([])
})

test("Kabul et: measurement starts at once and stays on; Çerez tercihleri opens the bar again, Reddet stops it", async ({ page }) => {
  const insights = await site(page, true)
  await page.goto("/")
  await bar(page).getByRole("button", { name: "Kabul et", exact: true }).click()
  await expect(bar(page)).toBeHidden()
  await expect.poll(() => measuring(page)).toBe("production")
  await page.reload()
  await expect.poll(() => measuring(page)).toBe("production")
  await expect(bar(page)).toBeHidden()
  expect(insights.length).toBeGreaterThan(0)
  await page.goto("/#cerez-tercihleri")
  await expect(bar(page)).toBeVisible()
  await bar(page).getByRole("button", { name: "Reddet", exact: true }).click()
  await page.waitForLoadState("load")
  await expect(bar(page)).toBeHidden()
  const before = insights.length
  await page.waitForTimeout(1500)
  expect(await measuring(page)).toBeNull()
  expect(insights.length).toBe(before)
})

test("switch off: no bar, the site measures as it does today", async ({ page }) => {
  await site(page, false)
  await page.goto("/")
  await expect.poll(() => measuring(page)).toBe("production")
  await expect(bar(page)).toHaveCount(0)
})

test("no answer and no earlier one: no bar and no measurement", async ({ page }) => {
  const insights = await site(page, null, 500)
  await page.goto("/")
  await page.waitForTimeout(2000)
  await expect(bar(page)).toHaveCount(0)
  expect(await measuring(page)).toBeNull()
  expect(insights).toEqual([])
})

test("on a phone both answers fit side by side", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await site(page, true)
  await page.goto("/")
  const refuse = await bar(page).getByRole("button", { name: "Reddet", exact: true }).boundingBox()
  const accept = await bar(page).getByRole("button", { name: "Kabul et", exact: true }).boundingBox()
  expect(refuse && accept && Math.abs(refuse.y - accept.y) < 1 && accept.x + accept.width <= 360 && refuse.width >= 120).toBe(true)
})
