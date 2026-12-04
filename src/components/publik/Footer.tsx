import Link from 'next/link';
import type { KontenSitus } from '@/fitur/situs/konten';

type Tautan = { label: string; href: string };

function Kolom({ judul, tautan }: { judul: string; tautan: Tautan[] }) {
  return (
    <div>
      <p className="fjudul">{judul}</p>
      <ul className="flist">
        {tautan.map((t) => (
          <li key={t.href + t.label}>
            <Link href={t.href}>{t.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ footer }: { footer: KontenSitus['footer'] }) {
  return (
    <footer className="site-footer">
      <div className="wrap fkisi">
        <div className="fmerek">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo-dutadamai-sumut.png" alt="DutaDamai Sumut" width={128} height={55} className="flogo" />
          <p>{footer.merek}</p>
        </div>
        {footer.kolom.map((k) => (
          <Kolom key={k.judul + k.tautan.length} judul={k.judul} tautan={k.tautan} />
        ))}
      </div>
      <div className="wrap fbawah">
        <p>{footer.hak}</p>
        <nav aria-label="Tautan hukum">
          {footer.tautanHukum.map((t) => (
            <Link key={t.href + t.label} href={t.href}>{t.label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
