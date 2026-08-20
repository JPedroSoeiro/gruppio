"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import RightSidebar from "@/components/layout/RightSidebar";
import LeftSidebar from "@/components/layout/LeftSidebar";
import Drawer from "@/components/common/Drawer";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import LocationGrid from "@/components/location/LocationGrid";
import LocationMap from "@/components/location/LocationMap";
import LocationFormModal from "@/components/location/LocationFormModal";
import EventCreateForm from "@/components/event/EventCreateForm";
import {
  createLocation,
  deleteLocation,
  getLocations,
  updateLocation,
} from "@/services/locationsService";
import { createEvent, markEventCreator } from "@/services/eventsService";
import type { Category, FilterState, Location, LocationInput } from "@/interfaces";

const DEFAULT_FILTERS: FilterState = {
  categories: [],
  city: null,
  minPrice: 0,
  maxPrice: 3000,
  minCapacity: 0,
  minRating: 0,
};

export default function LocationExplorer({
  initialLocations,
}: {
  initialLocations: Location[];
}) {
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>(initialLocations);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);

  const [mapLocation, setMapLocation] = useState<Location | null>(null);
  const [formModal, setFormModal] = useState<{
    open: boolean;
    location: Location | null;
  }>({ open: false, location: null });
  const [deleteTarget, setDeleteTarget] = useState<Location | null>(null);
  const [eventModal, setEventModal] = useState<{
    open: boolean;
    location: Location | null;
  }>({ open: false, location: null });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage, only available client-side
    setLocations(getLocations());
  }, []);

  const cities = useMemo(
    () => Array.from(new Set(locations.map((l) => l.city))).sort(),
    [locations]
  );

  const filteredLocations = useMemo(() => {
    return locations.filter((location) => {
      if (
        filters.categories.length > 0 &&
        !filters.categories.includes(location.category)
      )
        return false;
      if (filters.city && location.city !== filters.city) return false;
      if (location.pricePerNight < filters.minPrice) return false;
      if (location.pricePerNight > filters.maxPrice) return false;
      if (location.capacity < filters.minCapacity) return false;
      if (location.rating < filters.minRating) return false;
      return true;
    });
  }, [locations, filters]);

  function toggleCategory(category: Category) {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  }

  function handleCreateOrUpdate(input: LocationInput) {
    if (formModal.location) {
      const updated = updateLocation(formModal.location.id, input);
      if (updated) {
        setLocations((prev) =>
          prev.map((l) => (l.id === updated.id ? updated : l))
        );
      }
    } else {
      const created = createLocation(input);
      setLocations((prev) => [created, ...prev]);
    }
    setFormModal({ open: false, location: null });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteLocation(deleteTarget.id);
    setLocations((prev) => prev.filter((l) => l.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  function handleCreateEvent(input: {
    name: string;
    locationId: string | null;
    dateOptions: string[];
  }) {
    const event = createEvent(input);
    markEventCreator(event.id);
    setEventModal({ open: false, location: null });
    router.push(`/event/${event.id}`);
  }

  return (
    <>
      <Header
        onOpenFilters={() => setLeftDrawerOpen(true)}
        onOpenCategories={() => setRightDrawerOpen(true)}
        onCreateEvent={() => setEventModal({ open: true, location: null })}
      />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 gap-6 px-3 pt-5 pb-20 sm:px-4 lg:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-20">
            <LeftSidebar
              filters={filters}
              cities={cities}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-purple-900">
              Encontre o local perfeito para o grupo
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              {filteredLocations.length} local(is) disponível(is) &middot;
              filtre por categoria, cidade, preço ou avaliação.
            </p>
          </div>
          <LocationGrid
            locations={filteredLocations}
            onViewMap={setMapLocation}
            onCreateEvent={(location) =>
              setEventModal({ open: true, location })
            }
            onEdit={(location) => setFormModal({ open: true, location })}
            onDelete={setDeleteTarget}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
          />
        </main>

        <aside className="hidden w-64 shrink-0 xl:block">
          <div className="sticky top-20">
            <RightSidebar
              selected={filters.categories}
              onToggle={toggleCategory}
              onAddLocation={() => setFormModal({ open: true, location: null })}
            />
          </div>
        </aside>
      </div>

      <Drawer
        open={leftDrawerOpen}
        onClose={() => setLeftDrawerOpen(false)}
        side="left"
        title="Filtros"
      >
        <LeftSidebar
          filters={filters}
          cities={cities}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />
      </Drawer>

      <Drawer
        open={rightDrawerOpen}
        onClose={() => setRightDrawerOpen(false)}
        side="right"
        title="Categorias"
      >
        <RightSidebar
          selected={filters.categories}
          onToggle={toggleCategory}
          onAddLocation={() => {
            setRightDrawerOpen(false);
            setFormModal({ open: true, location: null });
          }}
        />
      </Drawer>

      {mapLocation && (
        <LocationMap location={mapLocation} onClose={() => setMapLocation(null)} />
      )}

      <LocationFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, location: null })}
        onSubmit={handleCreateOrUpdate}
        initialLocation={formModal.location}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir local"
        message={`Tem certeza que deseja excluir "${deleteTarget?.name}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <EventCreateForm
        open={eventModal.open}
        onClose={() => setEventModal({ open: false, location: null })}
        onCreate={handleCreateEvent}
        locations={locations}
        preselectedLocation={eventModal.location}
      />
    </>
  );
}
