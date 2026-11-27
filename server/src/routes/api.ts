import { Router } from "express";
import { db } from "../db/index.js";
import type {
  Pilihan,
  Kategori,
  SoalPublik,
  KirimSesi,
  HasilSesi,
  RiwayatItem,
  RiwayatDetail,
  RiwayatJawaban,
} from "../../../shared/types.js";

export const api = Router();

const PILIHAN: Pilihan[] = ["A", "B", "C", "D", "E"];

type Param = string | number | null;

function semua<T>(sql: string, ...params: Param[]): T[] {
  return db.prepare(sql).all(...params) as unknown as T[];
}

function satu<T>(sql: string, ...params: Param[]): T | undefined {
  return db.prepare(sql).get(...params) as unknown as T | undefined;
}

interface SoalRow {
  id: number;
  kategori_id: number;
  kategori_nama: string;
  pertanyaan: string;
  pilihan_a: string;
  pilihan_b: string;
  pilihan_c: string;
  pilihan_d: string;
  pilihan_e: string;
}

function kePublik(r: SoalRow): SoalPublik {
  return {
    id: r.id,
    kategori_id: r.kategori_id,
    kategori_nama: r.kategori_nama,
    pertanyaan: r.pertanyaan,
    pilihan: { A: r.pilihan_a, B: r.pilihan_b, C: r.pilihan_c, D: r.pilihan_d, E: r.pilihan_e },
  };
}

// GET /api/kategori
api.get("/kategori", (_req, res) => {
  const rows = semua<Kategori>("SELECT id, nama FROM kategori ORDER BY nama");
  res.json(rows);
});

// GET /api/soal/acak?kategori=campuran|<id>&jumlah=10
// Jawaban benar dan pembahasan TIDAK dikirim di sini.
api.get("/soal/acak", (req, res) => {
  const kategori = String(req.query.kategori ?? "campuran");
  const jumlahRaw = parseInt(String(req.query.jumlah ?? "10"), 10);
  const jumlah = Math.min(50, Math.max(1, Number.isNaN(jumlahRaw) ? 10 : jumlahRaw));

  const filterKategori = /^\d+$/.test(kategori);
  const sql = `
    SELECT s.id, s.kategori_id, k.nama AS kategori_nama, s.pertanyaan,
           s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d, s.pilihan_e
    FROM soal s
    JOIN kategori k ON k.id = s.kategori_id
    ${filterKategori ? "WHERE s.kategori_id = ?" : ""}
    ORDER BY RANDOM()
    LIMIT ?`;
  const params: Param[] = filterKategori ? [Number(kategori), jumlah] : [jumlah];

  const rows = semua<SoalRow>(sql, ...params);
  res.json(rows.map(kePublik));
});

// POST /api/riwayat
// Server yang menilai jawaban, client tidak pernah tahu kuncinya.
api.post("/riwayat", (req, res) => {
  const body = req.body as Partial<KirimSesi>;

  if (!Array.isArray(body.jawaban) || body.jawaban.length === 0 || typeof body.durasi_detik !== "number") {
    return res.status(400).json({ error: "Data sesi tidak lengkap" });
  }

  const hasil: { soal_id: number; jawaban: Pilihan | null; benar: number }[] = [];

  for (const j of body.jawaban) {
    if (j.jawaban !== null && !PILIHAN.includes(j.jawaban)) {
      return res.status(400).json({ error: `Pilihan tidak valid untuk soal ${j.soal_id}` });
    }
    const soal = satu<{ jawaban_benar: Pilihan }>(
      "SELECT jawaban_benar FROM soal WHERE id = ?",
      j.soal_id,
    );
    if (!soal) {
      return res.status(400).json({ error: `Soal ${j.soal_id} tidak ditemukan` });
    }
    hasil.push({
      soal_id: j.soal_id,
      jawaban: j.jawaban,
      benar: j.jawaban === soal.jawaban_benar ? 1 : 0,
    });
  }

  const skor = hasil.reduce((total, h) => total + h.benar, 0);

  db.exec("BEGIN");
  try {
    const r = db
      .prepare("INSERT INTO riwayat (tanggal, jumlah_soal, skor, durasi_detik) VALUES (?, ?, ?, ?)")
      .run(new Date().toISOString(), hasil.length, skor, Math.round(body.durasi_detik));
    const riwayatId = Number(r.lastInsertRowid);

    const insJawaban = db.prepare(
      "INSERT INTO riwayat_jawaban (riwayat_id, soal_id, jawaban_pengguna, benar) VALUES (?, ?, ?, ?)",
    );
    for (const h of hasil) {
      insJawaban.run(riwayatId, h.soal_id, h.jawaban, h.benar);
    }
    db.exec("COMMIT");

    const respon: HasilSesi = { id: riwayatId, skor, jumlah_soal: hasil.length };
    res.status(201).json(respon);
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
});

// GET /api/riwayat
api.get("/riwayat", (_req, res) => {
  const rows = semua<RiwayatItem>(
    "SELECT id, tanggal, jumlah_soal, skor, durasi_detik FROM riwayat ORDER BY id DESC",
  );
  res.json(rows);
});

// GET /api/riwayat/:id  (detail + pembahasan)
api.get("/riwayat/:id", (req, res) => {
  const id = Number(req.params.id);
  const header = satu<RiwayatItem>(
    "SELECT id, tanggal, jumlah_soal, skor, durasi_detik FROM riwayat WHERE id = ?",
    id,
  );
  if (!header) {
    return res.status(404).json({ error: "Riwayat tidak ditemukan" });
  }

  const baris = semua<
    {
      soal_id: number;
      jawaban_pengguna: Pilihan | null;
      benar: number;
      pertanyaan: string;
      pilihan_a: string;
      pilihan_b: string;
      pilihan_c: string;
      pilihan_d: string;
      pilihan_e: string;
      jawaban_benar: Pilihan;
      pembahasan: string;
    }
  >(
    `SELECT rj.soal_id, rj.jawaban_pengguna, rj.benar,
            s.pertanyaan, s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d, s.pilihan_e,
            s.jawaban_benar, s.pembahasan
     FROM riwayat_jawaban rj
     JOIN soal s ON s.id = rj.soal_id
     WHERE rj.riwayat_id = ?
     ORDER BY rj.id`,
    id,
  );

  const jawaban: RiwayatJawaban[] = baris.map((b) => ({
    soal_id: b.soal_id,
    pertanyaan: b.pertanyaan,
    pilihan: { A: b.pilihan_a, B: b.pilihan_b, C: b.pilihan_c, D: b.pilihan_d, E: b.pilihan_e },
    jawaban_pengguna: b.jawaban_pengguna,
    jawaban_benar: b.jawaban_benar,
    benar: b.benar === 1,
    pembahasan: b.pembahasan,
  }));

  const respon: RiwayatDetail = { ...header, jawaban };
  res.json(respon);
});
