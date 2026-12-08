import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const origin = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const folder = "screenshots/studio-refresh";
const browser = await chromium.launch({ executablePath });
await mkdir(folder, { recursive: true });
const sizes = [[360, 800], [390, 844], [430, 932], [768, 1024], [1440, 900]];

async function visit(page, path) {
  await page.goto(origin + path);
  await page.evaluate(() => document.fonts.ready);
}
async function save(target, name) {
  await target.screenshot({ path: folder + "/" + name + ".png", animations: "disabled" });
}
async function widthCheck(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(overflow <= 0, label + " overflows horizontally by " + overflow + "px");
}

try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: width <= 760, hasTouch: width <= 768,
      reducedMotion: "reduce", deviceScaleFactor: 1,
    });
    for (const lang of ["ka", "en"]) {
      await visit(page, "/" + lang);
      await page.locator(".sculpture-slot img").evaluate(img => img.decode());
      await widthCheck(page, lang + " home at " + width);
      const ordered = await page.evaluate(() => {
        const bounds = selector => document.querySelector(selector).getBoundingClientRect();
        const copy = bounds(".hero-copy"), stage = bounds(".stage"), actions = bounds(".hero-actions");
        return innerWidth <= 840 ? copy.bottom <= stage.top && stage.bottom <= actions.top &&
          stage.width >= bounds(".hero-main").width * 0.98
          : copy.right <= stage.left && actions.right <= stage.left;
      });
      assert(ordered, lang + " hero at " + width + " overlaps");
      if (lang === "ka") await save(page, "home-ka-" + width);
      await visit(page, "/" + lang + "/contact");
      await widthCheck(page, lang + " contact at " + width);
      if (lang === "ka" && width === 390) await save(page.locator(".inquiry-form"), "inquiry-ka-390");
    }
    if (width === 390 || width === 1440) {
      await visit(page, "/ka#outcomes");
      await page.locator(".design-comparison img").evaluate(img => img.decode());
      await save(page.locator(".design-comparison"), "comparison-ka-" + width);
      await visit(page, "/ka/work/georoute");
      const preview = page.locator(".project-preview");
      await preview.getByRole("button", { name: "მობილური" }).click();
      await preview.locator("img").evaluate(img => img.decode());
      await widthCheck(page, "project phone preview at " + width);
      await save(preview, "project-preview-ka-" + width);
    }
    await page.close();
    console.log(width + "px · Georgian and English layouts passed");
  }

  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
  });
  const cdp = await phone.context().newCDPSession(phone);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await phone.addInitScript(() => {
    window.studioMetrics = { lcp: 0, cls: 0 };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.studioMetrics.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.studioMetrics.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await visit(phone, "/ka");
  await phone.locator(".sculpture-slot img").evaluate(img => img.decode());
  await phone.waitForFunction(() => window.studioMetrics.lcp > 0);
  const metrics = await phone.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    const image = document.querySelector(".sculpture-slot img");
    return {
      ...window.studioMetrics,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
      asset: new URL(image.currentSrc).pathname,
      assetTransferBytes: resources.find(entry => entry.name === image.currentSrc)?.transferSize,
      initialWebGL: Boolean(document.querySelector(".sculpture-slot canvas")),
    };
  });
  assert.equal(metrics.asset, "/sculpture-small.webp");
  assert.equal(metrics.initialWebGL, false);
  assert(metrics.cls < 0.1, "The first screen shifts as it loads");
  console.log("Cold slow-mobile sample", JSON.stringify(metrics));
  await phone.close();
} finally {
  await browser.close();
}
