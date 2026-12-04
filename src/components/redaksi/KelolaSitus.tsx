'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, useTransition, type ReactNode } from 'react';
import { simpanKontenAksi } from '@/fitur/situs/actions';
import type { KontenSitus, Kolom, MenuItem, Tautan } from '@/fitur/situs/konten';

type KunciHalaman = 'pedoman_komentar' | 'kebijakan_privasi';
type Hasil = { jenis: 'ok' | 'err'; teks: string } | null;

function useSimpan(kunci: keyof KontenSitus) {
  const router = useRouter();
  const [hasil, setHasil] = useState<Hasil>(null);
  const [sibuk, mulai] = useTransition();
  function simpan(nilai: unknown) {
    setHasil(null);
    mulai(async () => {
      const r = await simpanKontenAksi(kunci, nilai);
      if (r.ok) {
        setHasil({ jenis: 'ok', teks: 'Tersimpan. Perubahan sudah tampil di situs.' });
        router.refresh();
      } else {
        setHasil({ jenis: 'err', teks: r.alasan });
      }
    });
  }
  return { hasil, sibuk, simpan };
}

function Bagian({ judul, ket, children }: { judul: string; ket?: string; children: ReactNode }) {
  return (
    <section className="card pad" style={{ marginTop: 16 }}>
      <h2 style={{ marginTop: 0 }}>{judul}</h2>
      {ket && <p className="muted">{ket}</p>}
      {children}
    </section>
  );
}

function Isian({ label, nilai, onChange, baris, tipe }: { label: string; nilai: string; onChange: (v: string) => void; baris?: number; tipe?: string }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      {baris ? (
        <textarea id={id} rows={baris} value={nilai} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={tipe ?? 'text'} value={nilai} onChange={(e) => onChange(e.target.value)} />
      )}
    </>
  );
}

function TombolSimpan({ sibuk, onKlik }: { sibuk: boolean; onKlik: () => void }) {
  return (
    <button type="button" className="btn" onClick={onKlik} disabled={sibuk} style={{ marginTop: 8 }}>
      {sibuk ? 'Menyimpan…' : 'Simpan'}
    </button>
  );
}

function PesanSimpan({ hasil }: { hasil: Hasil }) {
  if (!hasil) return null;
  return <div className={hasil.jenis === 'ok' ? 'ok' : 'warn'} role="status">{hasil.teks}</div>;
}

const keParagraf = (s: string) => s.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

function FormTentang({ awal }: { awal: KontenSitus['tentang'] }) {
  const [v, setV] = useState(awal);
  const { hasil, sibuk, simpan } = useSimpan('tentang');
  function ubahKartu(i: number, bagian: Partial<KontenSitus['tentang']['kartu'][number]>) {
    setV({ ...v, kartu: v.kartu.map((k, j) => (j === i ? { ...k, ...bagian } : k)) });
  }
  return (
    <Bagian judul="Halaman Tentang" ket="Tampil di /tentang. Tautan di bawah misi (Kotak Saran, Pedoman, Kontak) tetap.">
      <Isian label="Kicker (teks kecil di atas judul)" nilai={v.kicker} onChange={(x) => setV({ ...v, kicker: x })} />
      <Isian label="Judul besar" nilai={v.judul} onChange={(x) => setV({ ...v, judul: x })} />
      <Isian label="Paragraf pembuka" nilai={v.lead} onChange={(x) => setV({ ...v, lead: x })} baris={3} />
      <p className="kicker" style={{ marginTop: 12 }}>Kartu</p>
      {v.kartu.map((k, i) => (
        <div key={i} className="card pad" style={{ marginBottom: 8 }}>
          <Isian label={`Judul kartu ${i + 1}`} nilai={k.judul} onChange={(x) => ubahKartu(i, { judul: x })} />
          <Isian label="Teks kartu" nilai={k.teks} onChange={(x) => ubahKartu(i, { teks: x })} baris={2} />
          <button type="button" className="btn btn-ghost" onClick={() => setV({ ...v, kartu: v.kartu.filter((_, j) => j !== i) })}>Hapus kartu</button>
        </div>
      ))}
      {v.kartu.length < 6 && (
        <button type="button" className="btn btn-ghost" onClick={() => setV({ ...v, kartu: [...v.kartu, { judul: '', teks: '' }] })}>+ Tambah kartu</button>
      )}
      <Isian label="Kalimat misi" nilai={v.misi} onChange={(x) => setV({ ...v, misi: x })} baris={2} />
      <Isian label="Catatan kaki (kosongkan jika tidak perlu)" nilai={v.catatan} onChange={(x) => setV({ ...v, catatan: x })} baris={2} />
      <TombolSimpan sibuk={sibuk} onKlik={() => simpan(v)} />
      <PesanSimpan hasil={hasil} />
    </Bagian>
  );
}

function FormKontak({ awal }: { awal: KontenSitus['kontak'] }) {
  const [v, setV] = useState(awal);
  const { hasil, sibuk, simpan } = useSimpan('kontak');
  return (
    <Bagian judul="Halaman Kontak" ket="Email kosong berarti email tidak ditampilkan.">
      <Isian label="Judul" nilai={v.judul} onChange={(x) => setV({ ...v, judul: x })} />
      <Isian label="Teks" nilai={v.teks} onChange={(x) => setV({ ...v, teks: x })} baris={3} />
      <Isian label="Email redaksi (opsional)" nilai={v.email} onChange={(x) => setV({ ...v, email: x })} tipe="email" />
      <TombolSimpan sibuk={sibuk} onKlik={() => simpan(v)} />
      <PesanSimpan hasil={hasil} />
    </Bagian>
  );
}

function FormHalaman({ kunci, judul, ket, awal, adaPeringatan }: { kunci: KunciHalaman; judul: string; ket: string; awal: KontenSitus[KunciHalaman]; adaPeringatan?: boolean }) {
  const [judulV, setJudul] = useState(awal.judul);
  const [paragrafV, setParagraf] = useState(awal.paragraf.join('\n\n'));
  const [peringatanV, setPeringatan] = useState(awal.peringatan);
  const { hasil, sibuk, simpan } = useSimpan(kunci);
  return (
    <Bagian judul={judul} ket={ket}>
      <Isian label="Judul halaman" nilai={judulV} onChange={setJudul} />
      <Isian label="Isi (pisahkan paragraf dengan baris kosong)" nilai={paragrafV} onChange={setParagraf} baris={8} />
      {adaPeringatan && (
        <Isian label="Peringatan di atas teks (kosongkan jika sudah disetujui)" nilai={peringatanV} onChange={setPeringatan} baris={2} />
      )}
      <TombolSimpan sibuk={sibuk} onKlik={() => simpan({ judul: judulV, paragraf: keParagraf(paragrafV), peringatan: peringatanV })} />
      <PesanSimpan hasil={hasil} />
    </Bagian>
  );
}

function EditorTautan({ tautan, onChange, maks = 12 }: { tautan: Tautan[]; onChange: (t: Tautan[]) => void; maks?: number }) {
  function ubah(i: number, bagian: Partial<Tautan>) {
    onChange(tautan.map((t, j) => (j === i ? { ...t, ...bagian } : t)));
  }
  return (
    <>
      <p className="kicker" style={{ marginTop: 8 }}>Tautan</p>
      {tautan.map((t, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, alignItems: 'end' }}>
          <div><Isian label="Label" nilai={t.label} onChange={(x) => ubah(i, { label: x })} /></div>
          <div><Isian label="Alamat (/halaman atau https://)" nilai={t.href} onChange={(x) => ubah(i, { href: x })} /></div>
          <div><Isian label="Keterangan (opsional)" nilai={t.ket ?? ''} onChange={(x) => ubah(i, { ket: x })} /></div>
          <button type="button" className="btn btn-ghost" style={{ marginBottom: 16 }} onClick={() => onChange(tautan.filter((_, j) => j !== i))}>Hapus</button>
        </div>
      ))}
      {tautan.length < maks && (
        <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => onChange([...tautan, { label: '', href: '/' }])}>+ Tambah tautan</button>
      )}
    </>
  );
}

function EditorKolom({ kolom, onChange, maks }: { kolom: Kolom[]; onChange: (k: Kolom[]) => void; maks: number }) {
  function ubah(i: number, bagian: Partial<Kolom>) {
    onChange(kolom.map((k, j) => (j === i ? { ...k, ...bagian } : k)));
  }
  return (
    <>
      {kolom.map((k, i) => (
        <div key={i} className="card pad" style={{ marginTop: 10 }}>
          <Isian label={`Judul kolom ${i + 1}`} nilai={k.judul} onChange={(x) => ubah(i, { judul: x })} />
          <EditorTautan tautan={k.tautan} onChange={(t) => ubah(i, { tautan: t })} />
          <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => onChange(kolom.filter((_, j) => j !== i))}>Hapus kolom</button>
        </div>
      ))}
      {kolom.length < maks && (
        <button type="button" className="btn btn-ghost" style={{ marginTop: 10 }} onClick={() => onChange([...kolom, { judul: '', tautan: [] }])}>+ Tambah kolom</button>
      )}
    </>
  );
}

function FormMenu({ awal }: { awal: MenuItem[] }) {
  const [menu, setMenu] = useState(awal);
  const { hasil, sibuk, simpan } = useSimpan('menu_utama');
  function ubah(i: number, bagian: Partial<MenuItem>) {
    setMenu(menu.map((m, j) => (j === i ? { ...m, ...bagian } : m)));
  }
  function geser(i: number, arah: -1 | 1) {
    const k = i + arah;
    if (k < 0 || k >= menu.length) return;
    const salin = [...menu];
    [salin[i], salin[k]] = [salin[k], salin[i]];
    setMenu(salin);
  }
  return (
    <Bagian judul="Menu utama" ket="Menu di bagian atas situs. Menu yang punya kolom tampil sebagai submenu saat disorot; tanpa kolom, menu langsung membuka alamatnya.">
      {menu.map((m, i) => (
        <div key={i} className="card pad" style={{ marginTop: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><Isian label={`Nama menu ${i + 1}`} nilai={m.label} onChange={(x) => ubah(i, { label: x })} /></div>
            <div><Isian label="Alamat utama (/halaman)" nilai={m.href} onChange={(x) => ubah(i, { href: x })} /></div>
          </div>
          <EditorKolom kolom={m.kolom} onChange={(k) => ubah(i, { kolom: k })} maks={4} />
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ghost" onClick={() => geser(i, -1)} disabled={i === 0}>Naik</button>
            <button type="button" className="btn btn-ghost" onClick={() => geser(i, 1)} disabled={i === menu.length - 1}>Turun</button>
            <button type="button" className="btn btn-ghost" onClick={() => setMenu(menu.filter((_, j) => j !== i))} disabled={menu.length <= 1}>Hapus menu ini</button>
          </div>
        </div>
      ))}
      {menu.length < 8 && (
        <button type="button" className="btn btn-ghost" style={{ marginTop: 10 }} onClick={() => setMenu([...menu, { label: '', href: '/', kolom: [] }])}>+ Tambah menu</button>
      )}
      <TombolSimpan sibuk={sibuk} onKlik={() => simpan(menu)} />
      <PesanSimpan hasil={hasil} />
    </Bagian>
  );
}

function FormFooter({ awal }: { awal: KontenSitus['footer'] }) {
  const [v, setV] = useState(awal);
  const { hasil, sibuk, simpan } = useSimpan('footer');
  return (
    <Bagian judul="Footer" ket="Bagian bawah situs di semua halaman.">
      <Isian label="Paragraf merek" nilai={v.merek} onChange={(x) => setV({ ...v, merek: x })} baris={3} />
      <p className="kicker" style={{ marginTop: 12 }}>Kolom tautan (maksimal 3)</p>
      <EditorKolom kolom={v.kolom} onChange={(k) => setV({ ...v, kolom: k })} maks={3} />
      <p className="kicker" style={{ marginTop: 12 }}>Tautan hukum (baris paling bawah)</p>
      <EditorTautan tautan={v.tautanHukum} onChange={(t) => setV({ ...v, tautanHukum: t })} maks={6} />
      <Isian label="Teks hak cipta" nilai={v.hak} onChange={(x) => setV({ ...v, hak: x })} />
      <TombolSimpan sibuk={sibuk} onKlik={() => simpan(v)} />
      <PesanSimpan hasil={hasil} />
    </Bagian>
  );
}

export function KelolaSitus({ awal }: { awal: KontenSitus }) {
  return (
    <>
      <FormTentang awal={awal.tentang} />
      <FormKontak awal={awal.kontak} />
      <FormHalaman kunci="pedoman_komentar" judul="Halaman Pedoman komentar" ket="Tampil di /pedoman-komentar." awal={awal.pedoman_komentar} />
      <FormHalaman kunci="kebijakan_privasi" judul="Halaman Kebijakan privasi" ket="Tampil di /kebijakan-privasi." awal={awal.kebijakan_privasi} adaPeringatan />
      <FormMenu awal={awal.menu_utama} />
      <FormFooter awal={awal.footer} />
    </>
  );
}
