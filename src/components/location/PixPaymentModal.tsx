"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Modal from "@/components/common/Modal";
import Button from "@/components/common/Button";
import { formatCurrency } from "@/lib/formatters";
import { buildPixPayload } from "@/lib/pix";
import { PIX_KEY } from "@/services/paymentService";
import type { PaymentPhase } from "@/interfaces";

const PHASE_LABEL: Record<PaymentPhase, string> = {
  entrada: "Entrada (sinal da reserva)",
  saldo: "Saldo (pago no check-in)",
};

interface PixPaymentModalProps {
  open: boolean;
  onClose: () => void;
  participantName: string;
  phase: PaymentPhase;
  amount: number;
  merchantCity?: string;
}

export default function PixPaymentModal({
  open,
  onClose,
  participantName,
  phase,
  amount,
  merchantCity,
}: PixPaymentModalProps) {
  const [copiedField, setCopiedField] = useState<"key" | "payload" | null>(null);

  const payload = useMemo(
    () =>
      buildPixPayload({
        pixKey: PIX_KEY,
        amount,
        merchantCity,
        txid: `GRUPPIO${phase.toUpperCase()}`,
      }),
    [amount, merchantCity, phase]
  );

  function copy(field: "key" | "payload", text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Pix de ${participantName}`}
      maxWidthClassName="max-w-sm"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div>
          <p className="text-sm text-zinc-500">{PHASE_LABEL[phase]}</p>
          <p className="text-2xl font-bold text-purple-700">
            {formatCurrency(amount)}
          </p>
        </div>

        <div className="rounded-xl border border-purple-100 p-3">
          <QRCodeSVG value={payload} size={200} level="M" marginSize={2} />
        </div>

        <div className="w-full">
          <p className="mb-1 text-left text-xs font-medium text-zinc-500">
            Chave Pix
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg bg-purple-50 px-3 py-2 text-sm text-purple-800">
              {PIX_KEY}
            </code>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => copy("key", PIX_KEY)}
            >
              {copiedField === "key" ? "✓" : "Copiar"}
            </Button>
          </div>
        </div>

        <div className="w-full">
          <p className="mb-1 text-left text-xs font-medium text-zinc-500">
            Pix Copia e Cola
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg bg-purple-50 px-3 py-2 text-xs text-purple-800">
              {payload}
            </code>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => copy("payload", payload)}
            >
              {copiedField === "payload" ? "✓" : "Copiar"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
