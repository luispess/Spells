import { GeocodingProvider, GeoResult, TimezoneResult } from "./GeocodingProvider";
import { TimezoneResolver } from "./TimezoneResolver";

export class NominatimGeocodingAdapter implements GeocodingProvider {
  private readonly tz = new TimezoneResolver();
  constructor(private readonly baseUrl = "https://nominatim.openstreetmap.org") {}

  async geocode(city: string, _country?: string): Promise<GeoResult> {
    const url = `${this.baseUrl}/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
    const res = await fetch(url, { headers: { "Accept-Language": "pt-BR,en;q=0.9" } });
    if (!res.ok) throw new Error(`Nominatim geocode failed: ${res.status}`);
    const data = await res.json();
    const entry = data?.[0];
    if (!entry) throw new Error(`Localidade nao encontrada: ${city}`);
    return {
      latitude: Number(entry.lat),
      longitude: Number(entry.lon),
      city: entry.display_name,
      country: entry.address?.country || "",
      provider: "Nominatim",
    };
  }

  async reverse(lat: number, lon: number): Promise<GeoResult> {
    const url = `${this.baseUrl}/reverse?lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url, { headers: { "Accept-Language": "pt-BR,en;q=0.9" } });
    if (!res.ok) throw new Error(`Nominatim reverse failed: ${res.status}`);
    const data = await res.json();
    return {
      latitude: lat,
      longitude: lon,
      city: data.display_name || "",
      country: data.address?.country || "",
      provider: "Nominatim",
    };
  }

  async resolveTimezone(lat: number, lon: number, dateTime: Date): Promise<TimezoneResult> {
    const resolved = await this.tz.resolve(lat, lon, dateTime);
    return resolved;
  }
}
