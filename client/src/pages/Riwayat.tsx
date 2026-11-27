import { useEffect, useState } from "react";
import type { RiwayatItem } from "../../../shared/types";
import { api } from "../api";
import { fmt } from "../utils";

interface Props {
  onBuka: (id: number) => void;
}

export default function Riwayat({ onBuka }: Props) {
  const [daftar, setDaftar] = useState<RiwayatItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .riwayat()
      .then(setDaftar)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!daftar) return <p>Memuat riwayat...</p>;
  if (daftar.length === 0) {
    return <div className="kartu">Belum ada riwayat. Mulai latihan dulu dari beranda.</div>;
  }

  return (
    <div>
      <h2>Riwayat latihan</h2>
      {daftar.map((r) => (
        <div key={r.id} className="kartu row-riwayat">
          <div>
            <p className="kategori-label">{new Date(r.tanggal).toLocaleString("id-ID")}</p>
            <b>
              Skor {r.skor} / {r.jumlah_soal}
            </b>{" "}
            · waktu {fmt(r.durasi_detik)}
          </div>
          <button onClick={() => onBuka(r.id)}>Lihat pembahasan</button>
        </div>
      ))}
    </div>
  );
}
