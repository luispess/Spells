import { notFound } from "next/navigation";

const ARTIGOS: Record<string, { title: string; body: string }> = {
  "o-que-e-o-taro-waite-smith-1909": {
    title: "O que é o Tarô Waite-Smith (1909)?",
    body: "O baralho Waite-Smith, publicado em 1909, está em domínio público e é uma das referências mais importantes para leitores de tarô ao redor do mundo.",
  },
  "fases-da-lua-significados-esotericos": {
    title: "Fases da Lua e seus significados esotéricos",
    body: "Cada fase lunar carrega uma energia distinta para rituais, intenções e reflexões. A Lua Nova é tempo de semear; a Lua Cheia, de colher e iluminar.",
  },
  "astrologia-iniciantes-sol-lua-ascendente": {
    title: "Astrologia para iniciantes: Sol, Lua e Ascendente",
    body: "O Big Three (Sol, Lua, Ascendente) forma a base da identidade astrológica. Aprenda a interpretar cada um no seu mapa natal.",
  },
};

export default function BlogArtigoPage({ params }: { params: { slug: string } }) {
  const artigo = ARTIGOS[params.slug];
  if (!artigo) notFound();

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <article>
        <h1 className="text-3xl font-bold mb-6">{artigo.title}</h1>
        <div className="prose prose-invert max-w-none text-gray-300">
          <p>{artigo.body}</p>
        </div>
        <p className="mt-6 text-sm text-gray-500">
          Publicado em {new Date().toLocaleDateString("pt-BR")}.
        </p>
        <a href="/blog" className="text-indigo-400 hover:underline">
          ← Voltar ao blog
        </a>
      </article>
    </main>
  );
}
