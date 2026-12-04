import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JudulKata } from '@/components/publik/JudulKata';
import { ambilKaryaDetail } from '@/fitur/publik/layanan';
import { kelasCover } from '@/lib/cover-karya';
import { dbTunggal } from '@/lib/db/tunggal';
import { urlDbWajib } from '@/lib/db/url';
import '@/components/publik/karya.css';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const k = await ambilKaryaDetail(dbTunggal(urlDbWajib()), id);
  return { title: k ? `${k.judul} · Karya Pelajar` : 'Karya tidak ditemukan' };
}

export default async function HalamanDetailKarya({ params }: Props) {
  const { id } = await params;
  const k = await ambilKaryaDetail(dbTunggal(urlDbWajib()), id);
  if (!k) notFound();

  return (
    <article className="karya-detail">
      <Link href="/karya" className="kembali">← Karya Pelajar</Link>
      <p className="kicker" style={{ marginTop: 14 }}>{k.jenis === 'tulisan' ? 'Tulisan pelajar' : 'Desain pelajar'}</p>
      <JudulKata teks={k.judul} />
      <p className="kd-meta">
        Oleh {k.oleh} · {k.tanggalTampil}
        {k.jenis === 'tulisan' ? ` · ${k.menitBaca} menit baca` : ''}
      </p>

      {k.jenis === 'tulisan' ? (
        <>
          {k.gambar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={k.gambar} alt="" className="kd-gambar" />
          ) : (
            <div className={`kover ${kelasCover(k.id)}`} aria-hidden="true" />
          )}
          <div className="kd-isi">
            {k.paragraf.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </>
      ) : (
        <>
          {k.gambar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={k.gambar} alt={`Desain: ${k.judul}`} className="kd-gambar" />
          )}
          {k.paragraf.length > 0 && (
            <section className="kd-cerita">
              <h2>Cerita di balik desain</h2>
              {k.paragraf.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          )}
        </>
      )}

      <div className="kd-cta">
        <b>Punya karya sendiri?</b>
        <p className="muted" style={{ margin: '4px 0 12px' }}>Tulisan dan desain pelajar Sumut diseleksi redaksi, lalu terbit di sini.</p>
        <Link href="/kirim-karya" className="btn">Kirim karya</Link>
      </div>
    </article>
  );
}
