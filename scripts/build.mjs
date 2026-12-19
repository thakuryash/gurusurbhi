import { cp, mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const photos = path.join(root, "photos");

const pages = [
  "index.html",
  "rooms.html",
  "restaurant.html",
  "menu.html",
  "renuka-ji.html",
  "contact.html",
  "404.html"
];

const staticFiles = [
  "styles.css",
  "main.js",
  "favicon.svg",
  "robots.txt",
  "sitemap.xml",
  "_headers",
  "_redirects"
];

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "photos"), { recursive: true });

for (const file of pages) {
  await cp(path.join(root, file), path.join(dist, file));
}
for (const file of staticFiles) {
  await cp(path.join(root, file), path.join(dist, file));
}

const images = (await readdir(photos)).filter((name) => name.endsWith(".jpg"));
for (const name of images) {
  const input = path.join(photos, name);
  const base = name.replace(/\.jpg$/, "");
  await cp(input, path.join(dist, "photos", name));
  const meta = await sharp(input).rotate().metadata();
  await sharp(input)
    .rotate()
    .webp({ quality: 76, effort: 5 })
    .toFile(path.join(photos, `${base}.webp`));
  await cp(path.join(photos, `${base}.webp`), path.join(dist, "photos", `${base}.webp`));
  if ((meta.width || 0) > 900) {
    await sharp(input)
      .rotate()
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 74, effort: 5 })
      .toFile(path.join(photos, `${base}-800.webp`));
    await cp(path.join(photos, `${base}-800.webp`), path.join(dist, "photos", `${base}-800.webp`));
  }
}

await sharp(path.join(root, "favicon.svg"))
  .resize(180, 180)
  .png()
  .toFile(path.join(root, "apple-touch-icon.png"));
await cp(path.join(root, "apple-touch-icon.png"), path.join(dist, "apple-touch-icon.png"));

const problems = [];
const titles = new Map();

for (const file of pages) {
  const html = await (await import("node:fs/promises")).readFile(path.join(dist, file), "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const h1s = [...html.matchAll(/<h1[\s>]/g)];
  if (!title) problems.push(`${file}: missing title`);
  if (!description) problems.push(`${file}: missing description`);
  if (file !== "404.html" && !canonical?.startsWith("https://gurusurbhi.in/")) {
    problems.push(`${file}: canonical must use https://gurusurbhi.in`);
  }
  if (h1s.length !== 1) problems.push(`${file}: expected one h1, found ${h1s.length}`);
  if (html.includes("aggregateRating") || html.includes('"@type": "Review"')) {
    problems.push(`${file}: review rating markup is not allowed`);
  }
  if (html.includes("/gurusurbhi/")) problems.push(`${file}: hardcoded GitHub Pages base path`);
  if (!html.includes("Madhuban Colony") || !html.includes("+91 85809 22251") || !html.includes("01702 292787")) {
    problems.push(`${file}: business name, address or phone missing`);
  }
  if (!html.includes("google.com/maps")) {
    problems.push(`${file}: Google Maps link missing`);
  }
  if (title) {
    if (titles.has(title)) problems.push(`${file}: duplicate title also used by ${titles.get(title)}`);
    titles.set(title, file);
  }
}

const sitemap = await (await import("node:fs/promises")).readFile(path.join(dist, "sitemap.xml"), "utf8");
for (const file of pages.filter((name) => name !== "404.html")) {
  const loc = file === "index.html" ? "https://gurusurbhi.in/" : `https://gurusurbhi.in/${file}`;
  if (!sitemap.includes(loc)) problems.push(`sitemap missing ${loc}`);
}

const webps = (await readdir(path.join(dist, "photos"))).filter((name) => name.endsWith(".webp"));
await stat(path.join(dist, "apple-touch-icon.png"));
if (webps.length < images.length) problems.push("webp conversion incomplete");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const bytes = async (dir) => {
  let total = 0;
  for (const name of await readdir(dir)) {
    const full = path.join(dir, name);
    const info = await stat(full);
    total += info.isDirectory() ? await bytes(full) : info.size;
  }
  return total;
};

console.log(`Built ${pages.length} pages and ${webps.length} WebP images into dist (${Math.round(await bytes(dist) / 1024)} KB).`);
