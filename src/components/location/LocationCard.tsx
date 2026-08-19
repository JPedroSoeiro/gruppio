"use client";

import Image from "next/image";
import Badge from "@/components/common/Badge";
import Rating from "@/components/common/Rating";
import Button from "@/components/common/Button";
import CostCalculator from "@/components/location/CostCalculator";
import { formatCurrency } from "@/lib/formatters";
import { CATEGORIES } from "@/services/mockData";
import type { Location } from "@/interfaces";

interface LocationCardProps {
  location: Location;
  onViewMap: (location: Location) => void;
  onCreateEvent: (location: Location) => void;
  onEdit: (location: Location) => void;
  onDelete: (location: Location) => void;
}

export default function LocationCard({
  location,
  onViewMap,
  onCreateEvent,
  onEdit,
  onDelete,
}: LocationCardProps) {
  const categoryInfo = CATEGORIES.find((c) => c.id === location.category);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-purple-200">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-purple-50">
        <Image
          src={location.imageUrl}
          alt={location.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-2 top-2 flex gap-1.5">
          <Badge>{categoryInfo?.icon} {categoryInfo?.label}</Badge>
        </div>
        <div className="absolute right-2 top-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(location)}
            aria-label="Editar local"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-xs text-zinc-700 shadow hover:bg-white cursor-pointer"
          >
            ✎
          </button>
          <button
            type="button"
            onClick={() => onDelete(location)}
            aria-label="Excluir local"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-xs text-red-600 shadow hover:bg-white cursor-pointer"
          >
            🗑
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-zinc-900 leading-tight">
            {location.name}
          </h3>
          <Rating value={location.rating} />
        </div>

        <p className="text-sm text-zinc-500">
          📍 {location.city}, {location.state}
        </p>

        <p className="line-clamp-2 text-xs text-zinc-500">
          {location.description}
        </p>

        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-600">👥 até {location.capacity} pessoas</span>
          <span className="font-bold text-purple-700">
            {formatCurrency(location.pricePerNight)}
            <span className="font-normal text-zinc-400">/diária</span>
          </span>
        </div>

        <CostCalculator
          pricePerNight={location.pricePerNight}
          capacity={location.capacity}
        />

        <div className="mt-1 flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => onViewMap(location)}
          >
            🗺️ Ver mapa
          </Button>
          <Button
            size="sm"
            className="flex-1"
            onClick={() => onCreateEvent(location)}
          >
            📅 Criar evento
          </Button>
        </div>
      </div>
    </div>
  );
}
