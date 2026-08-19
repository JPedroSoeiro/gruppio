"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Button from "@/components/common/Button";
import Rating from "@/components/common/Rating";
import AvailabilityGrid from "@/components/event/AvailabilityGrid";
import BestDateBanner from "@/components/event/BestDateBanner";
import VoteForm from "@/components/event/VoteForm";
import ExportButtons from "@/components/event/ExportButtons";
import { getEvent, getRememberedVoterName, getVotes, rememberVoterName, upsertVote } from "@/services/eventsService";
import { getLocationById } from "@/services/locationsService";
import { computeTallies, findBestSlots } from "@/lib/tally";
import { formatCurrency } from "@/lib/formatters";
import type { EventEntity, Location, Vote } from "@/interfaces";

export default function EventPageClient({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventEntity | null | undefined>(undefined);
  const [location, setLocation] = useState<Location | null>(null);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [name, setName] = useState("");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const found = getEvent(eventId) ?? null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate event/votes from localStorage, only available client-side
    setEvent(found);
    if (found) {
      setVotes(getVotes(eventId));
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

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-zinc-50">
      <Header variant="event" />

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-900">{event.name}</h1>
            <p className="text-sm text-zinc-500">
              {votes.length} participante(s) já votaram
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={copyLink}>
            {copied ? "✓ Link copiado!" : "🔗 Copiar link do evento"}
          </Button>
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

        <BestDateBanner bestSlots={bestSlots} totalVoters={votes.length} />

        <VoteForm
          name={name}
          onNameChange={setName}
          selectedCount={selectedSlots.length}
          onConfirm={handleConfirm}
          hasVoted={hasVoted}
        />

        <div>
          <h2 className="mb-2 text-sm font-semibold text-zinc-700">
            Marque os horários em que você está disponível
          </h2>
          <AvailabilityGrid
            event={event}
            tallies={tallies}
            totalVoters={votes.length}
            selectedSlots={selectedSlots}
            editable={name.trim().length > 0}
            onToggleSlot={toggleSlot}
          />
        </div>

        {bestSlots.length > 0 && (
          <div className="flex flex-col gap-2 rounded-xl border border-purple-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-zinc-700">
              Exportar data confirmada
            </h2>
            <ExportButtons
              eventName={event.name}
              locationAddress={location?.address ?? null}
              bestSlot={bestSlots[0]}
            />
          </div>
        )}
      </div>
    </div>
  );
}
