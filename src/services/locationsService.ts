import type { Location, LocationInput } from "@/interfaces";
import { INITIAL_LOCATIONS } from "@/services/mockData";

const STORAGE_KEY = "gruppio:locations";

function readAll(): Location[] {
  if (typeof window === "undefined") return INITIAL_LOCATIONS;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return INITIAL_LOCATIONS;
  try {
    const parsed = JSON.parse(raw) as Location[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_LOCATIONS;
  } catch {
    return INITIAL_LOCATIONS;
  }
}

function writeAll(locations: Location[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
}

export function getLocations(): Location[] {
  return readAll();
}

export function getLocationById(id: string): Location | undefined {
  return readAll().find((location) => location.id === id);
}

export function createLocation(input: LocationInput): Location {
  const locations = readAll();
  const newLocation: Location = {
    ...input,
    id: `loc-${crypto.randomUUID()}`,
  };
  const updated = [newLocation, ...locations];
  writeAll(updated);
  return newLocation;
}

export function updateLocation(
  id: string,
  input: LocationInput
): Location | undefined {
  const locations = readAll();
  const index = locations.findIndex((location) => location.id === id);
  if (index === -1) return undefined;
  const updatedLocation: Location = { ...input, id };
  const updated = [...locations];
  updated[index] = updatedLocation;
  writeAll(updated);
  return updatedLocation;
}

export function deleteLocation(id: string): void {
  const locations = readAll().filter((location) => location.id !== id);
  writeAll(locations);
}
