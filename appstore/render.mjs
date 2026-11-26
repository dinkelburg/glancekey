// Renders the App Store screenshots and the app preview video into build/appstore.
//   node render.mjs            both
//   node render.mjs shots      screenshots only (1320 × 2868, iPhone 6.9"; 2007 × 2853, iPhone Duo open)
//   node render.mjs creative   the product page header (3840 × 1646) and search results asset (3840 × 2560)
//   node render.mjs video      app preview only (886 × 1920, 30 fps, H.264 with a silent stereo track, as App Store
//                              Connect asks for, encoded by encode.swift); also poster.png, the frame at POSTER seconds
// Fonts come from macOS (SF Pro, SF Mono) and the video encoder is AVFoundation, so render on a Mac.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "build", "appstore");
const what = process.argv[2] ?? "all";
const POSTER = 6.2;

const browser = await chromium.launch();
try {
  if (what === "all" || what === "shots") await shots();
  if (what === "all" || what === "creative") await creative();
  if (what === "all" || what === "video") await video();
} finally {
  await browser.close();
}

// The product page header (3840 × 1646) and the search results asset (3840 × 2560), drawn at a quarter size.
async function creative() {
  const dir = join(out, "creative");
  mkdirSync(dir, { recursive: true });
  // Zoomed 2× and drawn at 2×: screenshots clip to whole CSS pixels, and the header is 411.5 high at a quarter size.
  const page = await browser.newPage({ viewport: { width: 2100, height: 2300 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(join(here, "creative.html")).href);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.querySelectorAll(".board").forEach((b) => (b.style.zoom = 2)));
  for (const id of ["header", "search"]) {
    const box = await page.locator(`#${id}`).boundingBox();
    await page.screenshot({ path: join(dir, `${id}.png`), clip: box });
    console.log(`creative/${id}.png`);
  }
  await page.close();
}

async function shots() {
  const dir = join(out, "screenshots");
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 3 });
  await page.goto(pathToFileURL(join(here, "screenshots.html")).href);
  await page.evaluate(() => document.fonts.ready);
  // The iPhone Duo boards ("duo-…", 2007 × 2853) go in a folder of their own: App Store Connect takes them apart.
  mkdirSync(join(out, "screenshots-duo"), { recursive: true });
  for (const board of await page.$$(".board")) {
    const id = await board.getAttribute("id");
    const file = id.startsWith("duo-") ? `screenshots-duo/${id.slice(4)}.png` : `screenshots/${id}.png`;
    await board.screenshot({ path: join(out, file) });
    console.log(file);
  }
  await page.close();
}

async function video() {
  mkdirSync(out, { recursive: true });
  const [width, height, fps] = [886, 1920, 30];
  const page = await browser.newPage({ viewport: { width: width / 2, height: height / 2 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(join(here, "preview.html")).href);
  await page.evaluate(() => document.fonts.ready);
  const duration = await page.evaluate(() => window.DURATION);
  const frames = Math.round(duration * fps);
  const file = join(out, "preview.mp4");
  // encode.swift reads each frame as a 4-byte length and a PNG.
  const encoder = spawn("swift", [join(here, "encode.swift"), file, String(fps), String(width), String(height), String(frames)], { stdio: ["pipe", "inherit", "inherit"] });
  let failed = null;
  const done = new Promise((resolve, reject) => encoder.on("close", (code) => (code ? reject((failed = new Error(`encode.swift exited with ${code}`))) : resolve())));
  done.catch(() => {});
  const write = async (data) => {
    if (failed) throw failed;
    if (!encoder.stdin.write(data)) await Promise.race([new Promise((r) => encoder.stdin.once("drain", r)), done]);
  };
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    const png = await page.screenshot({ type: "png" });
    const header = Buffer.alloc(4);
    header.writeUInt32BE(png.length);
    await write(header);
    await write(png);
    if (i % 30 === 0) process.stdout.write(`\rframe ${i}/${frames}`);
  }
  encoder.stdin.end();
  await done;
  await page.evaluate((t) => window.renderAt(t), POSTER);
  await page.screenshot({ path: join(out, "poster.png") });
  console.log(`\rpreview.mp4 (${duration} s, ${frames} frames) and poster.png`);
  await page.close();
}
