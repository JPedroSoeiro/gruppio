import { formatDateLong } from "@/lib/formatters";
import type { SlotTally } from "@/interfaces";

export default function BestDateBanner({
  bestSlots,
  totalVoters,
}: {
  bestSlots: SlotTally[];
  totalVoters: number;
}) {
  if (bestSlots.length === 0 || totalVoters === 0) {
    return (
      <div className="rounded-xl border border-dashed border-purple-200 bg-purple-50/60 px-4 py-3 text-sm text-purple-700">
        Ainda não há votos. Compartilhe o link para o grupo escolher a melhor data.
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 px-4 py-4 text-white shadow-md">
      <p className="text-xs font-semibold uppercase tracking-wide text-purple-200">
        🏆 Melhor data para o grupo
      </p>
      <div className="mt-1 flex flex-wrap gap-2">
        {bestSlots.map((slot) => (
          <span
            key={slot.key}
            className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-semibold"
          >
            {formatDateLong(slot.date)} &middot; {slot.time}
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-purple-100">
        {bestSlots[0].count} de {totalVoters} participante(s) confirmaram
        disponibilidade.
      </p>
    </div>
  );
}
