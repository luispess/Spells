export type { EphemerisProvider } from "../types";
export { CircularNatalHoroscopeProvider } from "./CircularNatalProvider";
export { AstronomyEngineCrossCheck } from "./AstronomyEngineProvider";

// Adaptador opcional isolado (APENAS se licenca comercial Swiss Ephemeris for adquirida no futuro).
// Nao e acoplado como dependencia obrigatoria por ser AGPL-3.0.
// export { SwissEphemerisAdapter } from "./SwissEphemerisAdapter";
