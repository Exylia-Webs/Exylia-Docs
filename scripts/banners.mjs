// Run by hand: bun run banners. Downloads every banner referenced in src/ and content/ (GET only)
// and writes 480/960/1600 px webp variants into public/banners/ (see src/lib/banner.ts).
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const WIDTHS = [480, 960, 1600];
const RE = /https:\/\/s3\.exylia\.net\/[^"'`) \s]*Banner[^"'`) \s]*\.webp/g;

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(tsx?|mdx?|json)$/.test(e.name)) yield p;
  }
}

const urls = new Set();
for (const root of ["src", "content"]) {
  for await (const f of walk(root)) for (const m of (await readFile(f, "utf8")).matchAll(RE)) urls.add(m[0]);
}

await mkdir("public/banners", { recursive: true });
const seen = new Map();
for (const url of urls) {
  const base = url.split("/").pop().replace(/\.webp$/, "");
  if (seen.has(base) && seen.get(base) !== url) throw new Error(`name clash: ${base}`);
  seen.set(base, url);
}
let bad = 0;
await Promise.all([...seen].map(async ([base, url]) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) { bad++; console.warn(`skip ${url} (${res.status})`); return; }
  const input = Buffer.from(await res.arrayBuffer());
  for (const w of WIDTHS) {
    await writeFile(`public/banners/${base}-${w}.webp`, await sharp(input).resize({ width: w, height: w / 2, fit: "cover" }).webp({ quality: 72 }).toBuffer());
  }
}));
console.log(`${seen.size - bad} banners x ${WIDTHS.length} variants`);
