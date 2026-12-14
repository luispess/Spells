import { notFound } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { ProseMirrorRenderer } from "@/components/prose-renderer";

export default function BlogArticlePage({ params }: { params: { slug: string } }) {
  const { data: article, isLoading, error } = trpc.blog.getBySlug.useQuery({
    slug: params.slug,
  });

  if (isLoading) {
    return (
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto flex justify-center py-10">
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-3 h-3 rounded-full bg-indigo-700 animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || !article) {
    notFound();
  }

  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <header className="mb-8">
          <span className="kicker inline-block mb-3">
            {article.kind === "BLOG_ARTICLE" ? "Editorial" : "Comunidade"}
          </span>
          <h1 className="text-4xl font-serif font-bold text-gold mb-4">
            {article.title}
          </h1>
          <div className="flex items-center gap-3 text-sm text-muted">
            <span>{new Date(article.createdAt).toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}</span>
            <span>•</span>
            <span>{article.plainText?.split(" ").length || 0} min de leitura</span>
          </div>
        </header>

        <article className="prose-prose mirror text-gray-300 leading-relaxed">
          <ProseMirrorRenderer doc={article.bodyJson} />
        </article>

        <footer className="mt-12 pt-6 border-t border-line">
          <p className="text-sm text-muted">
            Conteúdo para fins culturais, simbólicos e reflexivos. Não substitui
            acompanhamento médico, psicológico, jurídico ou financeiro.
          </p>
        </footer>
      </div>
    </section>
  );
}
