import { formatCurrency } from "@/lib/formatters";

interface ProgressBarProps {
  label: string;
  current: number;
  total: number;
  helperText?: string;
}

export default function ProgressBar({
  label,
  current,
  total,
  helperText,
}: ProgressBarProps) {
  const percent = total > 0 ? Math.min(100, (current / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-700">{label}</span>
        <span className="font-semibold text-purple-700">
          {formatCurrency(current)}{" "}
          <span className="font-normal text-zinc-400">
            / {formatCurrency(total)}
          </span>
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-purple-100">
        <div
          className="h-full rounded-full bg-purple-600 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>{percent.toFixed(0)}% arrecadado</span>
        {helperText && <span>{helperText}</span>}
      </div>
    </div>
  );
}
