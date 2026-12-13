import { test, expect } from "@playwright/test"

test("a compact menu has room to tap without occupying the entire screen", async ({ page }) => {
  await page.goto("/")
  for (const width of [320, 390, 768, 900]) {
    await page.setViewportSize({width, height:844})
    const nav = page.locator(".glass-header")
    const box = await nav.boundingBox()
    expect(box!.width).toBeLessThanOrEqual(295)
    expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThan(2)
    await nav.getByRole("button", {name:"Menüyü aç"}).click()
    const links = nav.locator("#mobile-menu a")
    await expect(links).toHaveCount(4)
    for (const link of await links.all()) {
      await expect(link).toBeVisible()
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    await nav.getByRole("button", {name:"Menüyü kapat"}).click()
  }
})

test("motion remains controllable without detached pause icons", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"})
  await page.goto("/")
  await expect(page.locator(".home-wash")).toHaveAttribute("data-playing","true")
  await expect(page.locator(".spin-letter").first()).toHaveCSS("animation-name","type-drop")
  const knob = page.locator(".washer-knob")
  await knob.click()
  await expect(page.locator(".foam-trail")).toHaveCSS("animation-play-state","paused")
  await knob.click()
  await expect(page.locator(".foam-trail")).toHaveCSS("animation-play-state","running")
  for(const path of ["/", "/urun", "/partnerler", "/dukkanlarimiz"]){
    await page.goto(path)
    await expect(page.locator(".lucide-pause, .wash-playback, .sample-playback")).toHaveCount(0)
  }
})

test("product uses app captures, distinct scenes and accessible answers", async ({page}) => {
  await page.goto("/urun")
  await page.emulateMedia({ reducedMotion:"reduce" })
  for (const width of [320,390,768,1440]){
    await page.setViewportSize({width, height:844})
    const form = await page.locator(".order-demo-section").boundingBox()
    const city = await page.locator(".care-tracking").boundingBox()
    expect(city!.y).toBeGreaterThanOrEqual(form!.y + form!.height - 1)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  const buttons = page.getByRole("group",{name:"Uygulama önizlemesini seç"})
  for (const [label, image] of [["Fotoğraflar","example-photos"],["Zaman seçimi","example-plan"],["Sipariş takibi","example-track"],["Ana sayfa","guest-home"]]){
    await buttons.getByRole("button",{name:label,exact:true}).click()
    const screen = page.locator("#product-preview img")
    await expect(screen).toHaveAttribute("src","/images/app/"+image+".png")
    await expect.poll(()=>screen.evaluate(node=>(node as HTMLImageElement).naturalWidth)).toBe(780)
    if (image!=="guest-home") await expect(page.locator(".screen-caption")).toContainText("Örnek sipariş")
  }
  const question = page.locator(".faq-list details").first()
  await question.locator("summary").focus()
  await page.keyboard.press("Enter")
  await expect(question.getByRole("link",{name:/App Store/})).toBeVisible()
})
