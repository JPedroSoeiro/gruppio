"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/formatters";

export default function CostCalculator({
  pricePerNight,
  capacity,
}: {
  pricePerNight: number;
  capacity: number;
}) {
  const [people, setPeople] = useState(Math.min(4, capacity) || 1);
  const perPerson = people > 0 ? pricePerNight / people : pricePerNight;

  return (
    <div
      className="flex items-center justify-between gap-2 rounded-lg bg-purple-50 px-3 py-2"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-1.5">
        <label htmlFor={`people-${pricePerNight}`} className="sr-only">
          Número de pessoas
        </label>
        <span className="text-xs text-zinc-600">Dividir por</span>
        <input
          id={`people-${pricePerNight}`}
          type="number"
          min={1}
          max={capacity}
          value={people}
          onChange={(e) =>
            setPeople(
              Math.max(1, Math.min(capacity, Number(e.target.value) || 1))
            )
          }
          className="w-12 rounded border border-purple-200 bg-white px-1.5 py-0.5 text-center text-xs font-medium outline-none focus:border-purple-500"
        />
        <span className="text-xs text-zinc-600">pessoas</span>
      </div>
      <div className="text-right">
        <div className="text-sm font-bold text-purple-700">
          {formatCurrency(perPerson)}
        </div>
        <div className="text-[10px] leading-none text-zinc-500">por pessoa</div>
      </div>
    </div>
  );
}
