// Mengosongkan semua konten sebelum pilot: tulisan, karya, komentar, saran, laporan, log audit, berkas unggahan,
// dan akun uji (*.uji@contoh.test). Yang DIPERTAHANKAN: struktur database, rubrik, dan akun nyata (non-uji).
// Opsi --tim ikut mengosongkan daftar anggota di halaman /tim.
//
//   npx tsx --env-file=.env scripts/kosongkan-data.ts                 (cek saja, tidak menghapus)
//   npx tsx --env-file=.env scripts/kosongkan-data.ts --hapus --yakin (benar-benar menghapus)
//
// Tidak bisa dibatalkan. Jalankan backup dulu jika ragu.
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { count, ilike } from 'drizzle-orm';
import { buatDb } from '../src/lib/db';
import * as s from '../src/lib/db/schema';

const urlDb = process.env.DATABASE_URL;
if (!urlDb) {
  console.error('DATABASE_URL belum diatur.');
  process.exit(1);
}
const url: string = urlDb;

async function main() {
  const hapus = process.argv.includes('--hapus') && process.argv.includes('--yakin');
  const ikutTim = process.argv.includes('--tim');
  const db = buatDb(url);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const hitung = async (t: any): Promise<number> => (await db.select({ n: count() }).from(t))[0].n;

  const akunUji = await db.select({ email: s.user.email }).from(s.user).where(ilike(s.user.email, '%.uji@contoh.test'));
  const semuaAkun: { email: string; peran: string | null }[] = await db.select({ email: s.user.email, peran: s.user.peran }).from(s.user);
  const akunNyata = semuaAkun.filter((a) => !a.email.endsWith('.uji@contoh.test'));
  const berkas = await db.select({ lokasi: s.berkas.lokasi }).from(s.berkas);

  console.log('Akan dihapus:');
  console.log(`  Tulisan      ${await hitung(s.tulisan)}`);
  console.log(`  Karya        ${await hitung(s.karya)}`);
  console.log(`  Komentar     ${await hitung(s.komentar)}`);
  console.log(`  Saran        ${await hitung(s.saran)}`);
  console.log(`  Laporan      ${await hitung(s.laporan)}`);
  console.log(`  Log audit    ${await hitung(s.logAudit)}`);
  console.log(`  Berkas       ${berkas.length} (beserta filenya di folder penyimpanan)`);
  console.log(`  Akun uji     ${akunUji.length}: ${akunUji.map((a: { email: string }) => a.email).join(', ') || '-'}`);
  console.log(`  Anggota tim  ${ikutTim ? await hitung(s.anggotaTim) : 'tidak (tambahkan --tim untuk ikut dihapus)'}`);
  console.log('Dipertahankan:');
  console.log(`  Rubrik       ${await hitung(s.rubrik)}`);
  console.log(`  Akun nyata   ${akunNyata.map((a: { email: string; peran: string | null }) => `${a.email} (${a.peran})`).join(', ') || '-'}`);

  if (!hapus) {
    console.log('\nBelum ada yang dihapus. Untuk menghapus: tambahkan --hapus --yakin');
    process.exit(0);
  }
  if (akunNyata.length === 0) {
    console.error('Dibatalkan: tidak ada akun nyata yang tersisa. Buat akun Admin dulu (scripts/buat-akun.ts) agar tetap bisa login.');
    process.exit(1);
  }

  await db.transaction(async (tx) => {
    await tx.delete(s.komentar);
    await tx.delete(s.berkas);
    await tx.delete(s.tulisan);
    await tx.delete(s.karya);
    await tx.delete(s.saran);
    await tx.delete(s.laporan);
    await tx.delete(s.logAudit);
    if (ikutTim) await tx.delete(s.anggotaTim);
    await tx.delete(s.user).where(ilike(s.user.email, '%.uji@contoh.test'));
  });

  const folder = process.env.PENYIMPANAN_DIR || path.join(process.cwd(), 'penyimpanan');
  let file = 0;
  for (const b of berkas) {
    if (!/^[0-9a-f-]{36}\.(png|jpg|pdf)$/.test(b.lokasi)) continue;
    await unlink(path.join(folder, b.lokasi)).then(() => file++).catch(() => undefined);
  }
  console.log(`\nSelesai. Database dikosongkan dan ${file} file unggahan dihapus. Jalankan juga scripts/bersihkan-penyimpanan.ts --hapus untuk sisa file yatim.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
