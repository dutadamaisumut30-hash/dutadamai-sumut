// Cover untuk karya berjenis tulisan. Diunggah Editor/Admin saat seleksi; dipakai di kartu dan halaman detail karya.
// Memakai tabel berkas (karyaId) yang sama dengan desain, jadi tidak perlu migrasi. Satu karya satu cover: unggahan baru mengganti yang lama.
import { and, eq } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { berkas, karya } from '@/lib/db/schema';
import { catatAudit } from '@/lib/audit';
import { validasiBerkas } from '@/fitur/berkas/validasi';
import { hapusMetadataGambar } from '@/lib/metadata-gambar';
import { hapusBerkas, simpanBerkas } from '@/lib/penyimpanan';
import { BATAS_BERKAS_KARYA, MIME_KARYA } from './layanan';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;
export type HasilCover = { ok: true } | { ok: false; pesan: string };

export async function unggahCoverKarya(
  db: Db,
  input: { karyaId: string; nama: string; mime: string; isi: Buffer; peran: string },
): Promise<HasilCover> {
  const salah = validasiBerkas({ mime: input.mime, isi: input.isi, mimeIzin: MIME_KARYA, batasByte: BATAS_BERKAS_KARYA });
  if (salah) return { ok: false, pesan: salah };
  const bersih = hapusMetadataGambar(input.isi, input.mime);
  if (!bersih) return { ok: false, pesan: 'Isi berkas tidak bisa dibaca. Pastikan gambarnya tidak rusak.' };

  const [k] = await db.select({ id: karya.id, jenis: karya.jenis }).from(karya).where(eq(karya.id, input.karyaId)).limit(1);
  if (!k) return { ok: false, pesan: 'Karya tidak ditemukan.' };
  if (k.jenis !== 'tulisan') return { ok: false, pesan: 'Cover hanya untuk karya berjenis tulisan. Desain sudah punya gambarnya sendiri.' };

  const lama = await db.select({ id: berkas.id, lokasi: berkas.lokasi }).from(berkas).where(eq(berkas.karyaId, input.karyaId));
  const lokasi = await simpanBerkas(bersih, input.mime);
  try {
    await db.insert(berkas).values({
      karyaId: input.karyaId,
      namaAsli: input.nama.slice(0, 200),
      jenisMime: input.mime,
      ukuran: bersih.length,
      lokasi,
      diunggahOleh: input.peran,
    });
  } catch {
    await hapusBerkas(lokasi).catch(() => undefined);
    return { ok: false, pesan: 'Cover belum tersimpan. Coba lagi beberapa saat lagi.' };
  }
  for (const l of lama) {
    await db.delete(berkas).where(and(eq(berkas.id, l.id), eq(berkas.karyaId, input.karyaId)));
    await hapusBerkas(l.lokasi).catch(() => undefined);
  }
  await catatAudit(db, { peran: input.peran, aksi: 'unggah_cover_karya', objek: 'karya', objekId: input.karyaId, catatan: input.nama.slice(0, 120) });
  return { ok: true };
}
