"use client";

import { useEffect, useMemo, useState } from "react";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import ProgressBar from "@/components/common/ProgressBar";
import ParticipantPaymentCard from "@/components/location/ParticipantPaymentCard";
import QuotaAdjustModal from "@/components/location/QuotaAdjustModal";
import PixPaymentModal from "@/components/location/PixPaymentModal";
import {
  clearCustomQuota,
  computeSummary,
  getTotalCost,
  setCustomQuota,
  setPaymentStatus,
  setTotalCost,
  syncParticipants,
} from "@/services/paymentService";
import type { ParticipantQuota, PaymentPhase } from "@/interfaces";

interface PaymentBreakdownProps {
  eventId: string;
  confirmedNames: string[];
  defaultTotalCost?: number;
  merchantCity?: string;
}

export default function PaymentBreakdown({
  eventId,
  confirmedNames,
  defaultTotalCost = 0,
  merchantCity,
}: PaymentBreakdownProps) {
  const [totalCost, setTotalCostState] = useState(0);
  const [quotas, setQuotas] = useState<ParticipantQuota[]>([]);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [pixTarget, setPixTarget] = useState<{
    participantName: string;
    phase: PaymentPhase;
    amount: number;
  } | null>(null);

  const namesKey = confirmedNames.join("|");

  useEffect(() => {
    const existingCost = getTotalCost(eventId);
    const resolvedCost = existingCost > 0 ? existingCost : defaultTotalCost;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate payment data from localStorage, only available client-side
    setTotalCostState(resolvedCost);
    if (resolvedCost > 0 && existingCost === 0) {
      setTotalCost(eventId, resolvedCost);
    }
    const synced = syncParticipants(
      eventId,
      confirmedNames,
      resolvedCost
    );
    setQuotas(synced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, namesKey, defaultTotalCost]);

  const summary = useMemo(
    () => computeSummary(quotas, totalCost),
    [quotas, totalCost]
  );

  function handleTotalCostChange(value: number) {
    setTotalCostState(value);
    setQuotas(setTotalCost(eventId, value));
  }

  function handleSetCustom(participantName: string, amount: number) {
    setQuotas(setCustomQuota(eventId, participantName, amount, totalCost));
  }

  function handleClearCustom(participantName: string) {
    setQuotas(clearCustomQuota(eventId, participantName, totalCost));
  }

  function handleToggleStatus(quota: ParticipantQuota, phase: PaymentPhase) {
    const current =
      phase === "entrada" ? quota.entradaStatus : quota.saldoStatus;
    const next = current === "pago" ? "pendente" : "pago";
    setQuotas(
      setPaymentStatus(eventId, quota.participantName, phase, next)
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xs">
          <Input
            label="Valor total do local (R$)"
            type="number"
            min={0}
            step="0.01"
            value={totalCost}
            onChange={(e) =>
              handleTotalCostChange(Number(e.target.value) || 0)
            }
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setAdjustOpen(true)}
          disabled={quotas.length === 0}
        >
          ⚙️ Ajustar Valores por Pessoa
        </Button>
      </div>

      {quotas.length === 0 ? (
        <p className="rounded-lg bg-purple-50/60 px-3 py-2 text-sm text-zinc-500">
          Assim que participantes confirmarem presença, a divisão de custos
          aparece aqui automaticamente.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ProgressBar
              label="Sinal / Entrada (50%)"
              current={summary.entradaArrecadada}
              total={summary.entradaTotal}
              helperText={
                summary.pendentesEntrada > 0
                  ? `Faltam ${summary.pendentesEntrada} pessoa(s) pagarem para garantir a reserva`
                  : "Reserva garantida! 🎉"
              }
            />
            <ProgressBar
              label="Saldo restante (check-in)"
              current={summary.saldoArrecadada}
              total={summary.saldoTotal}
              helperText={
                summary.pendentesSaldo > 0
                  ? `Faltam ${summary.pendentesSaldo} pessoa(s)`
                  : "Saldo quitado! 🎉"
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            {quotas.map((quota) => (
              <ParticipantPaymentCard
                key={quota.id}
                quota={quota}
                onToggleStatus={(phase) => handleToggleStatus(quota, phase)}
                onOpenPix={(phase) =>
                  setPixTarget({
                    participantName: quota.participantName,
                    phase,
                    amount:
                      phase === "entrada" ? quota.entradaAmount : quota.saldoAmount,
                  })
                }
              />
            ))}
          </div>
        </>
      )}

      <QuotaAdjustModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        quotas={quotas}
        customOverBudget={summary.customOverBudget}
        onSetCustom={handleSetCustom}
        onClearCustom={handleClearCustom}
      />

      {pixTarget && (
        <PixPaymentModal
          open={pixTarget !== null}
          onClose={() => setPixTarget(null)}
          participantName={pixTarget.participantName}
          phase={pixTarget.phase}
          amount={pixTarget.amount}
          merchantCity={merchantCity}
        />
      )}
    </div>
  );
}
