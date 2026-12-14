export default function LunarOraclePage() {
  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Fase da Lua</h1>
      <p className="mb-6">Consulte a fase lunar atual, iluminacao e signo lunar (via astronomy-engine).</p>
      <div className="p-4 bg-indigo-900/30 rounded border border-indigo-700">
        <p>Fase: <span className="font-mono">em calculo...</span></p>
        <p>Iluminacao: <span className="font-mono">--%</span></p>
        <p>Signo lunar: <span className="font-mono">--</span></p>
      </div>
      <a href="/" className="text-indigo-400 hover:underline">Voltar</a>
    </main>
  );
}
