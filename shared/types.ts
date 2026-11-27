// Tipe data yang dipakai bersama oleh server dan client.

export type Pilihan = "A" | "B" | "C" | "D" | "E";

export interface Kategori {
  id: number;
  nama: string;
}

// Soal yang dikirim ke client saat sesi berjalan (tanpa kunci jawaban)
export interface SoalPublik {
  id: number;
  kategori_id: number;
  kategori_nama: string;
  pertanyaan: string;
  pilihan: Record<Pilihan, string>;
}

// Body yang dikirim client saat sesi selesai
export interface JawabanKirim {
  soal_id: number;
  jawaban: Pilihan | null; // null = tidak dijawab
}

export interface KirimSesi {
  durasi_detik: number;
  jawaban: JawabanKirim[];
}

// Respons setelah sesi disimpan
export interface HasilSesi {
  id: number;
  skor: number;
  jumlah_soal: number;
}

export interface RiwayatItem {
  id: number;
  tanggal: string;
  jumlah_soal: number;
  skor: number;
  durasi_detik: number;
}

// Pembahasan per soal, hanya dikirim setelah sesi selesai
export interface RiwayatJawaban {
  soal_id: number;
  pertanyaan: string;
  pilihan: Record<Pilihan, string>;
  jawaban_pengguna: Pilihan | null;
  jawaban_benar: Pilihan;
  benar: boolean;
  pembahasan: string;
}

export interface RiwayatDetail extends RiwayatItem {
  jawaban: RiwayatJawaban[];
}
