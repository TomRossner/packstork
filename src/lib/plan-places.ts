import { geocodeAddress } from "@/lib/places";

/**
 * One place from a form with a PlaceField: the point picked from place search, or the typed text looked up now.
 * `{prefix}Name` empty means no place. `near` is the stop it belongs to, so "Old Town" is looked for there.
 */
export async function readPlace(formData: FormData, prefix: "place" | "to", near?: string) {
  const text = (key: string) => String(formData.get(`${prefix}${key}`) ?? "").trim();
  const name = text("Name").slice(0, 200) || null;
  if (!name) return { name: null, placeId: null, lat: null, lng: null };
  const lat = Number(text("Lat"));
  const lng = Number(text("Lng"));
  if (text("Lat") && text("Lng") && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    return { name, placeId: text("PlaceId").slice(0, 300) || null, lat, lng };
  }
  const point = await geocodeAddress(near && !name.includes(",") ? `${name}, ${near}` : name);
  return { name, placeId: null, lat: point?.lat ?? null, lng: point?.lng ?? null };
}

/** An activity's place columns. */
export async function readActivityPlace(formData: FormData, near: string) {
  const { name, ...point } = await readPlace(formData, "place", near);
  return { placeName: name, ...point };
}
