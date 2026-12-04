import Link from 'next/link';
import './not-found.css';

const KALIMAT = [
  'Aduh, kamu kejauhan nih explorenya.',
  'Wah, jalannya buntu. Bahkan GPS pun bingung.',
  'Halaman ini sedang liburan ke Danau Toba.',
  'Kamu menemukan ruang kosong. Sayangnya tidak ada harta karun di sini.',
];

export default function NotFound() {
  const kalimat = KALIMAT[Math.floor(Math.random() * KALIMAT.length)];
  return (
    <main className="narrow nf" style={{ textAlign: 'center', paddingTop: 60, paddingBottom: 60 }}>
      <div className="nf-angka" aria-hidden="true">
        <span>4</span>
        <span className="nf-cincin" />
        <span>4</span>
      </div>
      <div className="kicker">Halaman tidak ditemukan</div>
      <h1>{kalimat}</h1>
      <p className="muted">Balik yuk, klik tombol ini aja biar cepat sampai rumah.</p>
      <Link className="btn" href="/">Pulang ke Beranda</Link>
      <p style={{ marginTop: 14 }}>
        <Link href="/cari" className="kembali">Atau cari tulisan yang kamu maksud</Link>
      </p>
    </main>
  );
}
