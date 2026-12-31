import { getT } from "@/i18n/server";
import { countryName } from "@/lib/account-details";
import { reportError } from "@/lib/errors";

export type PlaceResult = {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
};

// Server-side calls send no browser referrer, so a key restricted to websites is rejected here.
// GOOGLE_MAPS_SERVER_KEY is meant to be restricted by server IP instead.
function serverKey() {
  return process.env.GOOGLE_MAPS_SERVER_KEY?.trim() || process.env.GOOGLE_MAPS_API_KEY?.trim();
}

async function logGoogleError(api: string, response: Response) {
  const body = await response.text().catch(() => "");
  reportError("google", `${response.status}: ${body.slice(0, 500)}`, `${api} failed`);
}

export async function searchPlaces(query: string): Promise<
  | { results: PlaceResult[] }
  | { error: string; results: PlaceResult[] }
> {
  const key = serverKey();
  if (!key) {
    return { error: (await getT("map"))("errors.noKey"), results: [] };
  }

  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location",
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: 5 }),
    cache: "no-store",
  });

  if (!response.ok) {
    await logGoogleError("Places searchText", response);
    return { error: (await getT("map"))("errors.searchFailed"), results: [] };
  }

  const data = (await response.json()) as {
    places?: {
      id?: string;
      displayName?: { text?: string };
      formattedAddress?: string;
      location?: { latitude?: number; longitude?: number };
    }[];
  };

  const results = (data.places ?? [])
    .filter((place) => place.location?.latitude != null && place.location.longitude != null)
    .map((place) => ({
      placeId: place.id ?? "",
      name: place.displayName?.text ?? "Place",
      address: place.formattedAddress ?? "",
      lat: place.location!.latitude!,
      lng: place.location!.longitude!,
    }));

  return { results };
}

/** Whether Google can be searched for places. */
export const placesConfigured = () => Boolean(serverKey());

export type EmbassyResult = { id: string; name: string; address: string; phone: string };

/** One country's embassies and consulates in another, from Google Maps, with the phone numbers to call them. */
export async function searchEmbassies(forCountry: string, country: string, locale: string): Promise<{ results: EmbassyResult[] } | { error: true }> {
  const key = serverKey();
  if (!key) return { error: true };
  try {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.internationalPhoneNumber",
      },
      body: JSON.stringify({
        textQuery: `Embassy of ${countryName(forCountry)} in ${countryName(country)}`,
        includedType: "embassy",
        languageCode: locale,
        maxResultCount: 5,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      await logGoogleError("Places embassy search", response);
      return { error: true };
    }
    const data = (await response.json()) as {
      places?: { id?: string; displayName?: { text?: string }; formattedAddress?: string; internationalPhoneNumber?: string }[];
    };
    return {
      results: (data.places ?? []).flatMap((place) =>
        place.displayName?.text
          ? [{ id: place.id ?? place.displayName.text, name: place.displayName.text, address: place.formattedAddress ?? "", phone: place.internationalPhoneNumber ?? "" }]
          : [],
      ),
    };
  } catch (error) {
    reportError("google", error, "Places embassy search failed");
    return { error: true };
  }
}

export async function geocodeAddress(address: string) {
  const key = serverKey();
  if (!key || !address.trim()) return null;

  const params = new URLSearchParams({ address, key });
  const response = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`,
    { cache: "no-store" },
  );
  if (!response.ok) {
    await logGoogleError("Geocoding", response);
    return null;
  }
  const data = (await response.json()) as {
    status?: string;
    error_message?: string;
    results?: {
      geometry?: { location?: { lat: number; lng: number } };
      address_components?: { short_name?: string; types?: string[] }[];
    }[];
  };
  // Geocoding reports key problems as HTTP 200 with a status field.
  if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    reportError("google", `${data.status}: ${data.error_message ?? ""}`, "Geocoding refused");
  }
  const location = data.results?.[0]?.geometry?.location;
  if (!location) return null;
  // The place's country (ISO code), when Google names one: "FR" for Val Thorens.
  const country = data.results?.[0]?.address_components?.find((part) => part.types?.includes("country"))?.short_name?.toUpperCase();
  return { lat: location.lat, lng: location.lng, country: country && /^[A-Z]{2}$/.test(country) ? country : null };
}

/** The country (ISO code) a point is in, from Google's reverse geocoding, or null. A point's country doesn't change, so it's cached. */
export async function countryAt(lat: number, lng: number) {
  const key = serverKey();
  if (!key || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const params = new URLSearchParams({ latlng: `${lat.toFixed(4)},${lng.toFixed(4)}`, result_type: "country", key });
  try {
    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`, {
      next: { revalidate: 60 * 60 * 24 * 30 },
      signal: AbortSignal.timeout(4_000),
    });
    if (!response.ok) {
      await logGoogleError("Reverse geocoding", response);
      return null;
    }
    const data = (await response.json()) as { results?: { address_components?: { short_name?: string; types?: string[] }[] }[] };
    const code = data.results?.[0]?.address_components?.find((part) => part.types?.includes("country"))?.short_name?.toUpperCase();
    return code && /^[A-Z]{2}$/.test(code) ? code : null;
  } catch {
    return null;
  }
}

/**
 * A place typed in any language, named in English: its city (and wider area) names and its country, from
 * Google's geocoding. "תל אביב" → { names: ["Tel Aviv-Yafo", "Tel Aviv District"], country: "IL" }.
 */
export async function placeInEnglish(text: string) {
  const key = serverKey();
  if (!key || !text.trim()) return null;
  const params = new URLSearchParams({ address: text.trim().slice(0, 120), language: "en", key });
  try {
    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`, {
      next: { revalidate: 60 * 60 * 24 * 30 },
      signal: AbortSignal.timeout(4_000),
    });
    if (!response.ok) {
      await logGoogleError("Geocoding", response);
      return null;
    }
    const data = (await response.json()) as { results?: { address_components?: { long_name?: string; short_name?: string; types?: string[] }[] }[] };
    const parts = data.results?.[0]?.address_components ?? [];
    if (parts.length === 0) return null;
    const of = (type: string) => parts.find((part) => part.types?.includes(type));
    const names = ["locality", "postal_town", "administrative_area_level_2", "administrative_area_level_1"]
      .map((type) => of(type)?.long_name)
      .filter((name): name is string => Boolean(name));
    const country = of("country")?.short_name?.toUpperCase();
    return { names: [...new Set(names)], country: country && /^[A-Z]{2}$/.test(country) ? country : null };
  } catch {
    return null;
  }
}
