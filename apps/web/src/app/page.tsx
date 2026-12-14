export default function HomePage() {
  return (
    <main className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Spells</h1>
      <p className="mb-6">
        Plataforma esotérica: blog editorial otimizado para SEO, rede social temática sob
        pseudônimo, grimório digital privado e oráculos interativos (astrologia, tarô,
        numerologia e magia lunar).
      </p>
      <a href="/blog" className="inline-block px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500">
        Ir ao blog
      </a>
      <a href="/oraculos/lua" className="inline-block ml-4 px-4 py-2 border border-indigo-600 text-indigo-400 rounded hover:bg-indigo-600/20">
        Oráculo da Lua
      </a>
    </main>
  );
}
