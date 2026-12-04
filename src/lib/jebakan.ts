// Jebakan untuk bot dan oknum iseng.
// 1) Kolom umpan tersembunyi di formulir publik: manusia tidak melihatnya, bot biasanya mengisinya.
// 2) Alamat umpan (wp-admin, .env, phpmyadmin, dst.) yang memancing pemindai otomatis.
// Siapa pun yang kena ditandai "penyusup" selama 30 menit: kirimannya diterima pura-pura berhasil, tapi dibuang diam-diam.
// IP tidak disimpan mentah (HMAC lewat kunciIp), dan IP yang tidak diketahui tidak pernah ditandai agar pengguna lain tidak ikut kena.
import { kunciIp } from './batas-laju';

const DURASI_MS = 30 * 60_000;
const tanda = new Map<string, number>();

export { NAMA_UMPAN, alamatUmpan } from './umpan-pola';

export function tandaiPenyusup(ip: string, sekarang = Date.now()): void {
  if (!ip || ip === 'tidak-diketahui') return;
  tanda.set(kunciIp(ip, 'penyusup'), sekarang + DURASI_MS);
  if (tanda.size > 10000) for (const [k, s] of tanda) if (s < sekarang) tanda.delete(k);
}

export function penyusup(ip: string, sekarang = Date.now()): boolean {
  if (!ip || ip === 'tidak-diketahui') return false;
  const s = tanda.get(kunciIp(ip, 'penyusup'));
  return s !== undefined && s > sekarang;
}

/** true jika kolom umpan terisi (hanya bot yang mengisinya). */
export function umpanTerisi(input: unknown): boolean {
  if (!input || typeof input !== 'object') return false;
  const v = (input as Record<string, unknown>).situs;
  return typeof v === 'string' && v.trim().length > 0;
}

/** Dipanggil di awal setiap server action publik. true = kiriman harus dibuang diam-diam. */
export function harusDibuang(ip: string, input: unknown): boolean {
  if (umpanTerisi(input)) {
    tandaiPenyusup(ip);
    console.warn('[jebakan] kolom umpan terisi, kiriman dibuang');
    return true;
  }
  return penyusup(ip);
}

