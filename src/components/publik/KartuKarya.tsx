import Link from 'next/link';
import type { KaryaContoh } from '@/lib/data-contoh';
import { kelasCover } from '@/lib/cover-karya';
import './karya.css';

export function KartuKarya({ k }: { k: KaryaContoh }) {
  const href = `/karya/${k.id}`;
  if (k.jenis === 'tulisan') {
    return (
      <article className="card">
        <Link href={href} className="karya-kartu" aria-label={`Baca tulisan: ${k.judul}`}>
          {k.gambar ? (
            <div className="kover kover-foto" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={k.gambar} alt="" loading="lazy" />
              <span className="kover-jenis">Tulisan</span>
            </div>
          ) : (
            <div className={`kover ${kelasCover(k.id)}`} aria-hidden="true">
              <span className="kover-jenis">Tulisan</span>
            </div>
          )}
          <div className="kk-isi">
            <h3>{k.judul}</h3>
            <p className="kk-kutip">{k.kutipan ?? ''}</p>
            <p className="kk-meta">
              {k.oleh}
              {k.menitBaca ? ` · ${k.menitBaca} menit baca` : ''} · <span className="kk-baca">Baca →</span>
            </p>
          </div>
        </Link>
      </article>
    );
  }
  return (
    <article className="card">
      <Link href={href} className="karya-kartu" aria-label={`Lihat desain: ${k.judul}`}>
        {k.gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={k.gambar} alt={`Desain: ${k.judul}`} loading="lazy" className="kk-gambar" />
        ) : (
          <div className={`kover ${kelasCover(k.id)}`} aria-hidden="true">
            <span className="kover-jenis">Desain</span>
          </div>
        )}
        <div className="kk-isi">
          <h3>{k.judul}</h3>
          <p className="kk-meta">
            oleh {k.oleh} · <span className="kk-baca">Lihat →</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
