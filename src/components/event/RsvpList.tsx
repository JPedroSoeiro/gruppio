"use client";

import { cn } from "@/lib/cn";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import type { Rsvp, RsvpStatus } from "@/interfaces";

const STATUS_META: Record<
  RsvpStatus,
  { label: string; icon: string; activeClass: string }
> = {
  vou: {
    label: "Vou",
    icon: "✅",
    activeClass: "bg-emerald-600 text-white hover:bg-emerald-700",
  },
  "nao-vou": {
    label: "Não Vou",
    icon: "❌",
    activeClass: "bg-red-600 text-white hover:bg-red-700",
  },
  indeciso: {
    label: "Ainda não sei",
    icon: "🤔",
    activeClass: "bg-amber-500 text-white hover:bg-amber-600",
  },
};

interface RsvpListProps {
  rsvps: Rsvp[];
  name: string;
  onNameChange: (name: string) => void;
  onSubmit: (status: RsvpStatus) => void;
}

export default function RsvpList({
  rsvps,
  name,
  onNameChange,
  onSubmit,
}: RsvpListProps) {
  const myStatus = rsvps.find(
    (r) => r.participantName.toLowerCase() === name.trim().toLowerCase()
  )?.status;

  const groups: Record<RsvpStatus, Rsvp[]> = {
    vou: rsvps.filter((r) => r.status === "vou"),
    "nao-vou": rsvps.filter((r) => r.status === "nao-vou"),
    indeciso: rsvps.filter((r) => r.status === "indeciso"),
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-purple-100 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <Input
            label="Seu nome"
            placeholder="Digite seu nome para confirmar presença"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={40}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(STATUS_META) as RsvpStatus[]).map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              disabled={!name.trim()}
              onClick={() => onSubmit(status)}
              className={cn(
                myStatus === status
                  ? STATUS_META[status].activeClass
                  : "bg-purple-50 text-purple-700 hover:bg-purple-100"
              )}
            >
              {STATUS_META[status].icon} {STATUS_META[status].label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(Object.keys(STATUS_META) as RsvpStatus[]).map((status) => (
          <div
            key={status}
            className="rounded-xl border border-purple-100 bg-white p-4"
          >
            <p className="mb-2 text-sm font-semibold text-zinc-700">
              {STATUS_META[status].icon} {STATUS_META[status].label}{" "}
              <span className="text-zinc-400">({groups[status].length})</span>
            </p>
            {groups[status].length === 0 ? (
              <p className="text-xs text-zinc-400">Ninguém ainda.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {groups[status].map((r) => (
                  <li key={r.id} className="text-sm text-zinc-600">
                    {r.participantName}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
