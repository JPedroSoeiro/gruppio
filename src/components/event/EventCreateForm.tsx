"use client";

import { useEffect, useState, type FormEvent } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/common/Input";
import { Field } from "@/components/common/Input";
import Button from "@/components/common/Button";
import { formatDateLong } from "@/lib/formatters";
import type { Location } from "@/interfaces";

interface EventCreateFormProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: { name: string; locationId: string | null; dateOptions: string[] }) => void;
  locations: Location[];
  preselectedLocation?: Location | null;
}

export default function EventCreateForm({
  open,
  onClose,
  onCreate,
  locations,
  preselectedLocation,
}: EventCreateFormProps) {
  const [name, setName] = useState("");
  const [locationId, setLocationId] = useState<string>("");
  const [dateDraft, setDateDraft] = useState("");
  const [dates, setDates] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form fields when the modal opens
      setName(
        preselectedLocation ? `Encontro em ${preselectedLocation.name}` : ""
      );
      setLocationId(preselectedLocation?.id ?? "");
      setDates([]);
      setDateDraft("");
    }
  }, [open, preselectedLocation]);

  function addDate() {
    if (!dateDraft) return;
    if (dates.includes(dateDraft)) return;
    setDates([...dates, dateDraft].sort());
    setDateDraft("");
  }

  function removeDate(date: string) {
    setDates(dates.filter((d) => d !== date));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || dates.length === 0) return;
    onCreate({
      name: name.trim(),
      locationId: locationId || null,
      dateOptions: dates,
    });
  }

  return (
    <Modal open={open} onClose={onClose} title="Criar novo evento em grupo">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Nome do evento"
          required
          placeholder="Ex: Aniversário da galera"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Field label="Local (opcional)">
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          >
            <option value="">Decidir depois</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name} - {location.city}/{location.state}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Datas propostas">
          <div className="flex gap-2">
            <input
              type="date"
              value={dateDraft}
              onChange={(e) => setDateDraft(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
            <Button type="button" variant="secondary" onClick={addDate}>
              Adicionar
            </Button>
          </div>
        </Field>

        {dates.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {dates.map((date) => (
              <span
                key={date}
                className="flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700"
              >
                {formatDateLong(date)}
                <button
                  type="button"
                  onClick={() => removeDate(date)}
                  aria-label={`Remover ${date}`}
                  className="text-purple-500 hover:text-purple-900 cursor-pointer"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}

        {dates.length === 0 && (
          <p className="text-xs text-zinc-500">
            Adicione ao menos uma data para os participantes votarem.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!name.trim() || dates.length === 0}>
            Criar e obter link
          </Button>
        </div>
      </form>
    </Modal>
  );
}
