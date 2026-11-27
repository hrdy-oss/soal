import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// File database disimpan di folder server/, namanya latihan.db
export const DB_PATH = path.join(here, "..", "..", "latihan.db");

export const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS kategori (
    id   INTEGER PRIMARY KEY,
    nama TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS soal (
    id              INTEGER PRIMARY KEY,
    kategori_id     INTEGER NOT NULL REFERENCES kategori(id),
    pertanyaan      TEXT NOT NULL,
    pilihan_a       TEXT NOT NULL,
    pilihan_b       TEXT NOT NULL,
    pilihan_c       TEXT NOT NULL,
    pilihan_d       TEXT NOT NULL,
    pilihan_e       TEXT NOT NULL,
    jawaban_benar   TEXT NOT NULL CHECK (jawaban_benar IN ('A','B','C','D','E')),
    pembahasan      TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS riwayat (
    id            INTEGER PRIMARY KEY,
    tanggal       TEXT NOT NULL,
    jumlah_soal   INTEGER NOT NULL,
    skor          INTEGER NOT NULL,
    durasi_detik  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS riwayat_jawaban (
    id                INTEGER PRIMARY KEY,
    riwayat_id        INTEGER NOT NULL REFERENCES riwayat(id) ON DELETE CASCADE,
    soal_id           INTEGER NOT NULL REFERENCES soal(id),
    jawaban_pengguna  TEXT,
    benar             INTEGER NOT NULL CHECK (benar IN (0,1))
  );
`);
