"use client";

import { useState } from "react";
import type { Plugin } from "@/content/registry";
import { bannerSrcSet, bannerVariant } from "@/lib/banner";

type Banner = Pick<Plugin, "name" | "banner">;

/**
 * A plugin's key art, with the monogram as its fallback.
 *
 * Every plugin declares a banner URL whether or not the file has been uploaded
 * yet, so the load error is the normal path for anything new: the component
 * swaps to a tinted monogram of the same shape, which keeps the grid aligned
 * instead of collapsing a card the day a banner is missing.
 */
export function PluginBanner({
  plugin,
  className = "",
  rounded = "rounded-lg",
  priority = false,
  sizes = "(min-width:1024px) 33vw, 100vw",
}: {
  plugin: Banner;
  className?: string;
  rounded?: string;
  /** Above the fold: load at once instead of lazily. */
  priority?: boolean;
  /** Slot width hint for the srcset (variants from scripts/banners.mjs). */
  sizes?: string;
}) {
  // 0: resized variants, 1: the original (variant not generated yet), 2: monogram.
  const [stage, setStage] = useState(0);
  const failed = stage > 1;
  const srcSet = stage === 0 ? bannerSrcSet(plugin.banner) : undefined;
  const monogram = plugin.name.replace("Exylia", "").slice(0, 2).toUpperCase();

  return (
    <span
      style={{ containerType: "inline-size" }}
      className={`relative block overflow-hidden ${rounded} border border-line bg-paper ${className}`}
    >
      {failed ? (
        <span className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_70%)]">
          <span className="font-display text-[clamp(0.9rem,7cqw,2.4rem)] font-semibold tracking-tight2 text-ink-2">
            {monogram}
          </span>
        </span>
      ) : (
        <img
          // A file that failed before hydration never fires onError again.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setStage((n) => (n === 0 && srcSet ? 1 : 2));
          }}
          src={srcSet ? bannerVariant(plugin.banner, 960)! : plugin.banner}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt=""
          width={2400}
          height={1200}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setStage((n) => (n === 0 && srcSet ? 1 : 2))}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  );
}
