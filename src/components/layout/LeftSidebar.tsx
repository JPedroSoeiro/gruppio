"use client";

import { formatCurrency } from "@/lib/formatters";
import type { FilterState } from "@/interfaces";

const PRICE_MIN = 0;
const PRICE_MAX = 3000;

interface LeftSidebarProps {
  filters: FilterState;
  cities: string[];
  onChange: (filters: FilterState) => void;
  onReset: () => void;
}

export default function LeftSidebar({
  filters,
  cities,
  onChange,
  onReset,
}: LeftSidebarProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-purple-900">
          Filtros
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-purple-600 hover:text-purple-800 cursor-pointer"
        >
          Limpar
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="city-filter" className="text-sm font-medium text-zinc-700">
          Cidade
        </label>
        <select
          id="city-filter"
          value={filters.city ?? ""}
          onChange={(e) =>
            onChange({ ...filters, city: e.target.value || null })
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
        >
          <option value="">Todas as cidades</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-zinc-700">
          Faixa de preço (diária)
        </span>
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{formatCurrency(filters.minPrice)}</span>
          <span>{formatCurrency(filters.maxPrice)}</span>
        </div>
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={100}
          value={filters.minPrice}
          onChange={(e) =>
            onChange({
              ...filters,
              minPrice: Math.min(Number(e.target.value), filters.maxPrice),
            })
          }
          className="w-full accent-purple-600"
        />
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={100}
          value={filters.maxPrice}
          onChange={(e) =>
            onChange({
              ...filters,
              maxPrice: Math.max(Number(e.target.value), filters.minPrice),
            })
          }
          className="w-full accent-purple-600"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="capacity-filter" className="text-sm font-medium text-zinc-700">
          Capacidade mínima: {filters.minCapacity} pessoas
        </label>
        <input
          id="capacity-filter"
          type="range"
          min={0}
          max={60}
          step={5}
          value={filters.minCapacity}
          onChange={(e) =>
            onChange({ ...filters, minCapacity: Number(e.target.value) })
          }
          className="w-full accent-purple-600"
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-zinc-700">Avaliação mínima</span>
        <div className="flex gap-1.5">
          {[0, 3, 3.5, 4, 4.5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange({ ...filters, minRating: rating })}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                filters.minRating === rating
                  ? "bg-purple-600 text-white"
                  : "bg-purple-50 text-purple-700 hover:bg-purple-100"
              }`}
            >
              {rating === 0 ? "Todas" : `${rating}+ ★`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
