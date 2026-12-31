import type { Metadata } from "next";

/** The live address. Every canonical link and the sitemap are built from it. */
export const SITE_URL = "https://www.ctrlaltshamil.com";
export const SITE_NAME = "CTRL+ALT SHAMIL";

/** Google shows about this many characters of a title before cutting it off. */
const TITLE_ROOM = 62;

interface ShareImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** app/opengraph-image.jpg, for every page without a picture of its own. */
const SHARE_IMAGE: ShareImage = {
  src: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: websites and software, built to get found.`,
};

/** Title, description, canonical address and social preview for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image = SHARE_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  /** Shown when the page is shared. Without one, the site's own is used. */
  image?: ShareImage;
}): Metadata {
  const full = `${title} | ${SITE_NAME}`;
  const images = [
    {
      url: image.src,
      width: image.width,
      height: image.height,
      alt: image.alt,
    },
  ];
  return {
    // Long titles leave the site's name off rather than lose their ending.
    title: { absolute: full.length > TITLE_ROOM ? title : full },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: full,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", images },
  };
}

/** JSON-LD as a string that is safe to put inside a script tag. */
export const jsonLd = (data: object) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
