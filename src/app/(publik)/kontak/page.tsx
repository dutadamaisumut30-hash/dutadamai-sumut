import Link from 'next/link';
import { muatKontenSitus } from '@/fitur/situs/publik';

export const metadata = { title: 'Kontak' };

export default async function HalamanKontak() {
  const { kontak: k } = await muatKontenSitus();
  return (
    <section className="narrow">
      <h1>{k.judul}</h1>
      <p>{k.teks}</p>
      {k.email && (
        <p>
          <a href={`mailto:${k.email}`} style={{ color: 'var(--accent)' }}>{k.email}</a>
        </p>
      )}
      <p>
        <Link href="/kotak-saran" style={{ color: 'var(--accent)' }}>Buka Kotak Saran</Link>
      </p>
    </section>
  );
}
