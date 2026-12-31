// Runs after `next build`. Makes a WebP copy of every screenshot at each width
// the site asks for (see images in next.config.ts), so phones download small
// files and big screens still get sharp ones.
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const WIDTHS = [128, 256, 384, 640, 828, 1080, 1200, 1920, 2048];
const folder = join(
  import.meta.dirname,
  "..",
  "out",
  "_next",
  "static",
  "media",
);

const images = (await readdir(folder)).filter((name) =>
  /\.(png|jpe?g)$/i.test(name),
);
let made = 0;
for (const name of images) {
  const source = join(folder, name);
  const { width = 0 } = await sharp(source).metadata();
  for (const w of WIDTHS) {
    // Never enlarge: past its real width, a picture just keeps its real size.
    await sharp(source)
      .resize({ width: Math.min(w, width) })
      .webp({ quality: 80, effort: 5 })
      .toFile(join(folder, name.replace(/\.(png|jpe?g)$/i, `.w${w}.webp`)));
    made++;
  }
}
console.log(`Made ${made} WebP copies of ${images.length} images.`);
