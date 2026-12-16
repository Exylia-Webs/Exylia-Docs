import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { ORIGIN, PAGES } from "./src/pages";
import { bundleServer } from "@exylia-webs/ui/start/vite";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // The analytics ids keep the names the build already receives (NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_CLARITY_ID).
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  build: {
    sourcemap: Boolean(process.env.ANALYZE),
    // content/registry.ts has one top-level call (`plugins.filter`); marked pure, the client keeps only the constants it
    // imports (LANGS, SITE...) and drops the 160 KB plugin list, which reaches it through server functions.
    rolldownOptions: { treeshake: { manualPureFunctions: ["plugins"] } },
  },
  plugins: [
    bundleServer({
      external: [
        "satori", // loads its yoga wasm by a path relative to its package
        "@resvg/resvg-js", // native addon (.node)
      ],
      runtime: ["drizzle-orm", "postgres"], // what db/migrate.mjs loads at runtime (the server bundle inlines its own copy)
    }),
    tailwindcss(),
    // Public pages are prerendered from the registry's list (not crawled); the server keeps only
    // what must stay dynamic (assistant, admin, OG images).
    tanstackStart({
      router: { codeSplittingOptions: { defaultBehavior: [["loader"], ["component"], ["errorComponent"], ["notFoundComponent"], ["pendingComponent"]] } },
      // The preview server renders on one thread, so more requests in flight add no speed; at the default
      // (one per CPU) its event loop stalls past Node's 250 ms happy-eyeballs window on ~2300 pages and a
      // connect fails (ETIMEDOUT on ::1, then refused on 127.0.0.1).
      prerender: { enabled: true, crawlLinks: false, autoStaticPathsDiscovery: false, failOnError: true, concurrency: 4 },
      pages: PAGES,
      sitemap: { enabled: true, host: ORIGIN },
    }),
    viteReact(),
  ],
});
