import { GeocodingProvider, GeoResult, TimezoneResult } from "./GeocodingProvider";
import { TimezoneResolver } from "./TimezoneResolver";

export class GeoNamesGeocodingAdapter implements GeocodingProvider {
  private readonly tz = new TimezoneResolver();
  constructor(
    private readonly username: string,
    private readonly baseUrl = "http://api.geonames.org"
  ) {}

  async geocode(city: string, country?: string): Promise<GeoResult> {
    const q = country ? `${city},${country}` : city;
    const url = `${this.baseUrl}/searchJSON?q=${encodeURIComponent(q)}&maxRows=1&username=${this.username}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`GeoNames geocode failed: ${res.status}`);
    const data = await res.json();
    const entry = data.geonames?.[0];
    if (!entry) throw new Error(`Localidade nao encontrada: ${q}`);
    return {
      latitude: Number(entry.lat),
      longitude: Number(entry.lng),
      city: entry.name,
      country: entry.countryName,
      provider: "GeoNames",
    };
  }

  async reverse(lat: number, lon: number): Promise<GeoResult> {
    const url = `${this.baseUrl}/findNearbyJSON?lat=${lat}&lng=${lon}&maxRows=1&username=${this.username}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`GeoNames reverse failed: ${res.status}`);
    const data = await res.json();
    const entry = data.geonames?.[0] || {};
    return {
      latitude: lat,
      longitude: lon,
      city: entry.name || "",
      country: entry.countryName || "",
      provider: "GeoNames",
    };
  }

  async resolveTimezone(lat: number, lon: number, dateTime: Date): Promise<TimezoneResult> {
    const url = `${this.baseUrl}/timezoneJSON?lat=${lat}&lng=${lon}&username=${this.username}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`GeoNames timezone failed: ${res.status}`);
    const data = await res.json();
    const tz = data.timezoneId || "UTC";
    // Resolve o offset real pelo TimezoneResolver (IANA + DST + LMT)
    const resolved = await this.tz.resolve(lat, lon, dateTime);
    return { ...resolved, timezone: tz };
  }
}
