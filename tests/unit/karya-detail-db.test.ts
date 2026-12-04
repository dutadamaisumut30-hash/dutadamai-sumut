import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, describe, expect, it } from 'vitest';
import * as s from '@/lib/db/schema';
import { ambilKaryaDetail } from '@/fitur/publik/layanan';
import { kelasCover } from '@/lib/cover-karya';

describe('detail karya pelajar', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let db: any;
  let idTerbit = '';
  let idAntre = '';

  beforeAll(async () => {
    db = drizzle(new PGlite(), { schema: s });
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') });
    const [a] = await db.insert(s.karya).values({ kodeLacak: 'K-AAAA', jenis: 'desain', judul: 'Poster damai', isi: 'Warna hijau berarti tumbuh.\n\nDibuat dengan Canva.', oleh: 'anakmedan', tahap: 'terbit' }).returning({ id: s.karya.id });
    const [b] = await db.insert(s.karya).values({ kodeLacak: 'K-BBBB', jenis: 'tulisan', judul: 'Belum lolos', isi: 'Isi', oleh: 'x', tahap: 'antrean' }).returning({ id: s.karya.id });
    idTerbit = a.id;
    idAntre = b.id;
  });

  it('menampilkan karya terbit lengkap dengan cerita di balik desain', async () => {
    const k = await ambilKaryaDetail(db, idTerbit);
    expect(k?.judul).toBe('Poster damai');
    expect(k?.paragraf).toHaveLength(2);
    expect(JSON.stringify(k)).not.toMatch(/kontak/i);
  });

  it('menolak karya yang belum terbit dan id yang bukan UUID', async () => {
    expect(await ambilKaryaDetail(db, idAntre)).toBeNull();
    expect(await ambilKaryaDetail(db, 'bukan-uuid')).toBeNull();
  });

  it('warna cover selalu sama untuk id yang sama', () => {
    expect(kelasCover('abc')).toBe(kelasCover('abc'));
    expect(kelasCover('abc')).toMatch(/^kover-[0-5]$/);
  });
});

describe('cover karya tulisan', () => {
  // PNG 1x1 valid
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

  it('menolak cover untuk desain, berkas bukan gambar, dan karya yang tidak ada', async () => {
    const { unggahCoverKarya } = await import('@/fitur/karya/cover');
    const db = drizzle(new PGlite(), { schema: s });
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') });
    const [d] = await db.insert(s.karya).values({ kodeLacak: 'K-DDDD', jenis: 'desain', judul: 'D', oleh: 'x', tahap: 'antrean' }).returning({ id: s.karya.id });
    const [t] = await db.insert(s.karya).values({ kodeLacak: 'K-TTTT', jenis: 'tulisan', judul: 'T', isi: 'isi', oleh: 'x', tahap: 'antrean' }).returning({ id: s.karya.id });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dbx = db as any;
    expect((await unggahCoverKarya(dbx, { karyaId: d.id, nama: 'a.png', mime: 'image/png', isi: png, peran: 'editor' })).ok).toBe(false);
    expect((await unggahCoverKarya(dbx, { karyaId: t.id, nama: 'a.txt', mime: 'text/plain', isi: Buffer.from('halo'), peran: 'editor' })).ok).toBe(false);
    expect((await unggahCoverKarya(dbx, { karyaId: '00000000-0000-0000-0000-000000000000', nama: 'a.png', mime: 'image/png', isi: png, peran: 'editor' })).ok).toBe(false);
  });
});
