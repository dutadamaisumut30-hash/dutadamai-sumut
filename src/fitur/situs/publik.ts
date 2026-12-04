import { dbTunggal } from '@/lib/db/tunggal';
import { KONTEN_BAWAAN, type KontenSitus } from './konten';
import { ambilKontenSitus } from './layanan';

/** Konten situs untuk halaman publik. Tanpa DATABASE_URL (mis. saat build), pakai nilai bawaan. */
export async function muatKontenSitus(): Promise<KontenSitus> {
  const url = process.env.DATABASE_URL;
  if (!url) return KONTEN_BAWAAN;
  return ambilKontenSitus(dbTunggal(url));
}
