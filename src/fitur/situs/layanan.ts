import type { PgDatabase } from 'drizzle-orm/pg-core';
import { kontenSitus } from '@/lib/db/schema';
import { catatAudit } from '@/lib/audit';
import type { Peran } from '@/lib/izin';
import { KONTEN_BAWAAN, isKunciKonten, skemaUntuk, type KontenSitus } from './konten';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;

export type HasilSitus = { ok: true } | { ok: false; alasan: string };

/** Membaca semua bagian. Baris yang belum ada atau rusak memakai nilai bawaan; kegagalan database juga memakai bawaan agar situs tetap tampil. */
export async function ambilKontenSitus(db: Db): Promise<KontenSitus> {
  const hasil: KontenSitus = { ...KONTEN_BAWAAN };
  try {
    const baris = (await db.select({ kunci: kontenSitus.kunci, isi: kontenSitus.isi }).from(kontenSitus)) as {
      kunci: string;
      isi: unknown;
    }[];
    for (const b of baris) {
      if (!isKunciKonten(b.kunci)) continue;
      const cek = skemaUntuk(b.kunci).safeParse(b.isi);
      if (cek.success) Object.assign(hasil, { [b.kunci]: cek.data });
    }
  } catch (err) {
    console.error('[situs] gagal membaca konten, memakai bawaan:', err);
  }
  return hasil;
}

/** Memvalidasi lalu menyimpan satu bagian. Nilai yang disimpan adalah hasil validasi (sudah bersih dari tag HTML). */
export async function simpanKontenSitus(db: Db, kunci: string, nilai: unknown, pelaku: Peran): Promise<HasilSitus> {
  if (!isKunciKonten(kunci)) return { ok: false, alasan: 'Bagian ini tidak dikenal.' };
  const cek = skemaUntuk(kunci).safeParse(nilai);
  if (!cek.success) return { ok: false, alasan: cek.error.issues[0]?.message ?? 'Isian belum benar.' };
  const sekarang = new Date();
  try {
    await db
      .insert(kontenSitus)
      .values({ kunci, isi: cek.data, diperbarui: sekarang, diperbaruiOleh: pelaku })
      .onConflictDoUpdate({
        target: kontenSitus.kunci,
        set: { isi: cek.data, diperbarui: sekarang, diperbaruiOleh: pelaku },
      });
  } catch (err) {
    console.error('[situs] gagal menyimpan konten:', err);
    return { ok: false, alasan: 'Perubahan belum tersimpan. Coba lagi.' };
  }
  await catatAudit(db, { peran: pelaku, aksi: 'ubah_situs', objek: 'konten_situs', objekId: kunci });
  return { ok: true };
}
