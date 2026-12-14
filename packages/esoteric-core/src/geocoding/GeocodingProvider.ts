export interface GeoResult {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  provider: string;
}

export interface TimezoneResult {
  timezone: string; // IANA TZDB
  offsetMinutes: number; // offset em minutos para o instante
  lmtFallback: boolean;
  dstAmbiguous: boolean;
  dstNonexistent: boolean;
  warning?: string;
}

export interface GeocodingProvider {
  geocode(city: string, country?: string): Promise<GeoResult>;
  reverse(lat: number, lon: number): Promise<GeoResult>;
  resolveTimezone(lat: number, lon: number, dateTime: Date): Promise<TimezoneResult>;
}
