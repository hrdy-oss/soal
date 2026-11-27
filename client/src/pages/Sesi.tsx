import { useEffect, useRef, useState } from "react";
import type { JawabanKirim, Pilihan, SoalPublik } from "../../../shared/types";
import { api } from "../api";
import { fmt } from "../utils";

const PILIHAN: Pilihan[] = ["A", "B", "C", "D", "E"];

interface Props {
  kategori: string;
  jumlah: number;
  totalDetik: number;
  perSoalDetik: number | null;
  onSelesai: (id: number) => void;
  onBatal: () => void;
}

export default function Sesi({ kategori, jumlah, totalDetik, perSoalDetik, onSelesai, onBatal }: Props) {
  const [soal, setSoal] = useState<SoalPublik[] | null>(null);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [jawaban, setJawaban] = useState<Record<number, Pilihan>>({});
  const [sisaTotal, setSisaTotal] = useState(totalDetik);
  const [sisaSoal, setSisaSoal] = useState(perSoalDetik ?? 0);
  const [elapsed, setElapsed] = useState(0);
  const [sedangKirim, setSedangKirim] = useState(false);
  const sudahSelesai = useRef(false); // mencegah kirim dua kali

  // Ambil soal acak saat halaman dibuka
  useEffect(() => {
    api
      .soalAcak(kategori, jumlah)
      .then((d) => {
        if (d.length === 0) setError("Belum ada soal di kategori ini.");
        setSoal(d);
      })
      .catch((e: Error) => setError(e.message));
  }, [kategori, jumlah]);

  // Timer berjalan setiap detik (total dan per soal)
  useEffect(() => {
    if (!soal || soal.length === 0) return;
    const t = setInterval(() => {
      setElapsed((e) => e + 1);
      setSisaTotal((s) => s - 1);
      if (perSoalDetik !== null) setSisaSoal((s) => s - 1);
    }, 1000);
    return () => clearInterval(t);
  }, [soal, perSoalDetik]);

  async function selesai() {
    if (sudahSelesai.current || !soal) return;
    sudahSelesai.current = true;
    setSedangKirim(true);

    const kirim: JawabanKirim[] = soal.map((s) => ({
      soal_id: s.id,
      jawaban: jawaban[s.id] ?? null,
    }));

    try {
      const hasil = await api.kirimSesi({ durasi_detik: elapsed, jawaban: kirim });
      onSelesai(hasil.id);
    } catch (e) {
      sudahSelesai.current = false;
      setSedangKirim(false);
      setError((e as Error).message);
    }
  }

  // Waktu total habis: langsung selesai
  useEffect(() => {
    if (soal && soal.length > 0 && sisaTotal <= 0) void selesai();
  }, [sisaTotal]);

  // Waktu per soal habis: pindah ke soal berikutnya, atau selesai jika sudah soal terakhir
  useEffect(() => {
    if (!soal || soal.length === 0 || perSoalDetik === null) return;
    if (sisaSoal <= 0 && !sudahSelesai.current) {
      if (idx < soal.length - 1) {
        setIdx((i) => i + 1);
        setSisaSoal(perSoalDetik);
      } else {
        void selesai();
      }
    }
  }, [sisaSoal]);

  function pindahKe(n: number) {
    setIdx(n);
    if (perSoalDetik !== null) setSisaSoal(perSoalDetik);
  }

  if (error && !soal) {
    return (
      <div className="kartu">
        <p className="error">{error}</p>
        <button onClick={onBatal}>Kembali</button>
      </div>
    );
  }
  if (!soal) return <p>Memuat soal...</p>;

  const s = soal[idx];
  const terakhir = idx === soal.length - 1;

  return (
    <div>
      <div className="bar">
        <span className="chip">Sisa total {fmt(sisaTotal)}</span>
        {perSoalDetik !== null && <span className="chip">Soal ini {fmt(sisaSoal)}</span>}
        <span className="chip">
          {idx + 1} / {soal.length}
        </span>
      </div>

      <div className="kartu">
        <p className="kategori-label">{s.kategori_nama}</p>
        <h2>{s.pertanyaan}</h2>
        {PILIHAN.map((l) => (
          <button
            key={l}
            className={`opsi ${jawaban[s.id] === l ? "terpilih" : ""}`}
            onClick={() => setJawaban((j) => ({ ...j, [s.id]: l }))}
            disabled={sedangKirim}
          >
            <b>{l}.</b> {s.pilihan[l]}
          </button>
        ))}
      </div>

      <div className="aksi">
        <button onClick={() => pindahKe(idx - 1)} disabled={idx === 0 || sedangKirim}>
          ← Sebelumnya
        </button>
        {terakhir ? (
          <button className="utama" onClick={() => void selesai()} disabled={sedangKirim}>
            {sedangKirim ? "Menyimpan..." : "Selesai"}
          </button>
        ) : (
          <button className="utama" onClick={() => pindahKe(idx + 1)} disabled={sedangKirim}>
            Lanjut →
          </button>
        )}
      </div>

      <div className="aksi-kecil">
        <button onClick={onBatal} disabled={sedangKirim}>
          Batalkan sesi
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
