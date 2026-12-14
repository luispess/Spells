// Tipos compartilhados do núcleo esotérico (puro TypeScript, sem framework web/mobile)

export type Planet =
  | "Sun"
  | "Moon"
  | "Mercury"
  | "Venus"
  | "Mars"
  | "Jupiter"
  | "Saturn"
  | "Uranus"
  | "Neptune"
  | "Pluto"
  | "NorthNode"
  | "SouthNode"
  | "Chiron";

export type Sign =
  | "Aries"
  | "Taurus"
  | "Gemini"
  | "Cancer"
  | "Leo"
  | "Virgo"
  | "Libra"
  | "Scorpio"
  | "Sagittarius"
  | "Capricorn"
  | "Aquarius"
  | "Pisces";

export type HouseSystem = "Placidus" | "WholeSign";
export type ZodiacType = "Tropical" | "Sidereal";

export type LunarPhaseName =
  | "NewMoon"
  | "WaxingCrescent"
  | "FirstQuarter"
  | "WaxingGibbous"
  | "FullMoon"
  | "WaningGibbous"
  | "LastQuarter"
  | "WaningCrescent";

export interface PlanetPosition {
  planet: Planet;
  longitude: number; // 0-360 graus eclipticos
  sign: Sign;
  signDegree: number; // grau dentro do signo (0-29)
  retrograde: boolean;
  speed: number; // graus por dia
  house?: number; // 1-12, quando casas calculadas
}

export interface Angle {
  name: "Ascendant" | "Midheaven" | "Descendant" | "ImumCoeli";
  longitude: number;
  sign: Sign;
  signDegree: number;
  house?: number;
}

export type AspectType =
  | "conjunction"
  | "opposition"
  | "square"
  | "trine"
  | "sextile"
  | "quincunx"
  | "semisextile"
  | "semisquare"
  | "sesquiquadrate";

export interface Aspect {
  planet1: Planet;
  planet2: Planet;
  type: AspectType;
  orb: number; // diferenca em graus do aspecto exato
  applying: boolean;
  degrees: number; // angulo entre os planetas
}

export interface HouseCusp {
  house: number; // 1-12
  longitude: number;
  sign: Sign;
  signDegree: number;
}

export interface NatalChartResult {
  planetPositions: PlanetPosition[];
  angles: Angle[];
  houses: HouseCusp[];
  aspects: Aspect[];
  sunSign: Sign;
  moonSign: Sign;
  ascendantSign: Sign;
  bigThree: { sun: Sign; moon: Sign; ascendant: Sign };
}

export interface BirthData {
  dateTimeUtc: Date; // instante em UTC ja resolvido
  latitude: number;
  longitude: number;
  timezone: string; // IANA TZDB
  lmtFallback: boolean;
  dstAmbiguous: boolean;
  dstNonexistent: boolean;
}

export interface EphemerisProvider {
  calculatePlanetPositions(
    dateTimeUtc: Date,
    latitude: number,
    longitude: number,
    opts?: { zodiac?: ZodiacType; houseSystem?: HouseSystem }
  ): Promise<NatalChartResult>;
}

export interface LunarCycle {
  date: Date;
  phase: LunarPhaseName;
  illumination: number; // 0-1
  moonSign: Sign;
  moonLongitude: number;
}

export interface TarotCard {
  id: string;
  name: string;
  arcana: "Major" | "Minor";
  suit?: "Wands" | "Cups" | "Swords" | "Pentacles";
  number: number; // 0-21 Maiores, 1-14 Menores
  element?: "Fire" | "Water" | "Air" | "Earth";
  astrology?: string; // correspondencia astrologica
  meaningUpright: string;
  meaningReversed: string;
  imagePath: string; // caminho Waite-Smith 1909 (dominio publico)
  keywords: string[];
}

export type SpreadType = "CardOfTheDay" | "PastPresentFuture" | "CelticCross";

export interface TarotSpread {
  type: SpreadType;
  cards: { position: string; card: TarotCard; reversed: boolean }[];
  seed: string; // semente auditavel por tiragem salva
  createdAt: Date;
}

export interface NumerologyResult {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  personalYear: number;
  masterNumbers: number[];
}
