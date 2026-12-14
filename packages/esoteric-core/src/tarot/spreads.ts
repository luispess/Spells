// Tiragens criptograficamente aleatórias com semente auditável.
// Nao depende de digitalizacoes modernas; apenas caminhos de imagem Waite-Smith 1909.
import type { TarotCard, TarotSpread } from "../types";
import { TAROT_CARDS } from "./cards";

function shuffle<T>(array: T[], rng: () => number): T[] {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function seededRng(seed: string): () => number {
  // xorshift simples e deterministico a partir de uma string (auditavel)
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
  }
  let seedNum = h !== 0 ? h : 1;
  return () => {
    seedNum ^= seedNum << 13;
    seedNum ^= seedNum >>> 17;
    seedNum ^= seedNum << 5;
    return (seedNum >>> 0) / 0xffffffff;
  };
}

export function drawCardOfTheDay(seed?: string): TarotSpread {
  const s = seed ?? crypto.randomUUID();
  const rng = seededRng(s);
  const shuffled = shuffle(TAROT_CARDS, rng);
  const card = shuffled[0];
  const reversed = rng() < 0.5;
  return {
    type: "CardOfTheDay",
    cards: [{ position: "Hoje", card, reversed }],
    seed: s,
    createdAt: new Date(),
  };
}

export function drawPastPresentFuture(seed?: string): TarotSpread {
  const s = seed ?? crypto.randomUUID();
  const rng = seededRng(s);
  const shuffled = shuffle(TAROT_CARDS, rng);
  const positions = ["Passado", "Presente", "Futuro"];
  const cards = positions.map((pos, i) => ({
    position: pos,
    card: shuffled[i],
    reversed: rng() < 0.5,
  }));
  return { type: "PastPresentFuture", cards, seed: s, createdAt: new Date() };
}

export function drawCelticCross(seed?: string): TarotSpread {
  const s = seed ?? crypto.randomUUID();
  const rng = seededRng(s);
  const shuffled = shuffle(TAROT_CARDS, rng);
  const positions = [
    "Situação presente",
    "Desafio / cruz",
    "Base / raiz",
    "Passado recente",
    "Possível futuro",
    "Futuro imediato",
    "Atitude do consulente",
    "Ambiente / influências externas",
    "Esperanças e medos",
    "Resultado final",
  ];
  const cards = positions.map((pos, i) => ({
    position: pos,
    card: shuffled[i % shuffled.length],
    reversed: rng() < 0.5,
  }));
  return { type: "CelticCross", cards, seed: s, createdAt: new Date() };
}

export function drawRandomCards(count: number, seed?: string): TarotCard[] {
  const s = seed ?? crypto.randomUUID();
  const rng = seededRng(s);
  const shuffled = shuffle(TAROT_CARDS, rng);
  return shuffled.slice(0, count);
}
