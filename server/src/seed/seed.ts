import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../db/index.js";

interface SeedSoal {
  kategori: string;
  pertanyaan: string;
  pilihan: Record<"A" | "B" | "C" | "D" | "E", string>;
  jawaban_benar: "A" | "B" | "C" | "D" | "E";
  pembahasan: string;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(path.join(here, "soal.json"), "utf-8")) as SeedSoal[];

const jumlah = db.prepare("SELECT COUNT(*) AS n FROM soal").get() as { n: number };
if (jumlah.n > 0) {
  console.log("Soal sudah ada di database, seed dilewati.");
  process.exit(0);
}

const insKategori = db.prepare("INSERT OR IGNORE INTO kategori (nama) VALUES (?)");
const cariKategori = db.prepare("SELECT id FROM kategori WHERE nama = ?");
const insSoal = db.prepare(`
  INSERT INTO soal (kategori_id, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, pilihan_e, jawaban_benar, pembahasan)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

db.exec("BEGIN");
try {
  for (const s of data) {
    insKategori.run(s.kategori);
    const k = cariKategori.get(s.kategori) as { id: number };
    insSoal.run(
      k.id,
      s.pertanyaan,
      s.pilihan.A,
      s.pilihan.B,
      s.pilihan.C,
      s.pilihan.D,
      s.pilihan.E,
      s.jawaban_benar,
      s.pembahasan,
    );
  }
  db.exec("COMMIT");
} catch (e) {
  db.exec("ROLLBACK");
  throw e;
}

console.log(`Berhasil memasukkan ${data.length} soal contoh.`);
