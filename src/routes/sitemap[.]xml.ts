import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { pages, SITE_URL } from "@/lib/seo";

type Entry = { loc: string; lastmod?: string; changefreq: string; priority: string };

const toXml = (e: Entry) =>
  [
    "  <url>",
    `    <loc>${e.loc}</loc>`,
    e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
    `    <changefreq>${e.changefreq}</changefreq>`,
    `    <priority>${e.priority}</priority>`,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { data: posts } = await supabase
          .from("blog_posts")
          .select("slug, updated_at")
          .eq("published", true)
          .order("updated_at", { ascending: false });

        const entries: Entry[] = [
          ...pages.map((p) => ({
            loc: `${SITE_URL}${p.path}`,
            changefreq: p.changefreq,
            priority: p.priority,
          })),
          ...(posts ?? []).map((p) => ({
            loc: `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`,
            lastmod: p.updated_at.slice(0, 10),
            changefreq: "monthly",
            priority: "0.7",
          })),
        ];

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...entries.map(toXml),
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
