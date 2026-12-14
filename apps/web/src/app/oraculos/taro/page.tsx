export default function TarotPage() {
  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Tarô Waite-Smith (1909)</h1>
      <p className="mb-6">Tiragem criptograficamente aleatória com semente auditável.</p>
      <button className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500">
        Carta do Dia
      </button>
    </main>
  );
}
