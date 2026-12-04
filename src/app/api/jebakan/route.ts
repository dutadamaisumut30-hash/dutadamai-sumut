import { ambilIp } from '@/lib/batas-laju';
import { tandaiPenyusup } from '@/lib/jebakan';

// Halaman jebakan untuk pemindai dan oknum iseng. Semua yang datang ke sini ditandai penyusup selama 30 menit,
// sehingga kiriman formulirnya dibuang diam-diam. Tidak ada data asli di sini; semua isinya palsu dan jenaka.
const tidur = (ms: number) => new Promise((r) => setTimeout(r, ms));

const HEADER_DASAR = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

const ENV_PALSU = `# Selamat! Kamu menemukan berkas rahasia paling tidak rahasia se-Sumatera Utara.
APP_NAME=duta-damai-jebakan
DB_HOST=127.0.0.1
DB_USER=root_beer
DB_PASSWORD=coba-tebak-lagi-ya-kak
SECRET_KEY=ini-bukan-kunci-ini-pantun
AWS_ACCESS_KEY_ID=AKIA-BUKAN-PUNYAMU-0000
AWS_SECRET_ACCESS_KEY=jalan-jalan-ke-kota-medan/jangan-lupa-beli-bika/kalau-mau-membobol-website/mending-belajar-coding-saja
ADMIN_PASSWORD=kamu-sedang-diawasi-kucing-redaksi
# Kunjunganmu sudah dicatat. Yuk, pakai skill-mu untuk hal yang baik: dutadamai, bukan duta-dobrak.
`;

const SQL_PALSU = `-- Cadangan database (palsu)
-- Isinya cuma resep kopi, maaf ya.
CREATE TABLE resep (nama TEXT, catatan TEXT);
INSERT INTO resep VALUES ('Kopi Sidikalang', 'Seduh pelan-pelan, sama seperti berpikir sebelum meretas.');
INSERT INTO resep VALUES ('Teh Manis', 'Manisnya pas, tidak seperti niatmu.');
-- Akses ini tercatat. Salam damai dari Sumut.
`;

const GIT_PALSU = `[core]
\trepositoryformatversion = 0
[remote "origin"]
\turl = https://contoh.invalid/repo-yang-tidak-pernah-ada.git
# Mau lihat kode kami? Daftar jadi relawan DKV saja, lebih seru.
`;

function halamanLogin(pesan: string): string {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Panel Kontrol Server</title>
<style>body{font:15px system-ui,sans-serif;background:#1d2327;color:#ddd;display:grid;place-items:center;min-height:100vh;margin:0}
form{background:#2c3338;padding:28px;border-radius:8px;width:300px}h1{font-size:18px;margin:0 0 14px}
input{width:100%;box-sizing:border-box;padding:9px;margin:4px 0 12px;border:1px solid #555;border-radius:4px;background:#111;color:#eee}
button{width:100%;padding:10px;border:0;border-radius:4px;background:#2271b1;color:#fff;font-weight:700}
.p{background:#5a1d1d;padding:8px 10px;border-radius:4px;margin-bottom:12px;font-size:13px}</style></head>
<body><form method="post"><h1>Panel Kontrol Server</h1>${pesan ? `<div class="p">${pesan}</div>` : ''}
<label>Nama pengguna<input name="log" autocomplete="off"></label><label>Kata sandi<input name="pwd" type="password"></label>
<button>Masuk</button></form></body></html>`;
}

const LELUCON = [
  'Kata sandi salah. Coba lagi, siapa tahu hoki.',
  'Masih salah. Server sedang memikirkan hidupnya, mohon tunggu lebih lama.',
  'Salah lagi. Petunjuk: kata sandinya adalah kejujuran.',
  'Akun dikunci 999 tahun. Sambil menunggu, baca tulisan damai di beranda, ya.',
  'Hampir benar! (Tidak, bohong.)',
];

function jenis(j: string): 'env' | 'git' | 'sql' | 'login' {
  if (/\.env/i.test(j)) return 'env';
  if (/\.git|\.svn/i.test(j)) return 'git';
  if (/\.sql|backup|dump/i.test(j)) return 'sql';
  return 'login';
}

async function tangani(req: Request, post: boolean) {
  const ip = await ambilIp();
  tandaiPenyusup(ip);
  const u = new URL(req.url);
  // Setelah rewrite, req.url bisa berisi alamat asli (mis. /.env) atau /api/jebakan?j=...
  const j = u.searchParams.get('j') ?? u.pathname;
  console.warn(`[jebakan] ${post ? 'POST' : 'GET'} ${j.slice(0, 80)}`);
  // Perlambat penyerang (tarpit). Murah untuk server karena hanya menunggu.
  await tidur(post ? 4000 : 1200);

  const k = jenis(j);
  if (k === 'env') return new Response(ENV_PALSU, { headers: { ...HEADER_DASAR, 'Content-Type': 'text/plain; charset=utf-8' } });
  if (k === 'git') return new Response(GIT_PALSU, { headers: { ...HEADER_DASAR, 'Content-Type': 'text/plain; charset=utf-8' } });
  if (k === 'sql') return new Response(SQL_PALSU, { headers: { ...HEADER_DASAR, 'Content-Type': 'text/plain; charset=utf-8' } });
  const pesan = post ? LELUCON[Math.floor(Math.random() * LELUCON.length)] : '';
  return new Response(halamanLogin(pesan), {
    headers: {
      ...HEADER_DASAR,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
    },
  });
}

export async function GET(req: Request) {
  return tangani(req, false);
}

export async function POST(req: Request) {
  // Isi kiriman tidak pernah dibaca atau disimpan.
  return tangani(req, true);
}
