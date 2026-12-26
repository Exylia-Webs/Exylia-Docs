import type { Element, ElementContent, Root, RootContent } from "hast";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { getPlugin, LANGS, type Lang, translateSlug } from "@/content/registry";
import { readDoc } from "@/lib/docs";
import { type DataKind, dataTable } from "@/lib/plugin-data";
import { MDX_COMPONENTS } from "@/lib/mdx-names";

/**
 * Highlighting runs at build time, so the browser never ships a highlighter.
 * `keepBackground` is off because the code block's surface is ours.
 */
const prettyCode: PrettyCodeOptions = {
  theme: { dark: "vitesse-dark", light: "github-light-default" },
  keepBackground: false,
  defaultLang: { block: "text", inline: "text" },
};

const MDX_NODES = ["mdxjsEsm", "mdxFlowExpression", "mdxJsxFlowElement", "mdxJsxTextElement", "mdxTextExpression"];

const processor = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkGfm)
  // The cast: remark-rehype ships its own copy of unified's types, which do not overlap ours.
  .use(remarkRehype as never, { passThrough: MDX_NODES })
  .use(rehypeSlug)
  .use(rehypePrettyCode, prettyCode);

/** An MDX JSX element as it sits in hast (remark-rehype passes it through untouched). */
type JsxAttribute = { type: string; name?: string; value?: unknown };
type JsxNode = { type: "mdxJsxFlowElement" | "mdxJsxTextElement"; name: string | null; attributes: JsxAttribute[]; children: RootContent[] };
type AnyNode = { type: string; children?: AnyNode[]; position?: unknown; data?: unknown; [key: string]: unknown };

/** Components that draw a block (a div): never valid inside a <p>. */
const BLOCK_COMPONENTS = new Set(["Callout", "Cards", "Card", "Steps", "Step", "Field", "Details", "AiPrompt"]);

const DATA_KINDS: Record<string, DataKind> = { Commands: "commands", Permissions: "permissions", Placeholders: "placeholders" };

const attr = (node: JsxNode, name: string) => {
  const found = node.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === name);
  return typeof found?.value === "string" ? found.value : undefined;
};

const jsx = (type: JsxNode["type"], name: string, attributes: Record<string, string | undefined>, children: RootContent[] = []): JsxNode => ({
  type,
  name,
  attributes: Object.entries(attributes)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => ({ type: "mdxJsxAttribute", name: key, value })),
  children,
});

const h = (tagName: string, children: ElementContent[]): Element => ({ type: "element", tagName, properties: {}, children });
const text = (value: string) => ({ type: "text" as const, value });

/** Content often names a page by its other language's slug, which would 404: this gives it the reader's. */
function localized(href: string, lang: Lang): string {
  return href.replace(/^\/docs\/([^/#?]+)\/([^/#?]+)/, (_, plugin: string, slug: string) => {
    const own = [lang, ...LANGS].map((from) => translateSlug(plugin, slug, from, lang)).find(Boolean);
    return `/docs/${plugin}/${own ?? slug}`;
  });
}

/**
 * Links inside MDX are written without a language, as `/docs/exyliaffa/arenas`. Prefixing them here
 * means the same file works in both languages; the trailing slash is the site's URL form.
 */
function withLang(href: string, lang: Lang): string {
  if (!href.startsWith("/docs/")) return href;
  const [, path = "", rest = ""] = /^([^#?]*)(.*)$/.exec(`/${lang}${href}`) ?? [];
  return `${path.endsWith("/") ? path : `${path}/`}${rest}`;
}

/** What a `/docs/<plugin>/<slug>#anchor` link points at, read from that page itself. */
function previewOf(href: string, lang: Lang) {
  const m = href.match(/^\/docs\/([^/#]+)\/([^/#]+)\/?(?:#(.+))?$/);
  const doc = m && readDoc(m[1]!, lang, m[2]!);
  if (!m || !doc) return null;
  return {
    plugin: getPlugin(m[1]!)?.name ?? m[1]!,
    group: doc.group,
    title: doc.title,
    section: m[3] ? doc.headings.find((x) => x.id === m[3])?.text : undefined,
    description: doc.description,
  };
}

/** `<Commands />` and friends: the rows of `content/<plugin>/data.json` as a plain table, drawn by the `table` component. */
function dataTableNode(node: JsxNode, kind: DataKind, lang: Lang, plugin: string): Element | null {
  const table = dataTable(attr(node, "from") ?? plugin, kind, lang, attr(node, "group"));
  if (!table) return null;
  return h("table", [
    h("thead", [h("tr", table.head.map((cell) => h("th", [text(cell)])))]),
    h("tbody", table.rows.map((row) => h("tr", row.map((cell) => h("td", [typeof cell === "string" ? text(cell) : h("code", [text(cell.code)])]))))),
  ]);
}

/**
 * Walks the tree once: refuses anything that would run code, drops source positions, and replaces
 * what the page used to look up while rendering (data tables, link previews) with plain nodes and
 * string props, so the client renders the tree with no access to the content.
 */
function resolve(node: AnyNode, lang: Lang, plugin: string, where: string): AnyNode[] {
  delete node.position;
  delete node.data;
  if (node.type === "mdxjsEsm" || node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") {
    throw new Error(`${where}: MDX expressions and import/export are not allowed in content (${node.type}: ${String(node.value).slice(0, 60)})`);
  }
  if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
    const el = node as unknown as JsxNode;
    for (const a of el.attributes) {
      if (a.type !== "mdxJsxAttribute" || (a.value != null && typeof a.value !== "string")) {
        throw new Error(`${where}: <${el.name}> has an expression attribute; content attributes must be plain strings`);
      }
    }
    const kind = el.name ? DATA_KINDS[el.name] : undefined;
    if (kind) {
      const table = dataTableNode(el, kind, lang, plugin);
      return table ? [table as unknown as AnyNode] : [];
    }
    if (!el.name || !(MDX_COMPONENTS.has(el.name) || /^[a-z]/.test(el.name))) {
      throw new Error(`${where}: unknown MDX component <${el.name ?? ""}>`);
    }
    if (el.name === "Card") {
      const href = el.attributes.find((a) => a.name === "href");
      if (href && typeof href.value === "string") href.value = withLang(localized(href.value, lang), lang);
    }
  }
  // `<Card title="x">text</Card>` on one line parses as inline JSX inside a <p>, and a <div> in a <p>
  // is invalid HTML: the browser splits it and hydration fails. Such a paragraph is only a wrapper: unwrap it.
  if (node.type === "element" && (node as unknown as Element).tagName === "p") {
    const kids = node.children ?? [];
    const only = kids.every((k) => (k.type === "text" && /^\s*$/.test(String(k.value))) || (k.type === "mdxJsxTextElement" && BLOCK_COMPONENTS.has(String(k.name))));
    if (only && kids.some((k) => k.type === "mdxJsxTextElement")) {
      return resolveChildren(
        kids.filter((k) => k.type !== "text").map((k) => ({ ...k, type: "mdxJsxFlowElement" })),
        lang,
        plugin,
        where,
      );
    }
  }
  if (node.type === "element" && (node as unknown as Element).tagName === "a") {
    const el = node as unknown as Element;
    const href = localized(String(el.properties.href ?? ""), lang);
    if (href.startsWith("/")) {
      const preview = previewOf(href, lang);
      if (preview) {
        const children = resolveChildren(el.children as unknown as AnyNode[], lang, plugin, where);
        return [jsx("mdxJsxTextElement", "DocLink", { href: withLang(href, lang), ...preview }, children as unknown as RootContent[]) as unknown as AnyNode];
      }
      el.properties.href = withLang(href, lang);
    }
  }
  if (node.children) node.children = resolveChildren(node.children, lang, plugin, where, node);
  return [node];
}

/** Parents whose newline-only text children are source formatting, never shown: dropped to keep the tree (and the page data) small. */
const BLOCK = new Set(["root", "mdxJsxFlowElement", "ul", "ol", "li", "table", "thead", "tbody", "tr", "blockquote", "figure", "section"]);
const blockParent = (node: AnyNode) => BLOCK.has(node.type) || (node.type === "element" && BLOCK.has(String(node.tagName)));

function resolveChildren(children: AnyNode[], lang: Lang, plugin: string, where: string, parent?: AnyNode): AnyNode[] {
  const block = parent ? blockParent(parent) : false;
  return children.flatMap((child) => (block && child.type === "text" && /^\n+$/.test(String(child.value)) ? [] : resolve(child, lang, plugin, where)));
}

/** A page's MDX body as a serialisable hast tree: highlighted, ids on headings, nothing left to evaluate. */
export async function compileMdx(source: string, lang: Lang, plugin: string, where = `${plugin}/${lang}`): Promise<Root> {
  const tree = (await processor.run(processor.parse(source) as never)) as Root;
  return resolve(tree as unknown as AnyNode, lang, plugin, where)[0] as unknown as Root;
}
