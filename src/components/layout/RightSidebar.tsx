"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import { CATEGORIES } from "@/services/mockData";
import type { Category } from "@/interfaces";

interface RightSidebarProps {
  selected: Category[];
  onToggle: (category: Category) => void;
  onAddLocation: () => void;
}

export default function RightSidebar({
  selected,
  onToggle,
  onAddLocation,
}: RightSidebarProps) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-purple-900">
          Categorias
        </h3>
        <div className="flex flex-col gap-2">
          {CATEGORIES.map((category) => {
            const isActive = selected.includes(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onToggle(category.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition-all duration-150 cursor-pointer",
                  isActive
                    ? "border-purple-500 bg-purple-50 ring-1 ring-purple-200"
                    : "border-zinc-200 hover:border-purple-300 hover:bg-purple-50/50"
                )}
              >
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={category.thumbnail}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>
                <span className="flex-1 text-sm font-medium text-zinc-800">
                  {category.icon} {category.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onAddLocation}
        className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-300 px-3 py-3 text-sm font-medium text-purple-700 transition-colors hover:border-purple-500 hover:bg-purple-50 cursor-pointer"
      >
        + Cadastrar novo local
      </button>
    </div>
  );
}
