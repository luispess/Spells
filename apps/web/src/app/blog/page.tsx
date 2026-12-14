"use client";

import { useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import { ProseMirrorRenderer } from "@/components/prose-renderer";

const CATS = ["Todos", "Astrologia", "Tarô", "Numerologia", "Magia lunar", "Grimório"];
const COLOR: Record<string, string> = {
  Astrologia: "#e8b95c",
  Tarô: "#c4b5fd",
  Numerologia: "#8b5cf6",
  "Magia lunar": "#f2a7c3",
  Grimório: "#9bd8c8",
};

const POSTS: any[] = [
  { tag: "Astrologia", glyph: "☉", title: "Como calcular o Ascendente sem errar o fuso", excerpt: "Por que o fuso histórico de cada cidade muda tudo no seu mapa — e como corrigir isso com precisão de 1900 até hoje.", date: "2026-03-12", min: 8, featured: true },
  { tag: "Tarô", glyph: "✧", title: "A Cruz Celta, carta por carta", excerpt: "As dez posições da tiragem mais icônica do tarô e o que cada uma pergunta de verdade.", date: "2026-03-04", min: 12 },
  { tag: "Magia lunar", glyph: "☾", title: "Rituais por fase da lua", excerpt: "Do novilúnio à minguante: quando plantar, quando colher e quando apenas guardar silêncio.", date: "2026-02-26", min: 6 },
  { tag: "Numerologia", glyph: "Ⅰ", title: "Números mestres: 11, 22 e 33", excerpt: "Quando não reduzir o resultado e por que a tradição trata esses números de outro jeito.", date: "2026-02-19", min: 7 },
  { tag: "Astrologia", glyph: "☿", title: "Mercúrio retrógrado: o que realmente muda", excerpt: "O fenômeno astronômico, o mito popular e uma leitura simbólica que não depende de medo.", date: "2026-02-11", min: 9 },
  { tag: "Grimório", glyph: "✶", title: "Como começar um diário de sonhos", excerpt: "Um método simples de registro noturno, do travesseiro ao texto, com o mínimo de disciplina.", date: "2026-02-03", min: 5 },
  { tag: "Tarô", glyph: "♆", title: "Arcanos menores: os quatro naipes", excerpt: "Paus, copas, espadas e ouros como elementos — e como isso muda a leitura de uma tiragem.", date: "2026-01-27", min: 10 },
  { tag: "Magia lunar", glyph: "♏", title: "Lua em Escorpião: mergulho e verdade", excerpt: "O trânsito que pede profundidade, o que evitar nesses dois dias e como usar o desconforto.", date: "2026-01-20", min: 6 },
  { tag: "Astrologia", glyph: "♃", title: "Casas astrológicas: o mapa como cenário", excerpt: "Os doze setores da vida e por que o mesmo planeta significa coisas diferentes em cada casa.", date: "2026-01-13", min: 11 },
  { tag: "Grimório", glyph: "✦", title: "Privacidade por padrão: o que criptografamos", excerpt: "Quais dados ficam no seu aparelho, quais viajam e o que nunca sai do seu grimório.", date: "2026-01-06", min: 8 },
  { tag: "Numerologia", glyph: "Ⅱ", title: "Ano pessoal: o ciclo de nove anos", excerpt: "Como calcular o seu ano pessoal e o que esperar de cada etapa do ciclo.", date: "2025-12-28", min: 7 },
  { tag: "Tarô", glyph: "☉", title: "Carta do dia: um hábito de dois minutos", excerpt: "Uma prática mínima para criar intimidade com o baralho sem transformar tudo em previsão.", date: "2025-12-18", min: 4 },
];

const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export default function BlogPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState({ cat: "Todos", q: "" });
  const inputRef = useRef<HTMLInputElement>(null);

  // Carrega artigos da API tRPC com fallback para dados estáticos
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await trpc.blog.list.query({
          q: state.q || undefined,
          tradition: state.cat === "Todos" ? undefined : state.cat,
          visibility: "PUBLIC",
          limit: 50,
        });
        setArticles(result);
      } catch (err) {
        // Fallback para dados estáticos se a API falhar
        setArticles(POSTS);
        setError(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [state.cat, state.q]);

  // Filtros
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    let timeout: NodeJS.Timeout;
    const handleInput = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        setState((prev) => ({ ...prev, q: input.value }));
      }, 300);
    };
    input.addEventListener("input", handleInput);
    return () => {
      input.removeEventListener("input", handleInput);
      clearTimeout(timeout);
    };
  }, []);

  // Lua do aside
  useEffect(() => {
    const CYC = 29.53058867;
    const SIGNS = ["Áries","Touro","Gêmeos","Câncer","Leão","Virgem","Libra","Escorpião","Sagitário","Capricórnio","Aquário","Peixes"];
    function moonNow() {
      const now = new Date();
      const ph = ((((now - new Date("2000-01-06T18:14:00Z")) / 864e5) % CYC) + CYC) % CYC;
      const d = (now - new Date("2000-01-01T12:00:00Z")) / 864e5;
      const M = (134.963 + 13.064993 * d) * Math.PI / 180;
      const lon = (((218.316 + 13.176396 * d + 6.289 * Math.sin(M)) % 360) + 360) % 360;
      const names = [[1.85,"Lua Nova"],[5.54,"Lua Crescente Côncava"],[9.23,"Quarto Crescente"],[12.91,"Lua Crescente Gibosa"],[16.61,"Lua Cheia"],[20.3,"Lua Minguante Gibosa"],[23.99,"Quarto Minguante"],[27.68,"Lua Minguante Côncava"]];
      const name = (names.find(n => ph < n[0]) || [0,"Lua Nova"])[1];
      return { ph, name, ill: Math.round((1 - Math.cos(ph / CYC * 2 * Math.PI)) / 2 * 100), sign: SIGNS[Math.floor(lon / 30)] };
    }
    function moonPath(ph: number, r = 80, c = 100) {
      const p = ph / CYC, k = Math.cos(p * 2 * Math.PI), rx = (r * Math.abs(k)).toFixed(2), wax = p < 0.5;
      const out = wax ? 1 : 0, inn = wax ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
      return `M${c} ${c - r}A${r} ${r} 0 0 ${out} ${c} ${c + r}A${rx} ${r} 0 0 ${inn} ${c} ${c - r}Z`;
    }
    const elPath = document.getElementById("moonPath2");
    const elName = document.getElementById("moonName2");
    const elMeta = document.getElementById("moonMeta2");
    if (elPath && elName && elMeta) {
      const m = moonNow();
      elPath.setAttribute("d", moonPath(m.ph));
      elName.textContent = m.name;
      elMeta.textContent = m.ill + "% · Lua em " + m.sign;
    }
  }, []);

  const filtered = articles
    .filter((p: any) => (state.cat === "Todos" || p.tag === state.cat) && (!state.q || (p.title + " " + p.excerpt + " " + p.tag).toLowerCase().includes(state.q.trim().toLowerCase())))
    .sort((a: any, b: any) => b.date.localeCompare(a.date));

  const featured = articles.find((p: any) => p.featured);

  return (
    <section className="py-6 px-4">
      {/* Hero */}
      <section className="blog-hero">
        <span className="kicker">Blog editorial</span>
        <h1>Leituras <em>sob as estrelas</em></h1>
        <p className="lead">Ensaios, guias e notas de prática sobre astrologia, tarô, numerologia e magia lunar. Sem promessas de resultado — só símbolo, método e tempo de leitura.</p>
      </section>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="filters" id="filters" role="group" aria-label="Filtrar por categoria">
          {CATS.map((c) => (
            <button
              key={c}
              className="chip"
              data-cat={c}
              aria-pressed={state.cat === c}
              style={{ "--dot": COLOR[c] || "#e8b95c" }}
              onClick={() => setState((prev) => ({ ...prev, cat: c }))}
            >
              {c !== "Todos" ? <i aria-hidden="true"></i> : ""} {esc(c)}
            </button>
          ))}
        </div>
        <div className="search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5 21 21" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            id="q"
            placeholder="Buscar no blog…"
            aria-label="Buscar artigos no blog"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="blog-layout">
        <div className="blog-main">
          <p className="count" id="count" aria-live="polite">
            {filtered.length === 0
              ? "Nenhum resultado"
              : `<b>${filtered.length}</b> ${filtered.length === 1 ? "artigo" : "artigos"}${state.cat !== "Todos" ? " em " + esc(state.cat) : ""}${state.q ? ' para “' + esc(state.q.trim()) + "”" : ""}`}
          </p>

          {/* Featured */}
          <div id="featuredWrap">
            {featured && state.cat === "Todos" && !state.q ? (
              <a className="featured" href={`/blog/${featured.slug}`} aria-label={`Artigo em destaque: ${esc(featured.title)}`}>
                <div className="wheel" aria-hidden="true"></div>
                <div className="glyph-big" aria-hidden="true">{featured.glyph}</div>
                <span className="tag">Em destaque · {esc(featured.tag)}</span>
                <h2>{esc(featured.title)}</h2>
                <p>{esc(featured.excerpt)}</p>
                <div className="meta">
                  <span>{fmt(featured.date)}</span>
                  <span className="sep" aria-hidden="true">·</span>
                  <span>{featured.min} min de leitura</span>
                </div>
                <span className="more">Ler artigo <span aria-hidden="true">→</span></span>
              </a>
            ) : null}
          </div>

          {/* Grid */}
          <div className="grid" id="grid">
            {filtered.length === 0 ? (
              <div className="empty" id="empty">
                <span aria-hidden="true">☾</span>
                <p>Nenhum artigo encontrado para essa busca.</p>
              </div>
            ) : (
              filtered.map((article: any) => (
                <a key={article.slug} className="card" href={`/blog/${article.slug}`} style={{ "--c": COLOR[article.tag] || "#e8b95c" }}>
                  <span className="card-glyph" aria-hidden="true">{article.glyph}</span>
                  <span className="tag">{esc(article.tag)}</span>
                  <h3>{esc(article.title)}</h3>
                  <p>{esc(article.excerpt)}</p>
                  <div className="meta">
                    <span>{fmt(article.date)}</span>
                    <span className="sep" aria-hidden="true">·</span>
                    <span>{article.min} min de leitura</span>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>

        {/* Aside */}
        <aside className="aside" aria-label="Conteúdo complementar">
          <div className="widget moon-mini">
            <h4 style={{ alignSelf: "flex-start" }}>Céu de hoje</h4>
            <svg viewBox="0 0 200 200" role="img" aria-label="Fase atual da Lua" id="moonMini">
              <defs>
                <radialGradient id="mg2" cx="40%" cy="35%">
                  <stop offset="0" stopColor="#fff6dc" />
                  <stop offset=".7" stopColor="#e8b95c" />
                  <stop offset="1" stopColor="#b98a35" />
                </radialGradient>
                <clipPath id="mc2"><circle cx="100" cy="100" r="80" /></clipPath>
              </defs>
              <circle cx="100" cy="100" r="80" fill="#171028" stroke="rgba(196,181,253,.25)" />
              <g clipPath="url(#mc2)" transform="translate(200 0) scale(-1 1)">
                <path id="moonPath2" fill="url(#mg2)" />
              </g>
            </svg>
            <b id="moonName2">Lua Cheia</b>
            <small id="moonMeta2">100% iluminada</small>
          </div>
          <div className="widget">
            <h4>Mais lidos</h4>
            <ol className="rank" id="rank">
              {[...POSTS].sort((a: any, b: any) => b.min - a.min).slice(0, 4).map((p: any, i: number) => (
                <li key={i}>
                  <a href={`/blog/${p.slug}`}>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <span>{esc(p.title)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <div className="widget">
            <h4>Explorar</h4>
            <div className="tags" id="tags">
              {CATS.filter((c) => c !== "Todos").map((c) => (
                <a key={c} href="#main" data-cat={c} onClick={(e) => {
                  e.preventDefault();
                  setState((prev) => ({ ...prev, cat: c, q: "" }));
                  inputRef.current?.value && (inputRef.current.value = "");
                  document.querySelectorAll(".chip").forEach((x: any) => x.setAttribute("aria-pressed", x.dataset.cat === c));
                }}>
                  {esc(c)}
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Newsletter */}
      <section className="newsletter">
        <div>
          <span className="kicker">Carta mensal</span>
          <h2>Uma leitura por lua cheia.</h2>
          <p>Um e-mail por ciclo lunar com o ensaio do mês, o céu que vem por aí e nada além disso. Cancele quando quiser.</p>
        </div>
        <form className="nl-form" id="nlForm" onSubmit={(e) => {
          e.preventDefault();
          const v = (document.getElementById("nlEmail") as HTMLInputElement).value.trim();
          const msg = document.getElementById("nlMsg") as HTMLParagraphElement;
          const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
          msg.classList.toggle("err", !ok);
          msg.textContent = ok
            ? "Pronto. Você receberá a próxima carta na lua cheia. ✦"
            : "Informe um e-mail válido para assinar.";
          if (ok) (document.getElementById("nlEmail") as HTMLInputElement).value = "";
        }} novalidate>
          <input type="email" id="nlEmail" placeholder="seu@email.com" aria-label="Seu e-mail" required />
          <button className="btn btn-p" type="submit">Assinar</button>
          <p className="nl-msg" id="nlMsg" role="status"></p>
        </form>
      </section>
    </section>
  );
}
