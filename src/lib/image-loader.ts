/**
 * Points each screenshot at a smaller WebP copy made during the build by
 * scripts/optimize-images.mjs. While developing, the original is used.
 */
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (
    process.env.NODE_ENV === "development" ||
    !src.startsWith("/_next/static/media/") ||
    !/\.(png|jpe?g)$/i.test(src)
  )
    return src;
  return src.replace(/\.(png|jpe?g)$/i, `.w${width}.webp`);
}
