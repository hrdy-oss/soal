import { useState } from "react";
import Beranda, { type MulaiPayload } from "./pages/Beranda";
import Sesi from "./pages/Sesi";
import Hasil from "./pages/Hasil";
import Riwayat from "./pages/Riwayat";

type Halaman =
  | { nama: "beranda" }
  | ({ nama: "sesi" } & MulaiPayload)
  | { nama: "hasil"; id: number }
  | { nama: "riwayat" };

export default function App() {
  const [h, setH] = useState<Halaman>({ nama: "beranda" });
  const keBeranda = () => setH({ nama: "beranda" });

  return (
    <div>
      <header className="topbar">
        <button className="brand" onClick={keBeranda}>
          Latihan Soal
        </button>
        <button onClick={() => setH({ nama: "riwayat" })}>Riwayat</button>
      </header>

      <main>
        {h.nama === "beranda" && <Beranda onMulai={(p) => setH({ nama: "sesi", ...p })} />}

        {h.nama === "sesi" && (
          <Sesi
            kategori={h.kategori}
            jumlah={h.jumlah}
            totalDetik={h.totalDetik}
            perSoalDetik={h.perSoalDetik}
            onSelesai={(id) => setH({ nama: "hasil", id })}
            onBatal={keBeranda}
          />
        )}

        {h.nama === "hasil" && (
          <Hasil id={h.id} onKembali={keBeranda} onRiwayat={() => setH({ nama: "riwayat" })} />
        )}

        {h.nama === "riwayat" && (
          <Riwayat onBuka={(id) => setH({ nama: "hasil", id })} />
        )}
      </main>
    </div>
  );
}
