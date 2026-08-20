"use client";

import { cn } from "@/lib/cn";
import { formatCurrency } from "@/lib/formatters";
import type { ParticipantQuota, PaymentPhase, PaymentStatus } from "@/interfaces";

interface ParticipantPaymentCardProps {
  quota: ParticipantQuota;
  onToggleStatus: (phase: PaymentPhase) => void;
  onOpenPix: (phase: PaymentPhase) => void;
}

function PhaseRow({
  label,
  amount,
  status,
  onToggleStatus,
  onOpenPix,
}: {
  label: string;
  amount: number;
  status: PaymentStatus;
  onToggleStatus: () => void;
  onOpenPix: () => void;
}) {
  const isPaid = status === "pago";
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-purple-50/60 px-3 py-2">
      <div>
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="text-sm font-semibold text-zinc-800">
          {formatCurrency(amount)}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenPix}
          className="rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs font-medium text-purple-700 hover:bg-purple-100 cursor-pointer"
        >
          🔳 Pix
        </button>
        <button
          type="button"
          onClick={onToggleStatus}
          className={cn(
            "rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer transition-colors",
            isPaid
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "bg-amber-100 text-amber-700 hover:bg-amber-200"
          )}
        >
          {isPaid ? "✓ Pago" : "Pendente"}
        </button>
      </div>
    </div>
  );
}

export default function ParticipantPaymentCard({
  quota,
  onToggleStatus,
  onOpenPix,
}: ParticipantPaymentCardProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-purple-100 bg-white p-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-zinc-900">{quota.participantName}</p>
        <div className="text-right">
          <p className="text-sm font-bold text-purple-700">
            {formatCurrency(quota.totalAmount)}
          </p>
          {quota.isCustom && (
            <p className="text-[10px] font-medium text-purple-400">
              cota personalizada
            </p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <PhaseRow
          label="Entrada"
          amount={quota.entradaAmount}
          status={quota.entradaStatus}
          onToggleStatus={() => onToggleStatus("entrada")}
          onOpenPix={() => onOpenPix("entrada")}
        />
        <PhaseRow
          label="Saldo"
          amount={quota.saldoAmount}
          status={quota.saldoStatus}
          onToggleStatus={() => onToggleStatus("saldo")}
          onOpenPix={() => onOpenPix("saldo")}
        />
      </div>
    </div>
  );
}
