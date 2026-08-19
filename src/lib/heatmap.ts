export function heatmapClass(count: number, max: number): string {
  if (count === 0 || max === 0) {
    return "bg-purple-50 hover:bg-purple-100";
  }
  const ratio = count / max;
  if (ratio >= 1) return "bg-purple-700 hover:bg-purple-800 text-white";
  if (ratio >= 0.75) return "bg-purple-600 hover:bg-purple-700 text-white";
  if (ratio >= 0.5) return "bg-purple-400 hover:bg-purple-500 text-white";
  if (ratio >= 0.25) return "bg-purple-300 hover:bg-purple-400";
  return "bg-purple-200 hover:bg-purple-300";
}
