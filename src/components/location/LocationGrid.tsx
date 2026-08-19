"use client";

import LocationCard from "@/components/location/LocationCard";
import Button from "@/components/common/Button";
import type { Location } from "@/interfaces";

interface LocationGridProps {
  locations: Location[];
  onViewMap: (location: Location) => void;
  onCreateEvent: (location: Location) => void;
  onEdit: (location: Location) => void;
  onDelete: (location: Location) => void;
  onResetFilters: () => void;
}

export default function LocationGrid({
  locations,
  onViewMap,
  onCreateEvent,
  onEdit,
  onDelete,
  onResetFilters,
}: LocationGridProps) {
  if (locations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-purple-200 bg-purple-50/50 py-20 text-center animate-slide-up">
        <span className="text-4xl">🔍</span>
        <p className="text-sm font-medium text-zinc-700">
          Nenhum local encontrado com esses filtros.
        </p>
        <Button variant="secondary" size="sm" onClick={onResetFilters}>
          Limpar filtros
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 animate-slide-up">
      {locations.map((location) => (
        <LocationCard
          key={location.id}
          location={location}
          onViewMap={onViewMap}
          onCreateEvent={onCreateEvent}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
