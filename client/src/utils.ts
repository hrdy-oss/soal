// Ubah detik menjadi format m:ss, misalnya 125 -> "2:05"
export function fmt(detik: number): string {
  const aman = Math.max(0, detik);
  const m = Math.floor(aman / 60);
  const s = aman % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
