"use client";

import Button from "@/components/common/Button";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/ics";
import type { SlotTally } from "@/interfaces";

interface ExportButtonsProps {
  eventName: string;
  locationAddress: string | null;
  bestSlot: SlotTally;
}

export default function ExportButtons({
  eventName,
  locationAddress,
  bestSlot,
}: ExportButtonsProps) {
  const details = {
    title: eventName,
    description: `Evento organizado via Gruppio. Confirmado para ${bestSlot.time.toLowerCase()} com ${bestSlot.count} participante(s).`,
    location: locationAddress ?? "Local a definir",
    date: bestSlot.date,
    timeSlot: bestSlot.time,
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => downloadIcsFile(details)}
      >
        📥 Baixar .ics
      </Button>
      <a
        href={buildGoogleCalendarUrl(details)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Button variant="secondary" size="sm" type="button">
          📅 Adicionar ao Google Calendar
        </Button>
      </a>
    </div>
  );
}
