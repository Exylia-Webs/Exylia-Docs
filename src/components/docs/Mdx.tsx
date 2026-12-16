import type { Root } from "hast";
import { type Components, toJsxRuntime } from "hast-util-to-jsx-runtime";
import { useMemo } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import type { Lang } from "@/content/registry";
import { createMdxComponents } from "./MdxComponents";

/**
 * A page body compiled on the server (lib/mdx.server.ts) into a hast tree, drawn with the docs'
 * components. Nothing is evaluated: the tree is data, and names it does not know never reach here.
 */
export function Mdx({ tree, lang }: { tree: unknown; lang: Lang }) {
  const components = useMemo(() => createMdxComponents(lang) as unknown as Partial<Components>, [lang]);
  return toJsxRuntime(tree as Root, {
    Fragment,
    jsx,
    jsxs,
    components,
    // The runtime resolves capitalised MDX names (`<Callout>`) as identifiers through an evaluater.
    // This one only looks names up in the map: no expression ever runs.
    createEvaluater: () => ({
      evaluateExpression: (expression) => {
        const name = expression.type === "Identifier" ? expression.name : "";
        const found = (components as Record<string, unknown>)[name];
        if (!found) throw new Error(`Unknown MDX component <${name}>`);
        return found;
      },
      evaluateProgram: () => {
        throw new Error("MDX programs are not allowed");
      },
    }),
    elementAttributeNameCase: "react",
    stylePropertyNameCase: "dom",
    ignoreInvalidStyle: true,
  });
}
