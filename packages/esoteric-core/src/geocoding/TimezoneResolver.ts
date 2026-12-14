// Resolucao de fuso horario historico (IANA TZDB) com suporte a nascimentos anteriores a 1970.
// Usa geo-tz (mapeia coordenadas -> fusos IANA candidatos) e, para datas anteriores a 1900
// (padronizacao de fusos), faz fallback para Local Mean Time (LMT) adicionando longitude/15 horas ao UTC.
// Detecta janelas ambiguas (hora repetida ao fim do DST) e inexistentes (hora pulada no inicio do DST).

import type { TimezoneResult } from "./GeocodingProvider";

// geo-tz nao possui tipos embutidos; declaracao propria abaixo (geo-tz.d.ts).
import findAll from "geo-tz";

const PRE_1900 = new Date(Date.UTC(1899, 11, 31, 23, 59, 59));

/**
 * Converte um instante UTC para offset em minutos de um fuso IANA em uma data local.
 * Usa Intl.DateTimeFormat para obter o offset do fuso em um instante.
 */
function offsetMinutesForIANA(timezone: string, dateTimeUtc: Date): number {
  try {
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "shortOffset",
    });
    const parts = fmt.formatToParts(dateTimeUtc);
    const offsetPart = parts.find((p) => p.type === "timeZoneName");
    if (!offsetPart) return 0;
    return parseOffsetString(offsetPart.value);
  } catch {
    return 0;
  }
}

function parseOffsetString(offset: string): number {
  const m = offset.match(/([+-])(\d{2}):(\d{2})/);
  if (!m) return 0;
  const sign = m[1] === "+" ? 1 : -1;
  const hours = Number(m[2]);
  const minutes = Number(m[3]);
  return sign * (hours * 60 + minutes);
}

/** Local Mean Time: LMT = UTC + longitude/15 horas. longitude leste positiva, oeste negativa. */
function lmtOffsetMinutes(longitude: number): number {
  return Math.round(longitude / 15) * 60;
}

export class TimezoneResolver {
  /**
   * Resolve o fuso horario e offset para um nascimento dado lat/lon e data UTC.
   * Retorna metadata de aviso para janelas ambiguas/inexistentes de DST.
   */
  async resolve(
    latitude: number,
    longitude: number,
    dateTimeUtc: Date
  ): Promise<TimezoneResult> {
    // findAll(lat, lon): string[] com fusos IANA candidatos
    const zones: string[] = findAll(latitude, longitude);
    const timezone = zones[0] ?? "UTC";

    let offsetMinutes = offsetMinutesForIANA(timezone, dateTimeUtc);
    let lmtFallback = false;
    let dstAmbiguous = false;
    let dstNonexistent = false;
    let warning: string | undefined;

    const isPre1900 = dateTimeUtc <= PRE_1900;

    if (isPre1900) {
      lmtFallback = true;
      offsetMinutes = lmtOffsetMinutes(longitude);
      warning =
        "Nascimento anterior a 1900: fuso horario padronizado nao existia. Usando Hora Media Local (LMT) calculada pela longitude.";
    } else {
      const before = offsetMinutesForIANA(timezone, new Date(dateTimeUtc.getTime() - 3600 * 1000));
      const after = offsetMinutesForIANA(timezone, new Date(dateTimeUtc.getTime() + 3600 * 1000));
      if (before !== after) {
        if (before > after) dstNonexistent = true;
        else dstAmbiguous = true;
        warning =
          dstAmbiguous
            ? "Janela ambigua de horario de verao: o horario local se repete. Confirme o horario de nascimento."
            : "Janela inexistente de horario de verao: o horario local foi pulado. Confirme o horario de nascimento.";
      }
    }

    return {
      timezone,
      offsetMinutes,
      lmtFallback,
      dstAmbiguous,
      dstNonexistent,
      warning,
    };
  }
}
