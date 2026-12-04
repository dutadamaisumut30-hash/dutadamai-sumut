import { z } from 'zod';

/**
 * Membuang tag HTML dari teks kiriman pengguna. React sudah mencegah tag dijalankan (aman dari XSS),
 * tapi tanpa ini tag tetap tampil mentah dan jelek, misalnya "<b>Medan</b>".
 * Isi <script>/<style> ikut dibuang. Tanda "<" biasa (mis. "3 < 5") tetap utuh.
 */
export function buangTag(teks: string): string {
  return teks
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?[a-zA-Z!][^<>]*>/g, '')
    .replace(/[ \t]{2,}/g, ' ');
}

/** Bungkus skema teks zod supaya tag HTML dibuang sebelum divalidasi. */
export function tanpaTag<T extends z.ZodTypeAny>(skema: T) {
  return z.preprocess((v) => (typeof v === 'string' ? buangTag(v) : v), skema);
}
