export default function NatalChartPage() {
  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Mapa Astral</h1>
      <p className="mb-6">Calcule posicoes planetarias, Ascendente, MC e aspectos (EphemerisProvider desacoplado).</p>
      <p className="text-sm text-gray-400">Nunca pede offset UTC manual: resolve fuso historico via geo-tz/all + LMT pre-1900.</p>
    </main>
  );
}
