import { useEffect, useState } from "react";
import type { Pilihan, RiwayatDetail } from "../../../shared/types";
import { api } from "../api";
import { fmt } from "../utils";

const PILIHAN: Pilihan[] = ["A", "B", "C", "D", "E"];

interface Props {
  id: number;
  onKembali: () => void;
  onRiwayat: () => void;
}

export default function Hasil({ id, onKembali, onRiwayat }: Props) {
  const [data, setData] = useState<RiwayatDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .riwayatDetail(id)
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Memuat hasil...</p>;

  const persen = data.jumlah_soal ? Math.round((data.skor / data.jumlah_soal) * 100) : 0;

  return (
    <div>
      <div className="kartu skor-kartu">
        <h2>
          Skor kamu: {data.skor} / {data.jumlah_soal}
        </h2>
        <p>
          {persen}% benar · waktu {fmt(data.durasi_detik)}
        </p>
        <div className="aksi">
          <button className="utama" onClick={onKembali}>
            Latihan lagi
          </button>
          <button onClick={onRiwayat}>Lihat riwayat</button>
        </div>
      </div>

      {data.jawaban.map((j, no) => (
        <div key={j.soal_id} className={`kartu ${j.benar ? "benar" : "salah"}`}>
          <p className="kategori-label">
            Soal {no + 1} · {j.benar ? "Benar" : "Salah"}
          </p>
          <h3>{j.pertanyaan}</h3>
          <ul className="pembahasan">
            {PILIHAN.map((l) => {
              const kelas =
                l === j.jawaban_benar ? "kunci" : l === j.jawaban_pengguna ? "pilihan-salah" : "";
              return (
                <li key={l} className={kelas}>
                  <b>{l}.</b> {j.pilihan[l]}
                  {l === j.jawaban_benar && " ✓ (kunci)"}
                  {l === j.jawaban_pengguna && l !== j.jawaban_benar && " (jawabanmu)"}
                </li>
              );
            })}
          </ul>
          {j.jawaban_pengguna === null && <p>Tidak dijawab.</p>}
          <p>
            <b>Pembahasan:</b> {j.pembahasan}
          </p>
        </div>
      ))}
    </div>
  );
}
