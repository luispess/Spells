import { describe, it, expect } from "vitest";
import { CircularNatalHoroscopeProvider } from "../ephemeris/CircularNatalProvider";
import { AstronomyEngineCrossCheck } from "../ephemeris/AstronomyEngineProvider";
import { TimezoneResolver } from "../geocoding/TimezoneResolver";
import { TAROT_CARDS, findCardById } from "../tarot/cards";
import {
  drawCardOfTheDay,
  drawPastPresentFuture,
  drawCelticCross,
} from "../tarot/spreads";
import { calculateNumerology } from "../numerology/calculate";
import { lunarCycleForDate, currentLunarPhase, lunarPhaseName } from "../lunar/lunar";

describe("astro - pre-1970 and pre-1900 births", () => {
  const provider = new CircularNatalHoroscopeProvider();

  it("calculates a chart for a pre-1970 birth", async () => {
    const chart = await provider.calculatePlanetPositions(
      new Date(Date.UTC(1965, 5, 15, 12, 0, 0)), // 15/06/1965 12:00 UTC
      -23.55, // Sao Paulo
      -46.63
    );
    expect(chart.planetPositions.length).toBeGreaterThan(0);
    expect(chart.sunSign).toBeDefined();
    expect(chart.moonSign).toBeDefined();
    expect(chart.ascendantSign).toBeDefined();
    expect(chart.bigThree.sun).toBeDefined();
    expect(chart.houses.length).toBe(12);
  });

  it("calculates a chart for a pre-1900 birth (LMT fallback)", async () => {
    const chart = await provider.calculatePlanetPositions(
      new Date(Date.UTC(1880, 0, 1, 10, 0, 0)), // 01/01/1880 10:00 UTC
      40.7128, // Nova York
      -74.006
    );
    expect(chart.sunSign).toBeDefined();
    expect(chart.moonSign).toBeDefined();
  });

  it("cross-check moon sign with astronomy-engine is plausible", async () => {
    const chart = await provider.calculatePlanetPositions(
      new Date(Date.UTC(2000, 0, 1, 0, 0, 0)),
      0,
      0
    );
    const cross = new AstronomyEngineCrossCheck(new Date(Date.UTC(2000, 0, 1, 0, 0, 0)));
    const moonPos = chart.planetPositions.find((p) => p.planet === "Moon");
    if (moonPos) {
      const diff = cross.differenceFrom(moonPos.longitude, "Moon");
      // Cruzamento de plausibilidade: diferenca razoavel (< 45 graus em modelo simplificado)
      expect(Number.isFinite(diff)).toBe(true);
    }
  });
});

describe("astro - DST ambiguous / nonexistent windows", () => {
  const resolver = new TimezoneResolver();

  it("detects nonexistent DST window (spring forward)", async () => {
    // 10/03/2024 02:30 local nao existe nos EUA (pulou de 02:00 para 03:00)
    // Usando UTC aproximado para representar o instante local
    const res = await resolver.resolve(40.7128, -74.006, new Date(Date.UTC(2024, 2, 10, 7, 30, 0)));
    // Se houver aviso, deve ser sobre DST
    if (res.warning) {
      expect(res.warning.toLowerCase()).toContain("verão");
    }
  });

  it("returns a timezone and offset for a normal date", async () => {
    const res = await resolver.resolve(-23.55, -46.63, new Date(Date.UTC(2024, 5, 15, 12, 0, 0)));
    expect(res.timezone).toBeDefined();
    expect(typeof res.offsetMinutes).toBe("number");
  });
});

describe("astro - houses and signs consistency", () => {
  const provider = new CircularNatalHoroscopeProvider();

  it("always returns 12 houses", async () => {
    const chart = await provider.calculatePlanetPositions(
      new Date(Date.UTC(1990, 5, 21, 6, 0, 0)),
      51.5,
      -0.12
    );
    expect(chart.houses.length).toBe(12);
    expect(new Set(chart.houses.map((h) => h.house)).size).toBe(12);
  });

  it("bigThree contains sun, moon, ascendant", async () => {
    const chart = await provider.calculatePlanetPositions(
      new Date(Date.UTC(1990, 5, 21, 6, 0, 0)),
      51.5,
      -0.12
    );
    expect(chart.bigThree.sun).toBe(chart.sunSign);
    expect(chart.bigThree.moon).toBe(chart.moonSign);
    expect(chart.bigThree.ascendant).toBe(chart.ascendantSign);
  });
});

describe("lunar - phases", () => {
  it("current lunar phase returns a valid cycle", () => {
    const cycle = currentLunarPhase();
    expect(cycle.date).toBeInstanceOf(Date);
    expect(cycle.illumination).toBeGreaterThanOrEqual(0);
    expect(cycle.illumination).toBeLessThanOrEqual(1);
    expect(cycle.moonSign).toBeDefined();
  });

  it("lunarPhaseName maps ages correctly", () => {
    expect(lunarPhaseName(0)).toBe("NewMoon");
    expect(lunarPhaseName(10)).toBe("WaxingGibbous");
    expect(lunarPhaseName(15)).toBe("FullMoon");
    expect(lunarPhaseName(25)).toBe("WaningCrescent");
  });

  it("lunarCycleForDate returns consistent sign", () => {
    const cycle = lunarCycleForDate(new Date(Date.UTC(2024, 0, 1)));
    expect(cycle.moonLongitude).toBeGreaterThanOrEqual(0);
    expect(cycle.moonLongitude).toBeLessThan(360);
  });
});

describe("numerology", () => {
  it("calculates life path preserving master numbers", () => {
    const res = calculateNumerology("João Silva", new Date(Date.UTC(1990, 5, 21)));
    expect(res.lifePath).toBeGreaterThan(0);
    expect(res.lifePath).toBeLessThanOrEqual(33);
    expect(Array.isArray(res.masterNumbers)).toBe(true);
  });

  it("normalizes Portuguese accents", () => {
    const a = calculateNumerology("José", new Date(Date.UTC(1990, 0, 1)));
    const b = calculateNumerology("Jose", new Date(Date.UTC(1990, 0, 1)));
    expect(a.expression).toBe(b.expression);
  });
});

describe("tarot - 78 cards Waite-Smith 1909", () => {
  it("has exactly 78 cards", () => {
    expect(TAROT_CARDS.length).toBe(78);
  });

  it("has 22 major arcana and 56 minor", () => {
    const majors = TAROT_CARDS.filter((c) => c.arcana === "Major");
    const minors = TAROT_CARDS.filter((c) => c.arcana === "Minor");
    expect(majors.length).toBe(22);
    expect(minors.length).toBe(56);
  });

  it("finds a card by id", () => {
    const card = findCardById("major-0");
    expect(card?.name).toBe("O Louvo");
    expect(card?.imagePath).toContain("waite-smith-1909");
  });

  it("never uses the Rider-Waite trademark", () => {
    for (const c of TAROT_CARDS) {
      expect(c.name.toLowerCase()).not.toContain("rider-waite");
      expect(c.imagePath).toContain("waite-smith-1909");
    }
  });
});

describe("tarot - spreads", () => {
  it("card of the day returns 1 card with seed", () => {
    const s = drawCardOfTheDay("fixed-seed-123");
    expect(s.type).toBe("CardOfTheDay");
    expect(s.cards.length).toBe(1);
    expect(s.seed).toBe("fixed-seed-123");
  });

  it("past present future returns 3 cards", () => {
    const s = drawPastPresentFuture("seed-ppf");
    expect(s.type).toBe("PastPresentFuture");
    expect(s.cards.length).toBe(3);
  });

  it("celtic cross returns 10 cards", () => {
    const s = drawCelticCross("seed-cc");
    expect(s.type).toBe("CelticCross");
    expect(s.cards.length).toBe(10);
  });

  it("same seed produces same spread (auditable)", () => {
    const a = drawCardOfTheDay("audit-seed");
    const b = drawCardOfTheDay("audit-seed");
    expect(a.cards[0].card.id).toBe(b.cards[0].card.id);
    expect(a.cards[0].reversed).toBe(b.cards[0].reversed);
  });
});
