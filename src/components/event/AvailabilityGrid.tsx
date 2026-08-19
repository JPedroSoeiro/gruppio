"use client";

import { cn } from "@/lib/cn";
import { formatDateLong } from "@/lib/formatters";
import { vibrate } from "@/lib/haptics";
import { heatmapClass } from "@/lib/heatmap";
import { slotKey } from "@/lib/tally";
import type { EventEntity, SlotTally } from "@/interfaces";

interface AvailabilityGridProps {
  event: EventEntity;
  tallies: SlotTally[];
  totalVoters: number;
  selectedSlots: string[];
  editable: boolean;
  onToggleSlot: (key: string) => void;
}

export default function AvailabilityGrid({
  event,
  tallies,
  totalVoters,
  selectedSlots,
  editable,
  onToggleSlot,
}: AvailabilityGridProps) {
  const maxCount = Math.max(1, ...tallies.map((t) => t.count));
  const tallyMap = new Map(tallies.map((t) => [t.key, t]));

  return (
    <div className="overflow-x-auto rounded-xl border border-purple-100">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 w-24 border-b border-purple-100 bg-purple-50 p-2 text-left text-xs font-semibold text-purple-900">
              Horário
            </th>
            {event.dateOptions.map((date) => (
              <th
                key={date}
                className="border-b border-purple-100 bg-purple-50 p-2 text-center text-xs font-semibold text-purple-900"
              >
                {formatDateLong(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {event.timeSlots.map((time) => (
            <tr key={time}>
              <th className="sticky left-0 z-10 border-b border-purple-50 bg-white p-2 text-left text-xs font-medium text-zinc-600">
                {time}
              </th>
              {event.dateOptions.map((date) => {
                const key = slotKey(date, time);
                const tally = tallyMap.get(key);
                const count = tally?.count ?? 0;
                const isSelected = selectedSlots.includes(key);
                return (
                  <td key={key} className="border-b border-purple-50 p-1.5">
                    <button
                      type="button"
                      disabled={!editable}
                      onClick={() => {
                        vibrate();
                        onToggleSlot(key);
                      }}
                      title={tally?.voters.join(", ") || "Ninguém marcou ainda"}
                      className={cn(
                        "flex h-12 w-full min-w-14 flex-col items-center justify-center rounded-lg text-xs font-semibold transition-all duration-150",
                        heatmapClass(count, maxCount),
                        editable ? "cursor-pointer" : "cursor-default",
                        isSelected && "ring-2 ring-purple-900 ring-offset-1"
                      )}
                    >
                      <span>{count}</span>
                      {totalVoters > 0 && (
                        <span className="text-[10px] font-normal opacity-80">
                          /{totalVoters}
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
