// Variants written by scripts/banners.mjs into public/banners/ (named after the original file).
// A banner the script has not seen yet 404s on the variant and PluginBanner falls back to the original.
export const BANNER_WIDTHS = [480, 960, 1600] as const;

export function bannerVariant(url: string, w: (typeof BANNER_WIDTHS)[number]): string | null {
  const m = /\/([^/]+Banner)\.webp(?:\?.*)?$/.exec(url);
  return m ? `/banners/${m[1]}-${w}.webp` : null;
}

export function bannerSrcSet(url: string): string | undefined {
  return bannerVariant(url, 480) ? BANNER_WIDTHS.map((w) => `${bannerVariant(url, w)} ${w}w`).join(", ") : undefined;
}
