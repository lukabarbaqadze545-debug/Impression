import { expect, test } from "@playwright/test";
import { analyticsEnabled, consentCookie, type SiteEvent } from "../lib/analytics";

test("canonical links, social cards, privacy links and localized 404 are usable", async ({ page, request }) => {
  const response = await page.goto("/ka/contact");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/[^/]+\/ka\/contact$/);
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", /\/en\/contact$/);
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", /\/ka\/contact$/);
  await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute("content", "image/jpeg");
  await expect(page.locator(".inquiry-steps h2")).toBeVisible();
  await expect(page.locator(".inquiry-steps h2")).toHaveCSS("max-width", "none");
  expect((await request.get("/social-ka.jpg")).headers()["content-type"]).toBe("image/jpeg");
  expect((await request.get("/social-en.jpg")).status()).toBe(200);
  for (const url of ["/sitemap.xml", "/robots.txt"]) {
    expect((await (await request.get(url)).text())).not.toContain("localhost");
  }
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/ka/privacy");
  await page.locator(".privacy-note a").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("კონფიდენციალურობის პოლიტიკა");
  expect((await page.goto("/en/work/missing"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found.");
  expect((await request.get("/missing")).status()).toBe(404);
});

test("the default build opens privacy settings without enabling trackers", async ({ page, request }) => {
  test.skip(analyticsEnabled, "This check runs against the default build.");
  await page.goto("/en");
  await expect(page.locator(".consent-banner")).toHaveCount(0);
  await page.getByRole("button", { name: "Cookie settings" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("trackers are off");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect((await request.post("/api/analytics", { data: {} })).status()).toBe(404);
});

test("optional analytics respects reject, accept and withdrawal in both languages", async ({ page, context }) => {
  test.skip(!analyticsEnabled, "Run with NEXT_PUBLIC_ANALYTICS_ENABLED=true at build and test time.");
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/analytics", async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: 204 });
  });
  await page.goto("/ka?utm_source=facebook&utm_medium=cpc&utm_campaign=launch&fbclid=synthetic-test");
  const banner = page.locator(".consent-banner");
  await expect(banner).toBeVisible();
  expect(sent).toHaveLength(0);
  await banner.getByRole("button", { name: "არასავალდებულოს უარყოფა" }).click();
  await page.reload();
  await expect(banner).toHaveCount(0);
  expect(sent).toHaveLength(0);
  await page.getByRole("button", { name: "Cookie-ების პარამეტრები" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "ყველას მიღება" }).click();
  await expect.poll(() => sent[0]).toEqual({
    event: "page_view", path: "/ka", source: "facebook", medium: "paid_social",
    campaign: "launch", tagged: "yes",
  });
  await page.locator(".work-card").first().click();
  await expect.poll(() => sent.some((item) => item.event === "project_view")).toBe(true);
  await page.locator(".head-contact").click();
  const form = page.locator(".inquiry-form");
  await form.locator("[name=name]").fill("Test visitor");
  await form.locator("[name=email]").fill("visitor@example.test");
  await form.locator("[name=description]").fill("Private synthetic text");
  await page.route("**/api/inquiry", (route) => route.fulfill({ json: { code: "accepted" } }));
  await form.locator('button[type="submit"]').click();
  const required: SiteEvent[] = ["contact_click", "inquiry_start", "inquiry_accepted"];
  await expect.poll(() => required.every((event) => sent.some((item) => item.event === event))).toBe(true);
  expect(JSON.stringify(sent)).not.toMatch(/synthetic-test|Test visitor|visitor@example.test|Private synthetic text/);
  await page.goto("/en/contact");
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await expect(page.getByRole("dialog")).toContainText("Analytics is allowed");
  await page.getByRole("dialog").getByRole("button", { name: "Reject optional" }).click();
  const count = sent.length;
  await page.goto("/en/work/georoute");
  await expect(banner).toHaveCount(0);
  expect(sent).toHaveLength(count);
  expect((await context.cookies()).find((cookie) => cookie.name === consentCookie)?.value).toBe("denied");
  expect(await page.evaluate(() => sessionStorage.getItem("impression_campaign"))).toBeNull();
});
