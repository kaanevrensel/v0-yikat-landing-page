import { test, expect } from "@playwright/test"
import { courierCopy } from "../lib/courier-copy"

test("home water keeps moving without a pointer and stops for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const water = page.locator(".home-wash")
  const canvas = water.locator("canvas")
  await expect(water).toHaveAttribute("data-playing", "true")
  await expect(canvas).toHaveAttribute("data-ready", "true")
  const frame = () => canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL())
  // Regression: the previous background stopped after its five-second intro.
  await page.waitForTimeout(5500)
  const afterIntro = await frame()
  await expect.poll(frame).not.toBe(afterIntro)

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(water).toHaveAttribute("data-playing", "false")
  const still = await frame()
  await page.waitForTimeout(350)
  expect(await frame()).toBe(still)

  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.locator("footer").scrollIntoViewIfNeeded()
  await expect(water).toHaveAttribute("data-playing", "false")
  const offscreen = await frame()
  await page.waitForTimeout(350)
  expect(await frame()).toBe(offscreen)
})

test("reduced motion preserves hydration and keyboard service exploration", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    // The production analytics script is served by Vercel, not the local Next server.
    if (message.type() === "error" && !message.location().url.includes("/_vercel/insights/")) {
      errors.push(message.text())
    }
  })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const choices = page.getByRole("group", { name: "Neyi yıkatalım?" })
  await expect(choices.getByRole("button")).toHaveCount(5)
  for (const name of ["Ayakkabı", "Kuru temizleme", "Ütü", "Çamaşır", "Yorgan & battaniye"]) {
    const choice = choices.getByRole("button", { name, exact: true })
    await choice.focus()
    await choice.press("Enter")
    const sheet = page.getByRole("dialog", { name, exact: true })
    await expect(sheet).toBeVisible()
    await expect(sheet).toHaveAttribute("data-instant", "true")
    await expect(sheet.locator(".service-availability-note")).toContainText(name === "Ayakkabı" ? courierCopy.homeShoeNote.unknown : "hazırlıklarımız sürüyor")
    const url = new URL((await sheet.getByRole("link", { name: "WhatsApp’tan sor" }).getAttribute("href"))!)
    expect(url.pathname).toBe("/908503033193")
    expect(url.searchParams.get("text")).toBe(`Merhaba, ${name.toLocaleLowerCase("tr-TR")} için bilgi almak istiyorum.`)
    // Owner rule (2026-10-12): the website never sends visitors to app.yikat.tech.
    await expect(sheet.getByRole("link", { name: "Uygulamayı aç" })).toHaveCount(0)
    await expect(sheet.locator("a[href*='app.yikat.tech']")).toHaveCount(0)
    await page.keyboard.press("Escape")
    await expect(sheet).not.toBeVisible()
    await expect(choice).toBeFocused()
  }
  const shoes = choices.getByRole("button", { name: "Ayakkabı", exact: true })
  await shoes.click()
  const sheet = page.getByRole("dialog", { name: "Ayakkabı", exact: true })
  await sheet.getByRole("button", { name: "Uygulamayı indir" }).click()
  await expect(sheet).not.toBeVisible()
  const download = page.getByRole("dialog", { name: "Uygulamayı indir" })
  await expect(download).toBeVisible()
  await expect(download.getByRole("link", { name: "App Store’dan indir" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(download).not.toBeVisible()
  await expect(shoes).toBeFocused()
  expect(errors).toEqual([])
})

test("mobile product choices update the example and download restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/urun")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yıkat uygulaması")
  await expect(page.getByRole("button", { name: "Çamaşır", exact: true })).toHaveAccessibleDescription("Yakında")
  await page.getByRole("button", { name: "Çamaşır", exact: true }).click()
  await page.getByRole("button", { name: "Nereden alalım?" }).click()
  await expect(page.getByRole("button", { name: /Ne yıkatalım/ })).toContainText("Yakında")
  await page.getByRole("button", { name: "İş adresim", exact: true }).click()
  await page.getByRole("button", { name: "Ne zaman alalım?" }).click()
  await page.getByRole("button", { name: "13.00 – 17.00", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Nasıl Çalışır?", exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "13.00 – 17.00", exact: true })).toHaveAttribute("aria-pressed", "true")
  await page.getByRole("button", { name: "Nereden alalım?" }).click()
  await expect(page.getByRole("button", { name: "İş adresim", exact: true })).toHaveAttribute("aria-pressed", "true")
  await page.getByRole("button", { name: "Ne yıkatalım?" }).click()
  await expect(page.getByRole("button", { name: "Çamaşır", exact: true })).toHaveAttribute("aria-pressed", "true")
  const download = page.locator(".app-object-actions").getByRole("button", { name: "Uygulamayı indir", exact: true })
  await download.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByRole("link", { name: "App Store’dan indir" })).toHaveAttribute("href", "https://apps.apple.com/tr/app/id6806875753")
  await expect(dialog).not.toContainText("Android çok yakında")
  const play = dialog.getByRole("link", { name: "Google Play’den indir" })
  await expect(play).toHaveAttribute("href", "https://play.google.com/store/apps/details?id=com.yikat.tech")
  await expect(play).toHaveAttribute("target", "_blank")
  await expect(play).toHaveAttribute("rel", "noopener noreferrer")
  await expect(play).toBeVisible()
  await expect.poll(() => play.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await page.keyboard.press("Escape")
  await expect(dialog).not.toBeVisible()
  await expect(download).toBeFocused()
})

test("shop photos switch and the route video loads only when requested", async ({ page }) => {
  const mediaRequests: string[] = []
  page.on("request", request => {
    if (request.url().includes("/videos/shop/bakirkoy-walk.mp4")) mediaRequests.push(request.url())
  })
  await page.goto("/dukkanlarimiz")
  const photos = page.getByRole("group", { name: "Dükkân fotoğrafını seç" })
  const night = photos.getByRole("button", { name: "Akşam", exact: true })
  await night.click()
  await expect(night).toHaveAttribute("aria-pressed", "true")
  await expect(page.getByRole("img", { name: "Bakırköy Yıkat dükkânının akşam ışıkları ve mavi tabelası" })).toBeVisible()
  expect(mediaRequests).toEqual([])

  const opener = page.getByRole("button", { name: "Meydandan dükkâna", exact: true })
  await opener.focus()
  await opener.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Meydandan dükkâna", exact: true })
  const video = page.locator(".shop-walk-dialog video")
  await expect(dialog).toBeVisible()
  await expect.poll(() => video.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
  expect(mediaRequests.length).toBeGreaterThan(0)
  await page.keyboard.press("Escape")
  await expect(dialog).not.toBeVisible()
  await expect.poll(() => video.evaluate(node => (node as HTMLVideoElement).paused)).toBe(true)
  await expect(opener).toBeFocused()
})

test("visual product controls reveal photos, planning and tracking by keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/urun")
  const controls = page.getByRole("group", { name: "Uygulama önizlemesini seç" })
  const preview = page.locator(".app-preview-holder")
  for (const [button, content] of [
    ["Fotoğraflar", "Çiftinin hikâyesi"],
    ["Zaman seçimi", "Alım & teslim"],
    ["Sipariş takibi", "Teslime hazır"],
  ]) {
    const control = controls.getByRole("button", { name: button, exact: true })
    await control.focus()
    await control.press("Enter")
    await expect(control).toHaveAttribute("aria-pressed", "true")
    await expect(preview).toContainText(content)
    await expect(preview).toHaveAttribute("data-instant", "true")
  }
})

test("partner benefits lead directly to the application and keyboard service selection", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/partnerler")
  await expect(page.getByText("Dükkânda bir sipariş", { exact: true })).toHaveCount(0)
  await expect(page.getByRole("group", { name: "İşletmenin hizmetini seç" })).toHaveCount(0)
  await expect(page.getByRole("group", { name: "Örnek siparişin aşamasını seç" })).toHaveCount(0)
  await expect(page.locator(".workshop-benefits + .partner-contact #basvuru")).toBeVisible()
  const apply = page.getByRole("link", { name: "İş ortağı ol", exact: true })
  await apply.press("Enter")
  await expect(page).toHaveURL(/#basvuru$/)
  const services = page.getByRole("group", { name: /Hangi hizmetleri veriyorsun/ })
  const laundry = services.getByRole("checkbox", { name: "Çamaşır", exact: true })
  const shoes = services.getByRole("checkbox", { name: "Ayakkabı", exact: true })
  await expect(laundry).not.toBeChecked()
  await laundry.press("Space")
  await expect(laundry).toBeChecked()
  await shoes.press("Space")
  await expect(shoes).toBeChecked()
  await expect(laundry).toBeChecked()
  await laundry.press("Space")
  await expect(laundry).not.toBeChecked()
  await expect(shoes).toBeChecked()
})

test("partner application success keeps its receipt in view", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  // Exercise the published receipt, without creating a real application.
  await page.route("**/api/partner-applications", route => route.fulfill({
    json: { ok: true, applicationId: "ui-check", mode: "submitted" },
  }))
  await page.goto("/partnerler#basvuru")
  await page.getByRole("textbox", { name: "İşletme adı", exact: true }).fill("Local QA")
  await page.getByRole("textbox", { name: "Ad soyad", exact: true }).fill("Test User")
  await page.getByRole("textbox", { name: "Telefon", exact: true }).fill("0000000000")
  await page.getByRole("textbox", { name: "E-posta", exact: true }).fill("qa@example.com")
  await page.getByRole("checkbox", { name: /KVKK Aydınlatma/ }).check()
  await page.getByRole("button", { name: "Başvuruyu gönder", exact: true }).click()
  const receipt = page.getByRole("status")
  await expect(receipt).toContainText("Başvurun alındı.")
  await expect(receipt).toBeFocused()
  await expect(receipt).toBeInViewport()
})

test("four-step care starts with the order and yields to manual navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/urun")
  const scene = page.locator(".care-tracking")
  await scene.scrollIntoViewIfNeeded()
  await expect(scene.getByRole("heading", { name: "4 Adımda Yıkat" })).toBeVisible()
  await expect(scene.locator(".care-stage")).toHaveAttribute("aria-label", "Sipariş alındı")
  const steps = scene.getByRole("group", { name: "Siparişin dört adımı" })
  // All four stops take five seconds.
  for (const name of ["Kapından alalım", "Temizleniyor", "Kapına bırakalım", "Sipariş ver"]) {
    await expect(steps.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true", { timeout: 2800 })
  }
  await steps.getByRole("button", { name: "Kapına bırakalım", exact: true }).click()
  await steps.getByRole("button", { name: "Temizleniyor", exact: true }).click()
  await expect(scene.locator(".care-stage")).toHaveAttribute("aria-label", "Temizleniyor")
  await page.waitForTimeout(1800)
  await expect(scene.locator(".care-stage")).toHaveAttribute("aria-label", "Temizleniyor")
  await expect(scene.locator('.care-stage-layer[data-active="true"]')).toHaveCSS("opacity", "1")
  for (const layer of await scene.locator('.care-stage-layer[data-active="false"]').all()) {
    await expect(layer).toHaveCSS("opacity", "0")
  }
  const first = steps.getByRole("button", { name: "Sipariş ver", exact: true })
  await first.focus()
  await first.press("Enter")
  await expect(scene.locator(".motion-scene")).toHaveAttribute("data-instant", "true")
  await expect(scene.locator(".care-stage")).toHaveAttribute("aria-label", "Sipariş alındı")
})

// Owner request (2026-10-12): every service explains its care steps in this section.
test("care process: one tab per service, keyboard operable, shoes keep the shop film", async ({ page }) => {
  await page.goto("/")
  const tablist = page.getByRole("tablist", { name: "Hizmet seç" })
  await tablist.scrollIntoViewIfNeeded()
  const names = ["Ayakkabı", "Kuru temizleme", "Çamaşır", "Ütü", "Yorgan & battaniye"]
  await expect(tablist.getByRole("tab")).toHaveText(names)
  const panel = page.getByRole("tabpanel")
  await expect(tablist.getByRole("tab", { name: "Ayakkabı", exact: true })).toHaveAttribute("aria-selected", "true")
  await expect(panel.getByRole("heading", { level: 3 })).toHaveText(["Malzemesine göre", "Fırça ve detay", "Özenle kurutma"])
  await expect(page.locator(".washing-film video")).toBeAttached()
  for (const name of names.slice(1)) {
    await tablist.getByRole("tab", { name, exact: true }).click()
    await expect(tablist.getByRole("tab", { name, exact: true })).toHaveAttribute("aria-selected", "true")
    await expect(tablist.getByRole("tab", { selected: true })).toHaveCount(1)
    await expect(panel.getByRole("listitem")).toHaveCount(3)
    await expect(panel).toContainText("Bu hizmet henüz siparişe açık değil")
    await expect(page.locator(".washing-film video")).toHaveCount(0)
    await expect(page.locator(".washing-film img")).toBeVisible()
  }
  // Arrow keys move and select; Home returns to shoes and the film.
  await tablist.getByRole("tab", { name: "Yorgan & battaniye", exact: true }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(tablist.getByRole("tab", { name: "Ayakkabı", exact: true })).toBeFocused()
  await expect(panel).toContainText("kurutma dolabına")
  await page.keyboard.press("ArrowLeft")
  await expect(tablist.getByRole("tab", { name: "Yorgan & battaniye", exact: true })).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("Home")
  await expect(page.locator(".washing-film video")).toBeAttached()
  // Every choice fits on a phone, including the final tab.
  await page.setViewportSize({ width: 320, height: 700 })
  await tablist.getByRole("tab", { name: "Yorgan & battaniye", exact: true }).click()
  await expect(tablist.getByRole("tab", { name: "Yorgan & battaniye", exact: true })).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test("washing film preserves play intent across scrolling and respects a manual pause", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  const requests: string[] = []
  page.on("request", request => { if (request.url().includes("/videos/care/")) requests.push(request.url()) })
  await page.goto("/")
  await expect(page.locator("main > section")).toHaveCount(5)
  const heading = page.getByRole("heading", { name: "Nasıl temizliyoruz?", exact: true })
  const titleBox = await heading.boundingBox()
  expect(titleBox!.x).toBeGreaterThanOrEqual(0)
  expect(titleBox!.x + titleBox!.width).toBeLessThanOrEqual(320)
  const film = page.locator(".washing-film video")
  await film.scrollIntoViewIfNeeded()
  expect(requests.filter(url => url.endsWith(".mp4"))).toHaveLength(0)
  // Give pause/resume assertions time without running into the short shot's end.
  await film.evaluate(node => { (node as HTMLVideoElement).playbackRate = .25 })
  await page.getByRole("button", { name: "Dükkân videosunu oynat" }).click()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
  await page.locator("footer").scrollIntoViewIfNeeded()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).paused)).toBe(true)
  const pausedAt = await film.evaluate(node => (node as HTMLVideoElement).currentTime)
  await film.scrollIntoViewIfNeeded()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(pausedAt)
  await page.getByRole("button", { name: "Dükkân videosunu duraklat" }).click()
  await page.locator("footer").scrollIntoViewIfNeeded()
  await film.scrollIntoViewIfNeeded()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).paused)).toBe(true)
  await expect(page.getByRole("button", { name: "Dükkân videosunu oynat" })).toBeVisible()
})

test("the muted shop film starts in view and loops without a click", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const film = page.locator(".washing-film video")
  await film.scrollIntoViewIfNeeded()
  await expect(film).toHaveJSProperty("loop", true)
  await expect(film).toHaveJSProperty("muted", true)
  await expect(film).toHaveJSProperty("playsInline", true)
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
  await film.evaluate(node => {
    const player = node as HTMLVideoElement
    player.currentTime = player.duration - .3
  })
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeLessThan(2)
  await expect(film).toHaveJSProperty("ended", false)
  await expect(film).toHaveJSProperty("paused", false)
  await page.getByRole("button", { name: "Dükkân videosunu duraklat" }).click()
  await expect(film).toHaveJSProperty("paused", true)
  await page.getByRole("button", { name: "Dükkân videosunu oynat" }).click()
  await expect(film).toHaveJSProperty("paused", false)
  await expect(page.getByRole("link", { name: "İşini büyüt", exact: true })).toHaveAttribute("href", "/partnerler")
})

test("if automatic playback is blocked, a tap starts the film", async ({ page }) => {
  await page.addInitScript(() => {
    // Playwright's scrolling helpers can set navigator.userActivation. Only a
    // real click on the recovery control should unblock playback in this test.
    let tapped = false
    document.addEventListener("click", event => {
      if (event.isTrusted && event.target instanceof Element && event.target.closest(".washing-play")) tapped = true
    }, true)
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.closest(".shop-film") && !tapped) {
        this.dataset.blocked = "true"
        return Promise.reject(new DOMException("Gesture required", "NotAllowedError"))
      }
      return play.call(this)
    }
  })
  await page.goto("/")
  const film = page.locator(".washing-film video")
  await film.scrollIntoViewIfNeeded()
  await expect(film).toHaveAttribute("data-blocked", "true")
  await expect(film).toHaveJSProperty("paused", true)
  await page.getByRole("button", { name: "Dükkân videosunu oynat" }).click()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
})

test("cancelling a buffering film never starts it later; failed loads can be retried", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" })
  let releaseDownload!: () => void
  const downloadGate = new Promise<void>(resolve => { releaseDownload = resolve })
  await page.route("**/videos/care/*.mp4", async route => {
    await downloadGate
    await route.continue()
  })
  await page.goto("/")
  const film = page.locator(".washing-film video")
  await film.scrollIntoViewIfNeeded()
  await page.getByRole("button", { name: "Dükkân videosunu oynat" }).click()
  const pending = page.getByRole("button", { name: "Dükkân videosunu duraklat" })
  await expect(pending).toHaveAttribute("aria-busy", "true")
  await pending.click()
  releaseDownload()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).readyState)).toBeGreaterThan(0)
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).paused)).toBe(true)
  await expect(page.getByRole("button", { name: "Dükkân videosunu oynat" })).toBeVisible()

  await page.unroute("**/videos/care/*.mp4")
  await page.route("**/videos/care/*.mp4", route => route.abort())
  await page.reload()
  await film.scrollIntoViewIfNeeded()
  await page.getByRole("button", { name: "Dükkân videosunu oynat" }).click()
  const retry = page.getByRole("button", { name: "Videoyu yeniden dene" })
  await expect(retry).toBeVisible()
  await page.unroute("**/videos/care/*.mp4")
  await retry.click()
  await expect.poll(() => film.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
})

test("four-step care works in a short viewport and stays still for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/urun")
  const stage = page.locator(".care-stage")
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute("aria-label", "Sipariş alındı")
  await expect(stage).toHaveAttribute("aria-label", "Kapından alındı", { timeout: 2800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  const scene = page.locator(".care-tracking")
  await scene.getByRole("button", { name: "Temizleniyor", exact: true }).click()
  await expect(scene.locator('.care-stage-layer[data-active="true"]')).toHaveCSS("transition-duration", "0s")
  await expect(scene.locator('.care-stage-layer[data-active="true"] .care-wash-drum')).toHaveCSS("animation-name", "none")
  await page.waitForTimeout(1800)
  await expect(stage).toHaveAttribute("aria-label", "Temizleniyor")
})

test("sample order advances automatically, can pause, and never promotes unavailable services as live", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"no-preference" })
  await page.goto("/urun")
  await expect(page.getByText("Hizmetleri keşfet")).toHaveCount(0)
  const order = page.locator(".sample-order")
  await order.scrollIntoViewIfNeeded()
  const choice = order.getByRole("button", {name:"Çamaşır", exact:true})
  await expect(choice).toContainText("Yakında")
  await expect(order.getByRole("button", {name:/Nereden alalım/})).toHaveAttribute("aria-pressed", "true", {timeout:5500})
  await order.getByRole("button", {name:"Adımları duraklat"}).click()
  await expect(order).toHaveAttribute("data-playing","false")
  await order.getByRole("button", {name:"Adımları oynat"}).click()
  await expect(order.getByRole("button", {name:/Ne zaman alalım/})).toHaveAttribute("aria-pressed","true",{timeout:5500})
})
