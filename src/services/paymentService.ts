import type {
  ParticipantQuota,
  PaymentPhase,
  PaymentStatus,
  PaymentSummary,
} from "@/interfaces";

export const PIX_KEY = "jpsoeirolemos@gmail.com";

const COST_KEY_PREFIX = "gruppio:payment-cost:";
const QUOTAS_KEY_PREFIX = "gruppio:payment-quotas:";

export function paymentQuotasStorageKey(eventId: string): string {
  return `${QUOTAS_KEY_PREFIX}${eventId}`;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function readQuotas(eventId: string): ParticipantQuota[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(paymentQuotasStorageKey(eventId));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as ParticipantQuota[];
  } catch {
    return [];
  }
}

function writeQuotas(eventId: string, quotas: ParticipantQuota[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    paymentQuotasStorageKey(eventId),
    JSON.stringify(quotas)
  );
}

export function getTotalCost(eventId: string): number {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(`${COST_KEY_PREFIX}${eventId}`);
  if (!raw) return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function writeTotalCost(eventId: string, totalCost: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${COST_KEY_PREFIX}${eventId}`, String(totalCost));
}

/**
 * Splits totalCost across quotas: custom quotas keep their pledged amount,
 * everyone else splits what's left evenly. Each participant's own total is
 * then divided 50/50 into entrada (sinal) and saldo, so the per-person split
 * always adds back up to the event-wide 50/50 entrada/saldo totals.
 */
function recalculate(
  quotas: ParticipantQuota[],
  totalCost: number
): ParticipantQuota[] {
  const customs = quotas.filter((q) => q.isCustom);
  const customSum = customs.reduce(
    (sum, q) => sum + (q.customTotalAmount ?? 0),
    0
  );
  const others = quotas.filter((q) => !q.isCustom);
  const remaining = Math.max(0, totalCost - customSum);
  const perOtherTotal = others.length > 0 ? remaining / others.length : 0;

  return quotas.map((q) => {
    const totalAmount = q.isCustom ? q.customTotalAmount ?? 0 : perOtherTotal;
    return {
      ...q,
      totalAmount: round2(totalAmount),
      entradaAmount: round2(totalAmount / 2),
      saldoAmount: round2(totalAmount / 2),
    };
  });
}

export function getQuotas(eventId: string): ParticipantQuota[] {
  return readQuotas(eventId);
}

export function setTotalCost(
  eventId: string,
  totalCost: number
): ParticipantQuota[] {
  writeTotalCost(eventId, totalCost);
  const recalculated = recalculate(readQuotas(eventId), totalCost);
  writeQuotas(eventId, recalculated);
  return recalculated;
}

/**
 * Ensures every confirmed participant has a quota (new ones start as an
 * equal, non-custom share) and drops quotas for names no longer confirmed.
 */
export function syncParticipants(
  eventId: string,
  participantNames: string[],
  totalCost: number
): ParticipantQuota[] {
  const existing = readQuotas(eventId);
  const existingByName = new Map(
    existing.map((q) => [q.participantName.toLowerCase(), q])
  );
  const nameSet = new Set(participantNames.map((n) => n.toLowerCase()));

  const next = participantNames.map((name) => {
    const found = existingByName.get(name.toLowerCase());
    if (found) return found;
    const created: ParticipantQuota = {
      id: crypto.randomUUID(),
      eventId,
      participantName: name,
      isCustom: false,
      customTotalAmount: null,
      totalAmount: 0,
      entradaAmount: 0,
      saldoAmount: 0,
      entradaStatus: "pendente",
      saldoStatus: "pendente",
    };
    return created;
  });

  const pruned = next.filter((q) => nameSet.has(q.participantName.toLowerCase()));
  const recalculated = recalculate(pruned, totalCost);
  writeQuotas(eventId, recalculated);
  return recalculated;
}

export function setCustomQuota(
  eventId: string,
  participantName: string,
  customTotalAmount: number,
  totalCost: number
): ParticipantQuota[] {
  const quotas = readQuotas(eventId).map((q) =>
    q.participantName.toLowerCase() === participantName.toLowerCase()
      ? { ...q, isCustom: true, customTotalAmount }
      : q
  );
  const recalculated = recalculate(quotas, totalCost);
  writeQuotas(eventId, recalculated);
  return recalculated;
}

export function clearCustomQuota(
  eventId: string,
  participantName: string,
  totalCost: number
): ParticipantQuota[] {
  const quotas = readQuotas(eventId).map((q) =>
    q.participantName.toLowerCase() === participantName.toLowerCase()
      ? { ...q, isCustom: false, customTotalAmount: null }
      : q
  );
  const recalculated = recalculate(quotas, totalCost);
  writeQuotas(eventId, recalculated);
  return recalculated;
}

export function setPaymentStatus(
  eventId: string,
  participantName: string,
  phase: PaymentPhase,
  status: PaymentStatus
): ParticipantQuota[] {
  const field = phase === "entrada" ? "entradaStatus" : "saldoStatus";
  const quotas = readQuotas(eventId).map((q) =>
    q.participantName.toLowerCase() === participantName.toLowerCase()
      ? { ...q, [field]: status }
      : q
  );
  writeQuotas(eventId, quotas);
  return quotas;
}

export function computeSummary(
  quotas: ParticipantQuota[],
  totalCost: number
): PaymentSummary {
  const entradaTotal = round2(totalCost / 2);
  const saldoTotal = round2(totalCost / 2);
  const entradaArrecadada = round2(
    quotas
      .filter((q) => q.entradaStatus === "pago")
      .reduce((sum, q) => sum + q.entradaAmount, 0)
  );
  const saldoArrecadada = round2(
    quotas
      .filter((q) => q.saldoStatus === "pago")
      .reduce((sum, q) => sum + q.saldoAmount, 0)
  );
  const customSum = quotas
    .filter((q) => q.isCustom)
    .reduce((sum, q) => sum + (q.customTotalAmount ?? 0), 0);

  return {
    totalCost,
    entradaTotal,
    saldoTotal,
    entradaArrecadada,
    saldoArrecadada,
    entradaPercent: entradaTotal > 0 ? (entradaArrecadada / entradaTotal) * 100 : 0,
    saldoPercent: saldoTotal > 0 ? (saldoArrecadada / saldoTotal) * 100 : 0,
    participantsCount: quotas.length,
    pendentesEntrada: quotas.filter((q) => q.entradaStatus === "pendente").length,
    pendentesSaldo: quotas.filter((q) => q.saldoStatus === "pendente").length,
    customOverBudget: customSum > totalCost,
  };
}
