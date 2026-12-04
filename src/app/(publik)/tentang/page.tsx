import Link from 'next/link';
import { JudulKata } from '@/components/publik/JudulKata';
import { muatKontenSitus } from '@/fitur/situs/publik';

export const metadata = { title: 'Tentang' };

export default async function HalamanTentang() {
  const { tentang: t } = await muatKontenSitus();
  return (
    <section>
      <div className="kicker">{t.kicker}</div>
      <JudulKata teks={t.judul} />
      <p style={{ fontSize: 18, maxWidth: 720 }}>{t.lead}</p>
      <div className="grid3" style={{ marginTop: 20 }}>
        {t.kartu.map((k) => (
          <div key={k.judul} className="card pad">
            <h3>{k.judul}</h3>
            <p className="muted">{k.teks}</p>
          </div>
        ))}
      </div>
      {t.misi && (
        <p style={{ marginTop: 20 }}>
          {t.misi} <Link href="/kotak-saran">Kotak Saran</Link> · <Link href="/pedoman-komentar">Pedoman komentar</Link> · <Link href="/kontak">Kontak</Link>
        </p>
      )}
      {t.catatan && <p className="muted">{t.catatan}</p>}
    </section>
  );
}
