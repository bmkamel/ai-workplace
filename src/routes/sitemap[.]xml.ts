import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { LIBRARY } from "@/data/library";

const BASE_URL = "https://careersimulation.org";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const ENTRIES: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/academies", changefreq: "weekly", priority: "0.9" },
  { path: "/career-paths", changefreq: "weekly", priority: "0.9" },
  { path: "/simulation", changefreq: "monthly", priority: "0.8" },
  { path: "/jobs", changefreq: "daily", priority: "0.8" },
  { path: "/assessment", changefreq: "monthly", priority: "0.8" },
  { path: "/cv-builder", changefreq: "monthly", priority: "0.7" },
  { path: "/coa-templates", changefreq: "monthly", priority: "0.6" },
  { path: "/pricing", changefreq: "monthly", priority: "0.8" },
  { path: "/for-organizations", changefreq: "monthly", priority: "0.7" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "yearly", priority: "0.5" },
  { path: "/intellectual-property", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/refund-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/library", changefreq: "weekly", priority: "0.9" },
  { path: "/tools", changefreq: "monthly", priority: "0.8" },
  { path: "/challenge", changefreq: "daily", priority: "0.6" },
  ...LIBRARY.map((a) => ({
    path: `/library/${a.slug}`,
    changefreq: "monthly" as const,
    priority: "0.8",
  })),
  { path: "/practice/bank-reconciliation", changefreq: "monthly", priority: "0.7" },
  { path: "/practice/month-end-close", changefreq: "monthly", priority: "0.7" },
  { path: "/practice/procure-to-pay", changefreq: "monthly", priority: "0.7" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = ENTRIES.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
