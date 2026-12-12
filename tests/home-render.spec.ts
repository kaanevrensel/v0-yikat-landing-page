import { expect, test } from "@playwright/test"

// Revalidated HTML must agree with the first client render, even when the
// server's transient pathname is not the public URL.
test("home keeps its current link and credit across hydration", async ({ browser, baseURL }) => {
  const credit = 'footer a[href="https://benian.ai/"]'
  const active = 'header .desktop-nav a[aria-current="page"]'
  for (const javaScriptEnabled of [false, true]) {
    const page = await browser.newPage({
      baseURL, javaScriptEnabled, reducedMotion: "reduce",
      viewport: { width: 390, height: 844 }, locale: "tr-TR", timezoneId: "Europe/Istanbul",
    })
    try {
      const errors: string[] = []
      page.on("pageerror", error => errors.push(error.message))
      await page.goto("/")
      if (javaScriptEnabled) await expect(page.locator('.washing-tabs[data-ready="true"]')).toHaveCount(1)
      await expect(page.locator(credit)).toHaveCount(1)
      await expect(page.locator(active)).toHaveAttribute("href", "/")
      await page.goto("/urun")
      await expect(page.locator(credit)).toHaveCount(0)
      await expect(page.locator(active)).toHaveAttribute("href", "/urun")
      expect(errors).toEqual([])
    } finally {
      await page.close()
    }
  }
})
