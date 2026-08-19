"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { formatCurrency } from "@/lib/formatters";
import type { Location } from "@/interfaces";

type ViewMode = "split" | "fullscreen";

export default function LocationMap({
  location,
  onClose,
}: {
  location: Location;
  onClose: () => void;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("split");

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/60 animate-fade-in">
      <div className="flex items-center justify-between gap-3 bg-purple-900 px-4 py-3 text-white">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold">{location.name}</h2>
          <p className="truncate text-xs text-purple-200">{location.address}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:flex overflow-hidden rounded-lg border border-purple-400">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={cn(
                "px-3 py-1.5 text-xs font-medium cursor-pointer",
                viewMode === "split"
                  ? "bg-white text-purple-900"
                  : "text-purple-100 hover:bg-purple-800"
              )}
            >
              Lado a Lado
            </button>
            <button
              type="button"
              onClick={() => setViewMode("fullscreen")}
              className={cn(
                "px-3 py-1.5 text-xs font-medium cursor-pointer",
                viewMode === "fullscreen"
                  ? "bg-white text-purple-900"
                  : "text-purple-100 hover:bg-purple-800"
              )}
            >
              Mapa em Tela Cheia
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar mapa"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-800 hover:bg-purple-700 cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="flex sm:hidden gap-2 bg-purple-900 px-4 pb-3">
        <button
          type="button"
          onClick={() => setViewMode("split")}
          className={cn(
            "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer",
            viewMode === "split"
              ? "bg-white text-purple-900"
              : "bg-purple-800 text-purple-100"
          )}
        >
          Lado a Lado
        </button>
        <button
          type="button"
          onClick={() => setViewMode("fullscreen")}
          className={cn(
            "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer",
            viewMode === "fullscreen"
              ? "bg-white text-purple-900"
              : "bg-purple-800 text-purple-100"
          )}
        >
          Tela Cheia
        </button>
      </div>

      <div className="flex flex-1 min-h-0">
        {viewMode === "split" && (
          <div className="hidden sm:flex w-full max-w-sm flex-col gap-4 overflow-y-auto bg-white p-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl">
              <Image
                src={location.imageUrl}
                alt={location.name}
                fill
                sizes="400px"
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-zinc-900">{location.name}</h3>
              <p className="text-sm text-zinc-500">
                {location.city}, {location.state}
              </p>
            </div>
            <p className="text-sm text-zinc-600">{location.description}</p>
            <div className="flex items-center justify-between rounded-lg bg-purple-50 px-3 py-2">
              <span className="text-sm text-zinc-600">Diária</span>
              <span className="text-base font-bold text-purple-700">
                {formatCurrency(location.pricePerNight)}
              </span>
            </div>
            <p className="text-xs text-zinc-500">{location.address}</p>
          </div>
        )}

        <div className="relative flex-1">
          <iframe
            title={`Mapa de ${location.name}`}
            src={location.mapEmbedUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
