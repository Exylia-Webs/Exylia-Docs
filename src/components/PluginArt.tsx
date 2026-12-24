/** A plugin's 3D icon, a rounded square (public/art/plugins, `bun run icons`). Decorative: the name is beside it. */
export function PluginArt({ id, size, className = "", eager = false }: { id: string; size: number; className?: string; eager?: boolean }) {
  return (
    <img
      src={`/art/plugins/${id}${size > 80 ? "-512" : ""}.webp`}
      alt=""
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={{ width: size, height: size }}
      className={`shrink-0 ${size > 80 ? "rounded-2xl" : size > 40 ? "rounded-xl" : "rounded-lg"} ${className}`}
    />
  );
}
