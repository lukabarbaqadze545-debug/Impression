import { chromium } from "playwright";
import { copyFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const growthEdition = process.argv.includes("--growth");
const reuseCaptures = process.argv.includes("--reuse-captures");
const fps = growthEdition ? 30 : 24;
const duration = growthEdition ? 36 : 38;
const template = growthEdition ? "growth.html" : "reel.html";
const music = growthEdition ? "cinematic-score.py" : "score.py";
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const work = resolve("artifacts", growthEdition ? "growth-source" : "reel-source");
const asset = (name) => resolve(work, name);
const soundtrack = asset(growthEdition ? "cinematic-score.wav" : "score.wav");
const mastering = growthEdition
  ? ["-af", "aformat=channel_layouts=stereo,loudnorm=I=-14:LRA=8:TP=-1.5,aresample=48000:ocl=stereo"]
  : [];
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const ffmpeg = process.env.FFMPEG_BIN || "ffmpeg";
const output = resolve("artifacts", growthEdition ? "impression-growth-reel.mp4" : "impression-reel.mp4");

function run(command, args) {
  const child = spawn(command, args, { stdio: "inherit" });
  return once(child, "exit").then(([code]) => {
    if (code !== 0) throw new Error(`${command} exited with code ${code}`);
  });
}
async function shoot(target, name) {
  await target.screenshot({ type: "jpeg", quality: 92, path: asset(name) });
}
async function open(page, route) {
  await page.goto(base + route);
  await page.evaluate(() => document.fonts.ready);
}
async function capture(browser) {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await open(desktop, "/ka");
  await desktop.locator(".sculpture-slot img").evaluate((image) => image.decode());
  await shoot(desktop, "desktop.jpg");
  for (let index = 0; index < 8; index++) {
    await desktop.mouse.move(980 + index * 38, 300 + 70 * Math.sin(index / 2));
    if (index === 0) await desktop.locator(".sculpture-slot canvas").waitFor({ timeout: 3000 }).catch(() => {});
    await desktop.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await shoot(desktop, `motion-${index}.jpg`);
  }

  await desktop.emulateMedia({ reducedMotion: "reduce" });
  for (const [project, name] of [["georoute", "geo.jpg"], ["partisano", "partisano.jpg"]]) {
    await open(desktop, "/ka/work/" + project);
    const artwork = desktop.locator(".case-art");
    await artwork.locator("img").evaluate((img) => img.decode());
    await shoot(artwork, name);
  }

  await open(desktop, "/ka#lab");
  const lab = desktop.locator(".lab-console");
  await lab.getByRole("button", { name: "მარშრუტი", exact: true }).click();
  await shoot(lab, "lab-before.jpg");
  await lab.getByRole("checkbox", { name: "გუდაური" }).uncheck();
  await shoot(lab, "lab-after.jpg");
  await desktop.close();

  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  await open(phone, "/ka");
  await phone.locator(".sculpture-slot img").evaluate((image) => image.decode());
  await shoot(phone, "mobile.jpg");
  await open(phone, "/ka/contact");
  if (growthEdition) {
    const form = phone.locator(".inquiry-form");
    await shoot(form, "mobile-form.jpg");
  } else {
    await shoot(phone, "mobile-contact.jpg");
  }
  await phone.close();
}

await mkdir(work, { recursive: true });
await Promise.all([
  copyFile("scripts/reel/" + template, asset("reel.html")),
  copyFile("public/impression-emblem.webp", asset("emblem.webp")),
  copyFile("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", asset("inter.woff2")),
  copyFile("node_modules/@fontsource-variable/noto-sans-georgian/files/noto-sans-georgian-georgian-wght-normal.woff2", asset("georgian.woff2")),
]);
const browser = await chromium.launch({ executablePath });
try {
  if (reuseCaptures) {
    console.log("Using the existing browser captures and soundtrack.");
  } else {
    const audio = run(process.env.PYTHON_BIN || "python3", ["scripts/reel/" + music, soundtrack]);
    await Promise.all([capture(browser), audio]);
    console.log("Live desktop, mobile and interaction captures complete.");
  }
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(pathToFileURL(asset("reel.html")).href);
  if (growthEdition) await page.evaluate(() => window.waitForAssets());
  await page.evaluate(() => document.fonts.ready);
  const encode = spawn(ffmpeg, [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "image2pipe", "-framerate", String(fps), "-vcodec", "mjpeg", "-i", "pipe:0",
    "-i", soundtrack,
    ...mastering,
    "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-threads", "4",
    "-movflags", "+faststart", "-shortest", output,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const completed = once(encode, "exit");
  encode.stdin.on("error", () => {});
  try {
    for (let frame = 0; frame < fps * duration; frame++) {
      await page.evaluate((time) => window.drawFrame(time), frame / fps);
      const jpeg = await page.screenshot({ type: "jpeg", quality: 93 });
      if (!encode.stdin.write(jpeg)) {
        await once(encode.stdin, "drain");
      }
      if (frame % (fps * 8) === 0) console.log(`Rendered ${frame / fps}s / ${duration}s`);
    }
  } finally {
    encode.stdin.end();
  }
  const [code] = await completed;
  if (code !== 0) throw new Error(`FFmpeg exited with code ${code}`);
  console.log(output);
} finally {
  await browser.close();
}
