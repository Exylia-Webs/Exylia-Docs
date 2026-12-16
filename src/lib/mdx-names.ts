/**
 * The names content may use as components; anything else fails the build (lib/mdx.server.ts).
 * `Commands`, `Permissions` and `Placeholders` become plain tables there; the rest are drawn by
 * components/docs/MdxComponents.tsx.
 */
export const MDX_COMPONENTS = new Set(["Since", "Callout", "Cards", "Card", "Steps", "Step", "Badge", "Field", "Details", "AiPrompt", "Commands", "Permissions", "Placeholders"]);
