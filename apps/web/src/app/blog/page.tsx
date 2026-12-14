"use client";

import { useEffect, useState, useRef } from "react";
import { trpc } from "@/lib/trpc";

export default function BlogPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tradition, setTradition] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    let timeout: NodeJS.Timeout;
    const handleInput = () => {
      clearTimeout(timeout);
      timeout = setTimeout(async () => {
        setLoading(true);
        setError(null);
        try {
          const result = await trpc.blog.list.query({
            q: input.value,
            tradition: tradition || undefined,
            visibility,
            limit: 20,
          });
          setArticles(result);
        } catch (err) {
          setError("Não foi possível carregar os artigos.");
          console.error(err);
        } finally {
          setLoading(false);
        }
      }, 300);
    };

    input.addEventListener("input", handleInput);
    return () => {
      input.removeEventListener("input", handleInput);
      clearTimeout(timeout);
    };
  }, [tradition, visibility]);

  useEffect(() => {
    // Carrega artigos iniciais
    const fetchArticles = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await trpc.blog.list.query({
          q: "",
          visibility,
          limit: 20,
        });
        setArticles(result);
      } catch (err) {
        setError("Não foi possível carregar os artigos.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [visibility]);

  const traditions = [
    { slug: "astrologia", label: "Astrologia" },
    { slug: "tarot", label: "Tarô" },
    { slug: "bruxaria", label: "Bruxaria" },
    { slug: "magia-lunar", label: "Magia Lunar" },
    { slug: "numerologia", label: "Numerologia" },
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 text-center">
          <span className="kicker inline-block mb-3">Blog Editorial</span>
          <h1 className="text-4xl font-serif font-bold text-gold mb-3">Leituras sob as estrelas</h1>
          <p className="lead mx-auto">
            Artigos editoriais indexáveis sobre astrologia, tarô, bruxaria, magia lunar e numerologia.
            Blocos interativos incorporados no corpo do texto.
          </p>
        </header>

        {/* Busca e filtros */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8 items-end">
          <div className="flex-1 relative">
            <label className="block text-xs text-muted mb-1">Buscar artigos</label>
            <input
              ref={inputRef}
              type="text"
              placeholder="Buscar por tema, tradição ou arcano…"
              className="w-full input pl-10"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              🔍
            </div>
          </div>
          <select
            value={tradition}
            onChange={(e) => setTradition(e.target.value)}
            className="input"
          >
            <option value="">Todas as tradições</option>
            {traditions.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="input"
          >
            <option value="PUBLIC">Públicos</option>
            <option value="CIRCLE">Círculos</option>
            <option value="PRIVATE">Privados</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded bg-red-900/20 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Lista de artigos */}
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-3 h-3 rounded-full bg-indigo-700 animate-pulse"></div>
              ))}
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted">Nenhum artigo encontrado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article: any) => (
              <article
                key={article.slug || article.id}
                className="group post p-6 rounded-xl border border-line bg-glass hover:border-gold/50 transition-colors"
              >
                <span className="tag">{
                  article.kind === "BLOG_ARTICLE" ? "Editorial" : "Comunidade"
                }</span>
                <h3 className="text-lg font-serif font-bold mb-2 group-hover:text-gold transition-colors">
                  {article.title}
                </h3>
                <p className="text-sm text-muted mb-4 line-clamp-2">
                  {article.plainText?.slice(0, 160) || ""}{article.plainText?.length > 160 ? "…" : ""}
                </p>
                <a
                  href={`/blog/${article.slug}`}
                  className="text-gold font-serif font-medium hover:text-lilac transition-colors"
                >
                  Ler artigo →
                </a>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
