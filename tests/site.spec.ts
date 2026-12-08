import { test, expect } from "@playwright/test";

for (const lang of ["en", "ka"]) {
  test(lang + " gallery, cases, language and navigation", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/" + lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await page.locator(".hero-actions a").first().click();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator(".work-card")).toHaveCount(2);
    await expect(page.locator(".work-live")).toHaveAttribute("href", "https://geo-route-2.vercel.app/");
    expect(await page.locator("main").evaluate(main => {
      const sections = Array.from(main.children);
      return sections.indexOf(main.querySelector("#work")!) < sections.indexOf(main.querySelector("#outcomes")!);
    })).toBe(true);
    for (const [i, slug] of ["georoute", "partisano"].entries()) {
      await page.locator(".work-card").nth(i).click();
      await expect(page).toHaveURL(new RegExp(lang + "/work/" + slug + "$"));
      await expect(page.locator(".case-body article")).toHaveCount(3);
      if (slug === "georoute")
        await expect(page.locator(".case-live")).toHaveAttribute("href", "https://geo-route-2.vercel.app/");
      await page.locator(".back").click();
    }
    await page.locator(".work-card").nth(1).click();
    const other = lang === "en" ? "ka" : "en";
    await page.locator(".language [hreflang=" + other + "]").click();
    await expect(page).toHaveURL(new RegExp(other + "/work/partisano$"));
    await page.locator(".next-case a").click();
    await expect(page).toHaveURL(/work\/georoute$/);
    await page.locator(".case-body .btn").click();
    await expect(page).toHaveURL(/#inquiry$/);
    expect(errors).toEqual([]);
  });
}

test("service selection and honest unconfigured email state", async ({
  page,
}) => {
  await page.goto("/en");
  const rows = page.locator(".service-list details");
  await expect(rows).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    const row = rows.nth(i);
    if ((await row.getAttribute("open")) === null)
      await row.locator("summary").click();
    await expect(row.locator(".service-detail p")).toBeVisible();
  }
  await rows.last().locator("a[href*=inquiry]").click();
  await expect(page.locator("[name=service]")).toHaveValue("sales-growth");
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.locator("[name=name]")).toBeFocused();
  await page.locator("[name=name]").fill("Integration Test");
  await page.locator("[name=email]").fill("qa@example.test");
  await page.locator("[name=company]").fill("Example studio");
  await page.locator("[name=budget]").selectOption("gel-5000");
  await page.locator("[name=deadline]").fill("2027-05-01");
  await page
    .locator("textarea[name=description]")
    .fill("Test inquiry for a bilingual design project.");
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.locator(".form-message")).toContainText(
    "has not been sent",
  );
  await expect(page.locator("[name=name]")).toHaveValue("Integration Test");
  await expect(page.getByRole("button", { name: "Open inquiry in email app" })).toBeVisible();
});

test("all five lab controls change their output", async ({ page }) => {
  await page.goto("/en#lab");
  const slider = page.locator(".lab-console input[type=range]");
  await slider.focus();
  await slider.press("ArrowRight");
  await expect(page.locator(".slider-label output")).toHaveText("4 Hz");
  await page.getByRole("button", { name: "Object viewer" }).click();
  await slider.focus();
  await slider.press("End");
  await expect(page.locator(".slider-label output")).toHaveText("360°");
  await page.getByRole("button", { name: "Capacity dashboard" }).click();
  await slider.focus();
  await slider.press("ArrowRight");
  await expect(page.locator(".dash strong")).toContainText("150");
  await page.getByRole("button", { name: "Route builder" }).click();
  const path = await page
    .locator(".view-route polyline")
    .getAttribute("points");
  await page.getByRole("checkbox", { name: "Gudauri" }).uncheck();
  await expect(page.locator(".view-route polyline")).not.toHaveAttribute(
    "points",
    path!,
  );
  await page.getByRole("button", { name: "Interface spacing" }).click();
  await slider.focus();
  await slider.press("End");
  await expect(page.locator(".sample-ui")).toHaveCSS("gap", "26px");
});

test("hero creates WebGL on interaction and changes view", async ({ page }) => {
  await page.goto("/en");
  await page.locator(".sculpture-slot").hover();
  await expect(page.locator(".sculpture-slot canvas")).toBeVisible();
  await page.locator(".stage-edge.bottom .rotate").click();
  await expect(page.locator(".stage-edge.bottom .rotate")).toContainText("45°");
});

test("reduced motion and unavailable WebGL both retain manual rotation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.locator(".stage-edge.bottom .rotate").click();
  await expect(page.locator(".sculpture-slot img")).toHaveAttribute(
    "src",
    "/sculpture-turn-3.webp",
  );
  await expect(page.locator(".sculpture-slot canvas")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...args: unknown[]
    ) {
      if (kind.startsWith("webgl")) return null;
      return Reflect.apply(get, this, [kind, ...args]);
    } as typeof get;
  });
  await page.reload();
  await page.locator(".stage-edge.bottom .rotate").click();
  await expect(page.locator(".sculpture-slot img")).toHaveAttribute(
    "src",
    "/sculpture-turn-3.webp",
  );
});

test("mobile menu, keyboard and responsive languages", async ({ page }) => {
  test.setTimeout(60000);
  for (const width of [320, 360, 390, 430, 768, 840, 841, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const lang of ["en", "ka"]) {
      await page.goto("/" + lang);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      const logos = page.locator(".brand-emblem");
      await expect(logos).toHaveCount(2);
      for (const logo of await logos.all()) {
        await expect(logo).toHaveJSProperty("naturalWidth", 192);
      }
      if (width <= 840) {
        const menu = page.locator(".menu-btn");
        await menu.click();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await page.locator("#mobile-nav a").nth(2).click();
        await expect(page).toHaveURL(/#lab$/);
        await expect(menu).toHaveAttribute("aria-expanded", "false");
      }
    }
  }
  await page.goto("/en");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
});

test("root, metadata, social art, sitemap and unknown route", async ({
  request,
}) => {
  const res = await request.get("/");
  expect(res.url()).toMatch(/\/ka$/);
  expect(await res.text()).toContain("og:image");
  for (const url of [
    "/sitemap.xml",
    "/robots.txt",
    "/social.webp",
    "/impression-icon.png",
    "/impression-emblem.webp",
  ]) {
    expect((await request.get(url)).status()).toBe(200);
  }
  expect((await request.get("/en/work/unknown")).status()).toBe(404);
});

test("an interrupted submission keeps the brief and retries with the same request ID", async ({
  page,
}) => {
  await page.goto("/ka#inquiry");
  let attempts = 0;
  const ids: string[] = [];
  await page.route("**/api/inquiry", async (route) => {
    ids.push(route.request().postDataJSON().submissionId);
    if (++attempts === 1) await route.abort("failed");
    else
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ code: "accepted" }),
      });
  });
  await page.locator("input[name=name]").fill("ტესტი");
  await page.locator("input[name=email]").fill("qa@example.test");
  await page.locator("select[name=service]").selectOption("websites");
  await page
    .locator("textarea")
    .fill("სატესტო განაცხადი ახალი ვებსაიტის შესახებ.");
  const send = page.locator("form button[type=submit]");
  await send.click();
  await expect(page.locator(".form-message")).toContainText(
    "გაგზავნა ვერ დადასტურდა",
  );
  await expect(page.locator("input[name=name]")).toHaveValue("ტესტი");
  await send.click();
  await expect(page.locator(".form-message")).toContainText(
    "გასაგზავნად მიიღო",
  );
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
  await expect(page.locator("textarea")).toHaveValue("");
});
test("header actions, language switch at an anchor and return to top", async ({
  page,
}) => {
  await page.goto("/en");
  for (const [i, id] of ["work", "services", "lab"].entries()) {
    await page.locator(".nav-desktop a").nth(i).click();
    await expect(page).toHaveURL(new RegExp("#" + id + "$"));
  }
  await page.locator(".head-contact").click();
  await expect(page).toHaveURL(/en\/contact$/);
  await page.locator(".language [hreflang=ka]").click();
  await expect(page).toHaveURL(/ka\/contact$/);
  await page.locator(".footer-inner a").last().click();
  await expect(page).toHaveURL(/#main$/);
  await page.locator(".header .brand").click();
  await expect(page).toHaveURL(/\/ka$/);
  await page.locator(".hero-rail a[href='#outcomes']").click();
  await expect(page).toHaveURL(/#outcomes$/);
  await page.locator(".hero-rail a[href='#work']").click();
  await expect(page).toHaveURL(/#work$/);
  await page.locator(".header .brand").click();
  await expect(page).toHaveURL(/\/ka$/);
  await page.locator(".hero-actions a").last().click();
  await expect(page).toHaveURL(/ka\/contact$/);
});

test("studio view opens, rotates and restores keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const trigger = page.getByRole("button", { name: "Studio view", exact: true });
  await trigger.click();
  const studio = page.getByRole("dialog");
  await expect(studio).toBeVisible();
  await studio.getByRole("button", { name: /Rotate sculpture/ }).click();
  await expect(studio.locator("img")).toHaveAttribute("src", "/sculpture-turn-3.webp");
  await page.keyboard.press("Escape");
  await expect(studio).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("case goal carries through localization and a downloadable brief", async ({ page }) => {
  await page.goto("/en/work/georoute");
  await page.locator(".case-body .btn").click();
  await expect(page.locator("select[name=service]")).toHaveValue("applications");
  await expect(page.locator("select[name=goal]")).toHaveValue("journey");
  await page.locator(".language [hreflang=ka]").click();
  await expect(page.locator("select[name=goal]")).toHaveValue("journey");
  await page.locator("input[name=name]").fill("ტესტი");
  await page.locator("input[name=email]").fill("qa@example.test");
  await page.locator("textarea").fill("სატესტო განაცხადი ახალი ვებაპლიკაციის შესახებ.");
  const budget = page.locator("select[name=budget]");
  await expect(budget.locator("option")).toHaveText([
    "შევთანხმდებით", "2000 ლარამდე", "5000 ლარამდე", "15000 ლარამდე",
  ]);
  await expect(budget).toHaveValue("undecided");
  await budget.selectOption("gel-2000");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "განაცხადის ჩამოტვირთვა" }).click();
  const brief = await downloaded;
  expect(brief.suggestedFilename()).toBe("impression-project-brief.txt");
  const { readFile } = await import("node:fs/promises");
  const contents = await readFile((await brief.path())!, "utf8");
  expect(contents).toContain("გავუმარტივოთ მომხმარებელს");
  expect(contents).toContain("2000 ლარამდე");
  await expect(page.locator("textarea")).toHaveValue("სატესტო განაცხადი ახალი ვებაპლიკაციის შესახებ.");
});

test("standalone Contact validates and submits the requested fields", async ({ page }) => {
  await page.goto("/en/contact");
  await expect(page.getByRole("heading", { name: "Contact." })).toBeVisible();
  const form = page.locator(".inquiry-form");
  await expect(form.getByLabel("Company website (optional)")).toBeVisible();
  await expect(form.locator("[required]")).toHaveCount(3);
  await expect(page.locator(".inquiry-steps li")).toHaveCount(3);
  const budget = form.getByRole("combobox", { name: "Estimated budget (GEL)" });
  await expect(budget).toHaveValue("undecided");
  await budget.selectOption("gel-15000");
  await form.locator("input[name=name]").fill("Contact Test");
  await form.locator("input[name=email]").fill("contact@example.test");
  await form.locator("input[name=companyWebsite]").fill("https://example.test");
  await form.locator("textarea").fill("We would like to discuss a company website.");
  await page.route("**/api/inquiry", async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      company: "", companyWebsite: "https://example.test", service: "", budget: "gel-15000", lang: "en",
    });
    await route.fulfill({ json: { code: "accepted" } });
  });
  await form.getByRole("button", { name: "Send inquiry" }).click();
  await expect(form.getByRole("status")).toContainText("accepted for email delivery");
  await expect(form.locator("textarea")).toHaveValue("");
});

test("growth simulation updates both scenarios from the same traffic", async ({ page }) => {
  await page.goto("/en#outcomes");
  const study = page.locator(".conversion-study");
  await expect(study).toContainText("Illustrative simulation");
  const totals = study.locator("dd");
  await expect(totals.first()).toHaveText("14 → 39");
  await expect(totals.last()).toHaveText("₾1,680 → ₾4,680");
  await study.getByLabel("Conversion scenario").selectOption("1");
  await expect(totals.first()).toHaveText("14 → 30");
  const visits = study.getByRole("slider", { name: "Site visits" });
  await visits.focus();
  await page.keyboard.press("Home");
  await expect(totals.first()).toHaveText("7 → 15");
  await expect(totals.last()).toHaveText("₾840 → ₾1,800");
  await study.getByRole("button", { name: "5,000" }).click();
  await expect(totals.first()).toHaveText("70 → 150");
  await study.getByRole("link", { name: "Discuss sales growth" }).click();
  await expect(page.locator("[name=service]")).toHaveValue("sales-growth");
});

test("comparison supports touch presets and keyboard adjustments", async ({ page }) => {
  await page.goto("/ka#outcomes");
  const section = page.locator(".design-comparison");
  const reveal = section.getByRole("slider");
  await expect(reveal).toHaveValue("58");
  await section.getByRole("button", { name: "მანამდე" }).click();
  await expect(reveal).toHaveValue("0");
  await reveal.press("ArrowRight");
  await expect(reveal).toHaveValue("1");
  await section.getByRole("button", { name: "შემდეგ" }).click();
  await expect(reveal).toHaveValue("100");
  const canvas = section.locator(".comparison-canvas");
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds!.x + bounds!.width / 4, bounds!.y + bounds!.height / 2);
  await page.mouse.up();
  await expect(reveal).toHaveValue("75");
});

test("project previews switch between desktop and phone layouts", async ({ page }) => {
  await page.goto("/en/work/georoute");
  const preview = page.locator(".project-preview");
  await expect(preview.getByRole("button", { name: "Desktop" })).toHaveAttribute("aria-pressed", "true");
  await preview.getByRole("button", { name: "Mobile" }).click();
  await expect(preview.locator(".project-device")).toHaveClass(/is-phone/);
  await preview.getByRole("button", { name: "Desktop" }).click();
  await expect(preview.locator(".project-device")).not.toHaveClass(/is-phone/);
});
