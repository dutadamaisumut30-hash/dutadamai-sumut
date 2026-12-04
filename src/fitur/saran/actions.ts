'use server';

// Server action kotak saran. Hanya aktif jika BACKEND_SIAP true.
import { dbTunggal } from '@/lib/db/tunggal';
import { kunciDariEnv } from '@/lib/kripto-kontak';
import { BACKEND_SIAP, PESAN_BELUM_TERSAMBUNG } from '@/lib/status-sistem';
import { cekTurnstile } from '@/lib/turnstile';
import { ambilIp, izinkan, kunciIp } from '@/lib/batas-laju';
import { layananKirimSaran, type HasilSaran } from './layanan';
import { harusDibuang } from '@/lib/jebakan';
import { after } from 'next/server';
import { ambilTeksInput, kirimNotifikasi } from '@/lib/email';

export type { HasilSaran };

export async function kirimSaran(input: unknown, turnstile = ''): Promise<HasilSaran> {
  if (!BACKEND_SIAP) return { ok: false, pesan: PESAN_BELUM_TERSAMBUNG };
  const url = process.env.DATABASE_URL;
  const kunciRaw = process.env.KONTAK_ENCRYPTION_KEY;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!url || !kunciRaw || !secret) return { ok: false, pesan: 'Server belum dikonfigurasi. Hubungi tim IT.' };

  const ip = await ambilIp();
  if (harusDibuang(ip, input)) return { ok: true };
  if (!izinkan(kunciIp(ip, 'kirim_saran'), 10, 10 * 60_000)) {
    return { ok: false, pesan: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' };
  }

  const hasil = await layananKirimSaran(input, { turnstile, ip }, {
    db: dbTunggal(url),
    kunci: kunciDariEnv(kunciRaw),
    secretTurnstile: secret,
    cekTurnstile,
  });
  if (hasil.ok) {
    after(() => kirimNotifikasi({
      subjek: 'Saran baru di Kotak Saran',
      baris: [`Kategori: ${ambilTeksInput(input, 'kategori', 60)}`, 'Tinjau di ruang redaksi > Kotak saran. Kontak pengirim hanya ada di sana.'],
    }));
  }
  return hasil;
}
