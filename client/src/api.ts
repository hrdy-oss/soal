import type {
  Kategori,
  SoalPublik,
  KirimSesi,
  HasilSesi,
  RiwayatItem,
  RiwayatDetail,
} from "../../shared/types";

async function ambil<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, init);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? "Terjadi kesalahan");
  }
  return data as T;
}

export const api = {
  kategori: () => ambil<Kategori[]>("/kategori"),

  soalAcak: (kategori: string, jumlah: number) =>
    ambil<SoalPublik[]>(`/soal/acak?kategori=${encodeURIComponent(kategori)}&jumlah=${jumlah}`),

  kirimSesi: (body: KirimSesi) =>
    ambil<HasilSesi>("/riwayat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  riwayat: () => ambil<RiwayatItem[]>("/riwayat"),

  riwayatDetail: (id: number) => ambil<RiwayatDetail>(`/riwayat/${id}`),
};
