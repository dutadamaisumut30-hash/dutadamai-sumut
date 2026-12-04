// Konten situs yang bisa diubah Admin: teks halaman, menu utama, dan footer.
// Nilai bawaan di sini dipakai sampai Admin menyimpan versinya sendiri, jadi situs tetap tampil tanpa data di database.
import { z } from 'zod';
import { tanpaTag } from '@/lib/bersih-teks';

export const KUNCI_KONTEN = ['tentang', 'kontak', 'pedoman_komentar', 'kebijakan_privasi', 'menu_utama', 'footer'] as const;
export type KunciKonten = (typeof KUNCI_KONTEN)[number];

export function isKunciKonten(x: string): x is KunciKonten {
  return (KUNCI_KONTEN as readonly string[]).includes(x);
}

// Teks dibersihkan dari tag HTML. Isian wajib diberi minimal 1 karakter.
const isiTeks = (maks: number, minimal = 0) =>
  tanpaTag(
    z
      .string()
      .trim()
      .min(minimal, minimal > 0 ? 'Isian ini wajib diisi.' : undefined)
      .max(maks, `Maksimal ${maks} karakter.`),
  );

// Tautan hanya boleh ke halaman di situs ini (diawali /, bukan //) atau ke https. Mencegah javascript: dan tautan luar yang tidak diinginkan.
const alamatAman = (h: string) =>
  ((h.startsWith('/') && !h.startsWith('//')) || /^https:\/\/\S+$/.test(h)) && !/[\s"'<>]/.test(h);

const skemaHref = z
  .string()
  .trim()
  .max(200, 'Alamat maksimal 200 karakter.')
  .refine(alamatAman, 'Alamat harus diawali / untuk halaman di situs ini, atau https://.');

export const skemaTautan = z.object({
  label: isiTeks(60, 1),
  href: skemaHref,
  ket: isiTeks(80).optional(),
});

export const skemaKolom = z.object({
  judul: isiTeks(40, 1),
  tautan: z.array(skemaTautan).max(12, 'Maksimal 12 tautan per kolom.'),
});

export const skemaMenuItem = z.object({
  label: isiTeks(40, 1),
  href: skemaHref,
  kolom: z.array(skemaKolom).max(4, 'Maksimal 4 kolom per menu.'),
});

export const skemaTentang = z.object({
  kicker: isiTeks(60, 1),
  judul: isiTeks(120, 1),
  lead: isiTeks(600, 1),
  kartu: z
    .array(z.object({ judul: isiTeks(80, 1), teks: isiTeks(240, 1) }))
    .min(1, 'Isi minimal satu kartu.')
    .max(6, 'Maksimal 6 kartu.'),
  misi: isiTeks(400),
  catatan: isiTeks(300),
});

export const skemaKontak = z.object({
  judul: isiTeks(80, 1),
  teks: isiTeks(600, 1),
  email: z
    .string()
    .trim()
    .max(120, 'Email maksimal 120 karakter.')
    .refine((e) => e === '' || z.string().email().safeParse(e).success, 'Format email belum benar.'),
});

export const skemaHalaman = z.object({
  judul: isiTeks(80, 1),
  paragraf: z.array(isiTeks(1200, 1)).min(1, 'Isi minimal satu paragraf.').max(20, 'Maksimal 20 paragraf.'),
  peringatan: isiTeks(300),
});

export const skemaFooter = z.object({
  merek: isiTeks(300, 1),
  kolom: z.array(skemaKolom).max(3, 'Maksimal 3 kolom di footer.'),
  tautanHukum: z.array(skemaTautan).max(6, 'Maksimal 6 tautan hukum.'),
  hak: isiTeks(120, 1),
});

export const SKEMA_KONTEN = {
  tentang: skemaTentang,
  kontak: skemaKontak,
  pedoman_komentar: skemaHalaman,
  kebijakan_privasi: skemaHalaman,
  menu_utama: z.array(skemaMenuItem).min(1, 'Isi minimal satu menu.').max(8, 'Maksimal 8 menu.'),
  footer: skemaFooter,
} satisfies Record<KunciKonten, z.ZodTypeAny>;

export type KontenSitus = {
  [K in KunciKonten]: z.output<(typeof SKEMA_KONTEN)[K]>;
};

export type MenuItem = KontenSitus['menu_utama'][number];
export type Kolom = MenuItem['kolom'][number];
export type Tautan = Kolom['tautan'][number];

export function skemaUntuk(kunci: KunciKonten): z.ZodTypeAny {
  return SKEMA_KONTEN[kunci];
}

export const KONTEN_BAWAAN: KontenSitus = {
  tentang: {
    kicker: 'Tentang kami',
    judul: 'Melawan kebencian dengan cerita baik',
    lead: 'DutaDamai Sumut adalah portal berita Duta Damai Sumatera Utara. Kami menulis, mendesain, dan membangun sendiri ruang untuk kabar baik dan karya anak muda Sumut.',
    kartu: [
      { judul: 'Menceritakan keberagaman Sumut', teks: 'Kisah nyata hidup berdampingan, dari kampung sampai sekolah.' },
      { judul: 'Literasi digital yang praktis', teks: 'Cara mengenali hoaks dan ujaran kebencian sebelum ikut menyebarkannya.' },
      { judul: 'Panggung untuk suara pelajar', teks: 'Pelajar bisa mengirim tulisan dan desain tanpa akun.' },
    ],
    misi: 'Misi kami: anti radikalisme dan terorisme lewat konten positif.',
    catatan: '',
  },
  kontak: {
    judul: 'Kontak',
    teks: 'Cara paling cepat untuk menghubungi redaksi adalah lewat Kotak Saran.',
    email: '',
  },
  pedoman_komentar: {
    judul: 'Pedoman komentar',
    paragraf: [
      'Santun, tanpa SARA, tanpa ujaran kebencian, tanpa data pribadi orang lain, dan tanpa promosi. Komentar yang melanggar tidak ditayangkan. Setiap komentar dibaca manusia sebelum tayang, target 24 jam.',
    ],
    peringatan: '',
  },
  kebijakan_privasi: {
    judul: 'Kebijakan privasi',
    paragraf: [
      'Tidak ada akun untuk pembaca atau pelajar. Yang kami simpan hanya yang kamu ketik sendiri di formulir.',
      'Kontak pengirim karya tidak ditampilkan ke publik dan disimpan terpisah dari karya.',
      'Kontak pengirim dihapus 30 hari setelah keputusan final, yaitu saat karya terbit atau ditolak. Untuk karya yang perlu revisi, kontak disimpan sampai kamu menutup karya atau 30 hari tanpa respons, mana yang lebih dulu.',
    ],
    peringatan: 'Teks ini masih menunggu persetujuan pembina dan pemeriksaan bagian hukum.',
  },
  menu_utama: [
    { label: 'Berita', href: '/', kolom: [] },
    {
      label: 'Rubrik',
      href: '/rubrik',
      kolom: [
        {
          judul: 'Rubrik',
          tautan: [
            { label: 'Cerita Sumut', href: '/rubrik/cerita-sumut' },
            { label: 'Opini Pelajar', href: '/rubrik/opini-pelajar' },
            { label: 'Profil Duta', href: '/rubrik/profil-duta' },
          ],
        },
        {
          judul: 'Lainnya',
          tautan: [
            { label: 'Tips Skill', href: '/rubrik/tips-skill' },
            { label: 'Di Balik Layar', href: '/rubrik/di-balik-layar' },
            { label: 'Semua rubrik', href: '/rubrik' },
          ],
        },
        {
          judul: 'Terbaru',
          tautan: [
            { label: 'Berita terbaru', href: '/' },
            { label: 'Cari tulisan', href: '/cari' },
          ],
        },
      ],
    },
    {
      label: 'Karya Pelajar',
      href: '/karya',
      kolom: [
        { judul: 'Jelajahi', tautan: [{ label: 'Galeri karya', href: '/karya', ket: 'Karya yang sudah terbit' }] },
        { judul: 'Ikut berkarya', tautan: [{ label: 'Kirim karya', href: '/kirim-karya', ket: 'Poster, tulisan, dan desain' }] },
      ],
    },
    { label: 'Tim', href: '/tim', kolom: [] },
    {
      label: 'Tentang',
      href: '/tentang',
      kolom: [
        {
          judul: 'Tentang kami',
          tautan: [
            { label: 'Tentang DutaDamai', href: '/tentang' },
            { label: 'Tim redaksi', href: '/tim' },
            { label: 'Kontak', href: '/kontak' },
          ],
        },
        {
          judul: 'Aturan',
          tautan: [
            { label: 'Pedoman komentar', href: '/pedoman-komentar' },
            { label: 'Kebijakan privasi', href: '/kebijakan-privasi' },
          ],
        },
        {
          judul: 'Bantuan',
          tautan: [
            { label: 'Kotak saran', href: '/kotak-saran' },
            { label: 'Lapor konten', href: '/lapor' },
          ],
        },
      ],
    },
  ],
  footer: {
    merek: 'DutaDamai Sumut adalah portal berita Duta Damai Sumatera Utara: kabar baik dan karya anak muda Sumut, dari gerakan melawan radikalisme dan terorisme lewat konten positif.',
    kolom: [
      {
        judul: 'Rubrik',
        tautan: [
          { label: 'Cerita Sumut', href: '/rubrik/cerita-sumut' },
          { label: 'Opini Pelajar', href: '/rubrik/opini-pelajar' },
          { label: 'Profil Duta', href: '/rubrik/profil-duta' },
          { label: 'Tips Skill', href: '/rubrik/tips-skill' },
          { label: 'Di Balik Layar', href: '/rubrik/di-balik-layar' },
        ],
      },
      {
        judul: 'Website',
        tautan: [
          { label: 'Tentang', href: '/tentang' },
          { label: 'Tim', href: '/tim' },
          { label: 'Karya Pelajar', href: '/karya' },
          { label: 'Kirim Karya', href: '/kirim-karya' },
        ],
      },
      {
        judul: 'Bantuan',
        tautan: [
          { label: 'Kotak Saran', href: '/kotak-saran' },
          { label: 'Pedoman komentar', href: '/pedoman-komentar' },
          { label: 'Kebijakan privasi', href: '/kebijakan-privasi' },
          { label: 'Lapor konten', href: '/lapor' },
          { label: 'Kontak', href: '/kontak' },
          { label: 'Masuk tim', href: '/masuk' },
        ],
      },
    ],
    tautanHukum: [
      { label: 'Kebijakan privasi', href: '/kebijakan-privasi' },
      { label: 'Kontak', href: '/kontak' },
    ],
    hak: '© 2026 Duta Damai Sumatera Utara',
  },
};
