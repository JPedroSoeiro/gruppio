export default function Rating({ value }: { value: number }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className="flex items-center gap-1" aria-label={`Avaliação ${value} de 5`}>
      <span className="flex text-amber-500 text-sm leading-none">
        {Array.from({ length: 5 }, (_, i) => {
          const filled = i + 1 <= rounded;
          const half = !filled && i + 0.5 === rounded;
          return (
            <span key={i}>{filled ? "★" : half ? "⯪" : "☆"}</span>
          );
        })}
      </span>
      <span className="text-xs font-medium text-zinc-600">{value.toFixed(1)}</span>
    </div>
  );
}
