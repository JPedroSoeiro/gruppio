"use client";

import { useEffect, useState, type FormEvent } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/common/Input";
import { Field } from "@/components/common/Input";
import Button from "@/components/common/Button";
import { CATEGORIES } from "@/services/mockData";
import type { Category, Location, LocationInput } from "@/interfaces";

interface LocationFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: LocationInput) => void;
  initialLocation?: Location | null;
}

const EMPTY_FORM: LocationInput = {
  name: "",
  category: "hotel",
  city: "",
  state: "",
  address: "",
  imageUrl:
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80&auto=format&fit=crop",
  mapEmbedUrl: "",
  lat: -23.5505,
  lng: -46.6333,
  capacity: 10,
  pricePerNight: 1000,
  rating: 4.5,
  description: "",
};

export default function LocationFormModal({
  open,
  onClose,
  onSubmit,
  initialLocation,
}: LocationFormModalProps) {
  const [form, setForm] = useState<LocationInput>(
    initialLocation ?? EMPTY_FORM
  );

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form fields when the modal opens
      setForm(initialLocation ?? EMPTY_FORM);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialLocation?.id]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const mapEmbedUrl =
      form.mapEmbedUrl ||
      `https://maps.google.com/maps?q=${form.lat},${form.lng}&z=14&output=embed`;
    onSubmit({ ...form, mapEmbedUrl });
    setForm(EMPTY_FORM);
  }

  function handleClose() {
    setForm(initialLocation ?? EMPTY_FORM);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={initialLocation ? "Editar local" : "Cadastrar novo local"}
      maxWidthClassName="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nome do local"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Field label="Categoria">
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as Category })
              }
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Input
            label="Cidade"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <Input
            label="Estado (UF)"
            required
            maxLength={2}
            value={form.state}
            onChange={(e) =>
              setForm({ ...form, state: e.target.value.toUpperCase() })
            }
          />
        </div>

        <Input
          label="Endereço completo"
          required
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />

        <Input
          label="URL da foto (Unsplash)"
          required
          value={form.imageUrl}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Input
            label="Latitude"
            type="number"
            step="0.0001"
            value={form.lat}
            onChange={(e) =>
              setForm({ ...form, lat: Number(e.target.value) })
            }
          />
          <Input
            label="Longitude"
            type="number"
            step="0.0001"
            value={form.lng}
            onChange={(e) =>
              setForm({ ...form, lng: Number(e.target.value) })
            }
          />
          <Input
            label="Capacidade"
            type="number"
            min={1}
            required
            value={form.capacity}
            onChange={(e) =>
              setForm({ ...form, capacity: Number(e.target.value) })
            }
          />
          <Input
            label="Diária (R$)"
            type="number"
            min={0}
            required
            value={form.pricePerNight}
            onChange={(e) =>
              setForm({ ...form, pricePerNight: Number(e.target.value) })
            }
          />
        </div>

        <Input
          label="Avaliação (0 a 5)"
          type="number"
          min={0}
          max={5}
          step="0.1"
          value={form.rating}
          onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
        />

        <Field label="Descrição">
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            rows={3}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit">
            {initialLocation ? "Salvar alterações" : "Cadastrar local"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
