import type { MetadataRoute } from "next";
import { PROJECTS, projectHref } from "@/components/site/projects-data";
import { SITE_URL } from "@/lib/site";
import { POSTS } from "./blog/posts";

// Written once, when the site is built.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/projects",
    ...PROJECTS.map(projectHref),
    "/about",
    "/how-i-work",
  ];
  if (POSTS.length > 0) paths.push("/blog");
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
