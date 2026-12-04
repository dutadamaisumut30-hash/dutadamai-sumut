import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { bolehAksi, PERAN, type Peran } from '@/lib/izin';
import { dbTunggal } from '@/lib/db/tunggal';
import { berkas } from '@/lib/db/schema';
import { bacaBerkas } from '@/lib/penyimpanan';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const sesi = await auth.api.getSession({ headers: await headers() });
  const peran = sesi?.user.peran as string | null | undefined;
  if (!peran || !(PERAN as readonly string[]).includes(peran) || !bolehAksi(peran as Peran, 'unggah_desain')) {
    return new Response('Tidak diizinkan.', { status: 403 });
  }

  const url = process.env.DATABASE_URL;
  if (!url) return new Response('Server belum dikonfigurasi.', { status: 500 });

  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return new Response('Tidak ditemukan.', { status: 404 });
  try {
    const [b] = await dbTunggal(url)
      .select({ lokasi: berkas.lokasi, jenisMime: berkas.jenisMime, namaAsli: berkas.namaAsli, karyaId: berkas.karyaId })
      .from(berkas)
      .where(eq(berkas.id, id));
    if (!b) return new Response('Tidak ditemukan.', { status: 404 });
    // Berkas karya pelajar yang belum terbit hanya untuk Editor dan Admin (yang menyeleksi), bukan DKV.
    if (b.karyaId && !bolehAksi(peran as Peran, 'seleksi_karya')) return new Response('Tidak diizinkan.', { status: 403 });

    const isi = await bacaBerkas(b.lokasi);
    return new Response(new Uint8Array(isi), {
      headers: {
        'Content-Type': b.jenisMime,
        // PDF selalu diunduh, tidak dibuka di tab situs. Gambar boleh tampil, tapi dalam sandbox tanpa skrip.
        'Content-Disposition': `${b.jenisMime === 'application/pdf' ? 'attachment' : 'inline'}; filename="${encodeURIComponent(b.namaAsli)}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new Response('Tidak ditemukan.', { status: 404 });
  }
}
