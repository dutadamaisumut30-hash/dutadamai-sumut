'use server';

import { dbTunggal } from '@/lib/db/tunggal';
import { urlDbWajib } from '@/lib/db/url';
import { gerbangAksi } from '@/lib/gerbang-aksi';
import type { KontenSitus } from './konten';
import { ambilKontenSitus, simpanKontenSitus, type HasilSitus } from './layanan';

const PESAN_TOLAK = 'Isi situs hanya bisa diubah Admin.';

export async function muatKontenAdmin(): Promise<KontenSitus> {
  const g = await gerbangAksi('kelola_situs', PESAN_TOLAK);
  if (!g.ok) throw new Error(g.alasan);
  return ambilKontenSitus(dbTunggal(urlDbWajib()));
}

export async function simpanKontenAksi(kunci: string, nilai: unknown): Promise<HasilSitus> {
  const g = await gerbangAksi('kelola_situs', PESAN_TOLAK);
  if (!g.ok) return { ok: false, alasan: g.alasan };
  return simpanKontenSitus(dbTunggal(urlDbWajib()), kunci, nilai, g.peran);
}
