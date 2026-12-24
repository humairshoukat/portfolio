import type { MetadataRoute } from "next";
import { getSiteUrl, profile } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/docs`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/llms.txt`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/openapi.json`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = profile.projects.flatMap(
    (project) => [
      {
        url: `${siteUrl}/projects/${project.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
      {
        url: `${siteUrl}/projects/${project.slug}.md`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
    ]
  );

  return [...staticRoutes, ...projectRoutes];
}
