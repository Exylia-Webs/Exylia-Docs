// Compiles every docs page the way the build does (lib/mdx.server.ts) and lists the ones that fail:
// expressions, import/export, expression attributes or unknown components. Usage: bun scripts/check-mdx.ts
import { getAllDocParams, readDoc } from "@/lib/docs";
import { compileMdx } from "@/lib/mdx.server";

let failed = 0;
const params = getAllDocParams();
for (const { lang, plugin, slug } of params) {
  const doc = readDoc(plugin, lang, slug);
  if (!doc) continue;
  try {
    const tree = await compileMdx(doc.body, lang, plugin, `content/${plugin}/${lang}/${slug}.mdx`);
    // A block component left inside a <p> (mixed with text) is invalid HTML and breaks hydration.
    const walk = (n: { type: string; tagName?: string; name?: string; children?: unknown[] }, inP: boolean): void => {
      if (inP && /^mdxJsx/.test(n.type) && n.name && /^[A-Z]/.test(n.name) && !["Since", "Badge", "DocLink"].includes(n.name)) throw new Error(`content/${plugin}/${lang}/${slug}.mdx: <${n.name}> inside a paragraph`);
      for (const c of (n.children ?? []) as (typeof n)[]) walk(c, inP || n.tagName === "p");
    };
    walk(tree as never, false);
  } catch (error) {
    failed++;
    console.error(String(error instanceof Error ? error.message : error).split("\n")[0]);
  }
}
console.log(`mdx: ${params.length - failed}/${params.length} pages compile`);
process.exit(failed ? 1 : 0);
