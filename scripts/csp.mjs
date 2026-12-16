// Gives every prerendered page its own Content-Security-Policy <meta> (Exylia UI's policy, the same one
// src/server.ts sends with pages rendered on request). frame-ancestors cannot live in a <meta>: the
// server sends it as a header.
// Usage: node scripts/csp.mjs dist/client (the build script runs it)
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { contentSecurityPolicy } from "@exylia-webs/ui/start/csp";

const root = process.argv[2];
if (!root) throw new Error("usage: node scripts/csp.mjs <dir>");

function* html(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* html(path);
    else if (name.endsWith(".html")) yield path;
  }
}

let pages = 0;
for (const file of html(root)) {
  let page = readFileSync(file, "utf8");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${await contentSecurityPolicy(page, { replace: { "frame-ancestors": null } })}">`;
  if (!page.includes("<head>")) throw new Error(`${file}: no <head>`);
  // Right after <head> and its charset: before any script it governs.
  page = page.replace(/<head>(<meta charSet="utf-8"\/>)?/, (open) => `${open}${meta}`);
  writeFileSync(file, page);
  pages++;
}
// The prerenderer's own page list is build data, not something to serve.
rmSync(join(root, "pages.json"), { force: true });
console.log(`csp: ${pages} pages`);
