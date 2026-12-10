import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/sabbatical"].map((path) => ({ url: new URL(path, site.url).href }));
}
