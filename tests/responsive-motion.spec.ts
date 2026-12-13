import { expect, test } from "@playwright/test"

test("all care choices fit at once and film precedes the three steps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const choices = page.getByRole("tablist", { name: "Hizmet seç" })
  await expect(choices).toHaveAttribute("data-ready", "true")
  for (const width of [320, 360, 390, 550, 620, 768, 801, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const fit = await choices.evaluate(list => {
      const { left, right } = list.getBoundingClientRect()
      return list.scrollWidth <= list.clientWidth && left >= 0 && right <= window.innerWidth &&
        [...list.querySelectorAll("button")].every(button => {
          const bounds = button.getBoundingClientRect()
          return bounds.left >= left && bounds.right <= right && bounds.height >= 44 &&
            button.scrollWidth <= button.clientWidth
        })
    })
    expect(fit, String(width)).toBe(true)
    const video = await page.locator(".washing-film video").boundingBox()
    const steps = await page.locator(".washing-steps").boundingBox()
    if (width <= 800) expect(video!.y + video!.height, String(width)).toBeLessThanOrEqual(steps!.y)
    else expect(video!.x + video!.width, String(width)).toBeLessThanOrEqual(steps!.x)
  }
  await page.setViewportSize({ width: 320, height: 670 })
  const last = choices.getByRole("tab").last()
  await last.click()
  await expect(last).toHaveAttribute("aria-selected", "true")
  await expect.poll(async () => {
    const a = await last.boundingBox()
    const b = await choices.locator(".washing-tab-highlight").boundingBox()
    return Math.max(...(["x", "y", "width", "height"] as const).map(k => Math.abs(a![k] - b![k])))
  }).toBeLessThanOrEqual(1)
})

test("the product pitch always fits on two lines and example titles stand alone", async ({ page }) => {
  await page.goto("/urun")
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 700, 760, 761, 820, 960, 1130, 1280, 1512, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    const title = page.getByRole("heading", { name: "Bir fotoğrafla başla." })
    const [lines, overflow] = await title.evaluate(el => [
      el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
      el.scrollWidth - el.clientWidth,
    ])
    expect(lines, String(width)).toBeCloseTo(2, 1)
    expect(overflow, String(width)).toBeLessThanOrEqual(1)
  }
  await expect(page.locator(".product-examples")).not.toContainText(/Örnek sipariş akışı|Kuryeli siparişin adımları/)
  await expect(page.locator(".product-demo-note")).toHaveCount(0)
})

test("slower opening illustration respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const letter = page.locator(".spin-letter").first()
  const duration = await letter.evaluate(el => parseFloat(getComputedStyle(el).animationDuration))
  expect(duration).toBeGreaterThan(.62)
  expect(duration).toBeLessThan(.9)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(letter).toHaveCSS("animation-name", "none")
})

test("product examples advance on their independent faster schedules", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") })
  await page.clock.pauseAt(new Date("2026-01-01T10:01:00Z"))
  await page.goto("/urun")
  const order = page.locator(".sample-order")
  await order.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect(order).toHaveAttribute("data-playing", "true")
  const view = order.locator(".sample-dial")
  await expect(view).toHaveAttribute("data-view", "0")
  await page.clock.fastForward(2500)
  await expect(view).toHaveAttribute("data-view", "1")

  const tracking = page.locator(".care-stage")
  await tracking.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect(page.locator(".care-tracking .motion-scene")).toHaveAttribute("data-playing", "true")
  await expect(tracking).toHaveAttribute("aria-label", "Sipariş alındı")
  await page.clock.fastForward(1300)
  await expect(tracking).toHaveAttribute("aria-label", "Kapından alındı")
})

test("partner street meets the pavement fade even on tall phone screens", async ({ page }) => {
  await page.goto("/partnerler")
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 770, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    const gap = await page.locator(".partner-workshop").evaluate(hero => {
      const art = hero.querySelector(".partner-street svg")!
      const fade = parseFloat(getComputedStyle(hero, "::after").height)
      return hero.getBoundingClientRect().bottom - art.getBoundingClientRect().bottom - fade
    })
    expect(Math.abs(gap), String(width)).toBeLessThan(1)
  }
})
