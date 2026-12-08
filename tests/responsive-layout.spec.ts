import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status()).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

async function fits(page: Page, viewportWidth: number, selectors: string) {
  const sizes = await page.evaluate((selector) => {
    const items = Array.from(document.querySelectorAll(selector));
    return {
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      outliers: items.flatMap((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width && (rect.left < -0.5 || rect.right > innerWidth + 0.5)
          ? [element.getAttribute("class")]
          : [];
      }),
    };
  }, selectors);
  expect(sizes.viewport).toBe(viewportWidth);
  expect(sizes.scroll).toBeLessThanOrEqual(viewportWidth);
  expect(sizes.outliers).toEqual([]);
}

for (const width of [320, 360, 375, 390, 414, 430, 768, 1440]) {
  test.describe(`responsive layout at ${width}px`, () => {
    const phone = width <= 430;
    test.use({
      viewport: { width, height: 844 },
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: "reduce",
    });

    test("home, gallery, both device previews and contact fit", async ({ page, browserName }) => {
      test.setTimeout(55000);
      const capture = width === 390 && Boolean(process.env.RESPONSIVE_SCREENSHOTS);
      const gallerySelectors = ".work-item, .art-frame, .project-art, .project-art__map, .project-art img, .comparison-frame";
      const previewSelectors = ".project-device, .case-art, .project-art, .project-art__map, .project-art img";
      const shots = `screenshots/responsive/${browserName}`;
      for (const lang of ["ka", "en"]) {
        const record = capture && lang === "ka";
        await open(page, "/" + lang);
        await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /width=device-width.*viewport-fit=cover/);
        await fits(page, width, gallerySelectors);
        const quickLinks = page.locator(".mobile-quick-links");
        if (phone) {
          await expect(quickLinks).toBeVisible();
          expect(await quickLinks.evaluate((nav) => {
            const rect = nav.getBoundingClientRect();
            return getComputedStyle(nav).position === "fixed" && Math.abs(rect.bottom - innerHeight) < 1;
          })).toBe(true);
        }
        const comparison = page.locator(".comparison-frame input");
        await comparison.focus();
        await comparison.press("End");
        await expect(comparison).toHaveValue("100");
        await fits(page, width, gallerySelectors);
        if (record) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: shots + "/home.png" });
          await page.locator(".menu-btn").click();
          await expect(page.locator(".mobile-nav")).toBeVisible();
          await fits(page, width, ".mobile-nav, .mobile-quick-links");
          await page.screenshot({ path: shots + "/navigation.png" });
          await page.locator(".menu-btn").click();
          const gallery = page.locator("#work");
          const cards = gallery.locator(".work-item");
          for (const [index, slug] of ["georoute", "partisano"].entries()) {
            const card = cards.nth(index);
            await card.scrollIntoViewIfNeeded();
            await card.locator("img").evaluate((image: HTMLImageElement) => image.decode());
            await card.screenshot({ path: shots + "/" + slug + "-card.png" });
          }
          const galleryBounds = await gallery.boundingBox();
          await page.screenshot({ path: shots + "/projects.png", fullPage: true, clip: {
            x: 0, y: galleryBounds!.y + await page.evaluate(() => scrollY), width, height: galleryBounds!.height,
          } });
        }
        for (const slug of ["georoute", "partisano"]) {
          await open(page, `/${lang}/work/${slug}`);
          await fits(page, width, previewSelectors);
          await page.locator(".project-preview .preview-switch button").last().click();
          await expect(page.locator(".project-device")).toHaveClass(/is-phone/);
          await fits(page, width, previewSelectors);
          if (slug === "georoute") {
            const map = page.locator(".project-preview .project-art__map");
            expect(await map.evaluate((svg) => {
              const frame = svg.getBoundingClientRect();
              return [...svg.querySelectorAll("circle")].every((circle) => {
                const marker = circle.getBoundingClientRect();
                return marker.left >= frame.left && marker.right <= frame.right;
              });
            })).toBe(true);
          }
          if (record) {
            const preview = page.locator(".project-preview");
            await preview.scrollIntoViewIfNeeded();
            await preview.locator("img").evaluate((image: HTMLImageElement) => image.decode());
            await preview.screenshot({ path: shots + "/" + slug + "-preview.png" });
          }
        }
        await open(page, `/${lang}/contact`);
        const form = page.locator(".inquiry-form");
        await expect(form).toBeVisible();
        await fits(page, width, ".inquiry-form, .inquiry-form input, .inquiry-form select, .inquiry-form textarea");
        if (record) await form.screenshot({ path: shots + "/contact.png" });
      }
    });
  });
}
