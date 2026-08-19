"use client";

import Input from "@/components/common/Input";
import Button from "@/components/common/Button";

interface VoteFormProps {
  name: string;
  onNameChange: (name: string) => void;
  selectedCount: number;
  onConfirm: () => void;
  hasVoted: boolean;
}

export default function VoteForm({
  name,
  onNameChange,
  selectedCount,
  onConfirm,
  hasVoted,
}: VoteFormProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-purple-100 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex-1">
        <Input
          label="Seu nome"
          placeholder="Digite seu nome para votar"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          maxLength={40}
        />
      </div>
      <Button
        onClick={onConfirm}
        disabled={!name.trim() || selectedCount === 0}
        className="shrink-0"
      >
        {hasVoted ? "Atualizar meu voto" : "Confirmar disponibilidade"}
        {selectedCount > 0 && ` (${selectedCount})`}
      </Button>
    </div>
  );
}
