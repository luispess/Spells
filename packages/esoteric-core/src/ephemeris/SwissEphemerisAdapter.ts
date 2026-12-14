// ADAPTADOR OPCIONAL E ISOLADO.
// A Swiss Ephemeris (swisseph / swisseph-wasm) e licenciada AGPL-3.0.
// NAO acople este adaptador como dependencia obrigatoria do @spells/esoteric-core.
// Habilite APENAS se o projeto adquirir licenca comercial da Astrodienst Swiss Ephemeris.

// Exemplo (nao importado em producao):
// import swe from "swisseph-wasm";
// import type { EphemerisProvider, NatalChartResult } from "../types";
// export class SwissEphemerisAdapter implements EphemerisProvider {
//   async calculatePlanetPositions(...) { /* via swisseph */ }
// }
