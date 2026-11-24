import { createFileRoute, Link } from "@tanstack/react-router";
import { authorRef, breadcrumb, jsonLd, noIndexHead, seoMeta, SITE_URL } from "@/lib/seo";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";
import { Reveal } from "@/components/animations/Reveal";
import { PostContent } from "@/components/PostContent";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", params.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  head: ({ loaderData: post, params }) => {
    if (!post) return noIndexHead("Artigo não encontrado | Dr. Weslley Demorais");
    const path = `/blog/${params.slug}`;
    const description = post.excerpt || `${post.title} — artigo do Dr. Weslley Demorais.`;
    return {
      ...seoMeta({
        path,
        title: `${post.title} | Dr. Weslley Demorais`,
        description,
        image: post.cover_image_url ?? undefined,
        type: "article",
      }),
      scripts: [
        jsonLd({
          "@type": "BlogPosting",
          headline: post.title,
          description,
          image: post.cover_image_url ?? undefined,
          datePublished: post.created_at,
          dateModified: post.updated_at,
          articleSection: post.category ?? undefined,
          inLanguage: "pt-BR",
          mainEntityOfPage: `${SITE_URL}${path}`,
          author: authorRef,
          publisher: authorRef,
        }),
        breadcrumb([
          { name: "Blog", path: "/blog" },
          { name: post.title, path },
        ]),
      ],
    };
  },
  component: BlogPost,
});

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function BlogPost() {
  const post = Route.useLoaderData();

  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <Button asChild variant="ghost" size="sm" className="mb-8">
          <Link to="/blog">
            <ArrowLeft className="mr-1 h-4 w-4" /> Voltar ao blog
          </Link>
        </Button>

        {!post ? (
          <div className="py-10 text-center">
            <h1 className="text-3xl font-semibold">Artigo não encontrado</h1>
            <p className="mt-3 text-muted-foreground">
              Este artigo pode ter sido removido ou ainda não foi publicado.
            </p>
          </div>
        ) : (
          <Reveal>
            {post.category && (
              <span className="text-xs font-medium uppercase tracking-widest text-gold">
                {post.category}
              </span>
            )}
            <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">{post.title}</h1>
            <p className="mt-3 text-sm text-muted-foreground">{formatDate(post.created_at)}</p>

            {post.cover_image_url && (
              <img
                src={post.cover_image_url}
                alt={post.title}
                className="mt-8 w-full rounded-2xl border border-border/60 object-cover"
              />
            )}

            {post.excerpt && (
              <p className="mt-8 text-xl leading-relaxed text-cream/90">{post.excerpt}</p>
            )}

            <div className="mt-6">
              <PostContent content={post.content} />
            </div>
          </Reveal>
        )}
      </article>
    </SiteLayout>
  );
}
