import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("deletion request is public and explains the actual email action", async ({ page }) => {
  const response = await page.goto("/hesap-silme")
  expect(response?.status()).toBe(200)
  await expect(page.getByRole("heading", { level: 1, name: "Hesap silme" })).toBeVisible()
  await expect(page.getByText("Yıkat müşteri hesabınız ve kişisel verileriniz")).toBeVisible()
  await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", "https://www.yikat.tech/hesap-silme")

  const request = page.getByRole("link", { name: "Silme talebi için e-posta yaz" })
  const href = await request.getAttribute("href")
  expect(href).not.toBeNull()
  const mail = new URL(href!)
  expect(mail.protocol).toBe("mailto:")
  expect(mail.pathname).toBe("destek@yikat.tech")
  expect(mail.searchParams.get("subject")).toContain("hesap silme talebi")
  expect(mail.searchParams.get("body")).toContain("hesabıma kayıtlı e-posta adresinden")

  // Requesting erasure must not introduce another form that collects credentials.
  await expect(page.locator("input, textarea, form")).toHaveCount(0)
  await expect(page.getByText(/bağlantıya dokunmak hesabınızı silmez/)).toBeVisible()
  await expect(page.getByText("Şifrenizi, doğrulama kodunuzu veya kart bilgilerinizi göndermeyin.")).toBeVisible()
  await expect(page.getByRole("main")).toContainText("yaklaşık 30 günlük bekleme")
  await expect(page.getByRole("main")).toContainText("10 yıla kadar")
  // Sürüm 3.1 (2026-12-23): what the deletion waits for, and the accepted form that keeps the pickup address.
  await expect(page.getByRole("main")).toContainText("varsa anonimleştirme, o iş sonuçlanınca yapılır.")
  await expect(page.getByRole("main")).toContainText("Onayladığınız sipariş formları, alım adresinizle birlikte 3 yıl saklanır, sonra silinir.")
  await expect(page.getByRole("main")).toContainText("Profil → Hesap bilgilerim → Hesabımı sil")
  // Sözleşme Seti v3.0 (2026-12-09): the privacy policy is Metin 3 Bölüm A.
  await expect(page.getByRole("link", { name: "Gizlilik Politikası", exact: true })).toHaveAttribute("href", "/gizlilik-ve-kvkk#bolum-a")
})

test("deletion help is discoverable from the footer and sitemap", async ({ page, request }) => {
  await page.goto("/")
  const link = page.locator("footer").getByRole("link", { name: /Hesap silme/i })
  await expect(link).toHaveAttribute("href", "/hesap-silme")
  await link.click()
  await expect(page).toHaveURL(/\/hesap-silme$/)
  const sitemap = await request.get("/sitemap.xml")
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain("https://www.yikat.tech/hesap-silme")
})

test("deletion help has no serious accessibility violations", async ({ page }) => {
  await page.goto("/hesap-silme")
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([])
})

test("deletion help and section headings remain usable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  try {
    await page.goto("/hesap-silme")
    await expect(page.getByRole("link", { name: "Silme talebi için e-posta yaz" })).toBeVisible()
    await page.goto("/")
    const heading = page.getByRole("heading", { level: 1, name: "Yıkattın mı bro?" })
    await expect(heading).toBeVisible()
    await expect(heading).toHaveCSS("opacity", "1")
    await expect(heading).toHaveCSS("filter", "none")
    await expect(page.getByRole("group", { name: "Neyi yıkatalım?" }).getByRole("button")).toHaveCount(5)
    await expect(page.getByRole("link", { name: "WhatsApp’tan yaz", exact: true }).first()).toHaveAttribute("href", "https://wa.me/908503033193")
    await expect(page.locator(".shops-invitation").getByRole("link", { name: "Dükkânlarımız" })).toHaveAttribute("href", "/dukkanlarimiz")
    await page.goto("/dukkanlarimiz")
    await expect(page.getByRole("heading", { name: "Bakırköy" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Caddebostan" })).toBeVisible()
    const upcoming = page.getByRole("region", { name: "Caddebostan" })
    await expect(upcoming).toContainText("Yakında Anadolu Yakası’ndayız.")
    await expect(upcoming).toContainText("Adresi ve açılış tarihini burada paylaşacağız.")
    await expect(upcoming.getByRole("link")).toHaveCount(0)
  } finally {
    await context.close()
  }
})
