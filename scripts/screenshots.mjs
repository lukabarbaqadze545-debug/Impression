import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const browser = await chromium.launch({ executablePath });
await mkdir("screenshots", { recursive: true });
try {
  for (const [size, width, height] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      isMobile: size === "mobile",
      hasTouch: size === "mobile",
    });
    for (const lang of ["en", "ka"]) {
      await page.goto(base + "/" + lang, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await document.querySelector(".sculpture-slot img").decode();
      });
      await page.screenshot({
        path: "screenshots/" + size + "-" + lang + ".png",
      });
      if (lang === "en") {
        await page.getByRole("button", { name: "Studio view", exact: true }).click();
        await page.locator(".studio-object img").evaluate(image => image.decode());
        await page.screenshot({ path: "screenshots/" + size + "-studio.png" });
        await page.keyboard.press("Escape");

        await page.locator("#work").scrollIntoViewIfNeeded();
        await page.waitForFunction(() =>
          [...document.querySelectorAll(".work-card img")].every(
            (img) => img.complete && img.naturalWidth > 0,
          ),
        );
        await page
          .locator("#work")
          .screenshot({ path: "screenshots/" + size + "-work.png" });
        await page.screenshot({
          path: "screenshots/" + size + "-full.png",
          fullPage: true,
        });
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
