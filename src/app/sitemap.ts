import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.siteUrl.replace(/\/$/, "");
  const workRoutes = siteConfig.work.map((item) => ({
    url: `${base}/work/${item.slug}`,
    lastModified: new Date(),
  }));

  return [
    {
      url: base,
      lastModified: new Date(),
    },
    ...workRoutes,
  ];
}
