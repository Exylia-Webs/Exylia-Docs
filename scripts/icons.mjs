// Run by hand: bun run icons [icons-dir]. Copies the 3D plugin icons into public/art/plugins/ under each
// plugin's docs id (<id>.webp 160px, <id>-512.webp). A plugin without a render gets a drawn pixel mark, which
// the next run replaces once the render exists.
import { copyFile, mkdir, readdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const from = process.argv[2] ?? "../../research/design-next-2026-12/assets/icons";
const to = "public/art/plugins";
// Icon folders whose name is not the docs id with hyphens.
const NAMES = { exyliapractice: "practice-core", exyliarandomkits: "random-kits-core" };

/** An 8x8 sword, in white, on the family's purple square. */
const PIXELS = ["......##", ".....###", "....###.", "#..###..", ".####...", "..##....", ".####...", "##..#..."];
const drawn = (size) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" fill="#7a55d6"/>${PIXELS.flatMap((row, y) => [...row].map((c, x) => (c === "#" ? `<rect x="${x + 4}" y="${y + 4}" width="1" height="1" fill="#fff"/>` : ""))).join("")}</svg>`,
  );

const slugs = new Set((await readdir(from)).filter((f) => f.endsWith("-160.webp")).map((f) => f.slice(0, -9)));
const bySquashed = new Map([...slugs].map((s) => [`exylia${s.replaceAll("-", "")}`, s]));
const ids = [...(await readFile("src/content/registry.ts", "utf8")).matchAll(/id: "(exylia\w+)",\n\s+name/g)].map((m) => m[1]);

await mkdir(to, { recursive: true });
for (const id of ids) {
  const slug = NAMES[id] ?? bySquashed.get(id);
  if (slug && slugs.has(slug)) {
    await copyFile(`${from}/${slug}-160.webp`, `${to}/${id}.webp`);
    await copyFile(`${from}/${slug}.webp`, `${to}/${id}-512.webp`);
  } else {
    console.log(`drawn: ${id}`);
    await sharp(drawn(160)).webp().toFile(`${to}/${id}.webp`);
    await sharp(drawn(512)).webp().toFile(`${to}/${id}-512.webp`);
  }
}
console.log(`${ids.length} plugins`);
