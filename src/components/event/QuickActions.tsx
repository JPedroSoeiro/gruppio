"use client";

import Button from "@/components/common/Button";
import { slotKey } from "@/lib/tally";
import type { EventEntity } from "@/interfaces";

function isWeekend(isoDate: string): boolean {
  const day = new Date(`${isoDate}T00:00:00`).getDay();
  return day === 0 || day === 6;
}

interface QuickActionsProps {
  event: EventEntity;
  selectedSlots: string[];
  onChange: (slots: string[]) => void;
  disabled: boolean;
}

export default function QuickActions({
  event,
  selectedSlots,
  onChange,
  disabled,
}: QuickActionsProps) {
  function markWeekend() {
    const weekendKeys = event.dateOptions
      .filter(isWeekend)
      .flatMap((date) => event.timeSlots.map((time) => slotKey(date, time)));
    onChange(Array.from(new Set([...selectedSlots, ...weekendKeys])));
  }

  function markNights() {
    if (!event.timeSlots.includes("Noite")) return;
    const nightKeys = event.dateOptions.map((date) => slotKey(date, "Noite"));
    onChange(Array.from(new Set([...selectedSlots, ...nightKeys])));
  }

  function clearSelection() {
    onChange([]);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled}
        onClick={markWeekend}
      >
        🎉 Marcar Fim de Semana
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled || !event.timeSlots.includes("Noite")}
        onClick={markNights}
      >
        🌙 Marcar Noites
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled || selectedSlots.length === 0}
        onClick={clearSelection}
      >
        🧹 Limpar Seleção
      </Button>
    </div>
  );
}
