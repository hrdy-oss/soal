import { useEffect, useState } from "react";
import type { Kategori } from "../../../shared/types";
import { api } from "../api";

export interface MulaiPayload {
  kategori: string; // "campuran" atau id kategori
  jumlah: number;
  totalDetik: number;
  perSoalDetik: number | null;
}

interface Props {
  onMulai: (p: MulaiPayload) => void;
}

const PRESET_JUMLAH = [5, 10, 20];

export default function Beranda({ onMulai }: Props) {
  const [daftar, setDaftar] = useState<Kategori[]>([]);
  const [kategori, setKategori] = useState("campuran");
  const [jumlah, setJumlah] = useState(10);
  const [menit, setMenit] = useState(15);
  const [pakaiPerSoal, setPakaiPerSoal] = useState(false);
  const [detikPerSoal, setDetikPerSoal] = useState(60);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .kategori()
      .then(setDaftar)
      .catch(() => setError("Tidak bisa terhubung ke server. Pastikan backend sudah jalan."));
  }, []);

  function mulai() {
    const j = Math.min(50, Math.max(1, Math.floor(jumlah) || 1));
    const t = Math.max(1, Math.floor(menit) || 1) * 60;
    const p = pakaiPerSoal ? Math.max(5, Math.floor(detikPerSoal) || 5) : null;
    onMulai({ kategori, jumlah: j, totalDetik: t, perSoalDetik: p });
  }

  return (
    <div>
      {error && <p className="error">{error}</p>}

      <section className="kartu">
        <p className="kategori-label">1. Pilih kategori</p>
        <div className="kategori-grid">
          <button className={kategori === "campuran" ? "aktif" : ""} onClick={() => setKategori("campuran")}>
            Campuran
          </button>
          {daftar.map((k) => (
            <button
              key={k.id}
              className={kategori === String(k.id) ? "aktif" : ""}
              onClick={() => setKategori(String(k.id))}
            >
              {k.nama}
            </button>
          ))}
        </div>
      </section>

      <section className="kartu">
        <p className="kategori-label">2. Jumlah soal</p>
        <div className="kategori-grid">
          {PRESET_JUMLAH.map((n) => (
            <button key={n} className={jumlah === n ? "aktif" : ""} onClick={() => setJumlah(n)}>
              {n} soal
            </button>
          ))}
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <span>Atau isi sendiri:</span>
          <input
            type="number"
            min={1}
            max={50}
            value={jumlah}
            onChange={(e) => setJumlah(Number(e.target.value))}
          />
        </div>
      </section>

      <section className="kartu">
        <p className="kategori-label">3. Waktu</p>
        <div className="field">
          <span>Waktu total (menit):</span>
          <input type="number" min={1} value={menit} onChange={(e) => setMenit(Number(e.target.value))} />
        </div>
        <div className="field">
          <label>
            <input
              type="checkbox"
              checked={pakaiPerSoal}
              onChange={(e) => setPakaiPerSoal(e.target.checked)}
            />{" "}
            Batas waktu per soal
          </label>
          {pakaiPerSoal && (
            <>
              <span>(detik):</span>
              <input
                type="number"
                min={5}
                value={detikPerSoal}
                onChange={(e) => setDetikPerSoal(Number(e.target.value))}
              />
            </>
          )}
        </div>
      </section>

      <button className="utama besar" onClick={mulai} disabled={!!error && daftar.length === 0}>
        Mulai latihan →
      </button>
    </div>
  );
}
