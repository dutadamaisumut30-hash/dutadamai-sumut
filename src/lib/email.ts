// Notifikasi email ke tim saat ada kiriman baru (karya, komentar, saran, laporan), lewat SMTP.
// Tanpa SMTP_HOST atau EMAIL_NOTIFIKASI, notifikasi dilewati dan kiriman tetap tersimpan.
// Isi email sengaja tanpa data kontak pengirim: data itu hanya dilihat di ruang redaksi.
import nodemailer from 'nodemailer';

export interface Notifikasi {
  subjek: string;
  baris: string[];
}

export function alamatNotifikasi(env: NodeJS.ProcessEnv = process.env): string[] {
  return (env.EMAIL_NOTIFIKASI ?? '')
    .split(',')
    .map((a) => a.trim())
    .filter((a) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a));
}

export function susunEmail(n: Notifikasi): { subjek: string; teks: string } {
  const subjek = ('[DutaDamai] ' + n.subjek).replace(/[\r\n]+/g, ' ').slice(0, 200);
  const teks = [...n.baris, '', 'Pesan otomatis dari situs. Kontak pengirim tidak disertakan; lihat di ruang redaksi.'].join('\n');
  return { subjek, teks };
}

/** Tidak pernah melempar error. Kegagalan hanya dicatat, supaya kiriman pengguna tidak ikut gagal. */
export async function kirimNotifikasi(n: Notifikasi): Promise<'terkirim' | 'dilewati' | 'gagal'> {
  const env = process.env;
  const ke = alamatNotifikasi(env);
  if (!env.SMTP_HOST || ke.length === 0) return 'dilewati';
  const port = Number(env.SMTP_PORT) || 465;
  try {
    const kurir = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS ?? '' } : undefined,
    });
    const { subjek, teks } = susunEmail(n);
    await kurir.sendMail({ from: env.EMAIL_DARI || env.SMTP_USER, to: ke, subject: subjek, text: teks });
    return 'terkirim';
  } catch (err) {
    console.error('[email] gagal mengirim notifikasi:', err);
    return 'gagal';
  }
}

/** Teks pendek dari input formulir yang belum divalidasi. Hanya untuk isi notifikasi, bukan untuk disimpan. */
export function ambilTeksInput(input: unknown, kunci: string, maks = 120): string {
  if (typeof input !== 'object' || input === null) return '';
  const v = (input as Record<string, unknown>)[kunci];
  return typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').slice(0, maks) : '';
}
