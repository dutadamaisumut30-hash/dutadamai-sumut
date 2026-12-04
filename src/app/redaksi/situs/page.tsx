import Link from 'next/link';
import { wajibAksi } from '@/lib/sesi';
import { KelolaSitus } from '@/components/redaksi/KelolaSitus';
import { muatKontenAdmin } from '@/fitur/situs/actions';
import '../papan.css';

export const metadata = { title: 'Isi situs · Redaksi', robots: { index: false, follow: false } };

export default async function HalamanIsiSitus() {
  await wajibAksi('kelola_situs');
  const awal = await muatKontenAdmin();
  return (
    <main className="wrap" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div className="kicker">Ruang redaksi · admin</div>
      <p className="muted"><Link href="/redaksi/admin" className="kembali">← Admin redaksi</Link></p>
      <h1>Isi situs</h1>
      <p className="muted">Ubah teks halaman, menu utama, dan footer. Perubahan tampil di situs setelah disimpan. Tulisan dan karya diatur di ruang masing-masing.</p>
      <KelolaSitus awal={awal} />
    </main>
  );
}
