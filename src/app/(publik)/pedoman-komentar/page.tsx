import Link from 'next/link';
import { muatKontenSitus } from '@/fitur/situs/publik';

export const metadata = { title: 'Pedoman komentar' };

export default async function HalamanPedoman() {
  const { pedoman_komentar: h } = await muatKontenSitus();
  return (
    <section className="narrow">
      <h1>{h.judul}</h1>
      {h.peringatan && <div className="warn">{h.peringatan}</div>}
      {h.paragraf.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <p>
        <Link href="/lapor" style={{ color: 'var(--accent)' }}>Lapor konten</Link>
      </p>
    </section>
  );
}
