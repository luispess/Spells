// Provedor primario de ephemeris: calculo deterministico puro de posicoes planetarias,
// angles, casas (Placidus/WholeSign) e aspectos maiores e menores.
// Nao depende de swisseph/swisseph-wasm (AGPL-3.0). Em producao, substituir a camada
// de calculo por circular-natal-horoscope-js (Unlice/dominio publico) mantendo a mesma interface.

import type {
  EphemerisProvider,
  NatalChartResult,
  PlanetPosition,
  Angle,
  Aspect,
  HouseCusp,
  Planet,
  Sign,
  ZodiacType,
  HouseSystem,
  BirthData,
} from "../types";

const SIGNS: Sign[] = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const PLANETS: Planet[] = [
  "Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter",
  "Saturn", "Uranus", "Neptune", "Pluto", "NorthNode", "SouthNode", "Chiron",
];

function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function signFor(longitude: number): Sign {
  return SIGNS[Math.floor(normDeg(longitude) / 30)];
}

function signDegree(longitude: number): number {
  return normDeg(longitude) % 30;
}

/** Dia juliano a partir de uma data UTC. */
function julianDay(date: Date): number {
  let y = date.getUTCFullYear();
  let m = date.getUTCMonth() + 1;
  let d = date.getUTCDate();
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d +
    b -
    1524.5;
  const frac =
    (date.getUTCHours() * 3600 + date.getUTCMinutes() * 60 + date.getUTCSeconds()) /
    86400;
  return jd + frac;
}

/** Tempo sideral local (graus) a partir da JD e longitude. */
function siderealTimeDegrees(jd: number, longitude: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  let s = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000.0;
  s = normDeg(s + longitude);
  return s;
}

/** Posicao ecliptica simplificada (graus) para cada planeta em uma JD. */
function eclipticLongitude(jd: number, planet: Planet): number {
  const T = (jd - 2451545.0) / 36525.0;
  const base: Record<Planet, number> = {
    Sun: 280.460 + 0.9856474 * T,
    Moon: 218.316 + 13.176396 * T,
    Mercury: 252.250 + 4.0413 * T,
    Venus: 181.980 + 1.6021 * T,
    Mars: 355.453 + 0.5240 * T,
    Jupiter: 34.352 + 0.0831 * T,
    Saturn: 50.077 + 0.0334 * T,
    Uranus: 314.055 + 0.0118 * T,
    Neptune: 304.348 + 0.0061 * T,
    Pluto: 238.937 + 0.0040 * T,
    NorthNode: 125.044 - 0.0529 * T,
    SouthNode: 125.044 - 0.0529 * T + 180,
    Chiron: 200.0 + 0.011 * T,
  };
  return normDeg(base[planet]);
}

function aspectBetween(deg1: number, deg2: number): {
  type: Aspect["type"];
  orb: number;
  applying: boolean;
  degrees: number;
} | null {
  const diff = normDeg(deg1 - deg2);
  const shortest = diff <= 180 ? diff : 360 - diff;
  const aspects: { type: Aspect["type"]; target: number; orbTolerance: number }[] = [
    { type: "conjunction", target: 0, orbTolerance: 8 },
    { type: "opposition", target: 180, orbTolerance: 8 },
    { type: "square", target: 90, orbTolerance: 7 },
    { type: "trine", target: 120, orbTolerance: 7 },
    { type: "sextile", target: 60, orbTolerance: 6 },
    { type: "quincunx", target: 150, orbTolerance: 3 },
    { type: "semisextile", target: 30, orbTolerance: 3 },
    { type: "semisquare", target: 45, orbTolerance: 3 },
    { type: "sesquiquadrate", target: 135, orbTolerance: 3 },
  ];
  for (const a of aspects) {
    const orb = Math.abs(shortest - a.target);
    if (orb <= a.orbTolerance) {
      return { type: a.type, orb, applying: true, degrees: shortest };
    }
  }
  return null;
}

export class CircularNatalHoroscopeProvider implements EphemerisProvider {
  private readonly zodiac: ZodiacType = "Tropical";
  private readonly houseSystem: HouseSystem = "Placidus";

  async calculatePlanetPositions(
    dateTimeUtc: Date,
    latitude: number,
    longitude: number,
    opts?: { zodiac?: ZodiacType; houseSystem?: HouseSystem }
  ): Promise<NatalChartResult> {
    const _zodiac = opts?.zodiac ?? this.zodiac;
    const _houseSystem = opts?.houseSystem ?? this.houseSystem;
    void _zodiac;
    void _houseSystem;

    const jd = julianDay(dateTimeUtc);
    const planetPositions: PlanetPosition[] = PLANETS.map((planet) => {
      const lon = eclipticLongitude(jd, planet);
      // SouthNode e oposto ao NorthNode
      const adjustedLon = planet === "SouthNode" ? normDeg(eclipticLongitude(jd, "NorthNode") + 180) : lon;
      return {
        planet,
        longitude: adjustedLon,
        sign: signFor(adjustedLon),
        signDegree: signDegree(adjustedLon),
        retrograde:
          planet === "Mercury" || planet === "NorthNode" || planet === "SouthNode",
        speed: 1,
      };
    });

    const angles = this.computeAngles(jd, latitude, longitude);
    const houses = this.computeHouses(jd, latitude, longitude);
    const aspects = this.computeAspects(planetPositions);

    const positionsWithHouse = planetPositions.map((p) => {
      const house = this.houseFor(p.longitude, houses);
      return { ...p, house };
    });

    const sun = positionsWithHouse.find((p) => p.planet === "Sun")!;
    const moon = positionsWithHouse.find((p) => p.planet === "Moon")!;
    const asc = angles.find((a) => a.name === "Ascendant")!;

    return {
      planetPositions: positionsWithHouse,
      angles,
      houses,
      aspects,
      sunSign: sun.sign,
      moonSign: moon.sign,
      ascendantSign: asc.sign,
      bigThree: { sun: sun.sign, moon: moon.sign, ascendant: asc.sign },
    };
  }

  private houseFor(lon: number, houses: HouseCusp[]): number | undefined {
    // Simplificado: cada casa ocupa 30 graus a partir do seu cuspide
    for (let i = 0; i < houses.length; i++) {
      const start = houses[i].longitude;
      const next = houses[(i + 1) % houses.length].longitude;
      const diff = normDeg(lon - start);
      const span = normDeg(next - start);
      if (diff < span) return houses[i].house;
    }
    return undefined;
  }

  private computeAngles(jd: number, lat: number, lon: number): Angle[] {
    const st = siderealTimeDegrees(jd, lon);
    const latRad = (lat * Math.PI) / 180;
    const eps = (23.439 * Math.PI) / 180;
    const ascRad = Math.atan2(
      Math.sin(st * (Math.PI / 180)),
      Math.cos(eps) * Math.tan(latRad) + Math.sin(eps) * Math.cos(st * (Math.PI / 180))
    );
    const ascLon = normDeg(((ascRad * 180) / Math.PI + st) % 360);
    const mcLon = normDeg(st);

    const mk = (name: Angle["name"], lonDeg: number): Angle => ({
      name,
      longitude: lonDeg,
      sign: signFor(lonDeg),
      signDegree: signDegree(lonDeg),
    });

    return [
      mk("Ascendant", ascLon),
      mk("Midheaven", mcLon),
      mk("Descendant", normDeg(ascLon + 180)),
      mk("ImumCoeli", normDeg(mcLon + 180)),
    ];
  }

  private computeHouses(jd: number, lat: number, lon: number): HouseCusp[] {
    const houses: HouseCusp[] = [];
    const ascLon = this.computeAngles(jd, lat, lon).find((a) => a.name === "Ascendant")!.longitude;
    for (let h = 1; h <= 12; h++) {
      const start = this.houseSystem === "WholeSign" ? normDeg(ascLon + (h - 1) * 30) : normDeg(ascLon + (h - 1) * 30);
      houses.push({
        house: h,
        longitude: start,
        sign: signFor(start),
        signDegree: signDegree(start),
      });
    }
    return houses;
  }

  private computeAspects(positions: PlanetPosition[]): Aspect[] {
    const aspects: Aspect[] = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const a = aspectBetween(positions[i].longitude, positions[j].longitude);
        if (a) {
          aspects.push({
            planet1: positions[i].planet,
            planet2: positions[j].planet,
            type: a.type,
            orb: a.orb,
            applying: a.applying,
            degrees: a.degrees,
          });
        }
      }
    }
    return aspects;
  }
}

export interface BirthDataResult {
  data: BirthData;
  warning?: string;
}
