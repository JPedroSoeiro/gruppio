export function vibrate(pattern: number | number[] = 15) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore unsupported/blocked vibration calls
  }
}
