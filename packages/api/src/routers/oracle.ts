import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import {
  CircularNatalHoroscopeProvider,
  AstronomyEngineCrossCheck,
  TimezoneResolver,
  NominatimGeocodingAdapter,
} from "@spells/esoteric-core";
import { drawCardOfTheDay, drawPastPresentFuture, drawCelticCross } from "@spells/esoteric-core";
import { calculateNumerology } from "@spells/esoteric-core";
import { currentLunarPhase, lunarCycleForDate } from "@spells/esoteric-core";
import { TRPCError } from "@trpc/server";

const provider = new CircularNatalHoroscopeProvider();
const tzResolver = new TimezoneResolver();
const geocoder = new NominatimGeocodingAdapter();

export const oracleRouter = router({
  // Mapa astral (precisa de geocodificacao + fuso historico)
  natalChart: publicProcedure
    .input(
      z.object({
        fullName: z.string().min(1),
        dateOfBirth: z.string().datetime(),
        timeOfBirth: z.string().optional(),
        city: z.string().min(1),
        country: z.string().min(1),
      })
    )
    .query(async ({ input }) => {
      try {
        const geo = await geocoder.geocode(input.city, input.country);
        const utcInstant = input.timeOfBirth
          ? new Date(`${input.dateOfBirth}T${input.timeOfBirth}:00Z`)
          : new Date(input.dateOfBirth);
        const tz = await tzResolver.resolve(geo.latitude, geo.longitude, utcInstant);
        const chart = await provider.calculatePlanetPositions(utcInstant, geo.latitude, geo.longitude);

        const cross = new AstronomyEngineCrossCheck(utcInstant);
        const moonCross = cross.differenceFrom(
          chart.planetPositions.find((p) => p.planet === "Moon")?.longitude ?? 0,
          "Moon"
        );

        return {
          chart,
          geocoding: geo,
          timezone: tz,
          crossCheck: { moonLongitudeDiffDeg: moonCross },
        };
      } catch (e) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: e instanceof Error ? e.message : "Erro ao calcular mapa astral",
        });
      }
    }),

  // Tarô
  tarotCardOfTheDay: publicProcedure
    .input(z.object({ seed: z.string().optional() }))
    .query(({ input }) => drawCardOfTheDay(input.seed)),
  tarotPastPresentFuture: publicProcedure
    .input(z.object({ seed: z.string().optional() }))
    .query(({ input }) => drawPastPresentFuture(input.seed)),
  tarotCelticCross: publicProcedure
    .input(z.object({ seed: z.string().optional() }))
    .query(({ input }) => drawCelticCross(input.seed)),

  // Numerologia
  numerology: protectedProcedure
    .input(
      z.object({
        fullName: z.string().min(1),
        birthDate: z.string().datetime(),
      })
    )
    .query(({ input }) => calculateNumerology(input.fullName, new Date(input.birthDate))),

  // Lua
  lunarPhase: publicProcedure.query(() => currentLunarPhase()),
  lunarCycle: publicProcedure
    .input(z.object({ date: z.string().datetime().optional() }))
    .query(({ input }) =>
      lunarCycleForDate(input.date ? new Date(input.date) : new Date())
    ),
});
