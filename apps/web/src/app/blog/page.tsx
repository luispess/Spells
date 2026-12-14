import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Artigos editoriais sobre astrologia, tarô, bruxaria, magia lunar e numerologia.",
};

export default function BlogPage() {
  return (
    <main className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Blog</h1>
      <p className="mb-6">
        Artigos editoriais sobre astrologia, tarô, bruxaria, magia lunar e
        numerologia. Conteúdo em construção — conecte ao banco para listar os
        artigos publicados.
      </p>
      <section className="space-y-4">
        <article className="p-4 border border-indigo-700/30 rounded bg-indigo-900/10">
          <h2 className="text-xl font-semibold mb-2">
            O que é o Tarô Waite-Smith (1909)?
          </h2>
          <p className="text-gray-300">
            O baralho Waite-Smith, publicado em 1909, está em domínio público e é
            uma das referências mais importantes para leitores de tarô ao redor do
            mundo.
          </p>
          <a href="/blog/o-que-e-o-taro-waite-smith-1909" className="text-indigo-400 hover:underline">
            Ler artigo →
          </a>
        </article>
        <article className="p-4 border border-indigo-700/30 rounded bg-indigo-900/10">
          <h2 className="text-xl font-semibold mb-2">
            Fases da Lua e seus significados esotéricos
          </h2>
          <p className="text-gray-300">
            Cada fase lunar carrega uma energia distinta para rituais, intenções e
            reflexões. A Lua Nova é tempo de semear; a Lua Cheia, de colher e
            iluminar.
          </p>
          <a href="/blog/fases-da-lua-significados-esotericos" className="text-indigo-400 hover:underline">
            Ler artigo →
          </a>
        </article>
        <article className="p-4 border border-indigo-700/30 rounded bg-indigo-900/10">
          <h2 className="text-xl font-semibold mb-2">
            Astrologia para iniciantes: Sol, Lua e Ascendente
          </h2>
          <p className="text-gray-300">
            O Big Three (Sol, Lua, Ascendente) forma a base da identidade
            astrológica. Aprenda a interpretar cada um no seu mapa natal.
          </p>
          <a href="/blog/astrologia-iniciantes-sol-lua-ascendente" className="text-indigo-400 hover:underline">
            Ler artigo →
          </a>
        </article>
      </section>
    </main>
  );
}
