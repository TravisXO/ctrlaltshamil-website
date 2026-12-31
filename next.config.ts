import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds every page ahead of time into the "out" folder, which Cloudflare
  // Pages serves for free. The contact form runs separately, from functions/.
  output: "export",
  images: {
    // Screenshots are shrunk and turned into WebP during the build
    // (scripts/optimize-images.mjs); this picks the right size for each screen.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1080, 1200, 1920, 2048],
    imageSizes: [128, 256, 384],
  },
  // ctrlaltshamil.com → www.ctrlaltshamil.com is a Redirect Rule in Cloudflare.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
