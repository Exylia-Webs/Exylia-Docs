import type { Lang } from "./registry";

/** A tree of per-language values (`{ en, es }`, strings or lists) with every value reduced to one language. */
export type Picked<T> = T extends Record<Lang, infer V> ? V : T extends readonly unknown[] ? { [K in keyof T]: Picked<T[K]> } : T extends object ? { [K in keyof T]: Picked<T[K]> } : T;

const isText = (v: object): v is Record<Lang, unknown> => Object.keys(v).length === 2 && "en" in v && "es" in v;

/**
 * One language out of a dictionary. Runs in route loaders, so a page carries only its own
 * language's words (in the page data) and the two-language source stays out of the client bundle.
 */
export function pick<T>(tree: T, lang: Lang): Picked<T> {
  if (Array.isArray(tree)) return tree.map((v) => pick(v, lang)) as Picked<T>;
  if (tree && typeof tree === "object") {
    if (isText(tree)) return tree[lang] as Picked<T>;
    return Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, pick(v, lang)])) as Picked<T>;
  }
  return tree as Picked<T>;
}
