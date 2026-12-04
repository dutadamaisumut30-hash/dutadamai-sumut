'use client';

import { useEffect, useState } from 'react';

/** Tampilkan notifikasi singkat di pojok layar ruang redaksi. */
export function kabarkan(teks: string) {
  window.dispatchEvent(new CustomEvent('kabar-redaksi', { detail: teks }));
}

// Notifikasi tetap terlihat walau kartu asalnya pindah grup atau hilang setelah aksi.
export function Kabar() {
  const [teks, setTeks] = useState('');
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const dengar = (e: Event) => {
      setTeks(String((e as CustomEvent).detail ?? ''));
      clearTimeout(t);
      t = setTimeout(() => setTeks(''), 3500);
    };
    window.addEventListener('kabar-redaksi', dengar);
    return () => {
      window.removeEventListener('kabar-redaksi', dengar);
      clearTimeout(t);
    };
  }, []);
  return (
    <div className={'kabar' + (teks ? ' tampil' : '')} role="status" aria-live="polite">
      {teks}
    </div>
  );
}
