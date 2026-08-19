"use client";

import Link from "next/link";
import Button from "@/components/common/Button";

interface HeaderProps {
  variant?: "catalog" | "event";
  onOpenFilters?: () => void;
  onOpenCategories?: () => void;
  onCreateEvent?: () => void;
}

export default function Header({
  variant = "catalog",
  onOpenFilters,
  onOpenCategories,
  onCreateEvent,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-purple-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-3 sm:px-4 lg:px-6">
        {variant === "catalog" && (
          <button
            type="button"
            onClick={onOpenFilters}
            aria-label="Abrir filtros"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-purple-700 hover:bg-purple-50 lg:hidden cursor-pointer"
          >
            <span className="text-lg">☰</span>
          </button>
        )}

        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-lg font-bold text-white shadow-sm">
            G
          </span>
          <span className="text-xl font-bold tracking-tight text-purple-900">
            Gruppio
          </span>
        </Link>

        <div className="flex-1" />

        {variant === "catalog" && onCreateEvent && (
          <Button size="sm" onClick={onCreateEvent} className="shrink-0">
            <span className="hidden sm:inline">+ Criar Evento</span>
            <span className="sm:hidden">+ Evento</span>
          </Button>
        )}

        {variant === "event" && (
          <Link
            href="/"
            className="text-sm font-medium text-purple-700 hover:text-purple-900"
          >
            ← Voltar ao catálogo
          </Link>
        )}

        {variant === "catalog" && (
          <button
            type="button"
            onClick={onOpenCategories}
            aria-label="Abrir categorias"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-purple-700 hover:bg-purple-50 xl:hidden cursor-pointer"
          >
            <span className="text-lg">🗂️</span>
          </button>
        )}
      </div>
    </header>
  );
}
