import { test, expect } from "@playwright/test"
import { courierCopy } from "../lib/courier-copy"

// Courier sentences follow the live switch (lib/commerce-state.ts → get_commerce_capabilities).
// The test server has no Supabase configuration, so every page must show the wording that
// claims neither state, and the pages must stay statically generated with a five-minute
// revalidation (ISR) instead of turning dynamic.
type Copy = { on: string | readonly string[]; off: string | readonly string[]; unknown: string | readonly string[] }
const flat = (value: string | readonly string[]) => (typeof value === "string" ? value : value.join(courierCopy.androidAppLink))
const pages: Record<string, Copy[]> = {
  "/": [courierCopy.homeShoeNote],
  "/urun": [courierCopy.productAvailability, courierCopy.productAddressFaq, courierCopy.productBrowseFaq, courierCopy.productTimingFaq],
  "/android": [courierCopy.androidApp],
  "/ayakkabi-temizleme": [courierCopy.shoeHubFaq],
  "/bakirkoy-ayakkabi-temizleme": [courierCopy.bakirkoyFaq, courierCopy.bakirkoyRoute],
}

test("courier copy claims neither state when the switch cannot be read, and the pages stay ISR", async ({ browser, request, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  for (const [path, copies] of Object.entries(pages)) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()["cache-control"], path).toMatch(/\bs-maxage=300\b/)
    await page.goto(path)
    // textContent also covers the closed home service sheet, which is in the server HTML.
    const text = (await page.locator("main").textContent()) ?? ""
    if (path === "/urun") {
      expect(text).not.toContain("Örnek sipariş akışı")
      expect(text).not.toContain("Kuryeli siparişin adımları")
      await expect(page.locator(".product-examples p.product-demo-note")).toHaveCount(0)
      await expect(page.locator(".faq-list")).toContainText("Sayfadaki akış, uygulamanın işleyişini anlatan bir örnektir.")
    }
    for (const copy of copies) {
      expect(text, path).toContain(flat(copy.unknown))
      for (const other of [copy.on, copy.off]) {
        if (flat(other) !== flat(copy.unknown)) expect(text, path).not.toContain(flat(other))
      }
    }
    expect(text, path).not.toMatch(/[Kk]apıdan alım (ve teslim )?henüz|henüz açık değil|duraklatılmış|başladığında kullanılabilecek/)
  }
  await context.close()
})
