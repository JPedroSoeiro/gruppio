"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Button from "@/components/common/Button";
import Rating from "@/components/common/Rating";
import Accordion from "@/components/common/Accordion";
import ToastStack, { type ToastItem } from "@/components/common/Toast";
import AvailabilityGrid from "@/components/event/AvailabilityGrid";
import QuickActions from "@/components/event/QuickActions";
import BestDateBanner from "@/components/event/BestDateBanner";
import VoteForm from "@/components/event/VoteForm";
import RsvpList from "@/components/event/RsvpList";
import ExportButtons from "@/components/event/ExportButtons";
import PaymentBreakdown from "@/components/location/PaymentBreakdown";
import {
  EVENTS_STORAGE_KEY,
  closeEventForRsvp,
  getEvent,
  getRememberedVoterName,
  getRsvps,
  getVotes,
  isEventCreator,
  reopenEventVoting,
  rememberVoterName,
  rsvpStorageKey,
  upsertRsvp,
  upsertVote,
  votesStorageKey,
} from "@/services/eventsService";
import { getLocationById } from "@/services/locationsService";
import { computeTallies, findBestSlots } from "@/lib/tally";
import { formatCurrency, formatDateLong } from "@/lib/formatters";
import type { EventEntity, Location, Rsvp, RsvpStatus, Vote } from "@/interfaces";

const RSVP_STATUS_TEXT: Record<RsvpStatus, string> = {
  vou: "confirmou presença ✅",
  "nao-vou": "não vai poder ir ❌",
  indeciso: "ainda não sabe 🤔",
};

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export default function EventPageClient({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventEntity | null | undefined>(undefined);
  const [location, setLocation] = useState<Location | null>(null);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [isCreator, setIsCreator] = useState(false);
  const [name, setName] = useState("");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const found = getEvent(eventId) ?? null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate event/votes from localStorage, only available client-side
    setEvent(found);
    if (found) {
      setVotes(getVotes(eventId));
      setRsvps(getRsvps(eventId));
      setIsCreator(isEventCreator(eventId));
      if (found.locationId) {
        setLocation(getLocationById(found.locationId) ?? null);
      }
      const rememberedName = getRememberedVoterName(eventId);
      if (rememberedName) {
        setName(rememberedName);
        const myVote = getVotes(eventId).find(
          (v) => v.participantName.toLowerCase() === rememberedName.toLowerCase()
        );
        if (myVote) setSelectedSlots(myVote.slots);
      }
    }
  }, [eventId]);

  function addToast(message: string) {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }

  useEffect(() => {
    function handleStorage(e: StorageEvent) {
      if (e.key === votesStorageKey(eventId)) {
        const oldVotes = safeParse<Vote[]>(e.oldValue, []);
        const newVotes = safeParse<Vote[]>(e.newValue, []);
        setVotes(newVotes);
        const oldByName = new Map(
          oldVotes.map((v) => [v.participantName.toLowerCase(), v])
        );
        for (const v of newVotes) {
          const prev = oldByName.get(v.participantName.toLowerCase());
          if (!prev) {
            addToast(`🎉 ${v.participantName} entrou e votou!`);
          } else if (JSON.stringify(prev.slots) !== JSON.stringify(v.slots)) {
            addToast(`🔄 ${v.participantName} atualizou o voto`);
          }
        }
      } else if (e.key === rsvpStorageKey(eventId)) {
        const oldRsvps = safeParse<Rsvp[]>(e.oldValue, []);
        const newRsvps = safeParse<Rsvp[]>(e.newValue, []);
        setRsvps(newRsvps);
        const oldByName = new Map(
          oldRsvps.map((r) => [r.participantName.toLowerCase(), r])
        );
        for (const r of newRsvps) {
          const prev = oldByName.get(r.participantName.toLowerCase());
          if (!prev || prev.status !== r.status) {
            addToast(`${r.participantName} ${RSVP_STATUS_TEXT[r.status]}`);
          }
        }
      } else if (e.key === EVENTS_STORAGE_KEY) {
        const updated = getEvent(eventId) ?? null;
        setEvent(updated);
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [eventId]);

  const tallies = useMemo(
    () => (event ? computeTallies(event, votes) : []),
    [event, votes]
  );
  const bestSlots = useMemo(() => findBestSlots(tallies), [tallies]);
  const hasVoted = votes.some(
    (v) => v.participantName.toLowerCase() === name.trim().toLowerCase()
  );

  function toggleSlot(key: string) {
    setSelectedSlots((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function handleConfirm() {
    if (!name.trim() || selectedSlots.length === 0 || !event) return;
    upsertVote(event.id, name.trim(), selectedSlots);
    rememberVoterName(event.id, name.trim());
    setVotes(getVotes(event.id));
  }

  function handleRsvpSubmit(status: RsvpStatus) {
    if (!name.trim() || !event) return;
    upsertRsvp(event.id, name.trim(), status);
    rememberVoterName(event.id, name.trim());
    setRsvps(getRsvps(event.id));
  }

  function handleCloseForRsvp() {
    if (!event || bestSlots.length === 0) return;
    const winner = bestSlots[0];
    const updated = closeEventForRsvp(event.id, winner.date, winner.time);
    if (updated) setEvent(updated);
  }

  function handleReopenVoting() {
    if (!event) return;
    const updated = reopenEventVoting(event.id);
    if (updated) setEvent(updated);
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (event === undefined) {
    return (
      <div className="flex flex-1 items-center justify-center text-zinc-400">
        Carregando evento…
      </div>
    );
  }

  if (event === null) {
    return (
      <div className="flex min-h-screen flex-1 flex-col bg-zinc-50">
        <Header variant="event" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <span className="text-4xl">🔎</span>
          <h1 className="text-xl font-bold text-zinc-800">
            Evento não encontrado
          </h1>
          <p className="max-w-sm text-sm text-zinc-500">
            Esse link pode ter expirado ou o evento foi criado em outro
            navegador. Que tal criar um novo evento?
          </p>
          <Link href="/">
            <Button>Voltar ao catálogo</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isClosed = event.status === "closed";
  const confirmedNames = isClosed
    ? rsvps.filter((r) => r.status === "vou").map((r) => r.participantName)
    : votes.map((v) => v.participantName);

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-zinc-50">
      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
      <Header variant="event" />

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 pt-6 pb-24">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-900">{event.name}</h1>
            <p className="text-sm text-zinc-500">
              {isClosed
                ? `${rsvps.length} resposta(s) de presença`
                : `${votes.length} participante(s) já votaram`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isCreator && !isClosed && (
              <Button
                variant="secondary"
                size="sm"
                disabled={bestSlots.length === 0}
                title={
                  bestSlots.length === 0
                    ? "Aguarde pelo menos um voto para fechar a data"
                    : undefined
                }
                onClick={handleCloseForRsvp}
              >
                🔒 Fechar Data e Mudar para RSVP
              </Button>
            )}
            {isCreator && isClosed && (
              <Button variant="ghost" size="sm" onClick={handleReopenVoting}>
                ↩️ Reabrir votação
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={copyLink}>
              {copied ? "✓ Link copiado!" : "🔗 Copiar link do evento"}
            </Button>
          </div>
        </div>

        {location && (
          <div className="flex items-center gap-3 rounded-xl border border-purple-100 bg-white p-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={location.imageUrl}
                alt={location.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-zinc-900">
                {location.name}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {location.city}, {location.state}
              </p>
              <Rating value={location.rating} />
            </div>
            <div className="shrink-0 text-right text-sm font-bold text-purple-700">
              {formatCurrency(location.pricePerNight)}
              <span className="block text-[10px] font-normal text-zinc-400">
                /diária
              </span>
            </div>
          </div>
        )}

        {isClosed && event.confirmedDate && event.confirmedTime ? (
          <div className="rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 px-4 py-4 text-white shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wide text-purple-200">
              📌 Data confirmada — confirme sua presença
            </p>
            <p className="mt-1 text-lg font-semibold">
              {formatDateLong(event.confirmedDate)} &middot;{" "}
              {event.confirmedTime}
            </p>
          </div>
        ) : (
          <BestDateBanner bestSlots={bestSlots} totalVoters={votes.length} />
        )}

        {isClosed ? (
          <RsvpList
            rsvps={rsvps}
            name={name}
            onNameChange={setName}
            onSubmit={handleRsvpSubmit}
          />
        ) : (
          <>
            <VoteForm
              name={name}
              onNameChange={setName}
              selectedCount={selectedSlots.length}
              onConfirm={handleConfirm}
              hasVoted={hasVoted}
            />

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-zinc-700">
                  Marque os horários em que você está disponível
                </h2>
                <QuickActions
                  event={event}
                  selectedSlots={selectedSlots}
                  onChange={setSelectedSlots}
                  disabled={!name.trim()}
                />
              </div>
              <AvailabilityGrid
                event={event}
                tallies={tallies}
                totalVoters={votes.length}
                selectedSlots={selectedSlots}
                editable={name.trim().length > 0}
                onToggleSlot={toggleSlot}
              />
            </div>
          </>
        )}

        {((isClosed && event.confirmedDate && event.confirmedTime) ||
          bestSlots.length > 0) && (
          <div className="flex flex-col gap-2 rounded-xl border border-purple-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-zinc-700">
              Exportar data confirmada
            </h2>
            <ExportButtons
              eventName={event.name}
              locationAddress={location?.address ?? null}
              bestSlot={
                isClosed && event.confirmedDate && event.confirmedTime
                  ? {
                      key: `${event.confirmedDate}__${event.confirmedTime}`,
                      date: event.confirmedDate,
                      time: event.confirmedTime,
                      count: rsvps.filter((r) => r.status === "vou").length,
                      voters: rsvps
                        .filter((r) => r.status === "vou")
                        .map((r) => r.participantName),
                    }
                  : bestSlots[0]
              }
            />
          </div>
        )}

        <Accordion
          title="Financeiro & Reserva"
          icon="💰"
          subtitle="divisão de custos e Pix"
          defaultOpen={isClosed}
        >
          <PaymentBreakdown
            eventId={event.id}
            confirmedNames={confirmedNames}
            defaultTotalCost={location?.pricePerNight}
            merchantCity={location?.city}
          />
        </Accordion>
      </div>
    </div>
  );
}
