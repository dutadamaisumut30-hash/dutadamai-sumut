import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, describe, expect, it } from 'vitest';
import * as s from '@/lib/db/schema';
import { KONTEN_BAWAAN } from '@/fitur/situs/konten';
import { ambilKontenSitus, simpanKontenSitus } from '@/fitur/situs/layanan';

describe('isi situs di database', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let db: any;

  beforeAll(async () => {
    db = drizzle(new PGlite(), { schema: s });
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') });
  });

  it('memakai nilai bawaan saat belum ada yang disimpan', async () => {
    expect(await ambilKontenSitus(db)).toEqual(KONTEN_BAWAAN);
  });

  it('menyimpan perubahan dan membacanya kembali', async () => {
    const hasil = await simpanKontenSitus(db, 'kontak', { ...KONTEN_BAWAAN.kontak, email: 'redaksi@contoh.id' }, 'admin');
    expect(hasil.ok).toBe(true);
    expect((await ambilKontenSitus(db)).kontak.email).toBe('redaksi@contoh.id');
  });

  it('menimpa baris yang sama tanpa membuat duplikat', async () => {
    expect((await simpanKontenSitus(db, 'kontak', { ...KONTEN_BAWAAN.kontak, email: 'b@contoh.id' }, 'admin')).ok).toBe(true);
    expect((await ambilKontenSitus(db)).kontak.email).toBe('b@contoh.id');
  });

  it('menolak menu berbahaya dan tidak mengubah yang sudah tersimpan', async () => {
    const menuBuruk = [{ label: 'Klik', href: 'javascript:alert(1)', kolom: [] }];
    const hasil = await simpanKontenSitus(db, 'menu_utama', menuBuruk, 'admin');
    expect(hasil.ok).toBe(false);
    expect((await ambilKontenSitus(db)).menu_utama).toEqual(KONTEN_BAWAAN.menu_utama);
  });

  it('menolak bagian yang tidak dikenal', async () => {
    expect((await simpanKontenSitus(db, 'tidak_ada', {}, 'admin')).ok).toBe(false);
  });

  it('menerima peringatan kosong untuk halaman privasi', async () => {
    const h = { ...KONTEN_BAWAAN.kebijakan_privasi, peringatan: '' };
    expect((await simpanKontenSitus(db, 'kebijakan_privasi', h, 'admin')).ok).toBe(true);
    expect((await ambilKontenSitus(db)).kebijakan_privasi.peringatan).toBe('');
  });
});
