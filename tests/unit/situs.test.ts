import { describe, expect, it } from 'vitest';
import { KONTEN_BAWAAN, KUNCI_KONTEN, skemaTautan, skemaTentang, skemaUntuk } from '@/fitur/situs/konten';
import { alamatNotifikasi, ambilTeksInput, kirimNotifikasi, susunEmail } from '@/lib/email';
import { bolehAksi } from '@/lib/izin';

describe('konten situs', () => {
  it('nilai bawaan lolos validasi untuk semua bagian', () => {
    for (const k of KUNCI_KONTEN) {
      expect(skemaUntuk(k).safeParse(KONTEN_BAWAAN[k]).success).toBe(true);
    }
  });

  it('menolak tautan berbahaya, protokol-relatif, dan alamat dengan spasi', () => {
    expect(skemaTautan.safeParse({ label: 'x', href: 'javascript:alert(1)' }).success).toBe(false);
    expect(skemaTautan.safeParse({ label: 'x', href: '//contoh.id' }).success).toBe(false);
    expect(skemaTautan.safeParse({ label: 'x', href: 'http://contoh.id' }).success).toBe(false);
    expect(skemaTautan.safeParse({ label: 'x', href: '/a b' }).success).toBe(false);
    expect(skemaTautan.safeParse({ label: 'x', href: '' }).success).toBe(false);
    expect(skemaTautan.safeParse({ label: 'x', href: '/karya' }).success).toBe(true);
    expect(skemaTautan.safeParse({ label: 'x', href: 'https://contoh.id/a' }).success).toBe(true);
  });

  it('membuang tag HTML dari teks sebelum disimpan', () => {
    const cek = skemaTentang.safeParse({ ...KONTEN_BAWAAN.tentang, judul: '<b>Halo</b> <script>x</script>' });
    expect(cek.success).toBe(true);
    if (cek.success) expect(cek.data.judul).toBe('Halo');
  });

  it('hanya Admin yang boleh mengubah isi situs', () => {
    expect(bolehAksi('admin', 'kelola_situs')).toBe(true);
    expect(bolehAksi('editor', 'kelola_situs')).toBe(false);
    expect(bolehAksi('dkv', 'kelola_situs')).toBe(false);
  });
});

describe('notifikasi email', () => {
  it('membaca daftar penerima dan membuang alamat yang tidak valid', () => {
    expect(alamatNotifikasi({ EMAIL_NOTIFIKASI: 'a@contoh.id, rusak, b@contoh.id ' } as unknown as NodeJS.ProcessEnv)).toEqual(['a@contoh.id', 'b@contoh.id']);
  });

  it('menyusun subjek tanpa baris baru dan tanpa data kontak', () => {
    const { subjek, teks } = susunEmail({ subjek: 'Karya\nbaru', baris: ['Kode lacak: K-1'] });
    expect(subjek).toBe('[DutaDamai] Karya baru');
    expect(teks).toContain('Kode lacak: K-1');
    expect(teks).toContain('Kontak pengirim tidak disertakan');
  });

  it('dilewati tanpa SMTP dan tidak melempar error', async () => {
    const asli = process.env.SMTP_HOST;
    delete process.env.SMTP_HOST;
    try {
      expect(await kirimNotifikasi({ subjek: 'x', baris: [] })).toBe('dilewati');
    } finally {
      if (asli !== undefined) process.env.SMTP_HOST = asli;
    }
  });

  it('mengambil teks input dengan aman', () => {
    expect(ambilTeksInput({ judul: 'Halo\nDunia' }, 'judul')).toBe('Halo Dunia');
    expect(ambilTeksInput(null, 'judul')).toBe('');
    expect(ambilTeksInput({ judul: 5 }, 'judul')).toBe('');
  });
});
