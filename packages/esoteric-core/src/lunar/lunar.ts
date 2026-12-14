// Ciclos lunares precisos com astronomy-engine (MIT) v2.x.
// Fase, iluminacao e signo lunar.

import { Body, EclipticLongitude, Illumination, SearchMoonQuarter } from "astronomy-engine";
import type { LunarPhaseName, LunarCycle, Sign } from "../types";

const SIGNS: Sign[] = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function signFor(longitude: number): Sign {
  return SIGNS[Math.floor(normDeg(longitude) / 30)];
}

export function lunarPhaseName(age: number): LunarPhaseName {
  const a = age % 29.53;
  if (a < 1.8) return "NewMoon";
  if (a < 5.5) return "WaxingCrescent";
  if (a < 8.2) return "FirstQuarter";
  if (a < 13.0) return "WaxingGibbous";
  if (a < 16.0) return "FullMoon";
  if (a < 20.0) return "WaningGibbous";
  if (a < 22.5) return "LastQuarter";
  return "WaningCrescent";
}

export function lunarCycleForDate(date: Date): LunarCycle {
  const illum = Illumination(Body.Moon, date);
  const moonLon = normDeg(EclipticLongitude(Body.Moon, date));
  // Idade aproximada da lua (dias desde lua nova)
  let age = illum.phase_fraction * 29.53;
  try {
    const mq = SearchMoonQuarter(date);
    if (mq.quarter === 0) age = 0;
  } catch {
    // ignora
  }
  return {
    date,
    phase: lunarPhaseName(age),
    illumination: illum.phase_fraction,
    moonSign: signFor(moonLon),
    moonLongitude: moonLon,
  };
}

export function currentLunarPhase(): LunarCycle {
  return lunarCycleForDate(new Date());
}
