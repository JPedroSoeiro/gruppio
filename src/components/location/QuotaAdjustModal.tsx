"use client";

import Modal from "@/components/common/Modal";
import { formatCurrency } from "@/lib/formatters";
import type { ParticipantQuota } from "@/interfaces";

interface QuotaAdjustModalProps {
  open: boolean;
  onClose: () => void;
  quotas: ParticipantQuota[];
  customOverBudget: boolean;
  onSetCustom: (participantName: string, amount: number) => void;
  onClearCustom: (participantName: string) => void;
}

export default function QuotaAdjustModal({
  open,
  onClose,
  quotas,
  customOverBudget,
  onSetCustom,
  onClearCustom,
}: QuotaAdjustModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajustar Valores por Pessoa"
      maxWidthClassName="max-w-lg"
    >
      <p className="mb-3 text-sm text-zinc-500">
        Marque quem vai pagar um valor diferente do padrão. O restante do
        custo total é sempre dividido igualmente entre os demais.
      </p>

      {customOverBudget && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          ⚠️ As cotas personalizadas já somam mais que o valor total do local.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {quotas.map((quota) => (
          <div
            key={quota.id}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2"
          >
            <label className="flex flex-1 min-w-32 items-center gap-2 text-sm font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={quota.isCustom}
                onChange={(e) => {
                  if (e.target.checked) {
                    onSetCustom(
                      quota.participantName,
                      quota.customTotalAmount ?? quota.totalAmount
                    );
                  } else {
                    onClearCustom(quota.participantName);
                  }
                }}
                className="h-4 w-4 accent-purple-600"
              />
              {quota.participantName}
            </label>

            <input
              type="number"
              min={0}
              step="0.01"
              disabled={!quota.isCustom}
              value={quota.customTotalAmount ?? quota.totalAmount}
              onChange={(e) =>
                onSetCustom(quota.participantName, Number(e.target.value) || 0)
              }
              className="w-28 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-zinc-100 disabled:text-zinc-400"
            />

            <span className="ml-auto text-xs text-zinc-500">
              total: <strong>{formatCurrency(quota.totalAmount)}</strong>
            </span>
          </div>
        ))}

        {quotas.length === 0 && (
          <p className="text-sm text-zinc-400">
            Ainda não há participantes confirmados para dividir a conta.
          </p>
        )}
      </div>
    </Modal>
  );
}
