// Membuat banyak akun tim sekaligus dari scripts/daftar-akun.json, dengan kata sandi acak yang kuat.
// Kata sandi hanya dicetak sekali di layar. Salin lalu bagikan lewat saluran pribadi, dan minta tiap orang menggantinya.
//
//   1. Salin scripts/daftar-akun.contoh.json menjadi scripts/daftar-akun.json lalu isi.
//   2. npx tsx --env-file=.env scripts/buat-akun-tim.ts
//
// Akun yang emailnya sudah ada dilewati. Untuk VPS, jalankan dengan DATABASE_URL milik VPS.
// Opsi --ulang: akun yang ada di daftar dihapus dulu lalu dibuat baru (kata sandi baru). Akun di luar daftar tidak disentuh.
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { and, eq, inArray, notInArray } from 'drizzle-orm';
import { buatDb } from '../src/lib/db';
import * as schema from '../src/lib/db/schema';
import { buatAuth } from '../src/lib/auth/konfigurasi';

interface Baris {
  email: string;
  nama: string;
  peran: string;
}

const url = process.env.DATABASE_URL;
if (!url || !/^postgres(ql)?:\/\/[^<>\s]+@[^<>\s]+\/\S+$/.test(url)) {
  console.error('DATABASE_URL belum diatur atau bukan alamat PostgreSQL yang valid. Jalankan dengan --env-file=.env');
  process.exit(1);
}

function sandiAcak(): string {
  // 18 karakter dari base64url: jauh di atas minimal 12, tanpa karakter yang membingungkan saat disalin.
  return randomBytes(14).toString('base64url');
}

async function main() {
  const berkas = path.join(process.cwd(), 'scripts', 'daftar-akun.json');
  let daftar: Baris[];
  try {
    daftar = JSON.parse(await readFile(berkas, 'utf8'));
  } catch {
    console.error('scripts/daftar-akun.json tidak ditemukan atau bukan JSON yang benar. Salin dari daftar-akun.contoh.json.');
    process.exit(1);
  }
  const salah = daftar.filter(
    (b) => !b.email?.includes('@') || !b.nama?.trim() || !(schema.PERAN_TIM as readonly string[]).includes(b.peran),
  );
  if (salah.length > 0) {
    console.error(`Baris tidak valid (email, nama, atau peran). Peran yang boleh: ${schema.PERAN_TIM.join(', ')}`);
    console.error(JSON.stringify(salah, null, 2));
    process.exit(1);
  }

  const db = buatDb(url as string);
  const auth = buatAuth({
    db,
    schema: schema as unknown as Record<string, unknown>,
    secret: process.env.BETTER_AUTH_SECRET ?? 'skrip-lokal-saja-minimal-32-karakter-0123456789',
    baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
    izinDaftar: true,
  });

  if (process.argv.includes('--ulang')) {
    const emailDaftar = daftar.map((b) => b.email);
    const adminLain = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(and(eq(schema.user.peran, 'admin'), notInArray(schema.user.email, emailDaftar)));
    if (adminLain.length === 0) {
      console.error('Dibatalkan: tidak ada Admin di luar daftar, jadi kamu bisa terkunci. Pertahankan satu akun Admin di luar daftar.');
      process.exit(1);
    }
    await db.delete(schema.user).where(inArray(schema.user.email, emailDaftar));
    console.log(`Akun lama di daftar dihapus (${emailDaftar.length} email). Admin di luar daftar: ${adminLain.length}.`);
  }

  const hasil: string[] = [];
  for (const b of daftar) {
    const ada = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, b.email));
    if (ada.length > 0) {
      hasil.push(`${b.email}\t${b.peran}\t(sudah ada, dilewati)`);
      continue;
    }
    const sandi = sandiAcak();
    try {
      await auth.api.signUpEmail({ body: { email: b.email, password: sandi, name: b.nama } });
      await db.update(schema.user).set({ peran: b.peran }).where(eq(schema.user.email, b.email));
      hasil.push(`${b.email}\t${b.peran}\t${sandi}`);
    } catch (err) {
      hasil.push(`${b.email}\t${b.peran}\tGAGAL: ${err instanceof Error ? err.message : err}`);
    }
  }
  console.log('\nemail\tperan\tkata sandi awal');
  console.log(hasil.join('\n'));
  console.log('\nSalin sekarang; kata sandi tidak ditampilkan lagi. Editor dan Admin wajib mengaktifkan 2FA saat login pertama di produksi.');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
