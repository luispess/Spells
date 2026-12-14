// Numerologia pitagorica pura em TypeScript.
// Reducao de data preservando numeros mestres 11, 22, 33.
// Normalizacao de acentos do portugues.

export interface NumerologyResult {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  personalYear: number;
  masterNumbers: number[];
}

const LETTER_VALUES: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

function normalize(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
}

function letterValue(ch: string): number {
  return LETTER_VALUES[ch] ?? 0;
}

function reduce(n: number): number {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = sumDigits(n);
  }
  return n;
}

function sumDigits(n: number): number {
  return String(Math.abs(n)).split("").reduce((acc, d) => acc + Number(d), 0);
}

function isMaster(n: number): boolean {
  return n === 11 || n === 22 || n === 33;
}

export function calculateNumerology(
  fullName: string,
  birthDate: Date // data de nascimento (local do usuario, ja resolvida)
): NumerologyResult {
  const cleanName = normalize(fullName);
  const vowels = "AEIOU";
  const consonants = "BCDFGHJKLMNPQRSTVWXYZ";

  let expressionSum = 0;
  let soulSum = 0;
  let personalitySum = 0;

  for (const ch of cleanName) {
    const v = letterValue(ch);
    expressionSum += v;
    if (vowels.includes(ch)) soulSum += v;
    else if (consonants.includes(ch)) personalitySum += v;
  }

  const expression = reduce(expressionSum);
  const soulUrge = reduce(soulSum);
  const personality = reduce(personalitySum);

  // Caminho de Vida: reducao da data de nascimento preservando mestres
  const y = birthDate.getFullYear();
  const m = birthDate.getMonth() + 1;
  const d = birthDate.getDate();
  const lifePath = reduce(sumDigits(y) + sumDigits(m) + sumDigits(d));

  // Ano Pessoal: (dia + mes + ano atual) reduzido, preservando mestre apenas no resultado final
  const now = new Date();
  const currentYear = now.getFullYear();
  const personalYear = reduce(sumDigits(d) + sumDigits(m) + sumDigits(currentYear));

  const masterNumbers: number[] = [];
  for (const n of [lifePath, expression, soulUrge, personality, personalYear]) {
    if (isMaster(n) && !masterNumbers.includes(n)) masterNumbers.push(n);
  }

  return { lifePath, expression, soulUrge, personality, personalYear, masterNumbers };
}
